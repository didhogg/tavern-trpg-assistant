// 放置 / 拖动队伍时的磁吸（设计 M4 第 3 条）：落点离某个地点 ≤16 屏幕像素 = 吸到地点上；按住 Alt = 自由放。
import type { Pt } from '../../core/map/grid'

export const SNAP_PX = 16
/** 远景（缩得很小，点挤成一团）把磁吸半径收紧：≥0.6× = 16px，≤0.3× = 9px，中间线性过渡；只吸离落点最近的那一个。 */
export const snapPx = (pxPerUnit: number): number => (pxPerUnit >= 0.6 ? SNAP_PX : pxPerUnit <= 0.3 ? 9 : 9 + ((pxPerUnit - 0.3) / 0.3) * (SNAP_PX - 9))
export interface SnapMarker { key: string; x: number; y: number }
export interface Snapped { point: Pt; at?: string }
/** pxPerUnit = 当前缩放下 1 个场景像素 = 几个屏幕像素。 */
export function snapPlace(markers: readonly SnapMarker[], p: Pt, pxPerUnit: number, free: boolean): Snapped {
  if (free || !(pxPerUnit > 0)) return { point: p }
  let best: SnapMarker | null = null, d = snapPx(pxPerUnit) / pxPerUnit
  for (const m of markers) { const x = Math.hypot(m.x - p.x, m.y - p.y); if (x <= d) { best = m; d = x } }
  return best ? { point: { x: best.x, y: best.y }, at: best.key } : { point: p }
}
