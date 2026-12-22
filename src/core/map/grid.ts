// 网格（P8 UNIT 4，执行文档 P8-U4_画图网格测距 §3）：数据 = 官方 Scene.grid { type, size, distance, units, color, alpha, thickness } + Scene.shiftX / shiftY。
//   type 照官方 CONST.GRID_TYPES：0 无 / 1 方格 / 2 六角尖顶奇（HEXODDR）/ 3 尖顶偶（HEXEVENR）/ 4 平顶奇（HEXODDQ）/ 5 平顶偶（HEXEVENQ）。
//   格大小照官方 HexagonalGrid：尖顶（行）宽 = size、高 = size·2/√3；平顶（列）高 = size、宽 = size·2/√3。
//   官方的 (行 i, 列 j) 排法（HexagonalGrid#getTopLeftPoint）：尖顶时「奇」= 偶数行往左挪半格，「偶」= 奇数行往左挪半格；平顶同理按列往上挪。
//   六角坐标计算用 Honeycomb（MIT，P8-0 §9.4；P8-1 第 0 步实测顶点误差 0），只在这里补「官方 (0,0) 格心」的平移。
//   网格原点：插件画布上参照层底图不动、网格挪 (shift − O)，O = 参照层底图自己的偏移（scene-frame.ts 头上写了官方依据）。
//   「退出后仍显示网格」= scene.flags["trpg-assistant"].gridVisible（官方没有这个开关）。
//   「校准过」= scene.flags["trpg-assistant"].gridCalibrated：官方建场景时总会补一个默认网格（方格 100 像素、5 ft），那不算用户校准过；
//   用户在网格工作台改过、或从带网格的包导入（tavern-map 包；以后 FVTT / 5etools 冒险导入同样标上）才算。没校准 = 附近半径、测距按 % 图宽，状态「比例未校准」。
// 距离文字原样搬 tavern-map `layer-distance.ts`（roundAmount / formatCellDistance / distanceUnitText），格数改按官方 size 算。
import { baseOffset, sceneRectOf, shiftOfScene } from './scene-frame'
import { defineHex, Orientation, pointToCube, round, type HexOffset } from 'honeycomb-grid'
import { MAP_FLAG } from './data'

export type GridType = 0 | 1 | 2 | 3 | 4 | 5
/** 网格种类登记（界面顺序 = 官方编号顺序）。 */
export const GRID_TYPES: readonly { type: GridType; label: string }[] = [
  { type: 0, label: '无' },
  { type: 1, label: '方格' },
  { type: 2, label: '六角·尖顶奇' },
  { type: 3, label: '六角·尖顶偶' },
  { type: 4, label: '六角·平顶奇' },
  { type: 5, label: '六角·平顶偶' },
]
export interface GridSpec {
  type: GridType; size: number; distance: number; units: string
  shiftX: number; shiftY: number
  /** 参照层底图自己的偏移 O（没有 = 0）；只读，不随网格一起改。 */
  baseX?: number; baseY?: number
  color?: string; alpha?: number; thickness?: number
  /** 存档里网格自带的显示设置（导入的包带来的；P8-3 A2 起界面不再改它，只当本机还没开关过时的默认，见 stores/map.ts hiddenKeys）。 */
  visible: boolean
  /** 用户校准过（或从带网格的包导入）；官方默认网格 = false。 */
  calibrated: boolean
}
export interface Pt { x: number; y: number }
export interface Cell { i: number; j: number }

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const SQRT1_3 = Math.sqrt(1 / 3)

