// 地图工具中枢（设计 D02 / D03 / D03-M3）：当前工具、三个工具的内存状态、半成品保护（D03-0）、快捷键、可用性。
// 只管状态与动作；画布上怎么画在 tool-canvas.ts，药丸 / 工作台是组件。队伍锁拖：工具激活 = map.local.ui.tool 非空，store 的 movePosition 直接拒绝。
import { defineStore } from 'pinia'
import { computed, markRaw, reactive, ref, shallowRef, watch } from 'vue'
import { baseOf } from '../../core/map/base'
import type { LayerKind } from '../../core/map/layers'
import type { Pt } from '../../core/map/grid'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { askChoice } from '../kit/choice'
import { useMapNav } from './nav'
import ToolProtectPage from './ToolProtectPage.vue'
import { clearGridChoice, gridChoice, setGridChoice, setToolPrefs, toolPrefs } from './local-prefs'
import { PROTECT_GRID, PROTECT_STROKE, SNAP_NEED_GRID, TOOL_DATA_DRAW, TOOL_DATA_GRID, TOOL_HEX_GRID, TOOL_NO_BASE, TOOL_RO_DRAW, TOOL_RO_GRID, TOOL_UNSUPPORTED, protectStrokeBody } from './texts'
import { canFinish, defaultName, nearStart, prefixOf, snapDraw, toGeometry, type DrawKind } from './tool-draw'
import { initialCalib, moveBox, nudge, previewSpec, resizeBox, sameCalib, textOf, toPatch, validate, withBox, withField, type Calib, type CalibText } from './tool-calibrate'
import { measureText } from './tool-measure'
import { allSets, setById, toolDef, type ToolDef, type ToolId } from './tool-sets'

export interface CanvasBridge {
  /** 视口中心（场景像素）。 */
  center(): Pt | null
  /** 场景像素 → 画布容器内的屏幕坐标。 */
  toScreen(p: Pt): { x: number; y: number } | null
}
export interface RenameBar { layer: string; id: string; name: string; initial: string; pt: Pt; screen: { x: number; y: number } | null }
type Avail = { ok: boolean; reason: string }
type GateKind = 'scene' | 'level' | 'atlas' | 'pick'

