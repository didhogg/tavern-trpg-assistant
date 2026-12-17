// T4 网格校准的纯计算（设计 D03 T4、D03-M3 第 5 条）。状态 = 样格框（左上角 + 一格边长 + 1×1 / 3×3）+ 每格距离 + 单位。
// 网格线的位置由框推出来：线在 -shift + k·size，所以 shift = -(框左上角 mod size)。
import type { GridSpec, Pt } from '../../core/map/grid'

export interface Calib { size: number; boxX: number; boxY: number; box: 1 | 3; distance: number; units: string }
export interface CalibText { size: string; shiftX: string; shiftY: string; distance: string; units: string }
export const SIZE_MIN = 10
export const SIZE_MAX = 2000
export const UNITS = ['尺', '米', '里', '公里', '格'] as const
export const UNITS_MAX = 6
export const ERR = { size: '请输入 10 到 2000 之间的数字', shift: '偏移量需为整数（单位：像素）', distance: '每格距离必须大于 0', units: '请填写距离单位（最多 6 字）' } as const

const mod = (a: number, n: number): number => ((a % n) + n) % n
const r1 = (n: number): number => Math.round(n * 10) / 10
export const clampSize = (n: number): number => Math.min(SIZE_MAX, Math.max(SIZE_MIN, n))

/** 未校准初值：框居中于视口中心；格宽沿用场景已有合理值（24 ~ min(W,H)/4），否则 clamp(round(min(W,H)/16),32,120)。 */
export function initialCalib(scene: { w: number; h: number }, center: Pt, grid: GridSpec | null): Calib {
  const m = Math.min(scene.w, scene.h)
  const calibrated = !!grid && grid.calibrated && grid.type === 1
  const okSize = !!grid && grid.size >= 24 && grid.size <= Math.max(24, m / 4)
  const size = r1(okSize ? grid!.size : Math.min(120, Math.max(32, Math.round(m / 16))))
  // 小底图（<300px）或框宽超视口 65% 时回落 1×1 由调用方按视口决定；这里默认 3×3
  const box: 1 | 3 = m < 300 ? 1 : 3
  const bw = size * box
  let boxX = center.x - bw / 2, boxY = center.y - bw / 2
  if (calibrated) { // 已校准：框贴到离视口中心最近的格线上
    boxX = -grid!.shiftX + Math.round((boxX + grid!.shiftX) / size) * size
    boxY = -grid!.shiftY + Math.round((boxY + grid!.shiftY) / size) * size
  }
  return { size, boxX: Math.round(boxX), boxY: Math.round(boxY), box, distance: calibrated ? grid!.distance : 5, units: calibrated && grid!.units.trim() ? grid!.units.trim() : '尺' }
}
export const shiftOf = (c: Calib): { x: number; y: number } => ({ x: Math.round(-mod(c.boxX, c.size)), y: Math.round(-mod(c.boxY, c.size)) })
export const boxSide = (c: Calib): number => c.size * c.box
export const toPatch = (c: Calib): Partial<GridSpec> => { const s = shiftOf(c); return { type: 1, size: c.size, shiftX: s.x, shiftY: s.y, distance: c.distance, units: c.units.trim() } }
/** 预览网格的参数（和 GridSpec 同形，只给画线用）。 */
export const previewSpec = (c: Calib): { size: number; shiftX: number; shiftY: number } => { const s = shiftOf(c); return { size: c.size, shiftX: s.x, shiftY: s.y } }