/** 场景上的网格（官方字段原样读；没有 grid = null）。 */
export function gridOf(scene: unknown): GridSpec | null {
  if (!isObject(scene) || !isObject(scene.grid)) return null
  const g = scene.grid
  const t = num(g.type, 1)
  const shift = shiftOfScene(scene), o = baseOffset(scene)
  const flags = isObject(scene.flags) && isObject(scene.flags[MAP_FLAG]) ? scene.flags[MAP_FLAG] as Record<string, unknown> : {}
  return {
    type: (t >= 0 && t <= 5 ? Math.round(t) : 1) as GridType,
    size: Math.max(1, num(g.size, 100)),
    distance: num(g.distance, 5),
    units: typeof g.units === 'string' ? g.units : '',
    shiftX: shift.x, shiftY: shift.y,
    ...(o.x || o.y ? { baseX: o.x, baseY: o.y } : {}),
    ...(typeof g.color === 'string' ? { color: g.color } : {}),
    ...(typeof g.alpha === 'number' ? { alpha: g.alpha } : {}),
    ...(typeof g.thickness === 'number' ? { thickness: g.thickness } : {}),
    visible: flags.gridVisible === true,
    calibrated: flags.gridCalibrated === true,
  }
}
/** 场景里的官方对象整体平移（只交回变了的集合）。 */
function moveObjects(scene: Record<string, unknown>, dx: number, dy: number): Record<string, unknown> {
  if (!dx && !dy) return {}
  const out: Record<string, unknown> = {}
  const each = (key: string, move: (d: Record<string, unknown>) => Record<string, unknown>): void => { const v = scene[key]; if (Array.isArray(v) && v.length) out[key] = v.map((d) => (isObject(d) ? { ...d, ...move(d) } : d)) }
  const at = (d: Record<string, unknown>): Record<string, unknown> => (typeof d.x === 'number' && typeof d.y === 'number' ? { x: d.x + dx, y: d.y + dy } : {})
  const pairs = (v: unknown): unknown => (Array.isArray(v) ? v.map((n, i) => (typeof n === 'number' ? n + (i % 2 ? dy : dx) : n)) : v)
  for (const key of ['tokens', 'lights', 'sounds', 'tiles', 'notes', 'drawings', 'templates']) each(key, at)
  each('walls', (d) => ({ c: pairs(d.c) }))
  each('regions', (d) => ({ shapes: Array.isArray(d.shapes) ? d.shapes.map((q) => (isObject(q) ? { ...q, ...at(q), ...(Array.isArray(q.points) ? { points: pairs(q.points) } : {}) } : q)) : d.shapes }))
  return out
}
/** 改网格（只改给的键；别的官方字段原样）。交回新场景对象，调用方再交官方 Scene 类洗。 */
export function withGrid(scene: Record<string, unknown>, patch: Partial<GridSpec>): Record<string, unknown> {
  const grid: Record<string, unknown> = { ...(isObject(scene.grid) ? scene.grid : {}) }
  for (const k of ['type', 'size', 'distance', 'units', 'color', 'alpha', 'thickness'] as const) if (patch[k] !== undefined) grid[k] = patch[k]
  const next: Record<string, unknown> = { ...scene, grid }
  if (patch.shiftX !== undefined || patch.shiftY !== undefined) {
    const old = shiftOfScene(scene)
    next.shiftX = Math.round(patch.shiftX ?? old.x); next.shiftY = Math.round(patch.shiftY ?? old.y)
  }
  // 底图不动、网格变：官方对象按底图左上角的新旧差一起挪，才还贴着底图（改偏移会挪，有留边时改格子大小、网格类型也会挪）
  const was = sceneRectOf(scene), now = sceneRectOf(next)
  Object.assign(next, moveObjects(scene, now.x - was.x, now.y - was.y))
  if (patch.visible !== undefined || patch.calibrated !== undefined) {
    const flags = isObject(scene.flags) ? { ...scene.flags } : {}
    flags[MAP_FLAG] = { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as object : {}), ...(patch.visible !== undefined ? { gridVisible: patch.visible } : {}), ...(patch.calibrated !== undefined ? { gridCalibrated: patch.calibrated } : {}) }
    next.flags = flags
  }
  return next
}

