// T4 网格校准工具的状态（设计 D03 T4 和「六边形和两种格子共用的改动」）：种类、两套校准数值、预览、工具内撤销、自动对齐、应用。
//   方格的算法在 tool-calibrate.ts（和原来一样），六边形的在 tool-calibrate-hex.ts。由 tools.ts 建，只给它用。
import { computed, ref, shallowRef } from 'vue'
import { officialOf, parseGridFromFilename, type FilenameGrid, type GridSpec, type GridType, type Pt } from '../../core/map/grid'
import { detectInWorker } from '../../core/map/grid-detect/client'
import { detectedGrid, usable } from '../../core/map/grid-detect/apply'
import { sourcesOn } from '../../core/map/sources/records'
import { useAppStore } from '../../stores/app'
import type { DiagonalRule } from '../../core/map/path-cost'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { readGridPicture } from './grid-picture'
import { clearGridChoice, gridChoice, setGridChoice } from './local-prefs'
import { ERR, REVEAL_PAD, UNITS_MAX, anchorPt, calibRevealBox, initialCalib, lineColor, moveAnchor, nextLineColor, nudge, previewSpec, sameCalib, textOf, toPatch, validate, withField, withFilenameGrid, type Calib, type CalibText, type Img, type LineColor, type View } from './tool-calibrate'
import { cornerBy, dragCorner, dragEnd, hexFrom, hexOfGrid, hexResult, hexTextOf, moveHex, nearestCorner, nudgeHex, rulerEnd, sameHex, specOf, validateHex, withHexField, type HexCalib, type HexText } from './tool-calibrate-hex'

/** 顶栏种类下拉的四项。 */
export type GridKind = 'square' | 'rows' | 'cols' | 'none'
export const GRID_KINDS: ReadonlyArray<{ kind: GridKind; label: string; icon: 'square' | 'hex-rows' | 'hex-cols' | 'prohibit' }> = [
  { kind: 'square', label: '方格', icon: 'square' },
  { kind: 'rows', label: '六边形 尖朝上', icon: 'hex-rows' },
  { kind: 'cols', label: '六边形 平朝上', icon: 'hex-cols' },
  { kind: 'none', label: '无网格', icon: 'prohibit' },
]
export type AutoPhase = 'idle' | 'running' | 'found' | 'switched' | 'notfound' | 'unreadable'

/** 进工具时一格在屏幕上小于 40 像素就放大到 48，让把手分得开。 */
export const ENTER_MIN_CELL = 40
export const ENTER_CELL = 48
/** 六边形多一条「自动对齐」提示条，标尺要再让下一点。 */
const HEX_TIP = 40

/** left = 选「无网格」之前是哪一种（从无网格回来照离开前那一份）。 */
interface Snap { kind: GridKind; left: GridKind; calib: Calib | null; hex: HexCalib | null; diagonals: DiagonalRule }

export interface GridToolDeps {
  active: () => boolean
  narrow: () => boolean
  /** 进工具：标尺露出来、格子太小就放大。 */
  focus(box: View, cell: number, pad: { top: number; left: number; bottom: number; right: number }): void
  fold(folded: boolean): void
  exit(): void
}

