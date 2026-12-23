// 左栏「要素」的纯计算（设计 D17 + M4 第 5 条判定口径）：分组按「对象从哪来」判定，不看文件格式。
//   上组「VTT 战术要素」= 地图自带的场景对象（队伍位置、网格），没有 layer 记录；下组 = 本图当前层级的全部数据图层。
import type { MapBase } from '../../core/map/base'
import { FEATURE_STYLE_KEY, categoriesOf, featureCategory, featureName, readFeatureStyle, type MapLayer } from '../../core/map/layers'
import { readPointIcon, type PointIcon } from '../../core/map/point-icon'
import { effectiveIcon, type IconLevel } from '../../core/map/icon-resolve'
import { featureKey, hiddenKey, UNCATEGORIZED } from '../../core/map/layer-draw'
import { groupTree, type GroupNode } from '../../core/map/layer-groups'

export type Geom = 'point' | 'line' | 'area'
export interface FeatureRow { id: string; name: string; geom: Geom | null; color: string; count: number | null }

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
/** 要素页只列点得到的：没有位置的表、画法还没做的（墙、灯…）在「文件与数据」里看，做好画法就自动出现。 */
export const inFeatureList = (l: Pick<MapLayer, 'meta'>): boolean => l.meta?.geometry !== 'no'
export function rowOf(l: MapLayer, color: string): FeatureRow {
  return { id: l.id, name: l.name, geom: geomOfLayer(l), color, count: l.count === undefined ? l.features.length : l.count }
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
const colorOfCat = (l: MapLayer, f: MapLayer['features'][number]): string | undefined => { const c = featureCategory(l, f); return (c && l.style.categories?.find((x) => x.id === c)?.color) || undefined }
/** 图层里的全部要素行（名称空 = 「未命名」；键 = 图层编号/要素编号，和画布、右栏同一个）。图标一律走统一有效图标。 */
export const itemsOf = (l: MapLayer): ItemRow[] => l.features.map((f) => {
  const st = readFeatureStyle(f.properties[FEATURE_STYLE_KEY])
  const eff = effectiveIcon(l, f)
  return { key: featureKey(l.id, f.id), name: featureName(l, f) || '未命名', ...(eff ? { icon: eff.icon, iconLevel: eff.level } : {}), ...((st?.color ?? colorOfCat(l, f)) ? { color: (st?.color ?? colorOfCat(l, f))! } : {}), ...(l.fields.category ? { category: featureCategory(l, f) } : {}) }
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

/** 左栏摊平后的一行（固定行高，连续滚动 / 虚拟列表用）。ind = 缩进级（作者分组、场景物件组下面的行往里缩）。 */
export type FlatRow =
  | { kind: 'group'; key: string; name: string; path: string[]; ind: number; open: boolean; tri: Tri; layerIds: string[]; /** 这组是互斥组：说明一行灰字。 */ exclusive: boolean; /** 场景物件组。 */ scene: boolean }
  | { kind: 'layer'; key: string; row: FeatureRow; open: boolean; tri: Tri; hasCats: boolean; ind: number; /** 互斥组里的成员：框画成圆形单选。 */ exclusive: boolean }
  | { kind: 'cat'; key: string; layerId: string; cat: CatRow; open: boolean; on: boolean; color: string; ind: number }
  | { kind: 'item'; key: string; layerId: string; item: ItemRow; depth: 2 | 3; ind: number; /** 现在画着没有；can = 所在的图层、分类开着，能单独开关。 */ on: boolean; can: boolean }
  | { kind: 'tiles'; key: string; open: boolean; on: boolean; count: number; missing: number; ind: number }
  | { kind: 'tile'; key: string; id: string; name: string; ind: number }
  | { kind: 'pins'; key: string; open: boolean; count: number; ind: number }
  | { kind: 'pin'; key: string; id: string; name: string; gone: boolean; ind: number }
  | { kind: 'empty'; key: string; text: string }
export const ROW_PX = 30
/** 分类的隐藏键（本机勾选记录里）：「图层编号|分类」；未分类用一个固定的内部名，不会和真实分类撞。 */
export const catHiddenKey = (layerId: string, cat: string | null): string => hiddenKey(layerId, cat ?? UNCATEGORIZED)

/** 场景物件里的图块（官方 Tile）：不是图层，没有 layer 记录；整类显隐记在本机勾选里（hiddenKey）。 */
export interface TilesCtx { hiddenKey: string; rows: ReadonlyArray<{ id: string; name: string }>; missing: number }
/** 场景物件里的笔记图钉（官方 Scene.notes 里插件放的那一类）：每张图一类「笔记图钉」，不是图层；名字 = 指向的页名（可改）。限知看不到的调用方已筛掉。 */
export interface PinsCtx { hiddenKey: string; rows: ReadonlyArray<{ id: string; name: string; gone: boolean }> }
export interface FlatCtx { q: string; open: ReadonlySet<string>; hidden: ReadonlySet<string>; colors: ReadonlyMap<string, string>; base: MapBase; /** 收起着的分组（分组默认展开；键 = 'grp:' + 路径）。 */ closedGroups?: ReadonlySet<string>; tiles?: TilesCtx; pins?: PinsCtx }
export const SCENE_GROUP = '场景物件', DATA_GROUP = '数据图层'
export const groupKeyOf = (path: readonly string[]): string => `grp:${path.join('\u0000')}`
/** 图层状态：整层藏 = off；整层显示但有分类被取消 = mixed（父框短横线）；否则 on。 */
export function layerTri(l: Pick<MapLayer, 'id'>, cats: readonly CatRow[], hidden: ReadonlySet<string>): Tri {
  if (hidden.has(l.id)) return 'off'
  const own = `${l.id}/`
  for (const k of hidden) if (k.startsWith(own)) return 'mixed'
  return cats.some((c) => hidden.has(catHiddenKey(l.id, c.id))) ? 'mixed' : 'on'
}
/**
 * 把「图层 → 分类 → 要素」整棵树按展开状态和搜索摊平成一列固定行高的行。
 *   搜索：层名命中 = 留整层；分类名命中 = 留整类；要素名命中 = 自动展开所在层和分类。数据全量参与，不是只看渲染出来的。
 *   没有分类列的层直接列要素（两级）；有分类列的层，分类行下才是要素。
 */
export function flatRows(all: readonly MapLayer[], ctx: FlatCtx): FlatRow[] {
  const layers = all.filter(inFeatureList)
  const searching = !!norm(ctx.q)
  const byId = new Map(layers.map((l) => [l.id, l]))
  /** 一层的行块（层行 + 展开的分类 / 要素）；搜索排除的层 = 空块。q 给空串 = 当没搜（分组名命中时留整组）。 */
  const block = (l: MapLayer, q: string, ind: number): FlatRow[] => {
    const row = rowOf(l, ctx.colors.get(l.id) ?? '')
    const cats = catRowsOf(l)
    const search = !!norm(q)
    const layerHit = nameHit(row.name, q)
    const manual = ctx.open.has(l.id)
    const all = manual || search ? itemsOf(l) : []
    const body: FlatRow[] = []
    const shown = (key: string, cat: boolean): { on: boolean; can: boolean } => { const can = cat && !ctx.hidden.has(l.id); return { can, on: can && !ctx.hidden.has(key) } }
    let anyHit = false
    if (cats.length) {
      for (const c of cats) {
        const ck = catHiddenKey(l.id, c.id)
        const catHit = nameHit(c.name, q)
        const mine = all.filter((i) => (i.category ?? null) === c.id)
        const hits = layerHit || catHit ? mine : matchItems(mine, q)
        if (search && !layerHit && !catHit && !hits.length) continue
        if (hits.length || catHit || layerHit) anyHit = true
        const openCat = ctx.open.has(ck) || (search && !layerHit && !catHit && hits.length > 0)
        body.push({ kind: 'cat', key: `cat:${ck}`, layerId: l.id, cat: c, open: openCat, on: !ctx.hidden.has(l.id) && !ctx.hidden.has(ck), color: c.color ?? ctx.colors.get(l.id) ?? '', ind: ind + 1 })
        if (openCat) for (const it of hits) body.push({ kind: 'item', key: it.key, layerId: l.id, item: it, depth: 3, ind: ind + 1, ...shown(it.key, !ctx.hidden.has(ck)) })
        if (openCat && !hits.length) body.push({ kind: 'empty', key: `empty:${ck}`, text: '这一类没有要素' })
      }
    } else {
      const hits = layerHit ? all : matchItems(all, q)
      if (hits.length) anyHit = true
      if (manual || (search && !layerHit)) for (const it of hits) body.push({ kind: 'item', key: it.key, layerId: l.id, item: it, depth: 2, ind: ind + 1, ...shown(it.key, true) })
      if (manual && !hits.length) body.push({ kind: 'empty', key: `empty:${l.id}`, text: '这一层没有要素' })
    }
    if (search && !layerHit && !anyHit) return []
    // 层名命中的层只在手动展开时列内容；要素 / 分类名命中的层自动展开
    const open = manual || (search && !layerHit)
    const head: FlatRow = { kind: 'layer', key: `layer:${l.id}`, row, open, tri: layerTri(l, cats, ctx.hidden), hasCats: cats.length > 0, ind, exclusive: !!l.meta?.exclusive }
    return open ? [head, ...body] : [head]
  }
  const triOfLayers = (ids: readonly string[]): Tri => {
    const t = ids.map((id) => { const l = byId.get(id)!; return layerTri(l, catRowsOf(l), ctx.hidden) })
    return !t.length || t.every((x) => x === 'on') ? 'on' : t.every((x) => x === 'off') ? 'off' : 'mixed'
  }
  const tree = groupTree(layers)
  const sceneObjects = (!!ctx.tiles && ctx.tiles.rows.length > 0) || (!!ctx.pins && ctx.pins.rows.length > 0)
  const topGroups: GroupNode[] = [...tree.groups]
  let sceneNode = topGroups.find((g) => g.name === SCENE_GROUP && g.path.length === 1)
  if (sceneObjects && !sceneNode) { sceneNode = { name: SCENE_GROUP, path: [SCENE_GROUP], layers: [], children: [] }; topGroups.push(sceneNode) }
  // 只有数据图层时保持现状（不加组头）；有场景物件才把没分组的数据图层单独放一组「数据图层」
  if (sceneNode && tree.root.length) topGroups.unshift({ name: DATA_GROUP, path: [DATA_GROUP], layers: tree.root, children: [] })
  const rootIds = sceneNode ? [] : tree.root
  const out: FlatRow[] = []
  const allIds = (n: GroupNode): string[] => [...n.layers, ...n.children.flatMap(allIds)]
  const tilesRows = (ind: number): FlatRow[] => {
    const t = ctx.tiles!
    const tk = t.hiddenKey
    const nameOk = (n: string) => nameHit(n, ctx.q)
    const hits = t.rows.filter((r) => !searching || nameOk(r.name) || nameOk('图块'))
    if (searching && !hits.length) return []
    const open = ctx.open.has(tk) || (searching && !nameOk('图块') && hits.length > 0)
    const rows: FlatRow[] = [{ kind: 'tiles', key: `tiles:${tk}`, open, on: !ctx.hidden.has(tk), count: t.rows.length, missing: t.missing, ind }]
    if (open) for (const r of hits) rows.push({ kind: 'tile', key: `tile:${r.id}`, id: r.id, name: r.name, ind: ind + 1 })
    return rows
  }
  const pinRows = (ind: number): FlatRow[] => {
    const p = ctx.pins
    if (!p || !p.rows.length) return []
    const nameOk = (n: string) => nameHit(n, ctx.q)
    const hits = p.rows.filter((r) => !searching || nameOk(r.name) || nameOk('笔记图钉'))
    if (searching && !hits.length) return []
    const open = ctx.open.has(p.hiddenKey) || (searching && !nameOk('笔记图钉') && hits.length > 0)
    const rows: FlatRow[] = [{ kind: 'pins', key: `pins:${p.hiddenKey}`, open, count: p.rows.length, ind }]
    if (open) for (const r of hits) rows.push({ kind: 'pin', key: `pin:${r.id}`, id: r.id, name: r.name, gone: r.gone, ind: ind + 1 })
    return rows
  }
  const emit = (n: GroupNode, ind: number): void => {
    const ids = allIds(n)
    const gHit = searching && nameHit(n.name, ctx.q)
    const mine = n.layers.flatMap((id) => block(byId.get(id)!, gHit ? '' : ctx.q, ind + 1))
    const kids: FlatRow[] = []
    const saved = out.length
    for (const c of n.children) emit(c, ind + 1)
    kids.push(...out.splice(saved))
    const tileRows = sceneNode === n && sceneObjects ? [...(ctx.tiles && ctx.tiles.rows.length ? tilesRows(ind + 1) : []), ...pinRows(ind + 1)] : []
    if (searching && !gHit && !mine.length && !kids.length && !tileRows.length) return
    const key = groupKeyOf(n.path)
    const open = !ctx.closedGroups?.has(key) || (searching && !gHit)
    const exclusive = n.layers.some((id) => byId.get(id)?.meta?.exclusive)
    out.push({ kind: 'group', key, name: n.name, path: n.path, ind, open, tri: triOfLayers(ids), layerIds: ids, exclusive, scene: sceneNode === n })
    if (open) out.push(...mine, ...kids, ...tileRows)
  }
  for (const g of topGroups) emit(g, 0)
  for (const id of rootIds) out.push(...block(byId.get(id)!, ctx.q, 0))
  return out
}