export const isHex = (g: GridSpec): boolean => g.type >= 2
/** 尖顶（官方「行」）？ */
const isRows = (g: GridSpec): boolean => g.type === 2 || g.type === 3
const isEven = (g: GridSpec): boolean => g.type === 3 || g.type === 5
/** 一格的外框（宽、高，像素）。 */
export function cellBox(g: GridSpec): { w: number; h: number } {
  if (!isHex(g)) return { w: g.size, h: g.size }
  return isRows(g) ? { w: g.size, h: g.size * 2 * SQRT1_3 } : { w: g.size * 2 * SQRT1_3, h: g.size }
}
/** 网格原点（官方第 (0,0) 格外框左上角）在底图上的位置。 */
export const gridOrigin = (g: Pick<GridSpec, 'shiftX' | 'shiftY' | 'baseX' | 'baseY'>): Pt => ({ x: g.shiftX - (g.baseX ?? 0), y: g.shiftY - (g.baseY ?? 0) })

/** 官方 HexagonalGrid#getTopLeftPoint 的排法（按行列给格子外框左上角；不含原点）。测试用它对照 Honeycomb。 */
export function officialHexTopLeft(g: GridSpec, c: Cell): Pt {
  const { w, h } = cellBox(g)
  if (isRows(g)) {
    const shifted = isEven(g) === ((c.i + 1) % 2 === 0)
    return { x: (c.j - (shifted ? 0.5 : 0)) * w, y: 0.75 * c.i * h }
  }
  const shifted = isEven(g) === ((c.j + 1) % 2 === 0)
  return { x: 0.75 * c.j * w, y: (c.i - (shifted ? 0.5 : 0)) * h }
}

type HexClass = ReturnType<typeof defineHex>
const hexCache = new Map<string, HexClass>()
function hexClass(g: GridSpec): HexClass {
  const { w, h } = cellBox(g)
  // Honeycomb offset −1 = 奇数行（列）往右挪半格，+1 = 偶数行往右挪；官方「奇」= 偶数行往左挪 = 奇数行相对往右（再整体平移，见 hexShift）
  const offset: HexOffset = isEven(g) ? 1 : -1
  const key = `${g.type}|${w}|${h}`
  let H = hexCache.get(key)
  if (!H) {
    H = defineHex({ dimensions: { width: w, height: h }, orientation: isRows(g) ? Orientation.POINTY : Orientation.FLAT, origin: { x: 0, y: 0 }, offset })
    if (hexCache.size > 32) hexCache.clear()
    hexCache.set(key, H)
  }
  return H
}
/** Honeycomb 的 (0,0) 格心在 0,0；官方 (0,0) 格心 = 官方左上角 + 半格。差这一段平移（加上网格原点）。 */
function hexShift(g: GridSpec): Pt {
  const { w, h } = cellBox(g)
  const tl = officialHexTopLeft(g, { i: 0, j: 0 })
  const o = gridOrigin(g)
  return { x: tl.x + w / 2 + o.x, y: tl.y + h / 2 + o.y }
}