export function useGridTool(d: GridToolDeps) {
  const map = useMapStore(), app = useAppStore(), toast = useToastStore()
  const img = computed<Img>(() => ({ w: map.current?.width ?? 0, h: map.current?.height ?? 0 }))
  const kind = ref<GridKind>('square')
  let left: GridKind = 'square'
  const calib = ref<Calib | null>(null)
  const calibText = ref<CalibText | null>(null)
  const hex = shallowRef<HexCalib | null>(null)
  const hexText = ref<HexText | null>(null)
  /** 捏远处格角时只改大小（默认）。 */
  const locked = ref(true)
  const lineColorId = ref<LineColor>('orange')
  const moreOpen = ref(false)
  /** 现在的网格种类（写「奇」「偶」时照它）。 */
  let was: GridType = 1

  // ───────── 工具内撤销 ─────────
  /** 斜着走怎么算：和别的参数一样只在草稿里，[应用] 才写。 */
  const diagonals = ref<DiagonalRule>('equidistant')
  function setDiagonals(v: DiagonalRule): void { diagonals.value = v; record() }
  const steps = shallowRef<Snap[]>([])
  const at = ref(0)
  const snap = (): Snap => ({ kind: kind.value, left, calib: calib.value ? { ...calib.value } : null, hex: hex.value, diagonals: diagonals.value })
  const same = (a: Snap, b: Snap): boolean => JSON.stringify(a) === JSON.stringify(b)
  /** 一件事做完（拖完一次、改完一个数、换种类、自动对齐）记一步。 */
  function record(): void {
    const now = snap()
    if (steps.value[at.value] && same(steps.value[at.value]!, now)) return
    steps.value = [...steps.value.slice(0, at.value + 1), now]
    at.value = steps.value.length - 1
  }
  function show(s: Snap): void {
    kind.value = s.kind; left = s.left; diagonals.value = s.diagonals
    calib.value = s.calib ? { ...s.calib } : null
    calibText.value = calib.value ? textOf(calib.value, img.value) : null
    hex.value = s.hex
    hexText.value = s.hex ? hexTextOf(s.hex) : null
  }
  const go = (i: number): boolean => { const s = steps.value[i]; if (!s) return false; at.value = i; show(s); if (auto.value !== 'running') auto.value = 'idle'; return true }
  const undo = (): boolean => go(at.value - 1)
  const redo = (): boolean => go(at.value + 1)

  // ───────── 预览和能不能应用 ─────────
  const isHex = computed(() => kind.value === 'rows' || kind.value === 'cols')
  const errors = computed<Partial<Record<string, string>>>(() => (kind.value === 'square' ? (calibText.value ? validate(calibText.value) : {}) : isHex.value && hexText.value ? validateHex(hexText.value, { distance: ERR.distance, units: ERR.units }, UNITS_MAX) : {}))
  const touched = computed(() => {
    const first = steps.value[0]
    if (!first) return false
    if (kind.value !== first.kind || diagonals.value !== first.diagonals) return true
    if (kind.value === 'square') return !!calib.value && !!first.calib && !sameCalib(calib.value, first.calib)
    if (isHex.value) return !!hex.value && !!first.hex && !sameHex(hex.value, first.hex)
    return false
  })
  /** [应用校准]：没校准过的图随时可点；校准过的没改过灰着；选「无网格」时可以点。 */
  const canApply = computed(() => d.active() && !Object.keys(errors.value).length && (kind.value === 'none' || !map.gridOn || touched.value))
  /** 画布预览用的网格：'none' = 什么都不画。 */
  const preview = computed<GridSpec | 'none' | null>(() => {
    if (!d.active()) return null
    if (kind.value === 'none') return 'none'
    if (isHex.value) return hex.value ? specOf(hex.value) : null
    return calib.value ? { type: 1, distance: calib.value.distance, units: calib.value.units, visible: true, calibrated: true, ...previewSpec(calib.value) } : null
  })
  const previewStyle = computed(() => lineColor(lineColorId.value))

  // ───────── 显隐 ─────────
  const defaultShown = (): boolean => { const g = map.grid; return !!g && g.type !== 0 && (g.calibrated || g.visible) }
  const gridShown = computed(() => { const id = map.current?._id; return id ? (gridChoice[id] ?? defaultShown()) : false })
  let prevChoice: boolean | undefined
  let switchTouched = false
  function setGridShown(on: boolean): void { const id = map.current?._id; if (id) { switchTouched = true; setGridChoice(id, on) } }

  // ───────── 改数值 ─────────
  /** 换了一份方格数值（拖动中不记步，拖完调 record）。 */
  const setCalib = (c: Calib): void => { calib.value = c; calibText.value = textOf(c, img.value) }
  const setHex = (c: HexCalib): void => { hex.value = c; hexText.value = hexTextOf(c) }
  function setCalibField(key: keyof CalibText, raw: string): void {
    if (!calib.value || !calibText.value) return
    const next = { ...calibText.value, [key]: raw }
    calibText.value = next
    if (!validate(next)[key]) { calib.value = withField(calib.value, key, raw, img.value); calibText.value = { ...textOf(calib.value, img.value), [key]: raw } }
  }
  function setHexField(key: keyof HexText, raw: string): void {
    if (!hex.value || !hexText.value) return
    const next = { ...hexText.value, [key]: raw }
    hexText.value = next
    if (!validateHex(next, { distance: ERR.distance, units: ERR.units }, UNITS_MAX)[key]) { hex.value = withHexField(hex.value, key, raw); hexText.value = { ...hexTextOf(hex.value), [key]: raw } }
  }
  /** 换种类：格子大小和 ⊕ 的位置不变。 */
  function setKind(k: GridKind): void {
    if (k === kind.value) return
    if (auto.value === 'running') stopAuto()
    if (k === 'none') { left = kind.value; kind.value = k; if (auto.value !== 'running') auto.value = 'idle'; record(); return }
    // 从无网格回来：当作还在离开前那一种上——选回原来那种 = 数原样，选别的 = 从那一份换过去
    const cur = kind.value === 'none' ? left : kind.value, curHex = cur === 'rows' || cur === 'cols'
    if (k === cur) { kind.value = k; record(); return }
    const from = curHex && hex.value
      ? { size: hex.value.exact.size, a: { x: hex.value.ax, y: hex.value.ay }, distance: hex.value.distance, units: hex.value.units, ox: hex.value.ox, oy: hex.value.oy }
      : calib.value ? { size: calib.value.size, a: anchorPt(calib.value), distance: calib.value.distance, units: calib.value.units, ox: calib.value.ox ?? 0, oy: calib.value.oy ?? 0 } : null
    if (from && (k === 'rows' || k === 'cols')) setHex(hexFrom(k === 'rows' ? (was === 3 ? 3 : 2) : (was === 5 ? 5 : 4), from))
    if (from && k === 'square' && curHex) setCalib({ size: Math.min(2000, Math.max(10, Math.round(from.size))), ax: from.a.x, ay: from.a.y, distance: from.distance, units: from.units || '尺', ...(from.ox || from.oy ? { ox: from.ox, oy: from.oy } : {}) })
    kind.value = k
    if (auto.value !== 'running') auto.value = 'idle'
    record()
  }
  const dragAnchor = (dx: number, dy: number): void => { if (calib.value) setCalib(moveAnchor(calib.value, dx, dy)) }
  const dragHexAnchor = (dx: number, dy: number): void => { if (hex.value) setHex(moveHex(hex.value, dx, dy)) }
  const dragHexEnd = (from: HexCalib, p: Pt): void => setHex(dragEnd(from, p))
  const dragHexCorner = (from: HexCalib, corner: Pt, to: Pt): void => setHex(dragCorner(from, corner, to, locked.value))
  /** 键盘微调；交回认不认这个键。 */
  function key(k: string, code: string, shift: boolean, alt: boolean): boolean {
    if (kind.value === 'square' && calib.value && !alt) { const n = nudge(calib.value, k, shift); if (!n) return false; setCalib(n) }
    else if (isHex.value && hex.value) { const n = nudgeHex(hex.value, k, code, shift, alt); if (!n) return false; setHex(n) }
    else return false
    record()
    return true
  }
  /** [重置]：回到刚进来时的数值，仍留在工具里（也算一步，能撤回）。 */
  function reset(): void { const first = steps.value[0]; if (!first) return; stopAuto(); show(first); auto.value = 'idle'; record() }
  const setLineColor = (id: LineColor): void => { lineColorId.value = id }
  const cycleLineColor = (): void => { lineColorId.value = nextLineColor(lineColorId.value) }
  const toggleMore = (): void => { moreOpen.value = !moreOpen.value }
  /** 底图原文件名里认出的规格（只在方格、图未校准、还没动过参数时给；没有来源记录的图——手动新建等——不猜）。 */
  const filenameGrid = computed<(FilenameGrid & { fileName: string }) | null>(() => {
    const s = map.current, lv = map.level
    if (!d.active() || kind.value !== 'square' || !s || !lv || map.gridOn || touched.value) return null
    const src = sourcesOn(map.mapSources, s._id, lv._id, 'base').find((x) => x.reader === 'image')
    if (!src || !img.value.w || !img.value.h) return null
    const g = parseGridFromFilename(src.name, img.value.w, img.value.h)
    return g ? { ...g, fileName: src.name } : null
  })
  function applyFilenameGrid(): void { const g = filenameGrid.value; if (g && calib.value) { setCalib(withFilenameGrid(calib.value, g)); record() } }

  // ───────── 自动对齐 ─────────
  const auto = ref<AutoPhase>('idle')
  /** 提示条被 × 掉了（参数栏那个按钮一直在）。 */
  const tipClosed = ref(false)
  let running: AbortController | null = null
  let beforeAuto = 0
  function stopAuto(): void { running?.abort(); running = null; if (auto.value === 'running') auto.value = 'idle' }
  /** 这张底图的画面：只有整张图片底图读得了；瓦片、视频、网站不许读的在线图 = null。 */
  async function picture(scene: string, level: string): Promise<Awaited<ReturnType<typeof readGridPicture>>> {
    if (map.base.kind !== 'image') return null
    const r = await map.levelImage(scene, level, { player: false })
    if (r.state === 'asset') {
      const lent = app.svc().assets.borrow(r.src)
      try { const url = await lent.url; return url ? await readGridPicture(url) : null } finally { lent.release() }
    }
    if (r.state !== 'cached' && r.state !== 'fetched') return null
    const url = URL.createObjectURL(r.blob)
    try { return await readGridPicture(url) } finally { URL.revokeObjectURL(url) }
  }
  async function startAuto(): Promise<void> {
    const s = map.current, lv = map.level
    if (!d.active() || !isHex.value || !s || !lv || running) return
    const mine = running = new AbortController()
    record()
    beforeAuto = at.value
    auto.value = 'running'; tipClosed.value = false
    /** 停了、换了图或层、退出了：这次的结果一个字都不写。 */
    const live = (): boolean => running === mine && !mine.signal.aborted && d.active() && map.current?._id === s._id && map.level?._id === lv._id
    try {
      const pic = await picture(s._id, lv._id)
      if (!live()) return
      if (!pic) { auto.value = 'unreadable'; return }
      const size = { width: s.width ?? 0, height: s.height ?? 0 }, worker = app.svc().mapContent!.fileUrl('map-reader-worker.js')
      const found = await detectInWorker(worker, pic, mine.signal)
      if (!live() || !hex.value) return
      if (!usable(found)) { auto.value = 'notfound'; return }
      const now = hex.value, rows = kind.value === 'rows'
      // ⊕ 留在原来那一带（画面只在进工具时挪过一次，跳走了就看不见了）
      const exact = detectedGrid(found, pic.size, size, was), a = cornerBy({ ...now, exact }, { x: now.ax, y: now.ay })
      setHex({ ...now, exact, ax: a.x, ay: a.y })
      kind.value = exact.type < 4 ? 'rows' : 'cols'
      auto.value = (kind.value === 'rows') === rows ? 'found' : 'switched'
      record()
    } catch (e) {
      if (!live()) return
      console.warn('[trpg-assistant] 自动对齐没跑成', e)
      auto.value = 'notfound'
    } finally { if (running === mine) { running = null; if (auto.value === 'running') auto.value = 'idle' } }
  }
  /** [撤回]：退到自动对齐之前（连种类一起）。 */
  const revertAuto = (): void => { go(beforeAuto) }
  const closeTip = (): void => { tipClosed.value = true; auto.value = 'idle' }

  // ───────── 进出和应用 ─────────
  function enter(): void {
    const id = map.current?._id, grid = map.grid
    was = grid?.type ?? 1
    diagonals.value = grid?.diagonals ?? 'equidistant'
    const square = initialCalib(img.value, grid)
    calib.value = square; calibText.value = textOf(square, img.value)
    if (grid && grid.type >= 2) { const h = hexOfGrid({ ...grid, distance: grid.calibrated ? grid.distance : 5, units: grid.calibrated && grid.units.trim() ? grid.units : '尺' }); kind.value = grid.type < 4 ? 'rows' : 'cols'; setHex(h) }
    else { kind.value = 'square'; hex.value = null; hexText.value = null }
    steps.value = [snap()]; at.value = 0
    lineColorId.value = 'orange'; moreOpen.value = false; locked.value = true; auto.value = 'idle'; tipClosed.value = false
    d.fold(d.narrow())
    // 标尺在地图左上角：不在视野里就平移过去，格子太小就放大，只在进入工具这一次；等下栏工作台占好位、画布尺寸稳了再量
    let box = calibRevealBox(square, img.value), cell = square.size
    if (hex.value) { const h = hex.value, end = rulerEnd(h); box = { x0: Math.min(h.ax, end.x), y0: Math.min(h.ay, end.y), x1: Math.max(h.ax, end.x), y1: Math.max(h.ay, end.y) }; cell = h.exact.size }
    setTimeout(() => { if (d.active()) d.focus(box, cell, hex.value ? { ...REVEAL_PAD, top: REVEAL_PAD.top + HEX_TIP, bottom: REVEAL_PAD.bottom + HEX_TIP } : REVEAL_PAD) }, 240)
    switchTouched = false
    prevChoice = id ? gridChoice[id] : undefined
    if (id && !gridShown.value) setGridChoice(id, true) // 进入即预览：原来藏着也暂时显出来
  }
  function leave(): void {
    stopAuto()
    const id = map.current?._id
    if (id && !switchTouched) { if (prevChoice === undefined) clearGridChoice(id); else setGridChoice(id, prevChoice) }
    calib.value = null; calibText.value = null; hex.value = null; hexText.value = null; steps.value = []; at.value = 0; moreOpen.value = false; auto.value = 'idle'
  }
  async function apply(): Promise<void> {
    if (!canApply.value || map.readOnly) return
    stopAuto()
    const mark = map.undoMark()
    try {
      if (kind.value === 'none') map.setGrid({ type: 0 })
      else if (kind.value === 'square') { if (!calib.value) return; map.setGrid({ ...toPatch(calib.value), ...(diagonals.value !== (map.grid?.diagonals ?? 'equidistant') ? { diagonals: diagonals.value } : {}) }) }
      else { const h = hex.value; if (!h) return; const exact = hexResult(h); map.setGrid({ ...officialOf(exact, { x: h.ox, y: h.oy }), exact, distance: h.distance, units: h.units.trim() }) }
      await map.flushGrid()
    } catch (e) { toast.push('error', `没能应用：${e instanceof Error ? e.message : String(e)}`); return }
    steps.value = [snap()]; at.value = 0
    const said = kind.value === 'none' ? '已改成无网格' : '网格已校准'
    if (!map.undoToast(said, mark)) toast.push('success', said)
    d.exit()
  }

  return {
    img, kind, setKind, isHex, diagonals, setDiagonals, calib, calibText, hex, hexText, errors, touched, canApply, preview, previewStyle, lineColorId, moreOpen, locked, gridShown,
    setGridShown, setCalibField, setHexField, setCalib, setHex, dragAnchor, dragHexAnchor, dragHexEnd, dragHexCorner, record, undo, redo, key, reset, setLineColor, cycleLineColor, toggleMore,
    filenameGrid, applyFilenameGrid, auto, tipClosed, startAuto, stopAuto, revertAuto, closeTip, enter, leave, apply, nearestCorner,
  }
}
export type { HexCalib, HexText }