export const textOf = (c: Calib): CalibText => { const s = shiftOf(c); return { size: String(c.size), shiftX: String(s.x), shiftY: String(s.y), distance: String(c.distance), units: c.units } }
/** 逐项校验；返回出错文案（没错的键不出现）。 */
export function validate(t: CalibText): Partial<Record<keyof CalibText, string>> {
  const e: Partial<Record<keyof CalibText, string>> = {}
  const n = Number(t.size)
  if (!t.size.trim() || !Number.isFinite(n) || n < SIZE_MIN || n > SIZE_MAX || Math.abs(n * 10 - Math.round(n * 10)) > 1e-6) e.size = ERR.size
  for (const k of ['shiftX', 'shiftY'] as const) if (!/^-?\d+$/.test(t[k].trim())) e[k] = ERR.shift
  const d = Number(t.distance)
  if (!t.distance.trim() || !Number.isFinite(d) || d <= 0 || Math.abs(d * 100 - Math.round(d * 100)) > 1e-6) e.distance = ERR.distance
  const u = t.units.trim()
  if (!u || u.length > UNITS_MAX) e.units = ERR.units
  return e
}
/** 把一项合法的文字输入应用到状态上。 */
export function withField(c: Calib, key: keyof CalibText, raw: string): Calib {
  const v = Number(raw)
  if (key === 'size') { const old = c.size; const size = r1(v); const cx = c.boxX + (old * c.box) / 2, cy = c.boxY + (old * c.box) / 2; return { ...c, size, boxX: Math.round(cx - (size * c.box) / 2), boxY: Math.round(cy - (size * c.box) / 2) } }
  if (key === 'shiftX') { const k = Math.round((c.boxX + v) / c.size); return { ...c, boxX: -v + k * c.size } }
  if (key === 'shiftY') { const k = Math.round((c.boxY + v) / c.size); return { ...c, boxY: -v + k * c.size } }
  if (key === 'distance') return { ...c, distance: v }
  return { ...c, units: raw }
}
/** 1×1 ↔ 3×3：框的中心不动，边长按 size × n 变。 */
export function withBox(c: Calib, box: 1 | 3): Calib { const cx = c.boxX + boxSide(c) / 2, cy = c.boxY + boxSide(c) / 2; const s = c.size * box; return { ...c, box, boxX: Math.round(cx - s / 2), boxY: Math.round(cy - s / 2) } }
export const moveBox = (c: Calib, dx: number, dy: number): Calib => ({ ...c, boxX: Math.round(c.boxX + dx), boxY: Math.round(c.boxY + dy) })
/** 拖角手柄：对角锚定不动，边长取指针到锚点的较大分量。corner: 0 左上 1 右上 2 右下 3 左下。 */
export function resizeBox(c: Calib, corner: 0 | 1 | 2 | 3, p: Pt): Calib {
  const side = boxSide(c)
  const ax = corner === 0 || corner === 3 ? c.boxX + side : c.boxX
  const ay = corner === 0 || corner === 1 ? c.boxY + side : c.boxY
  const want = Math.max(Math.abs(p.x - ax), Math.abs(p.y - ay))
  const size = clampSize(r1(want / c.box))
  const s = size * c.box
  const bx = corner === 0 || corner === 3 ? ax - s : ax
  const by = corner === 0 || corner === 1 ? ay - s : ay
  return { ...c, size, boxX: Math.round(bx), boxY: Math.round(by) }
}
/** 键盘微调：方向键移动 1px（Shift 5px）；+ / - 调格宽 0.5px（框左上角不动）。 */
export function nudge(c: Calib, key: string, shift: boolean): Calib | null {
  const step = shift ? 5 : 1
  if (key === 'ArrowLeft') return moveBox(c, -step, 0)
  if (key === 'ArrowRight') return moveBox(c, step, 0)
  if (key === 'ArrowUp') return moveBox(c, 0, -step)
  if (key === 'ArrowDown') return moveBox(c, 0, step)
  if (key === '+' || key === '=') return { ...c, size: clampSize(r1(c.size + 0.5)) }
  if (key === '-' || key === '_') return { ...c, size: clampSize(r1(c.size - 0.5)) }
  return null
}
export const sameCalib = (a: Calib, b: Calib): boolean => a.size === b.size && a.boxX === b.boxX && a.boxY === b.boxY && a.box === b.box && a.distance === b.distance && a.units === b.units
