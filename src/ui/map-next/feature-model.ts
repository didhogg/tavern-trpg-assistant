// 左栏「要素」的纯计算（设计 D17 + M4 第 5 条判定口径）：分组按「对象从哪来」判定，不看文件格式。
//   上组「VTT 战术要素」= 地图自带的场景对象（队伍位置、网格），没有 layer 记录；下组 = 本图当前层级的全部数据图层。
import type { MapBase } from '../../core/map/base'
import { featureName, nameText, type MapFeature, type MapLayer } from '../../core/map/layers'
import { readPointIcon, type PointIcon } from '../../core/map/point-icon'
import { effectiveIcon, type IconLevel } from '../../core/map/icon-resolve'
import { shownColor, featureKey, hiddenKey } from '../../core/map/layer-draw'
import { foldersOf, isUncategorized, UNCATEGORIZED, type Folder } from '../../core/map/folders'
import { itemShown, triOfLayer, type Tri } from '../../core/map/visibility'
import { groupTree, type GroupNode } from '../../core/map/layer-groups'
export type { Tri } from '../../core/map/visibility'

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

// ── 图层下面：文件夹（作者的分类，几层都行，core/map/folders.ts）、具体要素行；作者没分类的层直接列要素
export interface ItemRow { key: string; name: string; /** 改名格子里的原文，和显示的不一样才给。 */ text?: string; /** 统一有效图标（icon-resolve.ts）：有就在行首代替小圆点。 */ icon?: PointIcon; /** 图标来自哪一级（地图自带的默认 20px 画法在画布；这里行首都是 14px）。 */ iconLevel?: IconLevel; color?: string }
const norm = (t: string): string => t.normalize('NFKC').trim().toLowerCase()
const nameOf = (l: MapLayer, f: MapFeature): string => featureName(l, f) || '未命名'
/** 一个要素行（键 = 图层编号/要素编号，和画布、右栏同一个）。图标一律走统一有效图标；颜色 = 自己的 → 所在文件夹的。 */
export function itemOf(l: MapLayer, f: MapFeature): ItemRow {
  const eff = effectiveIcon(l, f), raw = nameText(l, f), color = shownColor(l, f, '') // 空 = 跟着这一层，由左栏配
  return { key: featureKey(l.id, f.id), name: nameOf(l, f), ...(raw !== null && raw !== nameOf(l, f) ? { text: raw } : {}), ...(eff ? { icon: eff.icon, iconLevel: eff.level } : {}), ...(color ? { color } : {}) }
}
export const nameHit = (name: string, q: string): boolean => { const k = norm(q); return !k || norm(name).includes(k) }

/** 一个文件夹行：id = null 是图层最外面的「未分类」。图标 = 这个文件夹定的图标（没有就是色标）。 */
export interface CatRow { id: string | null; name: string; count: number; icon?: PointIcon; color?: string }
export function catRowOf(l: MapLayer, f: Folder): CatRow {
  const icon = readPointIcon(l.style.categoryIcons?.[f.id])
  return { id: f.id === UNCATEGORIZED ? null : f.id, name: f.name, count: f.count, ...(icon ? { icon } : {}), ...(f.color && !isUncategorized(f) ? { color: f.color } : {}) }
}

/** 左栏摊平后的一行（固定行高，连续滚动 / 虚拟列表用）。ind = 缩进级（作者分组、场景物件组下面的行往里缩）。 */
export type FlatRow =
  | { kind: 'group'; key: string; name: string; path: string[]; ind: number; open: boolean; tri: Tri; layerIds: string[]; /** 这组是互斥组：说明一行灰字。 */ exclusive: boolean; /** 场景物件组。 */ scene: boolean }
  | { kind: 'layer'; key: string; row: FeatureRow; open: boolean; tri: Tri; hasCats: boolean; ind: number; /** 互斥组里的成员：框画成圆形单选。 */ exclusive: boolean }
  | { kind: 'cat'; key: string; layerId: string; cat: CatRow; open: boolean; tri: Tri; color: string; ind: number }
  | { kind: 'item'; key: string; layerId: string; item: ItemRow; ind: number; /** 现在画着没有；can = 所在的图层、文件夹开着，能单独开关。 */ on: boolean; can: boolean }
  | { kind: 'tiles'; key: string; open: boolean; on: boolean; count: number; missing: number; ind: number }
  | { kind: 'tile'; key: string; id: string; name: string; ind: number }
  | { kind: 'pins'; key: string; open: boolean; count: number; ind: number }
  | { kind: 'pin'; key: string; id: string; name: string; gone: boolean; ind: number }
  | { kind: 'empty'; key: string; text: string }
