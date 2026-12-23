// 要素显示开关（M4 B2，设计 §0.0 M4 第 1 条）：只存本机、按图各记各的，绝不写战役存档。
//   本机有这张图的记录 = 完全按记录（记录里列的键就是藏起来的）；没有记录 = 默认（文件里 visible:false 的层藏着、画图用的底子不勾、网格自带的显示设置）。
//   没勾的画布不画、点不到、不列在附近（规划 §3「只看一个勾」）；位置链另管，不看这里。
import { OBJECT_KEYS } from './objects'
import { featuresIn, foldersOf, type Folder } from './folders'
import { featureKey, hiddenKey, isPlaceHidden, looseKey } from './layer-draw'
import type { MapFeature, MapLayer } from './layers'

export type LayerVisible = Pick<MapLayer, 'id' | 'visible'> & Partial<MapLayer>
const isLayer = (l: LayerVisible): l is MapLayer => !!l.features && !!l.fields && !!l.style

// ───────── 默认不勾 ─────────
type Shape = 'none' | 'point' | 'drawn'
const hasCoords = (c: unknown): boolean => Array.isArray(c) && c.length > 0 && (typeof c[0] === 'number' || c.some(hasCoords))
/** 有没有坐标；是不是点（几种形状写在一起的，有一样是点就算点）。 */
function shapeOf(g: MapFeature['geometry']): Shape {
  if (!g) return 'none'
  if (g.type === 'GeometryCollection') { const each = g.geometries.map(shapeOf); return each.includes('point') ? 'point' : each.includes('drawn') ? 'drawn' : 'none' }
  return !hasCoords(g.coordinates) ? 'none' : g.type === 'Point' || g.type === 'MultiPoint' ? 'point' : 'drawn'
}
interface Quiet { keys: string[]; /** 除了默认不勾的，这一层还有没有别的画得出来的。 */ others: boolean }
const quiets = new WeakMap<MapLayer, Quiet>()
/** 一层里默认不勾的：最里面那层文件夹里，一个有自己内容的都没有的线和面。点照画；SVG 自己的图形由它的勾管着原图，也照画。 */
function quietOf(l: MapLayer): Quiet {
  const had = quiets.get(l)
  if (had) return had
  const out: Quiet = { keys: [], others: false }
  const group = (list: readonly MapFeature[], node: Folder | null): void => {
    const lines: MapFeature[] = []
    let points = false, own = false
    for (const f of list) { const s = shapeOf(f.geometry); if (!f.bare) own = true; if (s === 'point') points = true; else if (s === 'drawn') lines.push(f) }
    if (own || !lines.length) { if (points || lines.length) out.others = true; return }
    // 点和线混在一起、又都没有内容：只关线和面，一个一个记
    if (points) { out.others = true; out.keys.push(...lines.map((f) => featureKey(l.id, f.id))) }
    else out.keys.push(node && !node.children.length ? hiddenKey(l.id, node.id) : looseKey(l.id, node))
  }
  if (l.meta?.paintedByBase) out.others = l.features.length > 0
  else { const t = foldersOf(l); for (const f of t.all) group(f.own, f); group(t.loose, null) }
  quiets.set(l, out)
  return out
}
/**
 * 没动过勾选时藏着什么；「恢复默认」也回到它。pictured = 这一层所在的楼层有没有底图：有底图才关底子。
 * 例外：除了底子，从文件里读出来的别的什么都没有（一张图配一份没写名字的省界）时照画，不然像没导进来。还有没读完的层就先不下这个结论。
 */
export function defaultHidden(layers: readonly LayerVisible[], gridHidden: boolean, pictured: (l: LayerVisible) => boolean = () => false): Set<string> {
  const out = new Set<string>()
  if (gridHidden) out.add(OBJECT_KEYS.grid)
  for (const l of layers) if (l.visible === false) out.add(l.id)
  const read = layers.filter((l): l is MapLayer => isLayer(l) && l.origin?.type === 'source' && l.visible !== false)
  const seen = read.map((l) => ({ l, q: quietOf(l) })), quiet = seen.filter((x) => x.q.keys.length && pictured(x.l))
  const alone = !read.some((l) => l.pending) && !seen.some((x) => x.q.others || (x.q.keys.length && !quiet.includes(x)))
  if (!alone) for (const x of quiet) for (const k of x.q.keys) out.add(k)
  return out
}
/** 这张图现在藏着什么：有本机记录 = 完全按记录，没有 = 按默认。 */
export const effectiveHidden = (record: readonly string[] | undefined, defaults: () => Set<string>): Set<string> => (record ? new Set(record) : defaults())
/** 勾选一批键（show = true 显出来 / false 藏起来），交回新的隐藏键列表（顺序稳定、不重复）。 */
export function withShown(hidden: Iterable<string>, keys: readonly string[], show: boolean): string[] {
  const next = new Set(hidden)
  for (const k of keys) { if (show) next.delete(k); else next.add(k) }
  return [...next]
}

