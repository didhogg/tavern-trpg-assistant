// 附近半径（M4 B3，设计 D20-B 规则表 + M4 第 4 条）：半径存本机、按图记忆，不再读写 positions.radius。
//   内部统一存「占图宽的比例」；未校准的图界面按 % 图宽（1%–50%，默认 8%），已校准的图按格数（1 格 – 50% 图宽折合，默认 8% 折合整格 ≥1）。
//   拖动栏用平方曲线：值 = 下限 + (上限 − 下限) × t²，短距离段拉得更开。
export const RADIUS_MIN = 0.01
export const RADIUS_MAX = 0.5
export const RADIUS_DEFAULT = 0.08
/** 一格的场景像素；null = 这张图没校准（按 % 图宽算）。 */
export type CellPx = number | null

export interface RadiusRange { unit: 'pct' | 'cell'; lo: number; hi: number }
/** 界面上的半径范围与单位。 */
export function radiusRange(width: number, cell: CellPx): RadiusRange {
  if (cell && cell > 0 && width > 0) return { unit: 'cell', lo: 1, hi: Math.max(1, Math.floor((RADIUS_MAX * width) / cell)) }
  return { unit: 'pct', lo: RADIUS_MIN * 100, hi: RADIUS_MAX * 100 }
}
/** 比例 → 界面数值（% 图宽取整 / 格数取整，夹在范围里）。 */
export function radiusToDisplay(frac: number, width: number, cell: CellPx): number {
  const r = radiusRange(width, cell)
  const raw = r.unit === 'cell' ? (frac * width) / (cell as number) : frac * 100
  return Math.min(r.hi, Math.max(r.lo, Math.round(raw)))
}
/** 界面数值 → 比例（超出范围的夹到边界）。 */
export function displayToRadius(value: number, width: number, cell: CellPx): number {
  const r = radiusRange(width, cell)
  const v = Math.min(r.hi, Math.max(r.lo, Number.isFinite(value) ? Math.round(value) : r.lo))
  return r.unit === 'cell' ? (v * (cell as number)) / width : v / 100
}
/** 默认半径：8% 图宽；已校准的折合成整格（至少 1 格）。 */
export function defaultRadius(width: number, cell: CellPx): number {
  return displayToRadius(radiusToDisplay(RADIUS_DEFAULT, width, cell), width, cell)
}
/** 存半径前夹一下（比例；已校准的图 1 格可能小于 1%，所以下限比 RADIUS_MIN 低）。 */
export const clampRadius = (v: number): number => Math.min(RADIUS_MAX, Math.max(0.0005, Number.isFinite(v) ? v : RADIUS_DEFAULT))
/** 本机记的半径（读出来可能是坏值）→ 能用的比例；没记录或坏值 = 默认。 */
export function radiusOf(saved: unknown, width: number, cell: CellPx): number {
  return typeof saved === 'number' && Number.isFinite(saved) && saved > 0 ? clampRadius(saved) : defaultRadius(width, cell)
}
/** 拖动栏：拇指位置 t（0–1）→ 界面数值；平方曲线。 */
export function sliderToValue(t: number, range: RadiusRange): number {
  const k = Math.min(1, Math.max(0, t))
  return Math.round(range.lo + (range.hi - range.lo) * k * k)
}
/** 界面数值 → 拇指位置 t（平方曲线的反函数）。 */
export function valueToSlider(value: number, range: RadiusRange): number {
  if (range.hi <= range.lo) return 0
  return Math.sqrt(Math.min(1, Math.max(0, (value - range.lo) / (range.hi - range.lo))))
}
