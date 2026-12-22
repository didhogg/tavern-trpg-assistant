// T4 网格校准的纯计算（设计 D03 T4、D03-M3 第 5 条，9fd38d8e：零步骤 · L 型标尺 + 延伸精密导轨 + 极简 1 行底栏）。
// 状态 = 锚点（标尺左上角那个格线交点）+ 格宽（官方 Scene.grid.size 要整数，实测小数会被取整）+ 每格距离 + 单位。
// 网格线在 (shift − O) + k·size（O = 参照层底图自己的偏移，grid.ts gridOrigin）；偏移不单独存，由锚点推出：shift = round(锚点 mod 格宽 + O)。
// 改格宽时锚点原地不动（角点不会被带偏）；锚点永远在网格交点上（anchorPt 是它落在印出来的格线上的那一点，和锚点差不到 0.5px）。
import { gridOrigin, type FilenameGrid, type GridSpec, type Pt } from '../../core/map/grid'

export interface Calib { size: number; ax: number; ay: number; distance: number; units: string; /** 参照层底图自己的偏移 O（没有 = 0）。 */ ox?: number; oy?: number }
export interface Img { w: number; h: number }
export interface CalibText { cols: string; rows: string; size: string; shiftX: string; shiftY: string; distance: string; units: string }
export const SIZE_MIN = 10
export const SIZE_MAX = 2000
export const CELLS_MIN = 1
export const CELLS_MAX = 500
export const SPAN_CELLS = 4
export const UNITS = ['尺', '米', '里', '公里', '格'] as const
export const UNITS_MAX = 6
export const ERR = {
  size: '请输入 10 到 2000 之间的整数', cells: '请输入 1 到 500 之间的数字',
  shift: '偏移量需为整数（单位：像素）', distance: '每格距离必须大于 0', units: '请填写距离单位（最多 6 字）',
} as const

/** 校准会话内本机切换的 3 个高对比预览线色（不存档、不进偏好）。 */
export const LINE_COLORS = [
  { id: 'orange', label: '橙', color: '#E85D2A', swatch: '#E85D2A', alpha: 0.72 },
  { id: 'white', label: '白', color: '#FFFFFF', swatch: '#FFFFFF', alpha: 0.78 },
  { id: 'black', label: '黑', color: '#1C1917', swatch: '#2B2520', alpha: 0.65 },
] as const
export type LineColor = (typeof LINE_COLORS)[number]['id']
export const lineColor = (id: LineColor): (typeof LINE_COLORS)[number] => LINE_COLORS.find((c) => c.id === id) ?? LINE_COLORS[0]
export const nextLineColor = (id: LineColor): LineColor => LINE_COLORS[(LINE_COLORS.findIndex((c) => c.id === id) + 1) % LINE_COLORS.length]!.id

const mod = (a: number, n: number): number => ((a % n) + n) % n
const zero = (n: number): number => (n === 0 ? 0 : n) // 去掉 -0
const r1 = (n: number): number => Math.round(n * 10) / 10
export const clampSize = (n: number): number => Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(n)))

/** 标尺跨几格：默认 4；底图宽或高不足 4 格时降到 2、再降到 1。 */
export function spanCells(size: number, img: Img): number {
  const m = Math.min(img.w, img.h)
  return m >= SPAN_CELLS * size ? SPAN_CELLS : m >= 2 * size ? 2 : 1
}

/** 偏移（官方 shiftX / shiftY，整数）：线在 (shift − O) + k·size，所以 shift = (锚点 mod 格宽) + O。 */
export const shiftOf = (c: Calib): { x: number; y: number } => ({ x: zero(Math.round(mod(c.ax, c.size) + (c.ox ?? 0))), y: zero(Math.round(mod(c.ay, c.size) + (c.oy ?? 0))) })
/** 预览网格的参数（和 GridSpec 同形，只给画线用）。 */
export const previewSpec = (c: Calib): Pick<GridSpec, 'size' | 'shiftX' | 'shiftY' | 'baseX' | 'baseY'> => { const s = shiftOf(c); return { size: c.size, shiftX: s.x, shiftY: s.y, ...(c.ox || c.oy ? { baseX: c.ox ?? 0, baseY: c.oy ?? 0 } : {}) } }
/** 锚点落在印出来的格线交点上的那一点（标尺、手柄按它画，和预览网格严丝合缝）。 */
export function anchorPt(c: Calib): Pt {
  const o = gridOrigin(previewSpec(c))
  return { x: c.ax - mod(c.ax, c.size) + o.x, y: c.ay - mod(c.ay, c.size) + o.y }
}
export const toPatch = (c: Calib): Partial<GridSpec> => { const s = shiftOf(c); return { type: 1, size: c.size, shiftX: s.x, shiftY: s.y, distance: c.distance, units: c.units.trim() } }