/** 点在哪一格（行 i、列 j）。 */
export function cellAt(g: GridSpec, p: Pt): Cell {
  const o = gridOrigin(g)
  if (!isHex(g)) return { i: Math.floor((p.y - o.y) / g.size), j: Math.floor((p.x - o.x) / g.size) }
  const H = hexClass(g), s = hexShift(g)
  const hex = new H(round(pointToCube(H.settings, { x: p.x - s.x, y: p.y - s.y })))
  return { i: hex.row, j: hex.col }
}
/** 格心。 */
export function cellCenter(g: GridSpec, c: Cell): Pt {
  const o = gridOrigin(g)
  if (!isHex(g)) return { x: o.x + (c.j + 0.5) * g.size, y: o.y + (c.i + 0.5) * g.size }
  const H = hexClass(g), s = hexShift(g)
  const hex = new H({ col: c.j, row: c.i })
  return { x: hex.x + s.x, y: hex.y + s.y }
}
/** 格子的角（方格 4 个、六角 6 个）。 */
export function cellCorners(g: GridSpec, c: Cell): Pt[] {
  const o = gridOrigin(g)
  if (!isHex(g)) {
    const x = o.x + c.j * g.size, y = o.y + c.i * g.size, s = g.size
    return [{ x, y }, { x: x + s, y }, { x: x + s, y: y + s }, { x, y: y + s }]
  }
  const H = hexClass(g), sh = hexShift(g)
  return new H({ col: c.j, row: c.i }).corners.map((p) => ({ x: p.x + sh.x, y: p.y + sh.y }))
}
/** 吸附：到最近的格心或格点（角）。 */
export function snapToGrid(g: GridSpec, p: Pt, to: 'center' | 'vertex'): Pt {
  if (g.type === 0) return p
  const c = cellAt(g, p)
  if (to === 'center') return cellCenter(g, c)
  if (!isHex(g)) {
    const o = gridOrigin(g)
    return { x: o.x + Math.round((p.x - o.x) / g.size) * g.size, y: o.y + Math.round((p.y - o.y) / g.size) * g.size }
  }
  let best = p, d = Infinity
  for (const q of cellCorners(g, c)) { const e = Math.hypot(q.x - p.x, q.y - p.y); if (e < d) { d = e; best = q } }
  return best
}
/** 一个矩形范围里要画的格子（六角；最多 limit 个，超过 = 太密不画）。 */
export function hexCellsIn(g: GridSpec, box: { minX: number; minY: number; maxX: number; maxY: number }, limit = 6000): Cell[] | null {
  const a = cellAt(g, { x: box.minX, y: box.minY }), b = cellAt(g, { x: box.maxX, y: box.maxY })
  const i0 = Math.min(a.i, b.i) - 1, i1 = Math.max(a.i, b.i) + 1, j0 = Math.min(a.j, b.j) - 1, j1 = Math.max(a.j, b.j) + 1
  if ((i1 - i0 + 1) * (j1 - j0 + 1) > limit) return null
  const out: Cell[] = []
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) out.push({ i, j })
  return out
}

/** 两点直线距离（格；按官方 size 量）。 */
export const cellDistance = (g: GridSpec, a: Pt, b: Pt): number => Math.hypot(b.x - a.x, b.y - a.y) / g.size
/** 折线总长（格）。 */
export function pathCells(g: GridSpec, pts: readonly Pt[]): number {
  let n = 0
  for (let k = 1; k < pts.length; k++) n += cellDistance(g, pts[k - 1]!, pts[k]!)
  return n
}

// ───── 以下文字照搬 tavern-map layer-distance.ts（换成官方 distance / units） ─────
export function roundAmount(value: number): string {
  const size = Math.abs(value)
  if (size >= 100) return String(Math.round(value))
  if (size >= 10) return value.toFixed(1).replace(/\.0$/, '')
  return value.toFixed(2).replace(/0$/, '').replace(/\.0$/, '')
}
export const hasDistanceUnit = (g: GridSpec | null | undefined): g is GridSpec =>
  !!g && g.type !== 0 && Number.isFinite(g.distance) && g.distance > 0 && g.units.trim() !== '' && g.units.trim() !== '格'
/** 「≈ 45 尺（9.0 格）」；没换算 = 「9.0 格」。distance 给了 = 已按规则算好的距离（例：5e 对角线），否则 = 格 × 每格距离。 */
export function formatCellDistance(cells: number, g: GridSpec | null | undefined, distance?: number): string {
  const cellText = `${cells.toFixed(1)} 格`
  if (!hasDistanceUnit(g)) return cellText
  return `≈ ${roundAmount(distance ?? cells * g.distance)} ${g.units.trim()}（${cellText}）`
}
/** 「1 格 ≈ 5 尺」；没换算 = undefined。 */
export function distanceUnitText(g: GridSpec | null | undefined): string | undefined {
  if (!hasDistanceUnit(g)) return undefined
  return `1 格 ≈ ${roundAmount(g.distance)} ${g.units.trim()}`
}
/** 左下状态用：「5尺/格」；没校准 = null。 */
export function scaleShort(g: GridSpec | null | undefined): string | null {
  if (!g || g.type === 0 || !g.calibrated) return null
  return hasDistanceUnit(g) ? `${roundAmount(g.distance)}${g.units.trim()}/格` : '已校准'
}