/** 文件夹的隐藏键，也是它展开没展开的键：「图层编号|文件夹编号」；未分类用一个固定的内部名，不会和真实分类撞。 */
export const catHiddenKey = (layerId: string, cat: string | null): string => hiddenKey(layerId, cat ?? UNCATEGORIZED)

/** 场景物件里的图块（官方 Tile）：不是图层，没有 layer 记录；整类显隐记在本机勾选里（hiddenKey）。 */
export interface TilesCtx { hiddenKey: string; rows: ReadonlyArray<{ id: string; name: string }>; missing: number }
/** 场景物件里的笔记图钉（官方 Scene.notes 里插件放的那一类）：每张图一类「笔记图钉」，不是图层；名字 = 指向的页名（可改）。限知看不到的调用方已筛掉。 */
export interface PinsCtx { hiddenKey: string; rows: ReadonlyArray<{ id: string; name: string; gone: boolean }> }
export interface FlatCtx { q: string; open: ReadonlySet<string>; hidden: ReadonlySet<string>; colors: ReadonlyMap<string, string>; base: MapBase; /** 收起着的分组（分组默认展开；键 = 'grp:' + 路径）。 */ closedGroups?: ReadonlySet<string>; /** 搜索时用户自己开过、收过的（清空就不算了）。 */ found?: ReadonlyMap<string, boolean>; tiles?: TilesCtx; pins?: PinsCtx }
/** 图块行叫什么（tileLabel），同名的后面加 #2、#3。 */
export function tileRows(list: ReadonlyArray<{ id: string; src: string; name?: string }>, assetName: (src: string) => string | null): Array<{ id: string; name: string }> {
  const seen = new Map<string, number>()
  return list.map((t) => { const base = tileLabel(t, assetName), n = (seen.get(base) ?? 0) + 1; seen.set(base, n); return { id: t.id, name: n > 1 ? `${base} #${n}` : base } })
}
/** 图块给人看的名字，全插件只有这一处：写了名字用名字；否则用贴图文件名。存进图库的文件名是一长串编号，先查它原来叫什么（assetName），查不到写通用名。 */
export function tileLabel(t: { src: string; name?: string }, assetName: (src: string) => string | null): string {
  if (t.name) return t.name
  if (/^(data|blob):/.test(t.src)) return '内嵌的图片'
  const f = (t.src.split('/').pop() ?? '').trim()
  return !f ? '没有贴图' : /^[0-9a-f]{32,}(\.\w+)?$/i.test(f) ? assetName(t.src) ?? '图库里的图' : f
}
export const SCENE_GROUP = '场景物件', DATA_GROUP = '数据图层'
export const groupKeyOf = (path: readonly string[]): string => `grp:${path.join('\u0000')}`
/**
 * 把「图层 → 文件夹（一层层往下）→ 要素」整棵树按展开状态和搜索摊平成一列固定行高的行。
 *   搜索：层名命中 = 留整层；文件夹名命中 = 留整个文件夹；要素名命中 = 自动展开所在的层和各级文件夹。数据全量参与，不是只看渲染出来的。
 */
