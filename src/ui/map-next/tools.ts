// 地图工具中枢（设计 D02 / D03 / D03-M3）：当前工具、三个工具的内存状态、零弹窗退出与 2 秒轻提示、快捷键、可用性。
// 只管状态与动作；画布上怎么画在 canvas/，药丸 / 工作台是组件。队伍锁拖：工具激活 = map.local.ui.tool 非空，store 的 movePosition 直接拒绝。
import { groundOf } from '../../core/map/elevation'
import { hitObjects } from '../../core/map/scene-view'
import { useMapTokensStore } from '../../stores/map-tokens'
import { walkKey } from './token/keyboard-walk'
import { deleteAsking } from './delete-asking'
import type { TargetRef } from '../../core/map/refs'
import type { Geometry } from 'geojson'
import { defineStore } from 'pinia'
import { computed, markRaw, reactive, ref, shallowRef, watch } from 'vue'
import { fromScenePx, toScenePx } from '../../core/map/base'
import { noteRefs } from '../../core/map/journal'
import { readPointIcon, type PointIcon } from '../../core/map/point-icon'
import type { WriteResult } from '../../core/map/write-result'
import { FEATURE_STYLE_KEY, featureCategory, featureName, readFeatureStyle, selectKindOf, type FeatureStyle, type LayerKind } from '../../core/map/layers'
import { snapToGrid, type Pt } from '../../core/map/grid'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { usePickStore } from '../../stores/pick'
import { useToastStore } from '../../stores/toast'
import { openNotesPage } from '../notes/notes-nav'
import { setToolPrefs, toolPrefs } from './local-prefs'
import { DROP_GRID, DROP_STROKE, SNAP_NEED_GRID, TOOL_DATA_DRAW, TOOL_DATA_GRID, TOOL_NO_BASE, TOOL_RO_DRAW, TOOL_RO_GRID, TOOL_UNSUPPORTED, deletedText } from './texts'
import { withoutVertex } from './tool-select'
import { DRAW_TYPES, setsOf, typesOf, canFinish, cleanTypeName, defaultName, defaultStyle, kindOfGeometry, layerOfType, nearStart, snapDraw, toGeometry, typePrefix, usedCustomTypes, type DrawKind, type DrawMode, type PickedType, type TypeSet } from './tool-draw'
import { createWallPen, isOpening } from './draw-walls'
import { useCampaignStore } from '../../stores/campaign'
import { strokePoints, type Opening, type WallPreset } from '../../core/map/wall-edits'
import { DOOR_WHY, type DoorAsk, type DoorWhy } from '../../core/map/wall-door'
import type { WallAt } from '../../stores/map-movement'
import { useMapMovementStore } from '../../stores/map-movement'
import { DRAWN_KEY } from '../../core/map/move-cost'
import { followColor } from '../../core/map/layer-draw'
import { colorMap, PALETTE } from './vector'
import type { View } from './tool-calibrate'
import { ENTER_CELL, ENTER_MIN_CELL, useGridTool } from './grid-tool'
import { measureText } from './tool-measure'
import { useTemplateTool } from './template-tool'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import { useActionMapPickStore } from '../../stores/action-map-pick'
import { resumeActionWorkflow } from '../workflow/action-map-launch'
import { allSets, setById, toolDef, type ToolDef, type ToolId } from './tool-sets'
import type { Hit } from './canvas/hits'
import { dimPins } from './lit-pins'
import { useTileTools } from './tile-tools'
import { useWallSelect } from './wall-select'
import { useLightTool } from './light-tool'
import { useStairTool } from './stair-tool'

export interface CanvasBridge {
  /** 视口中心（场景像素）。 */
  center(): Pt | null
  /** 视野（场景像素）；还没量好 = null。 */
  view(): View | null
  /** 场景像素 → 画布容器内的屏幕坐标。 */
  toScreen(p: Pt): { x: number; y: number } | null
  /** 指针在画布上时，指着哪里、指着谁（和点下去会选中的是同一个）；不在画布上、被别的东西挡着 = null。 */
  under(e: { clientX: number; clientY: number }): { at: Pt; hit: Hit | null } | null
  /** 让这个场景像素框完整落在「画布内缩 pad 屏幕像素」的安全区里：已在就不动；不在就平移，放大太多放不下才温和缩小（不会放大）。 */
  reveal(box: { x0: number; y0: number; x1: number; y1: number }, pad: { top: number; left: number; bottom: number; right: number }): void
  /** 一格在屏幕上小于 under 像素：放大到 to 像素，box 的左上角摆在安全区左上。交回放大了没有。 */
  enlarge(cell: number, under: number, to: number, box: { x0: number; y0: number; x1: number; y1: number }, pad: { top: number; left: number; bottom: number; right: number }): boolean
}
type Avail = { ok: boolean; reason: string }
type GateKind = 'scene' | 'level' | 'atlas' | 'pick'

