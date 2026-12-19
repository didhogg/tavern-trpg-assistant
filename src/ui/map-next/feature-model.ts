// 左栏「要素」的纯计算（设计 D17 + M4 第 5 条判定口径）：分组按「对象从哪来」判定，不看文件格式。
//   上组「VTT 战术要素」= 地图自带的场景对象（队伍位置、网格），没有 layer 记录；下组 = 本图当前层级的全部数据图层。
import { drawState, type MapBase } from '../../core/map/base'
import { FEATURE_STYLE_KEY, featureName, readFeatureStyle, type MapLayer } from '../../core/map/layers'
import type { PointIcon } from '../../core/map/point-icon'
import { featureKey } from '../../core/map/layer-draw'

export type Geom = 'point' | 'line' | 'area'
export interface FeatureRow { id: string; name: string; geom: Geom | null; color: string; count: number | null; blocked: boolean }

const KIND_GEOM: Record<string, Geom> = { place: 'point', road: 'line', river: 'line', region: 'area', terrain: 'area' }
/** 图层画出来是点 / 线 / 面：手画层按种类，其余看第一个有几何的对象。 */
export function geomOfLayer(l: Pick<MapLayer, 'kind' | 'features'>): Geom | null {
  if (l.kind && KIND_GEOM[l.kind]) return KIND_GEOM[l.kind]!
  for (const f of l.features) {
    const t = f.geometry?.type
    if (!t) continue
    if (t === 'Point' || t === 'MultiPoint') return 'point'
    if (t === 'LineString' || t === 'MultiLineString') return 'line'
    if (t === 'Polygon' || t === 'MultiPolygon') return 'area'
  }
  return null
}
/** 一行：「暂不画」= 读取器说这层没有几何（栅格、纯属性表）。 */
export function rowOf(l: MapLayer, color: string, base: MapBase): FeatureRow {
  return { id: l.id, name: l.name, geom: geomOfLayer(l), color, count: l.count === undefined ? l.features.length : l.count, blocked: drawState(base, l).state === 'no-geometry' }
}
/** 要素行的图标：和工具栏 T2 点 / 线 / 面同一套图标（tool-draw 的 DRAW_KINDS）。 */
export const GEOM_ICON: Record<Geom, string> = { point: 'map-pin', line: 'path', area: 'polygon' }
/** 搜索：层名包含即留（空串全留）。 */
export const matchRows = (rows: readonly FeatureRow[], q: string): FeatureRow[] => { const k = q.normalize('NFKC').trim().toLowerCase(); return k ? rows.filter((r) => r.name.normalize('NFKC').toLowerCase().includes(k)) : [...rows] }
export type Tri = 'on' | 'off' | 'mixed'
/** 组头框的状态：全显 / 全隐 / 部分（灰禁不可勾的不算）。 */
export function triOf(keys: readonly string[], hidden: ReadonlySet<string>): Tri {
  const n = keys.filter((k) => !hidden.has(k)).length
  return keys.length === 0 || n === keys.length ? 'on' : n === 0 ? 'off' : 'mixed'
}

// ── 第 3 级：图层下面的具体要素行（无勾选框；图层行默认收起）
export interface ItemRow { key: string; name: string; /** 这个点的自定义图标（有就在行首代替小圆点）。 */ icon?: PointIcon; color?: string }
/** 大数据层兜底：一层一次先摆这么多条，其余「还有 N 项」+ [加载更多]。 */
export const ITEM_PAGE = 50
const norm = (t: string): string => t.normalize('NFKC').trim().toLowerCase()
/** 图层里的全部要素行（名称空 = 「未命名」；键 = 图层编号/要素编号，和画布、右栏同一个）。 */
export const itemsOf = (l: MapLayer): ItemRow[] => l.features.map((f) => {
  const st = readFeatureStyle(f.properties[FEATURE_STYLE_KEY])
  return { key: featureKey(l.id, f.id), name: featureName(l, f) || '未命名', ...(st?.icon ? { icon: st.icon } : {}), ...(st?.color ? { color: st.color } : {}) }
})
/** 搜索命中的要素行（空串 = 全部）。 */
export const matchItems = (items: readonly ItemRow[], q: string): ItemRow[] => { const k = norm(q); return k ? items.filter((i) => norm(i.name).includes(k)) : [...items] }
export const nameHit = (name: string, q: string): boolean => { const k = norm(q); return !k || norm(name).includes(k) }
