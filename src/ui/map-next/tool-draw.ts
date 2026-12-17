// T2 画图的纯计算（设计 D03 T2、D03-M3 第 4 条）：1B 只有点 / 折线 / 多边形；吸附只吸已校准网格的格点与格心。
import type { Geometry } from 'geojson'
import type { LayerKind } from '../../core/map/layers'
import { cellAt, cellCenter, snapToGrid, type GridSpec, type Pt } from '../../core/map/grid'

export type DrawKind = 'point' | 'line' | 'area'
export const DRAW_KINDS: readonly { kind: DrawKind; label: string; icon: string }[] = [
  { kind: 'point', label: '点', icon: 'map-pin' },
  { kind: 'line', label: '线', icon: 'path' },
  { kind: 'area', label: '面', icon: 'polygon' },
]
/** 每种几何能写进的真实图层类别（drawFeature 的 kind）；第一个是默认。 */
export const DRAW_CATS: Record<DrawKind, readonly LayerKind[]> = { point: ['place'], line: ['road', 'river'], area: ['region', 'terrain'] }
/** T2 的子操作：最左固定是 [选择]（快捷键 V），后面才是点 / 线 / 面。 */
export type DrawMode = 'select' | DrawKind
export const DRAW_MODES: readonly { mode: DrawMode; label: string; icon: string }[] = [{ mode: 'select', label: '选择', icon: 'cursor' }, ...DRAW_KINDS.map((k) => ({ mode: k.kind as DrawMode, label: k.label, icon: k.icon }))]
export const MIN_POINTS: Record<DrawKind, number> = { point: 1, line: 2, area: 3 }
const NAME_PREFIX: Record<DrawKind, Partial<Record<LayerKind, string>>> = {
  point: { place: '新地点' },
  line: { road: '新道路', river: '新河流' },
  area: { region: '新区块', terrain: '新地势' },
}
export const prefixOf = (kind: DrawKind, cat: LayerKind): string => NAME_PREFIX[kind][cat] ?? '新要素'
/** 默认名：同层里「前缀 N」的最大 N + 1（允许重名，不拦截）。 */
export function defaultName(prefix: string, existing: readonly string[]): string {
  let max = 0
  for (const n of existing) { const m = n.startsWith(`${prefix} `) ? /^\d+$/.test(n.slice(prefix.length + 1)) ? Number(n.slice(prefix.length + 1)) : 0 : 0; if (m > max) max = m }
  return `${prefix} ${max + 1}`
}
export const canFinish = (kind: DrawKind, n: number): boolean => n >= MIN_POINTS[kind]
export function toGeometry(kind: DrawKind, pts: readonly Pt[]): Geometry {
  const c = pts.map((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100])
  if (kind === 'point') return { type: 'Point', coordinates: c[0]! }
  if (kind === 'line') return { type: 'LineString', coordinates: c }
  return { type: 'Polygon', coordinates: [[...c, c[0]!]] }
}
/** 吸附：已校准的方格才有；格点与格心取近的。alt = 临时自由落点。 */
export function snapDraw(grid: GridSpec | null, p: Pt, on: boolean, alt: boolean): { pt: Pt; snapped: boolean } {
  if (!on || alt || !grid || grid.type !== 1) return { pt: p, snapped: false }
  const v = snapToGrid(grid, p, 'vertex')
  const c = cellCenter(grid, cellAt(grid, p))
  const near = Math.hypot(v.x - p.x, v.y - p.y) <= Math.hypot(c.x - p.x, c.y - p.y) ? v : c
  return { pt: near, snapped: true }
}
/** 点是否离起点够近可以闭合（屏幕像素）。 */
export const nearStart = (screenDist: number, touch: boolean): boolean => screenDist <= (touch ? 18 : 12)