export function flatRows(all: readonly MapLayer[], ctx: FlatCtx): FlatRow[] {
  const layers = all.filter(inFeatureList)
  const searching = !!norm(ctx.q), wants = (k: string): boolean => ctx.found?.get(k) ?? ctx.open.has(k), shut = (k: string): boolean => ctx.found?.get(k) === false
  const byId = new Map(layers.map((l) => [l.id, l]))
  const tris = new Map<MapLayer, ReturnType<typeof triOfLayer>>()
  const triOf = (l: MapLayer): ReturnType<typeof triOfLayer> => { let t = tris.get(l); if (!t) { t = triOfLayer(l, ctx.hidden); tris.set(l, t) } return t }
  /** 一层的行块（层行 + 展开的文件夹 / 要素）；搜索排除的层 = 空块。q 给空串 = 当没搜（分组名命中时留整组）。 */
  const block = (l: MapLayer, q: string, ind: number): FlatRow[] => {
    const row = rowOf(l, ctx.colors.get(l.id) ?? ''), tree = foldersOf(l), tri = triOf(l), search = !!norm(q)
    const items = (list: readonly MapFeature[], every: boolean, at: number): FlatRow[] => list.filter((f) => every || nameHit(nameOf(l, f), q)).map((f) => { const item = itemOf(l, f); return { kind: 'item', key: item.key, layerId: l.id, item, ind: at, ...itemShown(l, f, ctx.hidden) } })
    /** every = 上级的名字已经命中，下面整个留着。 */
    const folder = (f: Folder, every: boolean, at: number): FlatRow[] => {
      const key = catHiddenKey(l.id, f.id), hit = every || nameHit(f.name, q), manual = wants(key)
      const body = manual || (search && !hit) ? [...f.children.flatMap((c) => folder(c, hit, at + 1)), ...items(f.own, hit, at + 1)] : []
      if (search && !hit && !body.length) return []
      const open = manual || body.length > 0
      if (open && !body.length) body.push({ kind: 'empty', key: `empty:${key}`, text: '这一类没有要素' })
      if (shut(key)) return [{ kind: 'cat', key: `cat:${key}`, layerId: l.id, cat: catRowOf(l, f), open: false, tri: tri.of(f), color: f.color ?? ctx.colors.get(l.id) ?? '', ind: at }]
      return [{ kind: 'cat', key: `cat:${key}`, layerId: l.id, cat: catRowOf(l, f), open, tri: tri.of(f), color: f.color ?? ctx.colors.get(l.id) ?? '', ind: at }, ...body]
    }
    const hit = nameHit(row.name, q), manual = wants(l.id)
    const body = manual || (search && !hit) ? [...tree.top.flatMap((f) => folder(f, hit, ind + 1)), ...items(tree.loose, hit, ind + 1)] : []
    if (search && !hit && !body.length) return []
    if (manual && !body.length) body.push({ kind: 'empty', key: `empty:${l.id}`, text: '这一层没有要素' })
    // 层名命中的层只在手动展开时列内容；要素 / 文件夹名命中的层自动展开
    return [{ kind: 'layer', key: `layer:${l.id}`, row, open: !shut(l.id) && (manual || (search && !hit)), tri: tri.layer, hasCats: tree.top.length > 0, ind, exclusive: !!l.meta?.exclusive }, ...(shut(l.id) ? [] : body)]
  }
  const triOfLayers = (ids: readonly string[]): Tri => {
    const t = ids.map((id) => triOf(byId.get(id)!).layer)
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
    const open = !shut(tk) && (wants(tk) || (searching && !nameOk('图块') && hits.length > 0))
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
    const open = !shut(p.hiddenKey) && (wants(p.hiddenKey) || (searching && !nameOk('笔记图钉') && hits.length > 0))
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
    const open = !shut(key) && (!ctx.closedGroups?.has(key) || searching)
    const exclusive = n.layers.some((id) => byId.get(id)?.meta?.exclusive)
    out.push({ kind: 'group', key, name: n.name, path: n.path, ind, open, tri: triOfLayers(ids), layerIds: ids, exclusive, scene: sceneNode === n })
    if (open) out.push(...mine, ...kids, ...tileRows)
  }
  for (const g of topGroups) emit(g, 0)
  for (const id of rootIds) out.push(...block(byId.get(id)!, ctx.q, 0))
  return out
}

/** 只看：这一行自己勾了 = 'own'，上一层勾了 = 'above'（这一行就不用再勾）。 */
export function behindOf(l: MapLayer, f: Folder | null, behind: ReadonlySet<string>): 'own' | 'above' | null {
  if (!behind.size) return null
  if (f) { if (behind.has(l.id)) return 'above'; for (let x = f.parent; x; x = x.parent) if (behind.has(catHiddenKey(l.id, x.id))) return 'above' }
  return behind.has(f ? catHiddenKey(l.id, f.id) : l.id) ? 'own' : null
}