/** 视野（场景像素）。 */
export interface View { x0: number; y0: number; x1: number; y1: number }
/**
 * 进入时的初值（设计 D03-M3 第 5 条；12-18 驾驶员改）。格宽：已校准的方格网格原样；未校准时场景已有合理格宽（24 ~ min(W,H)/4）沿用，否则 clamp(round(min(W,H)/16), 32, 120)。
 * 标尺：永远放在地图自己的左上角——未校准 = 图左上角 (0,0)；已校准 = 第一个落在图内的格线交点。不再看当前视野；
 * 角点不在视野里时由进入工具那一次把镜头平移过去（tools.enterGrid → bridge.reveal）。
 */
export function initialCalib(img: Img, grid: GridSpec | null): Calib {
  const m = Math.min(img.w, img.h)
  const calibrated = !!grid && grid.calibrated && grid.type === 1
  const okSize = !!grid && grid.size >= 24 && grid.size <= Math.max(24, m / 4)
  const size = calibrated ? clampSize(grid!.size) : clampSize(okSize ? grid!.size : Math.min(120, Math.max(32, Math.round(m / 16))))
  const at = grid ? gridOrigin(grid) : { x: 0, y: 0 }
  const o = calibrated ? { x: mod(at.x, size), y: mod(at.y, size) } : { x: 0, y: 0 }
  return { size, distance: calibrated ? grid!.distance : 5, units: calibrated && grid!.units.trim() ? grid!.units.trim() : '尺', ax: o.x, ay: o.y, ...(grid?.baseX || grid?.baseY ? { ox: grid.baseX ?? 0, oy: grid.baseY ?? 0 } : {}) }
}

/** 进入网格工具时要保证看得见的那块（场景像素）：标尺的横竖两条 L 臂。 */
export function calibRevealBox(c: Calib, img: Img): View {
  const A = anchorPt(c), n = spanCells(c.size, img)
  return { x0: A.x, y0: A.y, x1: A.x + n * c.size, y1: A.y + n * c.size }
}
/** 安全边距（屏幕像素）：上面让开顶左工具药丸和 18px 标尺带，四周别把角点贴死在画布边上。 */
export const REVEAL_PAD = { top: 76, left: 44, bottom: 28, right: 44 } as const