/** 第一次校准 / 带网格的导入没写比例时的起点：1 格 ≈ 5 尺（骨架 §7.5.2；官方默认是 5 ft）。界面首次校准、UVTT 导入共用这一处。 */
export const DEFAULT_SCALE = { distance: 5, units: '尺' } as const

/** 文件名里认格数 / 像素的范围（设计 D03-M3 T4 / D09）：ppi·dpi·px 数字 16..512；格数 WxH 每边 2..199（1920x1080 这类分辨率不会被当成格数）。 */
export const FILENAME_GRID = { ppi: { min: 16, max: 512 }, cells: { min: 2, max: 199 }, ratioTol: 0.15 } as const
export interface FilenameGrid {
  /** 每格像素（1 位小数）。 */
  size: number
  /** 整图格数（列 × 行，1 位小数）。 */
  cols: number; rows: number
  /** 从哪认出来的：明写的 ppi / dpi / px，还是 WxH 格数。 */
  via: 'ppi' | 'cells'
}
const round1 = (v: number): number => Math.round(v * 10) / 10
/**
 * 从底图文件名认网格规格（纯函数，T4 未校准图的「一键套用」轻条与 D09 导入预览预填共用）。
 *   「Cave_140ppi.webp」「map-70px」→ 每格 140 / 70 像素；「Tavern_24x16.jpg」「[30×20]」→ 24 × 16 格，每格 = 图宽 ÷ 24。
 *   格数还要和底图长宽比对得上（误差 ≤ 15%），对不上 = 不是格数（可能是别的规格）→ 不认。认不出 = null，不猜。
 */
export function parseGridFromFilename(fileName: string, imgW: number, imgH: number): FilenameGrid | null {
  if (!(imgW > 0) || !(imgH > 0)) return null
  const base = fileName.replace(/^.*[\\/]/, '').replace(/\.[A-Za-z0-9]{1,5}$/, '')
  const fits = (size: number): boolean => size >= 1 && size < Math.min(imgW, imgH)
  const build = (size: number, via: FilenameGrid['via']): FilenameGrid => ({ size: round1(size), cols: round1(imgW / size), rows: round1(imgH / size), via })
  const { ppi, cells, ratioTol } = FILENAME_GRID
  for (const m of base.matchAll(/(?<![\d.])(\d{2,3})\s*[-_ ]?(?:ppi|dpi|px)(?![A-Za-z])/gi)) {
    const n = Number(m[1])
    if (n >= ppi.min && n <= ppi.max && fits(n)) return build(n, 'ppi')
  }
  const ratio = imgW / imgH
  for (const m of base.matchAll(/(?<![\d.])(\d{1,3})\s*[x×X]\s*(\d{1,3})(?![\d.])/g)) {
    const w = Number(m[1]), h = Number(m[2])
    if (w < cells.min || w > cells.max || h < cells.min || h > cells.max) continue
    if (Math.abs(w / h - ratio) / ratio > ratioTol) continue
    return build(imgW / w, 'cells')
  }
  return null
}

/** tavern-map 地图包的网格（LayerGridConfig：0..1 坐标）→ 官方字段（场景宽高 w × h 像素）。 */
export function gridFromTavernMap(grid: { originX: number; originY: number; cellW: number; cellH: number; unitValue: number; unitLabel: string; visible?: boolean }, w: number, h: number): Partial<GridSpec> {
  const size = grid.cellW * w
  return {
    type: 1, size: Math.max(1, Math.round(size * 100) / 100),
    distance: Number.isFinite(grid.unitValue) && grid.unitValue > 0 ? grid.unitValue : 1,
    units: grid.unitLabel?.trim() ?? '',
    shiftX: grid.originX * w, shiftY: grid.originY * h,
    visible: grid.visible === true,
    calibrated: true,
  }
}
