// 左栏「要素」的纯计算（设计 D17 + M4 第 5 条判定口径）：分组按「对象从哪来」判定，不看文件格式。
//   上组「VTT 战术要素」= 地图自带的场景对象（队伍位置、网格），没有 layer 记录；下组 = 本图当前层级的全部数据图层。
import { drawState, type MapBase } from '../../core/map/base'
import { FEATURE_STYLE_KEY, categoriesOf, featureCategory, featureName, readFeatureStyle, type MapLayer } from '../../core/map/layers'
import { readPointIcon, type PointIcon } from '../../core/map/point-icon'
import { effectiveIcon, type IconLevel } from '../../core/map/icon-resolve'
import { featureKey, hiddenKey, UNCATEGORIZED } from '../../core/map/layer-draw'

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

// ── 第 3 级及以下：分类、具体要素行（P8-5A：图层 → 分类 → 要素；没有分类列的层保持两级）
export interface ItemRow { key: string; name: string; /** 统一有效图标（icon-resolve.ts）：有就在行首代替小圆点。 */ icon?: PointIcon; /** 图标来自哪一级（地图自带的默认 20px 画法在画布；这里行首都是 14px）。 */ iconLevel?: IconLevel; color?: string; /** 分类值；没有 = 未分类。 */ category?: string | null }
const norm = (t: string): string => t.normalize('NFKC').trim().toLowerCase()
/** 图层里的全部要素行（名称空 = 「未命名」；键 = 图层编号/要素编号，和画布、右栏同一个）。图标一律走统一有效图标。 */
export const itemsOf = (l: MapLayer): ItemRow[] => l.features.map((f) => {
  const st = readFeatureStyle(f.properties[FEATURE_STYLE_KEY])
  const eff = effectiveIcon(l, f)
  return { key: featureKey(l.id, f.id), name: featureName(l, f) || '未命名', ...(eff ? { icon: eff.icon, iconLevel: eff.level } : {}), ...(st?.color ? { color: st.color } : {}), ...(l.fields.category ? { category: featureCategory(l, f) } : {}) }
})
/** 搜索命中的要素行（空串 = 全部）。 */
export const matchItems = (items: readonly ItemRow[], q: string): ItemRow[] => { const k = norm(q); return k ? items.filter((i) => norm(i.name).includes(k)) : [...items] }
export const nameHit = (name: string, q: string): boolean => { const k = norm(q); return !k || norm(name).includes(k) }

/** 一个分类行：id = null 是「未分类」。图标 = 这一类的分类图标（没有就是色标）。 */
export interface CatRow { id: string | null; name: string; count: number; icon?: PointIcon; color?: string }
/** 一层的分类表：登记在前、数据里出现但没登记的在后（categoriesOf），「未分类」只在有点没分类时出现、放最后。 */
export function catRowsOf(l: MapLayer): CatRow[] {
  if (!l.fields.category) return []
  const out: CatRow[] = categoriesOf(l).filter((c) => c.count > 0 || l.style.categories?.some((x) => x.id === c.id)).map((c) => {
    const icon = readPointIcon(l.style.categoryIcons?.[c.id])
    return { id: c.id, name: c.name, count: c.count, ...(icon ? { icon } : {}), ...(c.color ? { color: c.color } : {}) }
  })
  const none = l.features.filter((f) => !featureCategory(l, f)).length
  if (none) out.push({ id: null, name: '未分类', count: none })
  return out
}

/** 左栏摊平后的一行（固定行高，连续滚动 / 虚拟列表用）。 */
export type FlatRow =
  | { kind: 'layer'; key: string; row: FeatureRow; open: boolean; tri: Tri; hasCats: boolean }
  | { kind: 'cat'; key: string; layerId: string; cat: CatRow; open: boolean; on: boolean; color: string }
  | { kind: 'item'; key: string; layerId: string; item: ItemRow; depth: 2 | 3 }
  | { kind: 'empty'; key: string; text: string }
export const ROW_PX = 30
/** 分类的隐藏键（本机勾选记录里）：「图层编号|分类」；未分类用一个固定的内部名，不会和真实分类撞。 */
export const catHiddenKey = (layerId: string, cat: string | null): string => hiddenKey(layerId, cat ?? UNCATEGORIZED)

export interface FlatCtx { q: string; open: ReadonlySet<string>; hidden: ReadonlySet<string>; colors: ReadonlyMap<string, string>; base: MapBase }
/** 图层状态：整层藏 = off；整层显示但有分类被取消 = mixed（父框短横线）；否则 on。 */
export function layerTri(l: Pick<MapLayer, 'id'>, cats: readonly CatRow[], hidden: ReadonlySet<string>): Tri {
  if (hidden.has(l.id)) return 'off'
  return cats.some((c) => hidden.has(catHiddenKey(l.id, c.id))) ? 'mixed' : 'on'
}
/**
 * 把「图层 → 分类 → 要素」整棵树按展开状态和搜索摊平成一列固定行高的行。
 *   搜索：层名命中 = 留整层；分类名命中 = 留整类；要素名命中 = 自动展开所在层和分类。数据全量参与，不是只看渲染出来的。
 *   没有分类列的层直接列要素（两级）；有分类列的层，分类行下才是要素。
 */
export function flatRows(layers: readonly MapLayer[], ctx: FlatCtx): FlatRow[] {
  const out: FlatRow[] = []
  const searching = !!norm(ctx.q)
  for (const l of layers) {
    const row = rowOf(l, ctx.colors.get(l.id) ?? '', ctx.base)
    const cats = catRowsOf(l)
    const layerHit = nameHit(row.name, ctx.q)
    const manual = ctx.open.has(l.id)
    const all = manual || searching ? itemsOf(l) : []
    const body: FlatRow[] = []
    let anyHit = false
    if (cats.length) {
      for (const c of cats) {
        const ck = catHiddenKey(l.id, c.id)
        const catHit = nameHit(c.name, ctx.q)
        const mine = all.filter((i) => (i.category ?? null) === c.id)
        const hits = layerHit || catHit ? mine : matchItems(mine, ctx.q)
        if (searching && !layerHit && !catHit && !hits.length) continue
        if (hits.length || catHit || layerHit) anyHit = true
        const openCat = ctx.open.has(ck) || (searching && !layerHit && !catHit && hits.length > 0)
        body.push({ kind: 'cat', key: `cat:${ck}`, layerId: l.id, cat: c, open: openCat, on: !ctx.hidden.has(l.id) && !ctx.hidden.has(ck), color: c.color ?? ctx.colors.get(l.id) ?? '' })
        if (openCat) for (const it of hits) body.push({ kind: 'item', key: it.key, layerId: l.id, item: it, depth: 3 })
        if (openCat && !hits.length) body.push({ kind: 'empty', key: `empty:${ck}`, text: '这一类没有要素' })
      }
    } else {
      const hits = layerHit ? all : matchItems(all, ctx.q)
      if (hits.length) anyHit = true
      if (manual || (searching && !layerHit)) for (const it of hits) body.push({ kind: 'item', key: it.key, layerId: l.id, item: it, depth: 2 })
      if (manual && !hits.length) body.push({ kind: 'empty', key: `empty:${l.id}`, text: '这一层没有要素' })
    }
    if (searching && !layerHit && !anyHit) continue
    // 层名命中的层只在手动展开时列内容；要素 / 分类名命中的层自动展开
    const open = manual || (searching && !layerHit)
    out.push({ kind: 'layer', key: `layer:${l.id}`, row, open, tri: layerTri(l, cats, ctx.hidden), hasCats: cats.length > 0 })
    if (open) out.push(...body)
  }
  return out
}
