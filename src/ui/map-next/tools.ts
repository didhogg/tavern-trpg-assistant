// 地图工具中枢（设计 D02 / D03 / D03-M3）：当前工具、三个工具的内存状态、零弹窗退出与 2 秒轻提示、快捷键、可用性。
// 只管状态与动作；画布上怎么画在 tool-canvas.ts，药丸 / 工作台是组件。队伍锁拖：工具激活 = map.local.ui.tool 非空，store 的 movePosition 直接拒绝。
import type { Geometry } from 'geojson'
import { defineStore } from 'pinia'
import { computed, markRaw, reactive, ref, shallowRef, watch } from 'vue'
import { fromScenePx, toScenePx } from '../../core/map/base'
import { noteRefs } from '../../core/map/journal'
import { readPointIcon, type PointIcon } from '../../core/map/point-icon'
import type { WriteResult } from '../../core/map/write-result'
import { FEATURE_STYLE_KEY, categoryName, featureCategory, featureName, readFeatureStyle, selectKindOf, typeList, type FeatureStyle, type LayerKind } from '../../core/map/layers'
import { parseGridFromFilename, snapToGrid, type FilenameGrid, type Pt } from '../../core/map/grid'
import { sourcesOn } from '../../core/map/sources/records'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { usePickStore } from '../../stores/pick'
import { useToastStore } from '../../stores/toast'
import { clearGridChoice, gridChoice, setGridChoice, setToolPrefs, toolPrefs } from './local-prefs'
import { DROP_GRID, DROP_STROKE, SNAP_NEED_GRID, TOOL_DATA_DRAW, TOOL_DATA_GRID, TOOL_HEX_GRID, TOOL_NO_BASE, TOOL_RO_DRAW, TOOL_RO_GRID, TOOL_UNSUPPORTED, deletedText } from './texts'
import { withoutVertex } from './tool-select'
import { DRAW_TYPES, canFinish, cleanTypeName, defaultName, defaultStyle, kindOfGeometry, layerOfType, nearStart, snapDraw, toGeometry, typePrefix, usedCustomTypes, type DrawKind, type DrawMode } from './tool-draw'
import { followColor } from '../../core/map/layer-draw'
import { colorMap, PALETTE } from './vector'
import { REVEAL_PAD, calibRevealBox, initialCalib, lineColor, moveAnchor, nextLineColor, nudge, previewSpec, sameCalib, textOf, toPatch, validate, withField, withFilenameGrid, type Calib, type CalibText, type Img, type LineColor, type View } from './tool-calibrate'
import { measureText } from './tool-measure'
import { allSets, setById, toolDef, type ToolDef, type ToolId } from './tool-sets'
import type { Hit } from './canvas/hits'
import { dimPins } from './lit-pins'
import { useTileTools } from './tile-tools'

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
  const hexGrid = computed(() => (map.grid?.type ?? 0) >= 2)
  function availability(t: ToolId): Avail {
    const no = (reason: string): Avail => ({ ok: false, reason })
    if (pick.onMap) return no('正在挑东西，先收尾或取消')
    if (env.mode !== 'base') return no(TOOL_NO_BASE)
    if (env.phase === 'unsupported' && !env.hasVector) return no(TOOL_UNSUPPORTED)
    if (t === 'measure') return env.viewportReady ? { ok: true, reason: '' } : no(TOOL_NO_BASE)
    if (map.readOnly) return no(t === 'draw' ? TOOL_RO_DRAW : TOOL_RO_GRID)
    if (!imageReady.value) return no(t === 'draw' ? TOOL_DATA_DRAW : TOOL_DATA_GRID)
    if (t === 'grid' && hexGrid.value) return no(TOOL_HEX_GRID)
    return { ok: true, reason: '' }
  }

  // ───────── 工具集 ─────────
  const sets = computed(() => allSets(toolPrefs))
  const activeSet = computed(() => setById(toolPrefs, toolPrefs.activeToolSetId))
  const visibleTools = computed<ToolDef[]>(() => activeSet.value.tools.map(toolDef))
  const chooseSet = (id: string): void => { if (sets.value.some((s) => s.id === id)) setToolPrefs({ ...toolPrefs, activeToolSetId: id }) }

  // ───────── 当前工具 ─────────
  const active = ref<ToolId | null>(null)
  const spaceDown = ref(false)
  /** 视口变了（缩放 / 平移）的计数：画布上依赖屏幕尺寸的标注（分段名牌、命名条）据此重算。 */
  const viewTick = ref(0)
  const benchFolded = reactive<Record<ToolId, boolean>>({ measure: true, draw: false, grid: false })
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
  const snapAvail = computed(() => !!gridOn.value && gridOn.value.type === 1)
  const mSnapEff = computed<MSnap>(() => (snapAvail.value ? mSnap.value : 'free'))
  function setMeasureSnap(v: MSnap): void { if (v !== 'free' && !snapAvail.value) { toast.push('info', SNAP_NEED_GRID); return } mSnap.value = v }
  function mSnapPt(p: Pt): Pt { const g = gridOn.value; return mSnapEff.value === 'free' || !g || g.type !== 1 ? p : snapToGrid(g, p, mSnapEff.value) }
  const mLive = computed<Pt[]>(() => (!mDone.value && hover.value && mPts.value.length ? [...mPts.value, hover.value] : mPts.value))
  const mText = computed(() => measureText(mLive.value, gridOn.value, sceneW.value, mDist.value))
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
  const dType = reactive<Record<DrawKind, string>>({ point: DRAW_TYPES.point[0]!.name, line: DRAW_TYPES.line[0]!.name, area: DRAW_TYPES.area[0]!.name })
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
  /** [＋ 自定义…] 的输入框开在哪（画笔底栏 / 选择态的类型下拉旁）。 */
  const customOpen = ref<'draw' | 'select' | null>(null)
  const snapPref = ref(true)
  const dPts = ref<Pt[]>([])
  const dRedo = ref<Pt[]>([])
  const snapHit = ref(false)
  /** 「点」落笔态下鼠标正压在哪个已有的点上（有 = 不显示落笔预览、光标手型、该点轻微放大；点下去 = 选中它而不是再新建）。 */
  const hoverPointKey = ref<string | null>(null)
  const snapOn = computed(() => snapPref.value && snapAvail.value)
  const strokeN = computed(() => (active.value === 'draw' && dMode.value !== 'select' && dMode.value !== 'tile' && dKind.value !== 'point' ? dPts.value.length : 0))
  /** 本图手画图层里已有的要素（几何 + 类型名）：自建类型药丸的来源。 */
  const drawnFound = computed(() => {
    const s = map.current
    if (!s) return []
    return map.allLayers.filter((l) => l.scene === s._id && l.origin?.type === 'drawn').flatMap((l) => l.features.map((f) => ({ kind: kindOfGeometry(f.geometry), category: featureCategory(l, f) })))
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
  function setDrawMode(m: DrawMode): void {
    if (dMode.value === m) return
    if (strokeN.value > 0) notice(DROP_STROKE)
    dPts.value = []; dRedo.value = []; sel.value = null; customOpen.value = null
    dMode.value = m
    if (m !== 'select' && m !== 'tile') dKind.value = m
  }
  const setType = (kind: DrawKind, name: string): void => { if (typeNames(kind).includes(name)) dType[kind] = name }
  const setStyle = (kind: DrawKind, patch: Partial<FeatureStyle>): void => { Object.assign(dStyle[kind], patch) }
  const openCustom = (scope: 'draw' | 'select'): void => { customOpen.value = scope }
  const closeCustom = (): void => { customOpen.value = null }
  /** 建一个自建类型：返回类型名（重名 = 直接用已有的；不合格 = null）。画笔里建 = 立刻选中它。 */
  function createType(kind: DrawKind, raw: string): string | null {
    const name = cleanTypeName(raw)
    if (!name) return null
    if (!typeNames(kind).includes(name)) freshTypes[kind] = [...freshTypes[kind], name]
    customOpen.value = null
    return name
  }
  function addDrawType(raw: string): void { const n = createType(dKind.value, raw); if (n) dType[dKind.value] = n }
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
  /** 落点 / 落笔：raw = 场景像素；toFirst = 起点到指针的屏幕距离（面闭合环判断）；alt = 临时自由落点。 */
  function drawClick(raw: Pt, o: { alt: boolean; touch: boolean; toFirst: number | null }): void {
    if (dMode.value === 'select' || dMode.value === 'tile') return
    const p = snapped(raw, o.alt)
    if (dKind.value === 'point') { finished(write('point', [p])); return }
    if (dKind.value === 'area' && dPts.value.length >= 3 && o.toFirst !== null && nearStart(o.toFirst, o.touch)) { finishStroke(); return }
    dRedo.value = []
    dPts.value = [...dPts.value, p]
  }
  /** 落笔写进去的外观：整份当前画笔外观（点带图标 = 位置和图标同一次写入）。 */
  const styleOf = (kind: DrawKind): FeatureStyle => { const st = JSON.parse(JSON.stringify(dStyle[kind])) as FeatureStyle; if (!st.icon) delete st.icon; return st } // 纯数据副本（响应式代理不能 structuredClone）
  /** 落盘：默认名「新{类型名} N」，类型名与外观一起写进去；落完自动选中（右栏详情 M4 接通），画布上不弹任何东西。 */
  function write(kind: DrawKind, pts: Pt[]): string | null {
    const type = dType[kind], cat = layerOfType(kind, type)
    try {
      const key = map.drawFeature(cat, toGeometry(kind, pts), { name: defaultName(typePrefix(type), namesIn(cat)), category: type, [FEATURE_STYLE_KEY]: styleOf(kind) })
      map.select(cat, key)
      return key
    } catch (e) { toast.push('error', `没能保存：${e instanceof Error ? e.message : String(e)}`); return null }
  }
  function finishStroke(): void {
    const kind = dKind.value
    if (kind === 'point' || dMode.value === 'select' || dMode.value === 'tile' || !canFinish(kind, dPts.value.length)) return
    const key = write(kind, dPts.value)
    dPts.value = []; dRedo.value = []
    finished(key)
  }
  /** 画完一个要素（点 / 线 / 面一视同仁）：自动切到 [选择] 并选中刚画好的这一个，顶栏 / 下栏 / 右栏和在 [选择] 里点它完全一样。 */
  function finished(key: string | null): void {
    if (!key) return
    hover.value = null; snapHit.value = false; hoverPointKey.value = null
    setDrawMode('select')
    selectFeature(key)
    if (!matchMedia('(pointer: coarse)').matches) born.value = key
  }
  /** [取消本笔] / 第 1 次 Esc：静默清掉未闭合的点，留在工具里。 */
  const cancelStroke = (): void => { dPts.value = []; dRedo.value = [] }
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
    const cat = featureCategory(h.layer, h.feature)
    return {
      key, kind, name: featureName(h.layer, h.feature) || '未命名', layerName: h.layer.name, moved: map.featureMoved(key), hasNote: noteRefs(h.feature.properties.note).length > 0,
      /** 这一层有类型字段才能改类型（导入的图层没有就不替它加）。 */
      typeEditable: !!h.layer.fields.category,
      typeName: cat ? categoryName(h.layer, cat) ?? cat : '',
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
    const key = id && id.includes('/') && map.featureAt(id) ? id : null
    if (sel.value !== key) sel.value = key
  })
  /** 选中的要素能选的类型名：这一层的全部类别，加画图常用的四种。 */
  const selTypeNames = computed<string[]>(() => {
    const i = selInfo.value
    if (!i || !i.kind) return []
    const h = map.featureAt(i.key)
    return h ? typeList(h.layer, DRAW_TYPES[i.kind].map((t) => t.name)).map((t) => t.name) : []
  })
  function setSelType(name: string): void {
    const k = sel.value
    if (!k || !selInfo.value?.typeEditable) return
    try { follow(map.editFeatureProps(k, { category: name })) } catch (e) { toast.push('error', `没能改类型：${e instanceof Error ? e.message : String(e)}`) }
  }
  function addSelType(raw: string): void { const i = selInfo.value; if (i?.kind) { const n = createType(i.kind, raw); if (n) setSelType(n) } }
  /** 底栏现在该摆哪一种几何的参数：画点 / 线 / 面 = 当前几何；[选择] = 选中对象的几何，没选中 = null（只有吸附和提示）。 */
  const benchKind = computed<DrawKind | null>(() => (dMode.value === 'select' ? selInfo.value?.kind ?? null : dKind.value))
  function setSelStyle(patch: Partial<FeatureStyle>): void {
    const k = sel.value
    if (!k) return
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
  /** 0 弹窗立即删，6 秒轻提示带 [撤销]；挂了笔记的，笔记留在笔记库。T2 选择态、右栏 [⋯]、平时按 Delete 三个入口同一规则（手画 / 导入一视同仁）。 */
  function deleteFeature(key: string): void {
    const h = map.featureAt(key)
    if (!h || map.readOnly) return
    const name = featureName(h.layer, h.feature) || '未命名'
    const hasNote = noteRefs(h.feature.properties.note).length > 0
    const heldNotes = map.heldOf({ kind: 'feature', layer: h.layer.id, feature: String(h.feature.id) }).map((x) => x.note).filter((id) => map.visibleById.has(id))
    const mark = map.undoMark()
    try { map.deleteFeatureAt(key) } catch (e) { toast.push('error', `没能删除：${e instanceof Error ? e.message : String(e)}`); return }
    if (sel.value === key) sel.value = null
    dropDeleteToast()
    map.undoToast(deletedText(name, hasNote), mark, heldNotes.length ? { actions: [{ label: '看笔记', run: () => map.spotNotes(heldNotes) }] } : {})
  }
  /** 删掉选中的一批：一次提交、一步撤销；写失败整批不动、红字写原因。 */
  async function deleteMulti(): Promise<void> {
    const n = map.multi.length
    if (map.readOnly || n < 2) return
    const mark = map.undoMark()
    try { await map.batchDelete() } catch (e) { toast.push('error', `没能删除：${e instanceof Error ? e.message : String(e)}`); return }
    dropDeleteToast()
    map.undoToast(`已删除 ${n} 个`, mark)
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
  const calib = ref<Calib | null>(null)
  const calib0 = ref<Calib | null>(null)
  const calibText = ref<CalibText | null>(null)
  /** 预览网格线色（校准会话内本机切换，进来默认橙红，不存档不进偏好）。 */
  const lineColorId = ref<LineColor>('orange')
  /** 底栏第 2 行（偏移 X/Y、[重置初始]）展开了没。 */
  const moreOpen = ref(false)
  const img = computed<Img>(() => ({ w: sceneW.value, h: map.current?.height ?? 0 }))
  const calibErrors = computed(() => (calibText.value ? validate(calibText.value) : {}))
  const calibTouched = computed(() => !!calib.value && !!calib0.value && !sameCalib(calib.value, calib0.value))
  /** [应用校准●]：未校准的图随时可点（首次标定）；已校准的图没改任何参数时灰禁（title「尚未修改参数」）。 */
  const canApply = computed(() => !!calib.value && (!map.gridOn || calibTouched.value) && Object.keys(calibErrors.value).length === 0)
  /** 预览网格（T4 里画布按它画线；退出后回到存档里的网格）。 */
  const preview = computed(() => (active.value === 'grid' && calib.value ? previewSpec(calib.value) : null))
  const previewStyle = computed(() => lineColor(lineColorId.value))
  const defaultShown = (): boolean => { const g = map.grid; return !!g && g.type !== 0 && (g.calibrated || g.visible) }
  const gridShown = computed(() => { const id = map.current?._id; return id ? (gridChoice[id] ?? defaultShown()) : false })
  let prevChoice: boolean | undefined
  let switchTouched = false
  function setGridShown(on: boolean): void { const id = map.current?._id; if (id) { switchTouched = true; setGridChoice(id, on) } }
  function setCalibField(key: keyof CalibText, raw: string): void {
    if (!calib.value || !calibText.value) return
    const next = { ...calibText.value, [key]: raw }
    calibText.value = next
    if (!validate(next)[key]) { calib.value = withField(calib.value, key, raw, img.value); calibText.value = { ...textOf(calib.value, img.value), [key]: raw } }
  }
  const setCalib = (c: Calib): void => { calib.value = c; calibText.value = textOf(c, img.value) }
  const dragAnchor = (dx: number, dy: number): void => { if (calib.value) setCalib(moveAnchor(calib.value, dx, dy)) }
  const setLineColor = (id: LineColor): void => { lineColorId.value = id }
  const cycleLineColor = (): void => { lineColorId.value = nextLineColor(lineColorId.value) }
  const toggleMore = (): void => { moreOpen.value = !moreOpen.value }
  /** [重置] / [重置初始]：回到刚进来时的数值，仍留在工具里。 */
  const resetCalib = (): void => { if (calib0.value) setCalib({ ...calib0.value }) }
  /** 底图原文件名里认出的规格（只在图未校准、还没动过参数时给；没有来源记录的图——手动新建等——不猜）。 */
  const filenameGrid = computed<(FilenameGrid & { fileName: string }) | null>(() => {
    const s = map.current, lv = map.level
    if (active.value !== 'grid' || !s || !lv || map.gridOn || calibTouched.value) return null
    const src = sourcesOn(map.mapSources, s._id, lv._id, 'base').find((x) => x.reader === 'image')
    if (!src || !img.value.w || !img.value.h) return null
    const g = parseGridFromFilename(src.name, img.value.w, img.value.h)
    return g ? { ...g, fileName: src.name } : null
  })
  function applyFilenameGrid(): void { const g = filenameGrid.value; if (g && calib.value) setCalib(withFilenameGrid(calib.value, g)) }
  async function applyCalib(): Promise<void> {
    if (!calib.value || !canApply.value || map.readOnly) return
    try {
      map.setGrid(toPatch(calib.value))
      await map.flushGrid()
    } catch (e) { toast.push('error', `没能应用：${e instanceof Error ? e.message : String(e)}`); return }
    calib0.value = { ...calib.value }
    toast.push('success', '已应用网格校准')
    forceExit()
  }
  function enterGrid(): void {
    const id = map.current?._id
    const init = initialCalib(img.value, map.grid)
    calib0.value = init
    setCalib({ ...init })
    // 标尺在地图左上角：不在视野（含安全边距）里就平移过去，只在进入工具这一次；等下栏工作台占好位、画布尺寸稳了再量
    const box = calibRevealBox(init, img.value)
    setTimeout(() => { if (active.value === 'grid') bridge.value?.reveal(box, REVEAL_PAD) }, 240)
    lineColorId.value = 'orange'; moreOpen.value = false
    switchTouched = false
    prevChoice = id ? gridChoice[id] : undefined
    if (id && !gridShown.value) setGridChoice(id, true) // 进入即预览：原来藏着也暂时显出来
  }
  function leaveGrid(): void {
    const id = map.current?._id
    if (id && !switchTouched) { if (prevChoice === undefined) clearGridChoice(id); else setGridChoice(id, prevChoice) }
    calib.value = null; calib0.value = null; calibText.value = null; moreOpen.value = false
  }

    // ───────── 零弹窗退出与 2 秒轻提示（设计 D03 铁律 5、D03-M3 第 6 条） ─────────
  /** 未闭合的画线 / 面点 = 'stroke'；网格校准有未应用的改动 = 'grid'；其余没有半成品（测距不写存档，不提示）。 */
  const pendingKind = computed<'stroke' | 'grid' | null>(() => (strokeN.value > 0 ? 'stroke' : active.value === 'grid' && calibTouched.value ? 'grid' : null))
  const notice = (msg: string): void => { toast.push('info', msg, { ms: 2000 }) }
  /** 被动丢弃（换工具 / 切图 / 点 [放置] / 切导航页）：直接退出，有半成品只闪一条 2 秒轻提示，不挡操作。 */
  function leavePassive(): void {
    const k = pendingKind.value
    forceExit()
    if (k === 'stroke') notice(DROP_STROKE); else if (k === 'grid') notice(DROP_GRID)
  }

  // ───────── 进入 / 退出 ─────────
  function clearAll(): void {
    clearMeasure(); dPts.value = []; dRedo.value = []; sel.value = null; customOpen.value = null; freshTypes.point = []; freshTypes.line = []; freshTypes.area = []; snapHit.value = false; hoverPointKey.value = null; spaceDown.value = false
    if (active.value === 'grid') leaveGrid()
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
    if (t === 'grid') enterGrid()
  }
  /** 药丸 / 快捷键 / 左下比例胶囊进工具；已在别的工具里就直接换（半成品被动丢弃，闪轻提示）。 */
  function select(t: ToolId): void {
    if (active.value === t || !availability(t).ok) return
    const k = pendingKind.value
    if (active.value) { clearAll(); dropDeleteToast(); active.value = null }
    enter(t)
    if (k === 'stroke') notice(DROP_STROKE); else if (k === 'grid') notice(DROP_GRID)
  }
  /** [← 退出]：画图落笔中的半成品被动丢弃（闪轻提示）；网格校准 = 静默还原退出；其余直接退。 */
  function exit(): void {
    const k = pendingKind.value
    forceExit()
    if (k === 'stroke') notice(DROP_STROKE)
  }
  /** store 在切图 / 换层 / 放位置前问我（设计 D03-M3 第 9 条）：一律放行，我先把该清的清掉。 */
  function gate(_run: () => void, kind: GateKind): boolean {
    const t = active.value
    if (!t) return true
    if (kind !== 'level') { leavePassive(); return true }
    if (t === 'grid') return true // T4：同图切楼层保持校准，预览网格叠到新楼层
    if (t === 'measure') { clearMeasure(); return true }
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
      const draw = map.drawHistory.past.length > 0, party = (map.local?.posHistory.length ?? 0) > 0
      if (draw && (lastOp.value === 'draw' || !party)) { void map.undoDraw().then(dropStaleSelection); return true }
      if (party) { try { map.undoPosition() } catch { /* 只读等拒绝：不响应 */ } return true }
      return false
    }
    if (mod && k.toLowerCase() === 'y' && map.drawHistory.future.length) { void redoDrawing().then(dropStaleSelection); return true }
    return false
  }
  /** 返回 true = 我处理了（调用方不必再管）。 */
  function onKey(e: KeyboardEvent): boolean {
    if (e.defaultPrevented || modal.isOpen || typing(e)) return false
    const k = e.key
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
    if (!mod && !e.altKey) {
      const low = k.length === 1 ? k.toLowerCase() : ''
      const hot = low ? ({ m: 'measure', d: 'draw', g: 'grid' } as Record<string, ToolId>)[low] : undefined
      if (hot) {
        if (!visibleTools.value.some((x) => x.id === hot) || !availability(hot).ok) return false
        if (t === hot) exit(); else select(hot)
        return true
      }
      if (low === 'v' && t === 'draw') { setDrawMode('select'); return true }
      if (low === 't' && t === 'draw' && !map.readOnly) { setDrawMode('tile'); return true }
    }
    if (!t) return dailyKey(e, k, mod)
    if (t === 'draw' && useTileTools().onKey(e)) return true // 图块：Delete、[ ]、Ctrl+D、方向键
    if (t === 'draw' && dMode.value === 'select' && mod && !e.shiftKey && k.toLowerCase() === 'd') { // 复制选中的要素（一批也行）：原地偏移一格或 20 像素
      e.preventDefault()
      const keys = map.multi.length >= 2 ? map.multi.filter((x) => x.kind === 'feature').map((x) => x.id) : sel.value ? [sel.value] : []
      if (keys.length) duplicateFeatures(keys)
      return true
    }
    if (e.code === 'Space' && !mod) { spaceDown.value = true; return true }
    if (k === 'Escape') { // 阶梯：自定义类型输入 → 落笔中取消本笔 / 取消选中 → 退出；T4 直接放弃预览退出
      if (customOpen.value) { customOpen.value = null; return true }
      if (t === 'draw' && dMode.value === 'tile') { setDrawMode('select'); return true } // 取消预摆
      if (t === 'draw' && dMode.value === 'select' && map.selected?.kind === 'tile') { map.clearSelection(); return true }
      if (t === 'draw' && strokeN.value) cancelStroke()
      else if (t === 'draw' && sel.value) { sel.value = null; map.clearSelection() }
      else if (t === 'measure' && mPts.value.length) clearMeasure() // 打点中 → 取消这条线；定格后 → 清掉；待测 → 退出工具
      else forceExit()
      return true
    }
    if (k === 'Enter') {
      if (t === 'measure' && mPending.value) { finishMeasure(); return true }
      if (t === 'draw' && strokeN.value) { finishStroke(); return true }
      if (t === 'grid') { if (canApply.value) void applyCalib(); return true }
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
      if (t === 'measure') { if (redo) measureRedo(); else measureUndo(); return true }
      return true // T4 忽略，防误撤背后的要素
    }
    if (mod && k.toLowerCase() === 'y') {
      if (t === 'draw') { void redoStep(); return true }
      if (t === 'measure') { measureRedo(); return true }
      return false
    }
    if (t === 'grid' && !mod && calib.value) {
      const next = nudge(calib.value, k, e.shiftKey)
      if (next) { setCalib(next); return true }
    }
    return false
  }

  /** 点地图放置队伍中（M4 第 3 条：放置也是一种工具激活态，药丸原位换成放置条）。 */
  const placing = computed(() => !!map.local?.ui.picking)
  /** 平时 Ctrl+Z 撤销哪一边：谁最近多了一步就撤谁（要素编辑栈和队伍位置栈是两份历史）。 */
  const lastOp = ref<'draw' | 'party'>('draw')
  watch(() => map.drawHistory.past.length, (n, o) => { if (n > o) lastOp.value = 'draw' })
  watch(() => map.local?.posHistory.length ?? 0, (n, o) => { if (n > o) lastOp.value = 'party' })
  /** 工具激活时队伍锁定（可见不可拖）；M4 的队伍图章据此半透明并忽略拖动。 */
  const partyLocked = computed(() => !!active.value)
  const setEnv = (v: Partial<typeof env>): void => { Object.assign(env, v) }
  const registerBridge = (b: CanvasBridge | null): void => { bridge.value = b ? markRaw(b) : null }

  return {
    env, setEnv, bridge, registerBridge, availability, sets, activeSet, visibleTools, chooseSet, active, spaceDown, viewTick, benchFolded, benchOpen, toggleBench, partyLocked,
    mPts, mDone, hover, mLive, mText, mSnap, mSnapEff, mPending, mSegs, canMeasureUndo, canMeasureRedo, setMeasureSnap, clearMeasure, measureHover, measureClick, measureBegin, measureDragEnd, measureUndo, measureRedo, finishMeasure,
    dMode, dKind, born, dragging, hoverPointKey, pickExistingPoint, benchKind, dType, dStyle, customOpen, drawnFound, customTypes, typeNames, setType, setStyle, penLook, penRecent, penFollow, setPenIcon, usePenIcon, openCustom, closeCustom, addDrawType, selTypeNames, setSelType, addSelType, setSelStyle, snapOn, snapAvail, snapHit, dPts, strokeN, toggleSnap, setSnap, setDrawMode, drawClick, finishStroke, cancelStroke, popPoint, undoStep, redoStep, canUndo, canRedo, snapped,
    sel, selVertex, boxMode, addMode, deleteMulti, editObject, editTile, duplicateFeatures, deleteVertex, selInfo, selectTile, selectFeature, selFrame, commitReshape, restoreSelected, deleteSelected, deleteFeature, placing, lastOp,
    calib, calib0, calibText, calibErrors, calibTouched, canApply, preview, previewStyle, lineColorId, moreOpen, img, filenameGrid, gridShown, setGridShown, setCalibField, setCalib, dragAnchor, setLineColor, cycleLineColor, toggleMore, resetCalib, applyFilenameGrid, applyCalib,
    pendingKind, select, exit, forceExit, onKey, onKeyUp,
  }
})