export const useMapTools = defineStore('map-tools', () => {
  const map = useMapStore(), pick = usePickStore()
  const modal = useModalStore()
  const toast = useToastStore()

  // ───────── 环境（MapStage 登记）与可用性 ─────────
  const env = reactive({ mode: 'none' as 'none' | 'blank' | 'base', phase: 'loading' as string, viewportReady: false, hasVector: false, canvasW: 0, narrow: false })
  const bridge = shallowRef<CanvasBridge | null>(null)
  const sceneW = computed(() => map.current?.width ?? 0)
  /** 画图、网格要有定好大小的地图：图片底图，或者空间已经定了的（瓦片、视频底图，作者写了图幅、数据有经纬度）。 */
  const imageReady = computed(() => { const k = map.base.kind; return env.mode === 'base' && env.phase === 'ready' && ((k === 'image' || k === 'canvas') && !!map.current?.width && !!map.current.height) })
  function availability(t: ToolId): Avail {
    const no = (reason: string): Avail => ({ ok: false, reason })
    if (pick.onMap) return no('正在挑东西，先收尾或取消')
    // 空白图也能画：点开工具时临时铺一块画布（场景自带的尺寸和格子）
    if (env.mode === 'blank' && t === 'draw') return map.readOnly ? no(TOOL_RO_DRAW) : map.current?.width && map.current.height ? { ok: true, reason: '' } : no(TOOL_NO_BASE)
    if (env.mode !== 'base') return no(TOOL_NO_BASE)
    // 墙只要场景有宽高就能画：底图缺了、放不出也照样能改墙（别的类型在落笔时说明）
    const sized = !!(map.current?.width && map.current.height)
    if (env.phase === 'unsupported' && !env.hasVector && !(t === 'draw' && sized)) return no(TOOL_UNSUPPORTED)
    if (t === 'fog') return map.readOnly ? no('只读窗口不能改迷雾') : sized && map.inCampaign ? { ok: true, reason: '' } : no(TOOL_NO_BASE)
    if (t === 'measure') return env.viewportReady ? { ok: true, reason: '' } : no(TOOL_NO_BASE)
    if (map.readOnly) return no(t === 'draw' ? TOOL_RO_DRAW : TOOL_RO_GRID)
    if (t === 'draw') return sized ? { ok: true, reason: '' } : no(TOOL_DATA_DRAW)
    if (!imageReady.value) return no(TOOL_DATA_GRID)
    return { ok: true, reason: '' }
  }

  // ───────── 工具集 ─────────
  const sets = computed(() => allSets(toolPrefs))
  const activeSet = computed(() => setById(toolPrefs, toolPrefs.activeToolSetId))
  const visibleTools = computed<ToolDef[]>(() => activeSet.value.tools.filter((id) => !(id === 'fog' && (map.readOnly || !map.inCampaign))).map(toolDef)) // 只读窗口、地图库里不出迷雾工具
  const chooseSet = (id: string): void => { if (sets.value.some((s) => s.id === id)) setToolPrefs({ ...toolPrefs, activeToolSetId: id }) }

  // ───────── 当前工具 ─────────
  const active = ref<ToolId | null>(null)
  const spaceDown = ref(false)
  /** 视口变了（缩放 / 平移）的计数：画布上依赖屏幕尺寸的标注（分段名牌、命名条）据此重算。 */
  const viewTick = ref(0)
  const benchFolded = reactive<Record<ToolId, boolean>>({ measure: true, draw: false, grid: false, fog: false })
  const benchOpen = computed(() => !!active.value && !benchFolded[active.value])
  const toggleBench = (): void => { if (active.value) benchFolded[active.value] = !benchFolded[active.value] }

  // ── T1 测距
  const mPts = ref<Pt[]>([])
  const mRedo = ref<Pt[]>([])
  const mDone = ref(false)
  const hover = ref<Pt | null>(null)
  const mDist = ref<number | undefined>(undefined)
  /** 吸附：格心 / 格点 / 自由，互斥三选一；没校准网格时只能自由。 */
  type MSnap = 'center' | 'vertex' | 'free'
  const mSnap = ref<MSnap>('center')
  const gridOn = computed(() => map.gridOn)
  const snapAvail = computed(() => !!gridOn.value)
  const mSnapEff = computed<MSnap>(() => (snapAvail.value ? mSnap.value : 'free'))
  function setMeasureSnap(v: MSnap): void { if (v !== 'free' && !snapAvail.value) { toast.push('info', SNAP_NEED_GRID); return } mSnap.value = v }
  function mSnapPt(p: Pt): Pt { const g = gridOn.value; return mSnapEff.value === 'free' || !g ? p : snapToGrid(g, p, mSnapEff.value) }
  const mLive = computed<Pt[]>(() => (!mDone.value && hover.value && mPts.value.length ? [...mPts.value, hover.value] : mPts.value))
  /** 这一点压在哪枚棋子上，取它的高度；没压着 = 这一层地面。 */
  function heightAt(p: Pt): number {
    const hit = hitObjects(map.sceneObjects.paint.filter((i) => i.collection === 'tokens'), p.x, p.y, 0)[0]
    const token = hit && map.current ? useMapTokensStore().spot(map.current._id, hit.id)?.token : null
    return token ? Number(token.elevation ?? 0) : groundOf(map.current, map.level?._id)
  }
  const mText = computed(() => measureText(mLive.value, gridOn.value, sceneW.value, mDist.value, mLive.value.length > 1 ? { from: heightAt(mLive.value[0]!), to: heightAt(mLive.value.at(-1)!) } : null))
  /** 正在打点（还没定格）：顶栏换成 [↶][↷] [取消][结束●]。12-18：直线 / 折线合并成一把尺子——点 A 再点 B 立刻出读数，继续点就累加，双击 / Enter / [结束] 定格。 */
  const mPending = computed(() => active.value === 'measure' && mPts.value.length > 0 && !mDone.value)
  /** 已量出的段数（定格后 = 点数 − 1；打点中不含跟着鼠标的那一段）。 */
  const mSegs = computed(() => Math.max(0, mPts.value.length - 1))
  let rule = 0
  watch([mLive, gridOn], async () => {
    const my = ++rule, g = gridOn.value, r = map.measureRule
    if (!g || !r || mLive.value.length < 2) { mDist.value = undefined; return }
    try { const d = await r(g, mLive.value); if (my === rule) mDist.value = d } catch { if (my === rule) mDist.value = undefined }
  })
  function clearMeasure(): void { mPts.value = []; mRedo.value = []; mDone.value = false; hover.value = null; mDist.value = undefined }
  /** 鼠标跟随的预览点（按当前吸附）。 */
  const measureHover = (raw: Pt): void => { hover.value = mSnapPt(raw) }
  function measureClick(raw: Pt): void {
    const p = mSnapPt(raw)
    mRedo.value = []
    if (mDone.value) { mPts.value = [p]; mDone.value = false; return } // 定格后再点画布任意处：直接清掉旧线，从这里起新测量
    mPts.value = [...mPts.value, p]
  }
  /** 按住拖（鼠标，超过 8px）开始量：起点落在按下那一点。 */
  function measureBegin(raw: Pt): void { mRedo.value = []; mDone.value = false; mPts.value = [mSnapPt(raw)] }
  /** 拖到松手：直接定格成 1 段直线。 */
  function measureDragEnd(raw: Pt): void { if (!mPts.value.length) return; const p = mSnapPt(raw); mPts.value = [mPts.value[0]!, p]; mRedo.value = []; mDone.value = true; hover.value = null }
  function measureUndo(): void {
    const last = mPts.value[mPts.value.length - 1]
    if (!last) return
    mRedo.value = [...mRedo.value, last]
    mPts.value = mPts.value.slice(0, -1); mDone.value = false; hover.value = null
  }
  function measureRedo(): void {
    const p = mRedo.value[mRedo.value.length - 1]
    if (!p) return
    mRedo.value = mRedo.value.slice(0, -1)
    mPts.value = [...mPts.value, p]
  }
  const finishMeasure = (): void => { if (mPts.value.length >= 2) { mDone.value = true; mRedo.value = []; hover.value = null } }
  const canMeasureUndo = computed(() => mPts.value.length > 0)
  const canMeasureRedo = computed(() => mRedo.value.length > 0)

  // ── T2 画图（设计 D03 T2 / D03-M3 第 4 条，c22835b4）：点 / 线 / 面各自一套「类型 + 外观」，选择态按对象几何变身
  const dMode = ref<DrawMode>('area')
  /** 最近一次选的几何（点 / 线 / 面）；[选择] 时保持不变，切回画笔时还是它。 */
  const dKind = ref<DrawKind>('area')
  /** 每种几何当前选的要素类型名（预设或自建；就是写进要素的真实中文类型名）。 */
  /** 刚画完的那一个：右栏的光标直接进它的名字（手机不自动弹键盘）。 */
  const born = ref<string | null>(null)
  /** 正在图上拖着的那一个现在的形状：右栏的位置跟着它变；松手清掉。 */
  const dragging = shallowRef<{ key: string; geometry: Geometry } | null>(null)
  const dSet = reactive<Record<DrawKind, TypeSet>>({ point: 'common', line: 'common', area: 'common' })
  /** 每种几何、每一集各记各的上次选的类型。 */
  const dPick = reactive<Record<DrawKind, Partial<Record<TypeSet, string>>>>({ point: {}, line: {}, area: {} })
  /** 现在这一集里能选的类型、选中的那个（自定集还空着 = null，不能落笔）。 */
  const setTypes = (kind: DrawKind): readonly PickedType[] => typesOf(kind, dSet[kind], customTypes(kind))
  const picked = (kind: DrawKind): PickedType | null => { const l = setTypes(kind); return l.find((t) => t.name === dPick[kind][dSet[kind]]) ?? l[0] ?? null }
  const dType = reactive({ point: computed(() => picked('point')?.name ?? ''), line: computed(() => picked('line')?.name ?? ''), area: computed(() => picked('area')?.name ?? '') })
  /** 每种几何当前选的外观；落笔时整份写进要素的 _style，所见即所得。 */
  const dStyle = reactive<Record<DrawKind, FeatureStyle>>({ point: defaultStyle('point'), line: defaultStyle('line'), area: defaultStyle('area') })
  /**
   * 画点的外观（P8-5A 设计 §3）：圆点 / 图标。图标放在 dStyle.point.icon，落笔时和位置一起整份写进 _style（一次写入、一步撤销，不先画后换）。
   * 图标设置只存本机画笔状态（和类型、颜色一样），不写存档。选「圆点」时去掉 icon、记住上一次的图标，再点「图标」直接换回。
   */
  const penLook = computed<'dot' | 'icon'>(() => (dStyle.point.icon ? 'icon' : 'dot'))
  let lastPenIcon: PointIcon | null = null
  const RECENT_KEY = 'trpg-map-pen-icons'
  const readRecent = (): PointIcon[] => { try { const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as unknown; return Array.isArray(v) ? v.map(readPointIcon).filter((x): x is PointIcon => !!x).slice(0, 5) : [] } catch { return [] } }
  /** 最近用过的 5 个画笔图标（快捷键；完整列表在选图标页）。 */
  const penRecent = ref<PointIcon[]>(readRecent())
  function setPenIcon(icon: PointIcon | null): void {
    if (!icon) { if (dStyle.point.icon) lastPenIcon = dStyle.point.icon; delete dStyle.point.icon; return }
    dStyle.point.icon = icon; lastPenIcon = icon
    penRecent.value = [icon, ...penRecent.value.filter((x) => x.src !== icon.src)].slice(0, 5)
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(penRecent.value)) } catch { /* 本机存不了最近图标就算了，不影响使用 */ }
  }
  /** 选「图标」：以前选过就直接换回；没选过 = false（调用方打开选图标页，取消则外观仍是圆点）。 */
  function usePenIcon(): boolean { if (lastPenIcon) { dStyle.point.icon = lastPenIcon; return true } return false }
  /** 这个类型已经绑了分类图标（B3）：画出的点不单独写图标，自动跟随它；null = 没绑。 */
  const penFollow = computed<{ name: string; icon: PointIcon } | null>(() => {
    const type = dType.point
    const cat = layerOfType('point', type)
    const l = map.sceneLayers.find((x) => x.origin?.type === 'drawn' && x.kind === cat)
    const icon = l ? readPointIcon(l.style.categoryIcons?.[type]) : undefined
    return icon ? { name: type, icon } : null
  })
  /** 这次进工具后新建、还没画过的自建类型（画过的从手画图层里读，不另存）。 */
  const freshTypes = reactive<Record<DrawKind, string[]>>({ point: [], line: [], area: [] })
  /** [＋ 自定义…] 的输入框开在哪没有（画笔底栏）。 */
  const customOpen = ref(false)
  const snapPref = ref(true)
  const wallPen = createWallPen(map, useMapMovementStore)
  /** 画法：折线 / 手绘（线和围墙）。 */
  const dShape = ref<'line' | 'free'>('line')
  /** 这一笔画的是哪种墙；不是在画墙 = null。 */
  const wallPreset = computed<WallPreset | null>(() => (active.value === 'draw' && dMode.value === 'line' ? picked('line')?.wall ?? null : null))
  const freeDraw = computed(() => dShape.value === 'free' && !isOpening(wallPreset.value) && active.value === 'draw' && dMode.value === 'line')
  /** 刚画完墙进了【选择】：墙仍全部画着。 */
  const wallsStay = ref(false)
  const showWalls = computed(() => active.value === 'draw' && (!!wallPreset.value || (dMode.value === 'select' && wallsStay.value)))
  let lastZoom = 1
  const dPts = ref<Pt[]>([])
  const dRedo = ref<Pt[]>([])
  const snapHit = ref(false)
  /** 「点」落笔态下鼠标正压在哪个已有的点上（有 = 不显示落笔预览、光标手型、该点轻微放大；点下去 = 选中它而不是再新建）。 */
  const hoverPointKey = ref<string | null>(null)
  const snapOn = computed(() => snapPref.value && snapAvail.value)
  const strokeN = computed(() => (active.value === 'draw' && dMode.value !== 'select' && dMode.value !== 'tile' && dMode.value !== 'light' && dKind.value !== 'point' ? dPts.value.length : 0))
  /** 全战役手画图层里已有的要素（几何 + 类型名）：自建类型药丸的来源。 */
  const drawnFound = computed(() => {
    return map.allLayers.filter((l) => l.origin?.type === 'drawn').flatMap((l) => l.features.map((f) => ({ kind: kindOfGeometry(f.geometry), category: featureCategory(l, f), difficult: f.properties[DRAWN_KEY] === true })))
  })
  /** 某种几何的自建类型药丸：数据里用过的在前，这次刚建还没画的在后。 */
  const customTypes = (kind: DrawKind): string[] => {
    const used = usedCustomTypes(kind, drawnFound.value)
    return [...used, ...freshTypes[kind].filter((n) => !used.includes(n) && !DRAW_TYPES[kind].some((t) => t.name === n))]
  }
  /** 某种几何能选的全部类型名（预设 + 自建）。 */
  const typeNames = (kind: DrawKind): string[] => [...DRAW_TYPES[kind].map((t) => t.name), ...customTypes(kind)]
  /** 吸附两选一：[吸附网格 | 自由]。没校准网格时点「吸附网格」只给提示。 */
  function setSnap(on: boolean): void {
    if (on && !snapAvail.value) { toast.push('info', SNAP_NEED_GRID); return }
    snapPref.value = on
  }
  const toggleSnap = (): void => setSnap(!snapOn.value)
  /** 放棋子这一下吸不吸：按住 Alt 临时反过来（开着放开，关着吸上）；没校准网格一律不吸。 */
  const snapFor = (alt: boolean): boolean => snapAvail.value && snapPref.value !== alt
  function setDrawMode(m: DrawMode): void {
    if (dMode.value === m) return
    if (settle(() => setDrawMode(m))) return
    if (strokeN.value > 0) notice(DROP_STROKE)
    wallsStay.value = m === 'select' && !!wallPreset.value
    wallPen.clear()
    dPts.value = []; dRedo.value = []; sel.value = null; customOpen.value = false
    dMode.value = m
    if (m !== 'select' && m !== 'tile' && m !== 'light') dKind.value = m
  }
  /** 切到这个名字所在的那一集再选它（现在这一集里有就不换集）。 */
  function setType(kind: DrawKind, name: string): void {
    const set = [dSet[kind], ...setsOf(kind)].find((x) => typesOf(kind, x, customTypes(kind)).some((t) => t.name === name))
    if (!set || (set === dSet[kind] && picked(kind)?.name === name)) return
    if (kind === dKind.value && settle(() => setType(kind, name))) return
    switchType(kind, () => { dSet[kind] = set; dPick[kind][set] = name })
  }
  function setTypeSet(kind: DrawKind, set: TypeSet): void {
    if (dSet[kind] === set) return
    if (kind === dKind.value && settle(() => setTypeSet(kind, set))) return
    switchType(kind, () => { dSet[kind] = set; customOpen.value = false })
  }
  /** 换类型时半成品：线面之间换照旧留着点；和墙沾边的丢掉（墙已够两点的在上面先写了）。 */
  function switchType(kind: DrawKind, change: () => void): void {
    const was = picked(kind)?.wall
    change()
    const now = picked(kind)?.wall
    if (kind !== dKind.value || was === now) return
    if ((was || now) && dPts.value.length) { notice(DROP_STROKE); dPts.value = []; dRedo.value = [] }
    wallPen.clear()
  }
  const setStyle = (kind: DrawKind, patch: Partial<FeatureStyle>): void => { Object.assign(dStyle[kind], patch) }
  const openCustom = (): void => { customOpen.value = true }
  const closeCustom = (): void => { customOpen.value = false }
  /** 建一个自建类型：返回类型名（重名 = 直接用已有的；不合格 = null）。画笔里建 = 立刻选中它。 */
  function createType(kind: DrawKind, raw: string): string | null {
    const name = cleanTypeName(raw)
    if (!name) return null
    if (!typeNames(kind).includes(name)) freshTypes[kind] = [...freshTypes[kind], name]
    customOpen.value = false
    return name
  }
  /** 画笔里新建：和常用或已有的自定同名 = 直接用那一个。 */
  function addDrawType(raw: string): void {
    const n = createType(dKind.value, raw)
    if (!n) return
    const kind = dKind.value, set: TypeSet = DRAW_TYPES[kind].some((t) => t.name === n) ? 'common' : 'custom'
    dSet[kind] = set; dPick[kind][set] = n
  }
  function namesIn(cat: LayerKind): string[] {
    const s = map.current, lv = map.level
    if (!s) return []
    const want = lv && map.levels.length > 1 ? lv._id : undefined
    const layer = map.allLayers.find((l) => l.scene === s._id && l.level === want && l.source?.key === `drawn:${cat}`)
    return layer ? layer.features.map((f) => String(f.properties?.name ?? '')) : []
  }
  /** 「点」落笔态点中了已有的点：直接切到 [选择] 并选中它（顶栏 / 下栏 / 右栏和 [选择] 点一个点完全一样）。 */
  function pickExistingPoint(key: string): void { setDrawMode('select'); hoverPointKey.value = null; hover.value = null; snapHit.value = false; selectFeature(key) }
  function snapped(p: Pt, alt: boolean): Pt { const r = snapDraw(gridOn.value, p, snapOn.value, alt); snapHit.value = r.snapped; return r.pt }
  /** 画笔这一下落在哪：墙按墙的规矩吸（端点、墙身、网格角），线面照旧。 */
  function penPoint(raw: Pt, alt: boolean, zoom: number): Pt {
    lastZoom = zoom
    const preset = wallPreset.value
    if (!preset) return snapped(raw, alt)
    const at = wallPen.snap(raw, preset, { alt, zoom, grid: snapOn.value, chain: dPts.value })
    snapHit.value = !alt && at !== raw
    return at
  }

  // ───────── 画墙 ─────────
  let writing = false
  /** 正在写的这一笔：这时再要离开，等同一次写完再接着做。 */
  let inflight: Promise<boolean> | null = null
  const pendingWall = (): boolean => !!wallPen.origin.value && !isOpening(wallPen.origin.value.preset) && dPts.value.length >= 2
  /** 要离开这一笔了：墙够两点的先在原图原层写成，写成了再做 again；写不成不切、点留着。交回是否接管了。 */
  function settle(again: () => void): boolean {
    if (!pendingWall()) return false
    void writeStroke().then((ok) => { if (ok) again() })
    return true
  }
  // ───── 门窗：靠近墙点一下放好；空地点两下；按住拖自定长短。影子和写入是同一个计算 ─────
  /** 画着门窗时指针在哪（原始点）。 */
  const pointer = shallowRef<{ p: Pt; alt: boolean } | null>(null)
  /** 按住拖着的那一扇。 */
  const doorDrag = shallowRef<{ from: Pt; to: Pt; alt: boolean } | null>(null)
  const openingKind = computed(() => (active.value === 'draw' && dMode.value === 'line' && isOpening(wallPreset.value) ? wallPreset.value : null))
  const dragDraw = computed(() => freeDraw.value || !!openingKind.value)
  const here = (): WallAt | null => wallPen.origin.value ?? (map.current ? { scene: map.current._id, level: map.level?._id ?? null } : null)
  const doorPlace = (at: WallAt, alt: boolean) => ({ at, tolerance: 12 / lastZoom, grid: snapOn.value && !alt })
  /** 现在这一下会放成什么：path = 画出来的门（直线）和会拿掉的墙。 */
  const openingGhost = computed((): { from: Pt; to: Pt; taken: Pt[]; why: string } | null => {
    const kind = openingKind.value, at = here(), drag = doorDrag.value, pt = pointer.value, first = dPts.value[0]
    if (!kind || !at) return null
    let ask: DoorAsk
    if (drag) ask = { from: penPoint(drag.from, drag.alt, lastZoom), to: penPoint(drag.to, drag.alt, lastZoom) }
    else if (!pt) return null
    else if (first) ask = { from: first, to: penPoint(pt.p, pt.alt, lastZoom) }
    else if (pt.alt) return null
    else ask = { at: pt.p }
    const made = useMapMovementStore().previewDoorway(ask, kind, doorPlace(at, !!(drag?.alt ?? pt?.alt)))
    if (!made) return null
    return 'error' in made ? { ...made.ghost, taken: [], why: DOOR_WHY[made.error] } : { ...made.door, taken: made.path ?? [], why: '' }
  })
  async function writeOpening(ask: DoorAsk, alt: boolean): Promise<void> {
    const o = wallPen.origin.value
    if (!o || writing || !isOpening(o.preset)) return
    writing = true
    try {
      const got = await useMapMovementStore().addDoorway(ask, o.preset, { ...doorPlace(o, alt), locked: wallPen.options.locked })
      if (!got) return
      if ('error' in got) { if (got.error !== 'failed') wallPen.note.value = DOOR_WHY[got.error]; return }
      dPts.value = []; dRedo.value = []; wallPen.clear(); afterWall(got.id)
    } finally { writing = false }
  }
  /** 单击：贴着墙 = 放好；空地 = 记第一点，再点一下是另一头。 */
  function openingClick(raw: Pt, alt: boolean, preset: Opening): void {
    wallPen.note.value = ''
    const first = dPts.value[0]
    if (first) { const to = penPoint(raw, alt, lastZoom); if (Math.hypot(to.x - first.x, to.y - first.y) >= 2) void writeOpening({ from: first, to }, alt); return }
    wallPen.begin(preset)
    const at = here()
    if (!alt && at && useMapMovementStore().previewDoorway({ at: raw }, preset, doorPlace(at, alt))) { void writeOpening({ at: raw }, alt); return }
    dRedo.value = []; dPts.value = [penPoint(raw, alt, lastZoom)]
  }
  /** 按住拖松手。 */
  function dragOpening(from: Pt, to: Pt, alt: boolean): void {
    const preset = openingKind.value
    doorDrag.value = null
    if (!preset || writing) return
    wallPen.note.value = ''
    wallPen.begin(preset); dPts.value = []
    void writeOpening({ from: penPoint(from, alt, lastZoom), to: penPoint(to, alt, lastZoom) }, alt)
  }
  let lastWall: WallPreset = 'wall'
  watch(wallPreset, (p) => { if (p && dMode.value === 'line') lastWall = p })
  function startWalls(): void {
    if (active.value !== 'draw') select('draw')
    if (active.value !== 'draw') return
    setDrawMode('line'); setTypeSet('line', 'tactic')
    const type = setTypes('line').find((x) => x.wall === lastWall)
    if (type) setType('line', type.name)
  }
  const wallNote = (why: DoorWhy): void => { toast.push('info', DOOR_WHY[why]) }
  const canFinishStroke = computed(() => (wallPreset.value ? pendingWall() : canFinish(dKind.value, strokeN.value)))
  /** 连续绘制时刚画好的那一笔闪一下亮边。 */
  const flash = shallowRef<Pt[] | null>(null)
  let flashTimer: ReturnType<typeof setTimeout> | undefined
  function blink(pts: readonly Pt[]): void { flash.value = [...pts]; clearTimeout(flashTimer); flashTimer = setTimeout(() => { flash.value = null }, 700) }
  function writeStroke(): Promise<boolean> { return (inflight ??= writeNow().finally(() => { inflight = null })) }
  async function writeNow(): Promise<boolean> {
    const o = wallPen.origin.value
    if (!o || writing) return false
    const pts = [...dPts.value]
    if (pts.length < 2 || o.owner !== (useCampaignStore().owner?.ownerKey ?? '')) { dPts.value = []; dRedo.value = []; wallPen.clear(); return pts.length < 2 }
    writing = true
    try {
      const side = o.preset === 'oneway' ? wallPen.options.side : undefined
      if (!await useMapMovementStore().drawWalls(pts, o.preset, { at: o, ...(side ? { side } : {}), ...(wallPen.options.height ? { height: wallPen.options.height } : {}) })) return false
      dPts.value = []; dRedo.value = []; wallPen.clear()
      if (wallPen.options.continuous[dSet[dKind.value]]) blink(pts)
      return true
    } finally { writing = false }
  }
  /** 画完墙：没勾连续绘制就回【选择】。 */
  function afterWall(made = ''): void {
    hover.value = null; snapHit.value = false
    if (wallPen.options.continuous[dSet[dKind.value]]) return
    setDrawMode('select')
    if (made) map.openSceneObject('walls', made)
  }
  function wallClick(raw: Pt, o: { alt: boolean; touch: boolean; toFirst: number | null; zoom: number }, preset: WallPreset): void {
    if (freeDraw.value || writing) return
    if (isOpening(preset)) { lastZoom = o.zoom; openingClick(raw, o.alt, preset); return }
    const p = penPoint(raw, o.alt, o.zoom), last = dPts.value.at(-1)
    wallPen.note.value = ''
    if (!last) { wallPen.begin(preset); dRedo.value = []; dPts.value = [p]; return }
    if (Math.hypot(p.x - last.x, p.y - last.y) < 2) return
    dRedo.value = []
    // 点回起点 = 收成一圈
    if (dPts.value.length >= 3 && o.toFirst !== null && nearStart(o.toFirst, o.touch)) { dPts.value = [...dPts.value, dPts.value[0]!]; void writeStroke().then((ok) => { if (ok) afterWall() }); return }
    dPts.value = [...dPts.value, p]
  }
  /** 手绘一笔：松手抽成折线，当场收笔。 */
  function drawFreehand(raw: readonly Pt[], zoom: number): void {
    const preset = wallPreset.value, pts = strokePoints(raw, 5 / zoom)
    if (pts.length < 2 || writing) return
    if (preset) wallPen.begin(preset)
    dRedo.value = []; dPts.value = pts
    finishStroke()
  }
  /** 落点 / 落笔：raw = 场景像素；toFirst = 起点到指针的屏幕距离（面闭合环判断）；alt = 临时自由落点。 */
  function drawClick(raw: Pt, o: { alt: boolean; touch: boolean; toFirst: number | null; zoom?: number }): void {
    if (dMode.value === 'select' || dMode.value === 'tile' || dMode.value === 'light') return
    const wall = wallPreset.value
    if (wall) { wallClick(raw, { ...o, zoom: o.zoom ?? lastZoom }, wall); return }
    if (freeDraw.value) return
    if (env.mode === 'base' && !imageReady.value) { toast.push('info', `${TOOL_DATA_DRAW}；现在只能画战术类型的墙`); return }
    if (!picked(dKind.value)) { toast.push('info', '先新建一个类型，再画'); return } // 自定这一集还空着
    const p = snapped(raw, o.alt)
    if (dKind.value === 'point') { finished(write('point', [p]), [p]); return }
    if (dKind.value === 'area' && dPts.value.length >= 3 && o.toFirst !== null && nearStart(o.toFirst, o.touch)) { finishStroke(); return }
    dRedo.value = []
    dPts.value = [...dPts.value, p]
  }
  /** 落笔写进去的外观：整份当前画笔外观（点带图标 = 位置和图标同一次写入）。 */
  const styleOf = (kind: DrawKind): FeatureStyle => { const st = JSON.parse(JSON.stringify(dStyle[kind])) as FeatureStyle; if (!st.icon) delete st.icon; return st } // 纯数据副本（响应式代理不能 structuredClone）
  /** 落盘：默认名「新{类型名} N」，类型名与外观一起写进去；落完自动选中（右栏详情 M4 接通），画布上不弹任何东西。 */
  function write(kind: DrawKind, pts: Pt[]): string | null {
    const t = picked(kind)
    if (!t) { toast.push('info', '先新建一个类型，再画'); return null }
    const type = t.name, cat = t.layer
    if (t.darkness) { void useLightTool().addZone(pts).then((id) => { if (id) { setDrawMode('select'); map.clearMulti(); map.openSceneObject('regions', id) } }); return null }
    try {
      const key = map.drawFeature(cat, toGeometry(kind, pts), { name: defaultName(typePrefix(type), namesIn(cat)), category: type, [FEATURE_STYLE_KEY]: styleOf(kind), ...(t.difficult ? { [DRAWN_KEY]: true } : {}) })
      map.select(cat, key)
      return key
    } catch (e) { toast.push('error', `没能保存：${e instanceof Error ? e.message : String(e)}`); return null }
  }
  function finishStroke(): void {
    const kind = dKind.value
    if (wallPreset.value) { if (pendingWall()) void writeStroke().then((ok) => { if (ok) afterWall() }); return }
    if (kind === 'point' || dMode.value === 'select' || dMode.value === 'tile' || dMode.value === 'light' || !canFinish(kind, dPts.value.length)) return
    const pts = [...dPts.value], key = write(kind, pts)
    dPts.value = []; dRedo.value = []
    finished(key, kind === 'area' ? [...pts, pts[0]!] : pts)
  }
  /** 画完一个要素（点 / 线 / 面一视同仁）：自动切到 [选择] 并选中刚画好的这一个，顶栏 / 下栏 / 右栏和在 [选择] 里点它完全一样。 */
  function finished(key: string | null, pts: readonly Pt[]): void {
    if (!key) return
    hover.value = null; snapHit.value = false; hoverPointKey.value = null
    // 连续绘制：留在原地接着画，刚画的闪一下
    if (wallPen.options.continuous[dSet[dKind.value]]) { map.clearSelection(); blink(pts); return }
    setDrawMode('select')
    selectFeature(key)
    if (!matchMedia('(pointer: coarse)').matches) born.value = key
  }
  /** [取消本笔] / 第 1 次 Esc：静默清掉未闭合的点，留在工具里。 */
  const cancelStroke = (): void => { dRedo.value = [...dRedo.value, ...[...dPts.value].reverse()]; dPts.value = []; wallPen.note.value = '' } // 按重做能一点点找回来
  function popPoint(): void {
    const last = dPts.value[dPts.value.length - 1]
    if (!last) return
    dRedo.value = [...dRedo.value, last]
    dPts.value = dPts.value.slice(0, -1)
  }
  function redoPoint(): void {
    const p = dRedo.value[dRedo.value.length - 1]
    if (!p) return
    dRedo.value = dRedo.value.slice(0, -1)
    dPts.value = [...dPts.value, p]
  }
  /** 撤销 / 重做后，右栏选中的要素要是已经不在了就取消选中。 */
  function dropStaleSelection(): void {
    const s = map.selected
    if (s && s.kind !== 'party' && s.id.includes('/') && !map.featureAt(s.id)) map.clearSelection()
  }
  /** 落笔中 = 撤 / 重做刚落的顶点；空闲 = 撤 / 重做已完成的一笔、改类型 / 外观、删除、拖动（顶栏、下栏、轻提示、Ctrl+Z 四路同一套）。 */
  /** 写入后：这个对象的键换了（独立落点被分离成副本）= 手里的选中键跟着换；有要告诉用户的话（分离了副本、位置可能对不上）就提示。 */
  function follow(r: WriteResult): void {
    const layerOf = (k: string): string => k.slice(0, Math.max(0, k.indexOf('/')))
    const cur = sel.value
    if (r.key && cur && layerOf(r.key) !== layerOf(cur) && r.key.slice(layerOf(r.key).length) === cur.slice(layerOf(cur).length)) sel.value = r.key
    for (const n of r.notes) toast.push('info', n)
  }
  const rekeyed = (pairs: ReadonlyArray<[string, string]>): void => { if (sel.value && pairs.length) { let v = sel.value; for (const [a, b] of pairs) v = v.split(a).join(b); sel.value = v } }
  async function undoDrawing(): Promise<void> { try { rekeyed((await map.undoDraw()).rekeyed) } catch (e) { toast.push('error', e instanceof Error ? e.message : String(e)) } }
  async function redoDrawing(): Promise<void> { try { rekeyed((await map.redoDraw()).rekeyed) } catch (e) { toast.push('error', e instanceof Error ? e.message : String(e)) } }
  async function undoStep(): Promise<void> { if (dPts.value.length) popPoint(); else { dRedo.value = []; await undoDrawing(); dropStaleSelection() } }
  async function redoStep(): Promise<void> { if (dRedo.value.length) redoPoint(); else if (!dPts.value.length) { await redoDrawing(); dropStaleSelection() } }
  const canUndo = computed(() => dPts.value.length > 0 || map.drawHistory.past.length > 0)
  const canRedo = computed(() => dRedo.value.length > 0 || (dPts.value.length === 0 && map.drawHistory.future.length > 0))

  // ── T2 [选择]：点中已有要素，拖移 / 拖顶点 / 改类型与外观 / 恢复原位 / 删除
  const sel = ref<string | null>(null)
  /** 选中的顶点（引用 join 成字符串；null = 没选顶点）。换了选中对象就清掉。 */
  const selVertex = ref<string | null>(null)
  /** 触屏：[框选]（单指拖 = 框选）/ [加选]（点 = 加选 / 减选）开关（设计 §4.2）；只在选择态的工作台出现，本机界面态。 */
  const boxMode = ref(false)
  const addMode = ref(false)
  watch(sel, () => { selVertex.value = null })
  const selInfo = computed(() => {
    const key = sel.value
    const h = key ? map.featureAt(key) : null
    if (!key || !h) return null
    const kind = kindOfGeometry(h.feature.geometry)
    return {
      key, kind, name: featureName(h.layer, h.feature) || '未命名', layerName: h.layer.name, moved: map.featureMoved(key), hasNote: noteRefs(h.feature.properties.note).length > 0,
      style: readFeatureStyle(h.feature.properties[FEATURE_STYLE_KEY]) ?? {},
      /** 没单独设过颜色时显示谁的：那一类的，没有就是这一层的。 */
      follow: followColor(h.layer, h.feature, colorMap(map.sceneLayers).get(h.layer.id) ?? PALETTE[0]!),
    }
  })
  watch(selInfo, (i) => { if (sel.value && !i) sel.value = null }) // 撤销 / 换图让它不在了
  /** [选择] 态点中一个图块：和选中要素一样（右栏进编辑态、画布出手柄）。 */
  const selectTile = (id: string): void => { if (active.value !== 'draw' || dMode.value !== 'select') return; sel.value = null; map.select('tile', id) }
  const selectFeature = (key: string | null): void => {
    if (active.value !== 'draw' || dMode.value !== 'select') return
    sel.value = key
    const h = key ? map.featureAt(key) : null
    if (key && h) map.select(selectKindOf(h.layer), key); else map.clearSelection() // 右栏跟着：[选择] 态选中 = 右栏直接进编辑态
  }
  // 右栏 / 附近列表 / 详情 [×] 改了选中：[选择] 态里底栏跟着（同一个选中，两个入口）
  watch(() => map.selected?.id ?? null, (id) => {
    if (active.value !== 'draw' || dMode.value !== 'select') return
    const what = id ? map.paneOf(map.selected) : null, key = what?.kind === 'feature' ? what.id : null
    if (sel.value !== key) sel.value = key
  })
  /** 底栏现在该摆哪一种几何的参数：画点 / 线 / 面 = 当前几何；[选择] = 选中对象的几何，没选中 = null（只有吸附和提示）。 */
  const benchKind = computed<DrawKind | null>(() => (dMode.value === 'select' ? selInfo.value?.kind ?? null : dKind.value))
  /** 认编号，不认现在选中的：取色器关掉时可能已经点了别的。 */
  function setSelStyle(k: string, patch: Partial<FeatureStyle>): void {
    try { follow(map.editFeatureProps(k, { [FEATURE_STYLE_KEY]: patch })) } catch (e) { toast.push('error', `没能改外观：${e instanceof Error ? e.message : String(e)}`) }
  }
  /** 选中的要素在图层自己的坐标 ↔ 场景像素的换算（拖动用）。 */
  function selFrame(key: string): { geometry: Geometry; toPx: (x: number, y: number) => [number, number]; fromPx: ((x: number, y: number) => [number, number]) | null } | null {
    const h = map.featureAt(key), b = map.base
    if (!h || !b || !h.feature.geometry) return null
    const toPx = toScenePx(b, h.layer)
    return toPx ? { geometry: h.feature.geometry, toPx, fromPx: fromScenePx(b, h.layer) } : null
  }
  function commitReshape(key: string, geometry: Geometry): void {
    try { follow(map.reshapeFeature(key, geometry)) } catch (e) { toast.push('error', `没能保存：${e instanceof Error ? e.message : String(e)}`) }
  }
  function restoreSelected(): void { const k = sel.value; if (k && selInfo.value?.moved) { try { follow(map.restoreFeatureAt(k)) } catch (e) { toast.push('error', `没能恢复：${e instanceof Error ? e.message : String(e)}`) } } }
  let delToast = 0
  const dropDeleteToast = (): void => { if (delToast) { toast.dismiss(delToast); delToast = 0 } }
  /** 没有笔记的立即删，6 秒轻提示带 [撤销]；上面有只放在这里的笔记才问要不要一起删（默认留下）。T2 选择态、右栏 [⋯]、平时按 Delete 三个入口同一规则（手画 / 导入一视同仁）。 */
  function deleteFeature(key: string): void {
    const h = map.featureAt(key)
    if (!h || map.readOnly) return
    const name = featureName(h.layer, h.feature) || '未命名'
    const hasNote = noteRefs(h.feature.properties.note).length > 0
    const held = map.heldOf({ kind: 'feature', layer: h.layer.id, feature: String(h.feature.id) })
    const heldNotes = held.map((x) => x.note).filter((id) => map.visibleById.has(id))
    const run = (withNotes: boolean): void => {
      const mark = map.undoMark()
      try { map.deleteFeatureAt(key, { withNotes }) } catch (e) { toast.push('error', `没能删除：${e instanceof Error ? e.message : String(e)}`); return }
      if (sel.value === key) sel.value = null
      dropDeleteToast()
      map.undoToast(deletedText(name, hasNote && !withNotes), mark, heldNotes.length && !withNotes ? { actions: [{ label: '看笔记', run: () => openNotesPage({ note: heldNotes[0]!, mode: 'folder' }) }] } : {})
    }
    // 上面什么笔记都没有的，不用数，当场删
    if (!held.length && !hasNote) { run(false); return }
    void deleteAsking([{ kind: 'feature', layer: h.layer.id, feature: String(h.feature.id) }], `删除「${name}」？`, run).catch((e: unknown) => toast.push('error', `没能删除：${e instanceof Error ? e.message : String(e)}`))
  }
  /** 删掉选中的一批：一次提交、一步撤销；写失败整批不动、红字写原因。 */
  async function deleteMulti(): Promise<void> {
    const n = map.multi.length
    if (map.readOnly || n < 2) return
    if (map.multi.some((x) => x.kind === 'wall')) { // 一批墙走墙自己的删法；混着选的不给删
      if (map.multi.every((x) => x.kind === 'wall')) await useWallSelect().remove()
      return
    }
    const scene = map.current?._id ?? '', refs = map.multi.map((m): TargetRef => (m.kind === 'tile' ? { kind: 'embedded', scene, field: 'tiles', id: m.id } : { kind: 'feature', layer: m.id.slice(0, m.id.indexOf('/')), feature: m.id.slice(m.id.indexOf('/') + 1) }))
    const run = async (withNotes: boolean): Promise<void> => {
      const mark = map.undoMark()
      try { await map.batchDelete({ withNotes }) } catch (e) { toast.push('error', `没能删除：${e instanceof Error ? e.message : String(e)}`); return }
      dropDeleteToast()
      map.undoToast(`已删除 ${n} 个`, mark)
    }
    await deleteAsking(refs, `删除 ${n} 个？`, run).catch((e: unknown) => toast.push('error', `没能删除：${e instanceof Error ? e.message : String(e)}`))
  }
  /** 进入「画图 · 选择」并选中这个对象、居中到它（设计 §4.1：右栏 [编辑]、左栏 [⋯] → 编辑、画图里点中，同一个入口）。 */
  function editObject(key: string): void {
    const h = map.featureAt(key)
    if (!h || map.readOnly) return
    if (active.value !== 'draw') select('draw')
    if (active.value !== 'draw') return // 没进去（被半成品检查拦下）：什么都不动
    setDrawMode('select')
    selectFeature(key)
    const p = map.featurePoint(key)
    if (p) map.focusOn(p)
  }
  /** 进入「画图 · 选择」并选中这段墙（右栏 [在图上编辑]、左栏行 [⋯]）：本层的墙全部画出来。 */
  function editWall(id: string): void {
    if (map.readOnly) return
    if (active.value !== 'draw') select('draw')
    if (active.value !== 'draw') return
    setDrawMode('select')
    wallsStay.value = true
    useWallSelect().select(id)
  }
  /** 进入「画图 · 选择」并选中这盏灯（右栏 [在图上编辑]）。 */
  function editLight(id: string): void {
    if (map.readOnly) return
    if (active.value !== 'draw') select('draw')
    if (active.value !== 'draw') return
    setDrawMode('select')
    map.clearMulti(); map.openSceneObject('lights', id)
  }
  /** 进入「画图 · 选择」并选中这件图块（左栏图块行 [⋯] → 编辑 / 再用 / 删除）。 */
  function editTile(id: string): void {
    if (map.readOnly) return
    if (active.value !== 'draw') select('draw')
    if (active.value !== 'draw') return
    setDrawMode('select')
    selectTile(id)
  }
  /** 同图复制选中的对象（[⋯] 复制、Ctrl/⌘+D）：一次写入、一步撤销；新对象被选中。 */
  function duplicateFeatures(keys: readonly string[]): void {
    if (map.readOnly) return
    try {
      const mark = map.undoMark()
      const r = map.duplicate(keys.map((id) => ({ kind: 'feature' as const, id })))
      for (const n of r.notes) toast.push('info', n)
      const first = r.keys[0] ? map.featureAt(r.keys[0]) : null
      if (r.keys.length === 1 && first) { if (active.value === 'draw' && dMode.value === 'select') selectFeature(r.keys[0]!); else map.select(selectKindOf(first.layer), r.keys[0]!) } else map.setMulti(r.keys.map((id) => ({ kind: 'feature' as const, id })))
      map.undoToast(r.keys.length === 1 ? '已复制' : `已复制 ${r.keys.length} 个`, mark)
    } catch (e) { toast.push('error', `没能复制：${e instanceof Error ? e.message : String(e)}`) }
  }
  function deleteSelected(): void { if (sel.value) deleteFeature(sel.value) }
  /** 删选中的顶点：线 ≥2 点、面（含洞）≥3 点；不够就写灰字原因，不改。和拖动一样是一次写入、一步撤销。 */
  function deleteVertex(): void {
    const key = sel.value, v = selVertex.value
    const f = key ? selFrame(key) : null
    if (!key || v === null || !f || !f.fromPx) return
    const r = withoutVertex(f.geometry, v === '' ? [] : v.split(',').map(Number))
    if ('refused' in r) { toast.push('info', r.refused); return }
    selVertex.value = null
    commitReshape(key, r.geometry)
  }

  // ── T4 网格校准（零步骤：L 型标尺 + 精密导轨 + 预览网格 + 1 行底栏；设计 D03 T4 / D03-M3 第 5 条）
  // ── T4 网格（状态和动作在 grid-tool.ts）
  const gt = useGridTool({
    active: () => active.value === 'grid',
    narrow: () => env.narrow,
    focus: (box, cell, pad) => { const b = bridge.value; if (b && !b.enlarge(cell, ENTER_MIN_CELL, ENTER_CELL, box, pad)) b.reveal(box, pad) },
    fold: (v) => { benchFolded.grid = v },
    exit: () => forceExit(),
  })

  // ───────── 零弹窗退出与 2 秒轻提示（设计 D03 铁律 5、D03-M3 第 6 条） ─────────
  /** 未闭合的画线 / 面点 = 'stroke'；网格校准有未应用的改动 = 'grid'；其余没有半成品（测距不写存档，不提示）。 */
  const pendingKind = computed<'stroke' | 'grid' | null>(() => (strokeN.value > 0 ? 'stroke' : active.value === 'grid' && gt.touched.value ? 'grid' : null))
  const notice = (msg: string): void => { toast.push('info', msg, { ms: 2000 }) }
  /** 被动丢弃（换工具 / 切图 / 点 [放置] / 切导航页）：直接退出，有半成品只闪一条 2 秒轻提示，不挡操作。 */
  function leavePassive(): void {
    if (settle(leavePassive)) return
    const k = pendingKind.value
    forceExit()
    if (k === 'stroke') notice(DROP_STROKE); else if (k === 'grid') notice(DROP_GRID)
  }

  // ───────── 进入 / 退出 ─────────
  function clearAll(): void {
    clearMeasure(); useTemplateTool().clearDraft(); wallPen.clear(); wallsStay.value = false; dPts.value = []; dRedo.value = []; sel.value = null; customOpen.value = false; freshTypes.point = []; freshTypes.line = []; freshTypes.area = []; snapHit.value = false; hoverPointKey.value = null; spaceDown.value = false
    if (active.value === 'grid') gt.leave()
  }
  function forceExit(): void {
    if (!active.value) return
    clearAll()
    dropDeleteToast()
    active.value = null
    if (map.local) map.local.ui.tool = null
    map.toolGate = null
  }
  function enter(t: ToolId): void {
    if (!availability(t).ok || !map.local) return
    if (map.local.ui.picking) map.stopPicking() // 放置位置与工具互斥
    clearAll()
    active.value = t
    map.local.ui.tool = t
    map.toolGate = gate
    if (t === 'grid') gt.enter()
  }
  /** 药丸 / 快捷键 / 左下比例胶囊进工具；已在别的工具里就直接换（半成品被动丢弃，闪轻提示）。 */
  function select(t: ToolId): void {
    if (active.value === t || !availability(t).ok) return
    if (settle(() => select(t))) return
    const k = pendingKind.value
    if (active.value) { clearAll(); dropDeleteToast(); active.value = null }
    enter(t)
    if (k === 'stroke') notice(DROP_STROKE); else if (k === 'grid') notice(DROP_GRID)
  }
  /** [← 退出]：画图落笔中的半成品被动丢弃（闪轻提示）；网格校准 = 静默还原退出；其余直接退。 */
  function exit(): void {
    if (settle(exit)) return
    const k = pendingKind.value
    forceExit()
    if (k === 'stroke') notice(DROP_STROKE)
  }
  /** store 在切图 / 换层 / 放位置前问我（设计 D03-M3 第 9 条）：一律放行，我先把该清的清掉。 */
  function gate(run: () => void, kind: GateKind): boolean {
    const t = active.value
    if (!t) return true
    // 墙描到一半要换图换层：先在原处写成，再切过去
    if (settle(run)) return false
    if (kind !== 'level') { leavePassive(); return true }
    if (t === 'grid') { gt.stopAuto(); return true } // T4：同图切楼层保持校准，预览网格叠到新楼层；在找的格线停掉
    if (t === 'measure') { clearMeasure(); useTemplateTool().clearDraft(); return true }
    sel.value = null
    if (strokeN.value > 0) { dPts.value = []; dRedo.value = []; notice(DROP_STROKE) }
    return true
  }
  /** 其他原因换了图（例如切战役）：工具不跟过去，半成品随旧图丢掉。 */
  watch(() => map.current?._id, () => { if (active.value) leavePassive() })
  // 换层时底图要重新读，短暂「加载中」不算不可用，不能把工具踢出去
  watch(() => (active.value && env.phase !== 'loading' ? availability(active.value) : null), (a) => { if (a && !a.ok) leavePassive() })

  // ───────── 快捷键（D03-M3 第 8 条） ─────────
  const typing = (e: KeyboardEvent): boolean => {
    for (const el of e.composedPath()) {
      if (!(el instanceof HTMLElement)) continue
      if (el.classList.contains('mn-shell') || el.classList.contains('trpg-window')) break // 地图页以外（整个助手窗口自己的 role=dialog、侧栏按钮）不算输入态
      const tag = el.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) return true
      const role = el.getAttribute('role')
      // 下拉的触发钮平时也是 combobox：只有展开着才算在操作菜单（选完类型后 Ctrl+Z / Delete 等热键要照常生效）
      if (role === 'menu' || role === 'listbox' || role === 'dialog' || (role === 'combobox' && el.getAttribute('aria-expanded') === 'true')) return true
    }
    return false
  }
  function onKeyUp(e: KeyboardEvent): void { if (e.code === 'Space') spaceDown.value = false }
  /** 平时（没开任何工具）的键：Esc 阶梯（放置 → 取消选中）、Delete 删选中的对象（只读 / 没选中 = 不响应不提示）、Ctrl+Z 撤销最近一次（改名 / 改类型 / 删除 / 队伍移动清除）。 */
  function dailyKey(e: KeyboardEvent, k: string, mod: boolean): boolean {
    if (k === 'Escape') {
      if (map.local?.ui.picking) { map.stopPicking(); return true }
      if (dimPins()) return true
      if (map.selected) { map.clearSelection(); return true }
      return false
    }
    if (k === 'Delete' && !mod) {
      const s = map.selected
      if (!s || s.kind === 'party' || !s.id.includes('/') || !map.featureAt(s.id) || map.readOnly) return false
      deleteFeature(s.id)
      return true
    }
    if (mod && k.toLowerCase() === 'z') {
      if (e.shiftKey) { if (map.drawHistory.future.length) { void redoDrawing().then(dropStaleSelection); return true } return false }
      const wf = useActionWorkflowStore()
      const lastDrawAt = (map.drawHistory.past.at(-1) as { at?: number } | undefined)?.at ?? 0
      const jointAt = wf.lastJointUndoAt ?? 0
      // 按时间序：迷踪步后画的墙先撤墙，再按撤联合行动（法术位与位置齐撤）；没记录 draw.at 时若存在待撤联合行动且画图步为空则撤联合行动
      if (jointAt && (!map.drawHistory.past.length || jointAt > lastDrawAt)) {
        void wf.undoLastJoint().then(dropStaleSelection)
        return true
      }
      if (map.drawHistory.past.length) { void map.undoDraw().then(dropStaleSelection); return true }
      return false
    }
    if (mod && k.toLowerCase() === 'y' && map.drawHistory.future.length) { void redoDrawing().then(dropStaleSelection); return true }
    return false
  }
  /** 返回 true = 我处理了（调用方不必再管）。 */
  function onKey(e: KeyboardEvent): boolean {
    if (e.defaultPrevented || modal.isOpen || typing(e)) return false
    const k = e.key
    const actPick = useActionMapPickStore()
    if (actPick.on && k === 'Escape' && !e.isComposing && e.keyCode !== 229) {
      actPick.cancel()
      resumeActionWorkflow()
      return true
    }
    // 正在挑东西：图上原来选中的还在，键盘不能再管它（Delete 会把给它挑的那个删掉）。只认 Esc：先关叠选卡，再取消挑
    if (pick.onMap) {
      if (k !== 'Escape' || e.isComposing || e.keyCode === 229) return false
      if (map.overlapCard) map.closeOverlap(); else pick.cancel()
      return true
    }
    const mod = e.ctrlKey || e.metaKey
    // 选了一批（≥2）：Esc 先取消选择，Delete / Backspace 一次删掉所选（一步撤销、6 秒提示条）
    if (map.multi.length >= 2 && !mod && !e.altKey && (k === 'Escape' || k === 'Delete' || k === 'Backspace')) {
      if (k === 'Escape') { map.clearMulti(); return true }
      if (!map.readOnly) { void deleteMulti(); return true }
      return false
    }
    const t = active.value
    if (!t && walkKey(e)) return true
    if (!mod && !e.altKey) {
      const low = k.length === 1 ? k.toLowerCase() : ''
      const hot = low ? ({ m: 'measure', d: 'draw', g: 'grid', f: 'fog' } as Record<string, ToolId>)[low] : undefined
      if (hot) {
        if (!visibleTools.value.some((x) => x.id === hot) || !availability(hot).ok) return false
        if (t === hot) exit(); else select(hot)
        return true
      }
      if (low === 'w') { // W = 画墙（线 · 战术 · 上次那种），再按退出；选着棋子、没开工具时 W 仍是往上走
        if (!visibleTools.value.some((x) => x.id === 'draw') || !availability('draw').ok) return false
        if (t === 'draw' && dMode.value === 'line' && wallPreset.value) exit(); else startWalls()
        return true
      }
      if (low === 'v' && t === 'draw') { setDrawMode('select'); return true }
      if (low === 't' && t === 'draw' && !map.readOnly) { setDrawMode('tile'); return true }
    }
    if (!t) return dailyKey(e, k, mod)
    if (t === 'draw' && useTileTools().onKey(e)) return true // 图块：Delete、[ ]、Ctrl+D、方向键
    if (t === 'draw' && dMode.value === 'select' && useStairTool().doc && (k === 'Delete' || k === 'Backspace')) { void useStairTool().remove(); return true }
    if (t === 'draw' && dMode.value === 'select' && useLightTool().selectedZone && (k === 'Delete' || k === 'Backspace')) { void useLightTool().removeZone(); return true }
    if (t === 'draw' && dMode.value === 'select' && useLightTool().selectedId && (k === 'Delete' || k === 'Backspace')) { void useLightTool().remove(); return true }
    if (t === 'draw' && dMode.value === 'select' && useWallSelect().ids.length) { // 选中的墙
      const walls = useWallSelect()
      if (mod && !e.shiftKey && k.toLowerCase() === 'd') { e.preventDefault(); void walls.copy(); return true }
      if (k === 'Delete' || k === 'Backspace') { void walls.remove(); return true }
      if (k === 'Escape') { walls.select(null); return true }
    }
    if (t === 'draw' && dMode.value === 'select' && mod && !e.shiftKey && k.toLowerCase() === 'd') { // 复制选中的要素（一批也行）：原地偏移一格或 20 像素
      e.preventDefault()
      const keys = map.multi.length >= 2 ? map.multi.filter((x) => x.kind === 'feature').map((x) => x.id) : sel.value ? [sel.value] : []
      if (keys.length) duplicateFeatures(keys)
      return true
    }
    if (e.code === 'Space' && !mod) { spaceDown.value = true; return true }
    if (k === 'Escape') { // 阶梯：自定义类型输入 → 落笔中取消本笔 → 退出（在图上编辑时和 [完成] 一样，东西还选着）；T4 直接放弃预览退出
      if (customOpen.value) { customOpen.value = false; return true }
      if (t === 'draw' && (dMode.value === 'tile' || dMode.value === 'light')) { setDrawMode('select'); return true } // 取消预摆
      if (t === 'draw' && strokeN.value) cancelStroke()
      else if (t === 'draw' && selVertex.value !== null && selInfo.value?.kind !== 'point') selVertex.value = null // 线、面挑着一个顶点：先放开它
      else if (t === 'measure' && useTemplateTool().isShape && useTemplateTool().draft) useTemplateTool().clearDraft()
      else if (t === 'measure' && mPts.value.length) clearMeasure() // 打点中 → 取消这条线；定格后 → 清掉；待测 → 退出工具
      else forceExit()
      return true
    }
    if (k === 'Enter') {
      if (t === 'measure' && mPending.value) { finishMeasure(); return true }
      if (t === 'draw' && strokeN.value) { finishStroke(); return true }
      if (t === 'grid') { if (gt.canApply.value) void gt.apply(); return true }
      return false
    }
    if (k === 'Backspace' || k === 'Delete') {
      if (t === 'measure' && k === 'Backspace' && mPending.value) { measureUndo(); return true }
      if (t === 'draw' && strokeN.value && k === 'Backspace') { popPoint(); return true }
      if (t === 'draw' && dMode.value === 'select' && sel.value) { if (selVertex.value !== null) deleteVertex(); else deleteSelected(); return true }
      return k === 'Backspace' // 工具在用时 Backspace 归工具：没有可撤的点也吞掉（WebKit 里它会触发浏览器「后退」，把整个插件页卸掉）
    }
    if (mod && k.toLowerCase() === 'z') {
      const redo = e.shiftKey
      if (t === 'draw') { void (redo ? redoStep() : undoStep()); return true }
      if (t === 'measure') { if (useTemplateTool().isShape) void (redo ? redoStep() : undoStep()); else if (redo) measureRedo(); else measureUndo(); return true }
      if (redo) gt.redo(); else gt.undo() // T4：只退校准这几步，不动背后画的东西
      return true
    }
    if (mod && k.toLowerCase() === 'y') {
      if (t === 'grid') { gt.redo(); return true }
      if (t === 'draw') { void redoStep(); return true }
      if (t === 'measure') { if (useTemplateTool().isShape) void redoStep(); else measureRedo(); return true }
      return false
    }
    if (t === 'grid' && !mod && gt.key(k, e.code, e.shiftKey, e.altKey)) return true
    return false
  }

  /** 点地图放置队伍中（M4 第 3 条：放置也是一种工具激活态，药丸原位换成放置条）。 */
  const placing = computed(() => !!map.local?.ui.picking)
  /** 工具激活时队伍锁定（可见不可拖）；M4 的队伍图章据此半透明并忽略拖动。 */
  const partyLocked = computed(() => !!active.value)
  const setEnv = (v: Partial<typeof env>): void => { Object.assign(env, v) }
  const registerBridge = (b: CanvasBridge | null): void => { bridge.value = b ? markRaw(b) : null }

  return {
    env, setEnv, bridge, registerBridge, availability, sets, activeSet, visibleTools, chooseSet, active, spaceDown, viewTick, benchFolded, benchOpen, toggleBench, partyLocked,
    mPts, mDone, hover, mLive, mText, mSnap, mSnapEff, mPending, mSegs, canMeasureUndo, canMeasureRedo, setMeasureSnap, clearMeasure, measureHover, measureClick, measureBegin, measureDragEnd, measureUndo, measureRedo, finishMeasure,
    dMode, dKind, born, dragging, hoverPointKey, pickExistingPoint, benchKind, dType, dStyle, customOpen, drawnFound, customTypes, typeNames, dSet, setTypes, setType, setTypeSet, wallPen, wallPreset, dShape, freeDraw, showWalls, penPoint, drawFreehand, openingGhost, pointer, doorDrag, dragDraw, dragOpening, wallNote, canFinishStroke, flash, setStyle, penLook, penRecent, penFollow, setPenIcon, usePenIcon, openCustom, closeCustom, addDrawType, setSelStyle, snapOn, snapAvail, snapFor, snapHit, dPts, strokeN, toggleSnap, setSnap, setDrawMode, drawClick, finishStroke, cancelStroke, popPoint, undoStep, redoStep, canUndo, canRedo, snapped,
    sel, selVertex, boxMode, addMode, deleteMulti, editObject, editWall, editLight, editTile, duplicateFeatures, deleteVertex, selInfo, selectTile, selectFeature, selFrame, commitReshape, restoreSelected, deleteSelected, deleteFeature, placing,
    grid: gt, calib: gt.calib, calibText: gt.calibText, hexText: gt.hexText, calibErrors: gt.errors, calibTouched: gt.touched, canApply: gt.canApply, preview: gt.preview, previewStyle: gt.previewStyle, lineColorId: gt.lineColorId, moreOpen: gt.moreOpen, img: gt.img, filenameGrid: gt.filenameGrid, gridShown: gt.gridShown, setGridShown: gt.setGridShown, setCalibField: gt.setCalibField, setCalib: gt.setCalib, dragAnchor: gt.dragAnchor, setLineColor: gt.setLineColor, cycleLineColor: gt.cycleLineColor, toggleMore: gt.toggleMore, resetCalib: gt.reset, applyFilenameGrid: gt.applyFilenameGrid, applyCalib: gt.apply,
    pendingKind, select, exit, forceExit, onKey, onKeyUp,
  }
})