export const colsOf = (c: Calib, img: Img): number => r1(img.w / c.size)
export const rowsOf = (c: Calib, img: Img): number => r1(img.h / c.size)
export const textOf = (c: Calib, img: Img): CalibText => {
  const s = shiftOf(c)
  return { cols: colsOf(c, img).toFixed(1), rows: rowsOf(c, img).toFixed(1), size: String(c.size), shiftX: String(s.x), shiftY: String(s.y), distance: String(c.distance), units: c.units }
}
/** 逐项校验；返回出错文案（没错的键不出现）。 */
export function validate(t: CalibText): Partial<Record<keyof CalibText, string>> {
  const e: Partial<Record<keyof CalibText, string>> = {}
  const n = Number(t.size)
  if (!t.size.trim() || !Number.isInteger(n) || n < SIZE_MIN || n > SIZE_MAX) e.size = ERR.size
  for (const k of ['cols', 'rows'] as const) {
    const v = Number(t[k])
    if (!t[k].trim() || !Number.isFinite(v) || v < CELLS_MIN || v > CELLS_MAX || Math.abs(v * 10 - Math.round(v * 10)) > 1e-6) e[k] = ERR.cells
  }
  for (const k of ['shiftX', 'shiftY'] as const) if (!/^-?\d+$/.test(t[k].trim())) e[k] = ERR.shift
  const d = Number(t.distance)
  if (!t.distance.trim() || !Number.isFinite(d) || d <= 0 || Math.abs(d * 100 - Math.round(d * 100)) > 1e-6) e.distance = ERR.distance
  const u = t.units.trim()
  if (!u || u.length > UNITS_MAX) e.units = ERR.units
  return e
}
/** 把一项合法的文字输入应用到状态上。改列数 / 行数 = 按图宽 / 图高等比反算格宽（整数）、偏移归 0 贴齐图边；改格宽 = 锚点不动。 */
export function withField(c: Calib, key: keyof CalibText, raw: string, img: Img): Calib {
  const v = Number(raw)
  if (key === 'size') return { ...c, size: clampSize(v) }
  if (key === 'cols') return { ...c, size: clampSize(img.w / v), ax: 0, ay: 0 }
  if (key === 'rows') return { ...c, size: clampSize(img.h / v), ax: 0, ay: 0 }
  // 填的是官方 shift：格线位置 = shift − O，锚点落到离现在最近的那条格线上
  if (key === 'shiftX') { const at = v - (c.ox ?? 0); return { ...c, ax: at + Math.round((c.ax - at) / c.size) * c.size } }
  if (key === 'shiftY') { const at = v - (c.oy ?? 0); return { ...c, ay: at + Math.round((c.ay - at) / c.size) * c.size } }
  if (key === 'distance') return { ...c, distance: v }
  return { ...c, units: raw }
}
/** 文件名认出的规格一键套用：格宽取整，锚点回图左上角。 */
export const withFilenameGrid = (c: Calib, g: FilenameGrid): Calib => ({ ...c, size: clampSize(g.size), ax: 0, ay: 0 })

/** 拖角点 / 粗尺本体：整张网格平移（锚点跟着手走）。 */
export const moveAnchor = (c: Calib, dx: number, dy: number): Calib => ({ ...c, ax: c.ax + dx, ay: c.ay + dy })
/** 拖末端 [→|] / [↓_]：格宽 = 取整(锚点到指针的跨度 ÷ 标尺格数)，锚点不动。n 在拖动开始时定下，拖动中不变。 */
export function resizeByHandle(c: Calib, axis: 'x' | 'y', p: Pt, n: number): Calib {
  const span = axis === 'x' ? p.x - c.ax : p.y - c.ay
  return { ...c, size: clampSize(span / Math.max(1, n)) }
}
/**
 * 拖精密导轨：以锚点为支点，按抓取点距锚点的距离 d 和位移 delta 等比改格宽：size' = round(size·(d+delta)/d)。
 * c0 / grab 是拖动开始时的状态与抓取点（每次都从它们算，不累计误差）。d 不足一格（抓在锚点跟前）不动。
 * 格宽只能是整数：位移要大到让 size·delta/d 够 0.5 才会跳 1px——离锚点越远越灵敏，所以大图远端才用它。
 */
export function resizeByRail(c0: Calib, axis: 'x' | 'y', grab: Pt, p: Pt): Calib {
  const d = axis === 'x' ? grab.x - c0.ax : grab.y - c0.ay
  if (!(d >= c0.size)) return c0
  const delta = axis === 'x' ? p.x - grab.x : p.y - grab.y
  return { ...c0, size: clampSize((c0.size * (d + delta)) / d) }
}
/** 键盘微调：方向键移锚点 1px（Shift 5px）；+ / - 调格宽 1px（锚点不动）。 */
export function nudge(c: Calib, key: string, shift: boolean): Calib | null {
  const step = shift ? 5 : 1
  if (key === 'ArrowLeft') return moveAnchor(c, -step, 0)
  if (key === 'ArrowRight') return moveAnchor(c, step, 0)
  if (key === 'ArrowUp') return moveAnchor(c, 0, -step)
  if (key === 'ArrowDown') return moveAnchor(c, 0, step)
  if (key === '+' || key === '=') return { ...c, size: clampSize(c.size + 1) }
  if (key === '-' || key === '_') return { ...c, size: clampSize(c.size - 1) }
  return null
}
/** 两份校准结果是不是同一张网格（锚点动了但网格线没变 = 没改）。 */
export const sameCalib = (a: Calib, b: Calib): boolean => {
  const sa = shiftOf(a), sb = shiftOf(b)
  return a.size === b.size && sa.x === sb.x && sa.y === sb.y && a.distance === b.distance && a.units === b.units
}