// ───────── 左栏的勾：图层、文件夹（几层都行）、直接挂着的对象 ─────────
export type Tri = 'on' | 'off' | 'mixed'
/** 图层（null）或它里面的一个文件夹。 */
type Node = Folder | null
const keyOf = (l: MapLayer, n: Node): string => hiddenKey(l.id, n?.id)
const childrenOf = (l: MapLayer, n: Node): Folder[] => (n ? n.children : foldersOf(l).top)
const ownOf = (l: MapLayer, n: Node): MapFeature[] => (n ? n.own : foldersOf(l).loose)
const within = (l: MapLayer, n: Node): Folder[] => childrenOf(l, n).flatMap((c) => [c, ...within(l, c)])
const without = (l: MapLayer, n: Node): string[] => [...childrenOf(l, n).map((c) => keyOf(l, c)), ...(ownOf(l, n).length ? [looseKey(l.id, n)] : [])]
/** 一个文件夹的各级上级，图层（null）在最前。 */
function above(n: Folder): Node[] { const out: Node[] = []; for (let x = n.parent; x; x = x.parent) out.unshift(x); return [null, ...out] }

/** 打开一个：它和它下面的全部打开。上级是整个关着的，就打开上级、只留这一个，别的照旧关着。 */
export function showNode(l: MapLayer, n: Node, hidden: Iterable<string>): string[] {
  const next = new Set(hidden)
  if (n) for (const up of above(n)) if (next.delete(keyOf(l, up))) for (const k of without(l, up)) next.add(k)
  for (const k of [keyOf(l, n), looseKey(l.id, n), ...within(l, n).flatMap((c) => [keyOf(l, c), looseKey(l.id, c)])]) next.delete(k)
  if (n) for (const up of above(n)) next.delete(keyOf(l, up))
  const mine = n ? new Set(featuresIn(n).map((f) => featureKey(l.id, f.id))) : null, head = `${l.id}/`
  for (const k of [...next]) if (k.startsWith(head) && (!mine || mine.has(k))) next.delete(k)
  return [...next]
}
export const hideNode = (l: MapLayer, n: Node, hidden: Iterable<string>): string[] => withShown(hidden, [keyOf(l, n)], false)
/** 这一层里只留这一个文件夹。 */
export function onlyNode(l: MapLayer, n: Folder, hidden: Iterable<string>): string[] {
  const path = new Set<Node>([n, ...above(n)]), next = new Set(showNode(l, n, hidden))
  for (const up of above(n)) for (const k of without(l, up)) next.add(k)
  for (const p of path) next.delete(keyOf(l, p))
  return [...next]
}
/** 图层和它每个文件夹的勾：全开、全关、开了一部分。 */
export function triOfLayer(l: MapLayer, hidden: ReadonlySet<string>): { layer: Tri; of(f: Folder): Tri } {
  const tree = foldersOf(l), each = new Map<Folder, Tri>(), single = new Map<Node, number>(), head = `${l.id}/`
  let bare: Set<string> | null = null
  for (const k of hidden) if (k.startsWith(head)) { const id = k.slice(head.length), n = tree.at.get(id) ?? null; if (n || (bare ??= new Set(tree.loose.map((f) => f.id))).has(id)) single.set(n, (single.get(n) ?? 0) + 1) }
  const walk = (n: Node, off: boolean): Tri => {
    const shut = off || hidden.has(keyOf(l, n)), kids = childrenOf(l, n), own = ownOf(l, n).length, parts: Tri[] = []
    for (const c of kids) { const t = walk(c, shut); if (c.count || t === 'off') parts.push(t) }
    if (own) { const gone = single.get(n) ?? 0; parts.push(hidden.has(looseKey(l.id, n)) || gone >= own ? 'off' : gone ? 'mixed' : 'on') }
    const t: Tri = shut ? 'off' : !parts.length || parts.every((x) => x === 'on') ? 'on' : parts.every((x) => x === 'off') ? 'off' : 'mixed'
    if (n) each.set(n, t)
    return t
  }
  const layer = walk(null, false)
  return { layer, of: (f) => each.get(f) ?? 'on' }
}
/** 单个对象的勾：can = 上级都开着，能单独开关。 */
export function itemShown(l: MapLayer, f: MapFeature, hidden: ReadonlySet<string>): { on: boolean; can: boolean } {
  const can = !isPlaceHidden(hidden, l, f)
  return { can, on: can && !hidden.has(featureKey(l.id, f.id)) }
}