export const useMapTools = defineStore('map-tools', () => {
  const map = useMapStore()
  const nav = useMapNav()
  const modal = useModalStore()
  const toast = useToastStore()

  // ───────── 环境（MapStage 登记）与可用性 ─────────
  const env = reactive({ mode: 'none' as 'none' | 'blank' | 'base', phase: 'loading' as string, viewportReady: false, hasVector: false, canvasW: 0, narrow: false })
  const bridge = shallowRef<CanvasBridge | null>(null)
  const sceneW = computed(() => map.current?.width ?? 0)
  const imageReady = computed(() => env.mode === 'base' && env.phase === 'ready' && !!map.level && baseOf(map.level).kind === 'image')
  const hexGrid = computed(() => (map.grid?.type ?? 0) >= 2)
  function availability(t: ToolId): Avail {
    const no = (reason: string): Avail => ({ ok: false, reason })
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
  const mMode = ref<'line' | 'poly'>('line')
  const mPts = ref<Pt[]>([])
  const mDone = ref(false)
  const hover = ref<Pt | null>(null)
  const mDist = ref<number | undefined>(undefined)
  const gridOn = computed(() => map.gridOn)
  const mLive = computed<Pt[]>(() => (!mDone.value && hover.value && mPts.value.length ? [...mPts.value, hover.value] : mPts.value))
  const mText = computed(() => measureText(mLive.value, gridOn.value, sceneW.value, mDist.value))
  let rule = 0
  watch([mLive, gridOn], async () => {
    const my = ++rule, g = gridOn.value, r = map.measureRule
    if (!g || !r || mLive.value.length < 2) { mDist.value = undefined; return }
    try { const d = await r(g, mLive.value); if (my === rule) mDist.value = d } catch { if (my === rule) mDist.value = undefined }
  })
  function setMeasureMode(m: 'line' | 'poly'): void { if (mMode.value !== m) { mMode.value = m; clearMeasure() } }
  function clearMeasure(): void { mPts.value = []; mDone.value = false; hover.value = null; mDist.value = undefined }
  function measureClick(p: Pt): void {
    if (mDone.value || (mMode.value === 'line' && mPts.value.length >= 2)) { mPts.value = [p]; mDone.value = false; return }
    mPts.value = [...mPts.value, p]
    if (mMode.value === 'line' && mPts.value.length === 2) mDone.value = true
  }
  const finishMeasure = (): void => { if (mPts.value.length >= 2) { mDone.value = true; hover.value = null } }

  // ── T2 画图
  const dKind = ref<DrawKind>('area')
  const dCat = reactive<Record<DrawKind, LayerKind>>({ point: 'place', line: 'road', area: 'region' })
  const snapPref = ref(true)
  const dPts = ref<Pt[]>([])
  const snapHit = ref(false)
  const rename = ref<RenameBar | null>(null)
  const snapAvail = computed(() => !!gridOn.value && gridOn.value.type === 1)
  const snapOn = computed(() => snapPref.value && snapAvail.value)
  const strokeN = computed(() => (active.value === 'draw' && dKind.value !== 'point' ? dPts.value.length : 0))
  const drawLayerName = computed(() => `手画 · ${({ region: '区块', road: '道路', river: '河流', terrain: '地势', place: '地点', custom: '自定义' } as Record<LayerKind, string>)[dCat[dKind.value]]}`)
  function toggleSnap(): void {
    if (!snapAvail.value) { toast.push('info', SNAP_NEED_GRID); return }
    snapPref.value = !snapPref.value
  }
  function setDrawKind(k: DrawKind): void { if (dKind.value !== k && !strokeN.value) { commitRename(); dKind.value = k; dPts.value = [] } }
  function namesIn(cat: LayerKind): string[] {
    const s = map.current, lv = map.level
    if (!s) return []
    const want = lv && map.levels.length > 1 ? lv._id : undefined
    const layer = map.allLayers.find((l) => l.scene === s._id && l.level === want && l.source?.key === `drawn:${cat}`)
    return layer ? layer.features.map((f) => String(f.properties?.name ?? '')) : []
  }
  function snapped(p: Pt, alt: boolean): Pt { const r = snapDraw(gridOn.value, p, snapOn.value, alt); snapHit.value = r.snapped; return r.pt }
  /** 落点 / 落笔：raw = 场景像素；screenFirst = 起点到指针的屏幕距离（面闭合环判断）；alt = 临时自由落点。 */
  function drawClick(raw: Pt, o: { alt: boolean; touch: boolean; toFirst: number | null }): void {
    const p = snapped(raw, o.alt)
    if (dKind.value === 'point') { placePoint(p); return }
    commitRename()
    if (dKind.value === 'area' && dPts.value.length >= 3 && o.toFirst !== null && nearStart(o.toFirst, o.touch)) { finishStroke(); return }
    dPts.value = [...dPts.value, p]
  }
  function write(kind: DrawKind, pts: Pt[], name: string): string | null {
    const cat = dCat[kind]
    try { return map.drawFeature(cat, toGeometry(kind, pts), { name }) } catch (e) { toast.push('error', `没能保存：${e instanceof Error ? e.message : String(e)}`); return null }
  }
  function placePoint(p: Pt): void {
    commitRename()
    const cat = dCat.point
    const name = defaultName(prefixOf('point', cat), namesIn(cat))
    const key = write('point', [p], name)
    if (!key) return
    const [layer, id] = key.split('/') as [string, string]
    rename.value = { layer, id, name, initial: name, pt: p, screen: bridge.value?.toScreen(p) ?? null }
  }
  function finishStroke(): void {
    const kind = dKind.value
    if (kind === 'point' || !canFinish(kind, dPts.value.length)) return
    const cat = dCat[kind]
    write(kind, dPts.value, defaultName(prefixOf(kind, cat), namesIn(cat)))
    dPts.value = []
  }
  const cancelStroke = (): void => { dPts.value = [] }
  function popPoint(): void { if (dPts.value.length) dPts.value = dPts.value.slice(0, -1) }
  /** 命名条：有改动才写；写一次就收。 */
  function commitRename(): void {
    const r = rename.value
    rename.value = null
    if (!r) return
    const name = r.name.trim()
    if (name && name !== r.initial) { try { map.setFeatures(r.layer, [r.id], { name }) } catch (e) { toast.push('error', `没能改名：${e instanceof Error ? e.message : String(e)}`) } }
  }
  const dismissRename = (): void => { rename.value = null }
  async function undoStep(): Promise<void> { rename.value = null; if (dPts.value.length) popPoint(); else await map.undoDraw() }
  async function redoStep(): Promise<void> { rename.value = null; if (!dPts.value.length) await map.redoDraw() }
  const canUndo = computed(() => dPts.value.length > 0 || map.drawHistory.past.length > 0)
  const canRedo = computed(() => dPts.value.length === 0 && map.drawHistory.future.length > 0)

  // ── T4 网格校准
  const calib = ref<Calib | null>(null)
  const calib0 = ref<Calib | null>(null)
  const calibText = ref<CalibText | null>(null)
  const calibErrors = computed(() => (calibText.value ? validate(calibText.value) : {}))
  const calibTouched = computed(() => !!calib.value && !!calib0.value && !sameCalib(calib.value, calib0.value))
  const canApply = computed(() => !!calib.value && Object.keys(calibErrors.value).length === 0)
  /** 预览网格（T4 里画布按它画线；退出后回到存档里的网格）。 */
  const preview = computed(() => (active.value === 'grid' && calib.value ? previewSpec(calib.value) : null))
  const defaultShown = (): boolean => { const g = map.grid; return !!g && g.type !== 0 && (g.calibrated || g.visible) }
  const gridShown = computed(() => { const id = map.current?._id; return id ? (gridChoice[id] ?? defaultShown()) : false })
  let prevChoice: boolean | undefined
  let switchTouched = false
  function setGridShown(on: boolean): void { const id = map.current?._id; if (id) { switchTouched = true; setGridChoice(id, on) } }
  function setCalibField(key: keyof CalibText, raw: string): void {
    if (!calib.value || !calibText.value) return
    const next = { ...calibText.value, [key]: raw }
    calibText.value = next
    if (!validate(next)[key]) { calib.value = withField(calib.value, key, raw); calibText.value = { ...textOf(calib.value), [key]: raw } }
  }
  const setCalib = (c: Calib): void => { calib.value = c; calibText.value = textOf(c) }
  function setBoxMode(n: 1 | 3): void { if (calib.value) setCalib(withBox(calib.value, n)) }
  const dragBox = (dx: number, dy: number): void => { if (calib.value) setCalib(moveBox(calib.value, dx, dy)) }
  const dragCorner = (corner: 0 | 1 | 2 | 3, p: Pt): void => { if (calib.value) setCalib(resizeBox(calib.value, corner, p)) }
  const cancelCalib = (): void => { if (calib0.value) setCalib({ ...calib0.value }) }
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
    const c = bridge.value?.center() ?? { x: sceneW.value / 2, y: (map.current?.height ?? 0) / 2 }
    const init = initialCalib({ w: sceneW.value, h: map.current?.height ?? 0 }, c, map.grid)
    calib0.value = init
    setCalib({ ...init })
    switchTouched = false
    prevChoice = id ? gridChoice[id] : undefined
    if (id && !gridShown.value) setGridChoice(id, true) // 进入即预览：原来藏着也暂时显出来
  }
  function leaveGrid(): void {
    const id = map.current?._id
    if (id && !switchTouched) { if (prevChoice === undefined) clearGridChoice(id); else setGridChoice(id, prevChoice) }
    calib.value = null; calib0.value = null; calibText.value = null
  }

  // ───────── 半成品保护（D03-0） ─────────
  const hasPending = computed(() => strokeN.value > 0 || (active.value === 'grid' && calibTouched.value))
  const pendingKind = computed<'stroke' | 'grid' | null>(() => (strokeN.value > 0 ? 'stroke' : active.value === 'grid' && calibTouched.value ? 'grid' : null))
  function discardPending(): void {
    if (pendingKind.value === 'stroke') dPts.value = []
    else if (pendingKind.value === 'grid') cancelCalib()
  }
  let askN = 0
  /** 有半成品就弹双键确认；true = 可以离开（半成品已丢弃），false = 留在原地。 */
  async function confirmLeave(): Promise<boolean> {
    const kind = pendingKind.value
    if (!kind) return true
    const grid = kind === 'grid'
    const r = await askChoice<'keep' | 'discard'>({
      key: `confirm:tool-${++askN}`,
      title: grid ? PROTECT_GRID.title : PROTECT_STROKE.title,
      component: markRaw(ToolProtectPage),
      props: (answer) => ({ message: grid ? PROTECT_GRID.body : protectStrokeBody(strokeN.value), discardLabel: grid ? PROTECT_GRID.discard : PROTECT_STROKE.discard, keepLabel: grid ? PROTECT_GRID.keep : PROTECT_STROKE.keep, onAnswer: answer }),
    }, 'keep')
    if (r !== 'discard') return false
    discardPending()
    return true
  }

  // ───────── 进入 / 退出 ─────────
  function clearAll(): void {
    clearMeasure(); dPts.value = []; rename.value = null; snapHit.value = false; spaceDown.value = false
    if (active.value === 'grid') leaveGrid()
  }
  function forceExit(): void {
    if (!active.value) return
    commitRename()
    clearAll()
    active.value = null
    map.clearDrawHistory()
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
  /** 药丸 / 快捷键 / 左下比例胶囊进工具；已有半成品先问。 */
  async function select(t: ToolId): Promise<void> {
    if (active.value === t || !availability(t).ok) return
    if (!(await confirmLeave())) return
    if (active.value) { commitRename(); clearAll(); active.value = null }
    map.clearDrawHistory()
    enter(t)
  }
  async function exit(): Promise<void> { if (await confirmLeave()) forceExit() }
  /** store 在切图 / 换层 / 放位置前问我（设计 D03-M3 第 9 条）。true = 马上做；false = 我去问了，确认后会自己再跑 run。 */
  function gate(run: () => void, kind: GateKind): boolean {
    if (!active.value) return true
    if (kind === 'level') {
      if (active.value === 'grid') return true // T4：保持校准，预览网格叠到新楼层，不弹确认
      if (!hasPending.value) { if (active.value === 'measure') clearMeasure(); return true }
    } else if (!hasPending.value) { forceExit(); return true }
    void confirmLeave().then((ok) => {
      if (!ok) return
      if (kind !== 'level') forceExit()
      run()
      if (kind === 'scene' || kind === 'atlas') nav.sync()
    })
    return false
  }
  /** 其他原因换了图（例如切战役）：工具不跟过去，半成品随旧图丢掉。 */
  watch(() => map.current?._id, () => { if (active.value) forceExit() })
  // 换层时底图要重新读，短暂「加载中」不算不可用，不能把工具踢出去
watch(() => (active.value && env.phase !== 'loading' ? availability(active.value) : null), (a) => { if (a && !a.ok) forceExit() })

  // ───────── 快捷键（D03-M3 第 8 条） ─────────
  const typing = (e: KeyboardEvent): boolean => {
    for (const el of e.composedPath()) {
      if (!(el instanceof HTMLElement)) continue
      if (el.classList.contains('mn-shell') || el.classList.contains('trpg-window')) break // 地图页以外（整个助手窗口自己的 role=dialog、侧栏按钮）不算输入态
      const tag = el.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) return true
      const role = el.getAttribute('role')
      if (role === 'menu' || role === 'listbox' || role === 'dialog' || role === 'combobox') return true
    }
    return false
  }
  function onKeyUp(e: KeyboardEvent): void { if (e.code === 'Space') spaceDown.value = false }
  /** 返回 true = 我处理了（调用方不必再管）。 */
  function onKey(e: KeyboardEvent): boolean {
    if (e.defaultPrevented || modal.isOpen || typing(e)) return false
    const k = e.key
    const mod = e.ctrlKey || e.metaKey
    const t = active.value
    if (!mod && !e.altKey) {
      const hot = k.length === 1 ? ({ m: 'measure', d: 'draw', g: 'grid' } as Record<string, ToolId>)[k.toLowerCase()] : undefined
      if (hot) {
        if (!visibleTools.value.some((x) => x.id === hot) || !availability(hot).ok) return false
        if (t === hot) void exit(); else void select(hot)
        return true
      }
    }
    if (!t) return false
    if (e.code === 'Space' && !mod) { spaceDown.value = true; return true }
    if (k === 'Escape') {
      if (rename.value) { rename.value = null; return true }
      if (t === 'draw' && strokeN.value) cancelStroke(); else void exit()
      return true
    }
    if (k === 'Enter') {
      if (t === 'measure' && mMode.value === 'poly') { finishMeasure(); return true }
      if (t === 'draw' && strokeN.value) { finishStroke(); return true }
      return false
    }
    if (k === 'Backspace') {
      if (t === 'measure' && !mDone.value && mPts.value.length) { mPts.value = mPts.value.slice(0, -1); return true }
      if (t === 'draw' && strokeN.value) { popPoint(); return true }
      return false
    }
    if (mod && k.toLowerCase() === 'z') {
      const redo = e.shiftKey
      if (t === 'draw') { void (redo ? redoStep() : undoStep()); return true }
      if (t === 'measure' && !redo) { if (mPts.value.length) { mPts.value = mPts.value.slice(0, -1); mDone.value = false } return true }
      return t === 'grid' // T4 忽略，防误撤背后的要素
    }
    if (mod && k.toLowerCase() === 'y') { if (t === 'draw') { void redoStep(); return true } return false }
    if (t === 'grid' && !mod && calib.value) {
      const next = nudge(calib.value, k, e.shiftKey)
      if (next) { setCalib(next); return true }
    }
    return false
  }
  /** 在地图页里按 Alt+← / → 之类要换图的操作前先过保护。 */
  const guardLeave = confirmLeave

  /** 工具激活时队伍锁定（可见不可拖）；M4 的队伍图章据此半透明并忽略拖动。 */
  const partyLocked = computed(() => !!active.value)
  const setEnv = (v: Partial<typeof env>): void => { Object.assign(env, v) }
  const registerBridge = (b: CanvasBridge | null): void => { bridge.value = b ? markRaw(b) : null }

  return {
    env, setEnv, bridge, registerBridge, availability, sets, activeSet, visibleTools, chooseSet, active, spaceDown, viewTick, benchFolded, benchOpen, toggleBench, partyLocked,
    mMode, mPts, mDone, hover, mLive, mText, setMeasureMode, clearMeasure, measureClick, finishMeasure,
    dKind, dCat, snapOn, snapAvail, snapHit, dPts, rename, strokeN, drawLayerName, toggleSnap, setDrawKind, drawClick, finishStroke, cancelStroke, popPoint, commitRename, dismissRename, undoStep, redoStep, canUndo, canRedo, snapped,
    calib, calibText, calibErrors, calibTouched, canApply, preview, gridShown, setGridShown, setCalibField, setBoxMode, dragBox, dragCorner, cancelCalib, applyCalib,
    hasPending, pendingKind, confirmLeave, guardLeave, select, exit, forceExit, onKey, onKeyUp,
  }
})
