// 左栏【笔记】自动排的那几组（设计稿 §5.3.2，单元 2 指令 §2.1）：地图集 › 章节 › 地图 › 区域 › 地点 › 笔记，和人物、物品、资料条目身上的笔记。
//   只算不存：存档里没有这几层，每次照「谁放在哪」现排。只列有笔记的，和它们的上级；一篇都没有的组不交出来。
//   名字、先后、区域由外面给：这里不认识图层、人物表、资料库。限知下看不见的东西，外面不给名字，这里就整行不出。
import type { MapView, SceneData } from './data'
import { refKey, type HolderRef } from './refs'
import { buildTree, siblingCmp, type MapTreeNode, type SortMode } from './tree'

export type PlaceKind = 'atlas' | 'chapter' | 'scene' | 'layer' | 'area' | 'spot' | 'person' | 'item' | 'entry'
export interface PlacedNote { note: string; page: string | null; /** 放着它的东西；图钉给地图和图钉编号。 */ via: HolderRef | { kind: 'pin'; scene: string; pin: string }; /** 同一处钉了好几个的：别的几个图钉。 */ more?: string[] }
export interface PlaceNode { kind: PlaceKind; key: string; name: string; notes: PlacedNote[]; kids: PlaceNode[]; /** 不重复的篇数，含下面各层。 */ count: number; /** 灰字：物品写在谁身上，资料写类别。 */ hint?: string; /** 区域还没算完。 */ pending?: boolean }
export interface PlaceGroups { maps: PlaceNode[]; people: PlaceNode[]; items: PlaceNode[]; entries: PlaceNode[] }
/** 一个东西在哪几层区域里（区域的要素键），大的在外；没算过 = null。 */
export type AreaPath = (holderKey: string) => string[] | null
/** 一个东西现在叫什么；rank = 在自己那个列表里排第几（要素、人物的先后）。看不见、没了 = null。 */
export interface Thing { name: string; rank: number; hint?: string }

export interface PlaceInput {
  view: MapView
  /** 地图怎么排，和【地图】页签同一个设置。 */
  order: SortMode
  /** 每个东西上放着的笔记，按它自己的先后。 */
  held: ReadonlyArray<{ holder: HolderRef; notes: ReadonlyArray<{ note: string; page: string | null }> }>
  pins: ReadonlyArray<{ scene: string; pin: string; note: string; page: string | null }>
  /** 要素在哪张图上；没有这个图层 = null。 */
  sceneOf: (layer: string) => string | null
  thing: (key: string) => Thing | null
  /** 区域（要素键「图层/要素」）叫什么；没有名字、看不见 = null，跳过这一层。 */
  area: (featureKey: string) => Thing | null
  /** 一块区域在树里的钥匙；来源图钉带着的区块就是那个图钉（同一行）。没给 = 要素键。 */
  keyOf?: (area: string) => string
  areas: AreaPath
  /** 有原件笔记的地点：照【地图】页签的图层和分类分组（外层在前）；别的 = null，照区域排。 */
  groups?: (key: string) => Array<{ key: string; name: string; rank: number }> | null
}

export const pinKey = (scene: string, pin: string): string => refKey({ kind: 'embedded', scene, field: 'notes', id: pin })
export const featureHolder = (key: string): HolderRef => { const i = key.lastIndexOf('/'); return { kind: 'feature', layer: key.slice(0, i), feature: key.slice(i + 1) } }

/** 一个文件夹往上的整条（最外层在前）；断了、成环 = 到那里为止。 */
export function folderPathOf(view: MapView, folder: string | null | undefined): Array<{ id: string; name: string; sort: number }> {
  const byId = new Map(view.folders.filter((f) => f.type === 'Scene').map((f) => [f._id, f])), out: Array<{ id: string; name: string; sort: number }> = [], seen = new Set<string>()
  for (let cur = folder ? byId.get(folder) : undefined; cur && !seen.has(cur._id); cur = cur.folder ? byId.get(cur.folder) : undefined) { seen.add(cur._id); out.unshift({ id: cur._id, name: cur.name, sort: cur.sort ?? 0 }) }
  return out
}

/** 一篇的钥匙：好几页的日志，一页是一篇。 */
export const unitKey = (n: { note: string; page: string | null }): string => `${n.note}|${n.page ?? ''}`

interface Draft extends Omit<PlaceNode, 'kids' | 'count'> { rank: number; kids: Map<string, Draft> }
const draft = (kind: PlaceKind, key: string, t: Thing): Draft => ({ kind, key, name: t.name, rank: t.rank, ...(t.hint ? { hint: t.hint } : {}), notes: [], kids: new Map() })
const child = (at: Draft, kind: PlaceKind, key: string, t: Thing): Draft => { let k = at.kids.get(key); if (!k) at.kids.set(key, k = draft(kind, key, t)); return k }
/** 同一层里：原件地点的图层分类组，再区域，再地点（各照要素的先后），子地图在最后。章节在没分章的地图前面。 */
const LATE: Partial<Record<PlaceKind, number>> = { layer: -1, spot: 1, scene: 2 }
function finish(d: Draft): { node: PlaceNode; all: Set<string> } | null {
  const kids = [...d.kids.values()].sort((a, b) => (LATE[a.kind] ?? 0) - (LATE[b.kind] ?? 0) || a.rank - b.rank).map(finish).filter((x): x is NonNullable<typeof x> => !!x)
  if (!d.notes.length && !kids.length) return null
  // 同一处钉了好几个图钉的同一篇：只列一行
  const mine = new Map(d.notes.map((n) => [unitKey(n), n] as const).reverse()), pinsOf = (k: string): string[] => d.notes.flatMap((n) => (n.via.kind === 'pin' && unitKey(n) === k ? [n.via.pin] : []))
  const all = new Set(mine.keys()), notes = d.notes.filter((n) => mine.get(unitKey(n)) === n).map((n) => { const more = n.via.kind === 'pin' ? pinsOf(unitKey(n)).slice(1) : []; return more.length ? { ...n, more } : n })
  for (const k of kids) for (const n of k.all) all.add(n)
  return { node: { kind: d.kind, key: d.key, name: d.name, notes, kids: kids.map((k) => k.node), count: all.size, ...(d.hint ? { hint: d.hint } : {}), ...(d.pending ? { pending: true } : {}) }, all }
}
const done = (l: Iterable<Draft>): PlaceNode[] => [...l].sort((a, b) => a.rank - b.rank).flatMap((d) => { const x = finish(d); return x ? [x.node] : [] })

export function placeNotes(i: PlaceInput): PlaceGroups {
  // ───── 地图这一组：先照【地图】页签的树把每张图摆好，再往里放 ─────
  const tops = new Map<string, Draft>(), scenes = new Map<string, Draft>(), folderAt = new Map(i.view.folders.filter((f) => f.type === 'Scene').sort(siblingCmp(i.order)).map((f, n) => [f._id, n]))
  const NONE = 'none', boxOf = (s: SceneData): Draft | null => {
    let at: Draft | null = null
    for (const [n, f] of folderPathOf(i.view, s.folder).entries()) {
      const t = { name: f.name, rank: folderAt.get(f.id) ?? 0 }, key = `folder:${f.id}`
      if (!at) { at = tops.get(key) ?? draft('atlas', key, t); tops.set(key, at) } else at = child(at, n ? 'chapter' : 'atlas', key, t)
    }
    return at
  }
  let turn = 0
  const lay = (n: MapTreeNode, up: Draft | null): void => {
    const key = refKey({ kind: 'scene', scene: n.scene._id }), box = up ?? boxOf(n.scene) ?? tops.get(NONE) ?? draft('atlas', NONE, { name: '没有归进地图集', rank: Number.MAX_SAFE_INTEGER })
    if (box.key === NONE) tops.set(NONE, box)
    const t = i.thing(key)
    if (!t) return
    const me = child(box, 'scene', key, { ...t, rank: turn++ })
    scenes.set(n.scene._id, me)
    for (const k of n.children) lay(k, me)
  }
  for (const n of buildTree(i.view.scenes, i.order)) lay(n, null)

  /** 在一张图里按区域一层层进去。区域没算过：先直接排在图下面。 */
  const inside = (scene: Draft, key: string): Draft => {
    const path = i.areas(key)
    if (!path) { scene.pending = true; return scene }
    let at = scene
    // 图钉带着自己的区块时，它也在自己那一块里：不把自己排成自己的上级
    for (const a of path) { const k = i.keyOf?.(a) ?? refKey(featureHolder(a)), t = k === key ? null : i.area(a); if (t) at = child(at, 'area', k, t) }
    return at
  }
  const people = new Map<string, Draft>(), items = new Map<string, Draft>(), entries = new Map<string, Draft>()
  const flat = (m: Map<string, Draft>, kind: PlaceKind, key: string, t: Thing): Draft => { const d = m.get(key) ?? draft(kind, key, t); m.set(key, d); return d }
  for (const h of i.held) {
    const key = refKey(h.holder), t = h.holder.kind === 'scene' ? null : i.thing(key)
    let at: Draft | null = null
    switch (h.holder.kind) {
      case 'scene': at = scenes.get(h.holder.scene) ?? null; break
      case 'feature': case 'embedded': {
        const id = h.holder.kind === 'embedded' ? h.holder.scene : i.sceneOf(h.holder.layer), scene = id ? scenes.get(id) : null
        // 自己就是一块区域：上级几层里不会有它自己；别人排在它里面时已经建好的，就是同一行
        const grouped = scene && t ? i.groups?.(key) : null
        if (scene && t && grouped) at = child(grouped.reduce<Draft>((up, g) => child(up, 'layer', `${up.key}/${g.key}`, g), scene), 'spot', key, t)
        else if (scene && t) { const up = inside(scene, key); at = up.kids.get(key) ?? child(up, 'spot', key, t) }
        break
      }
      case 'actor': if (t) at = flat(people, 'person', key, t); break
      case 'item': if (t) at = flat(items, 'item', key, t); break
      case 'entry': if (t) at = flat(entries, 'entry', key, t); break
    }
    at?.notes.push(...h.notes.map((n) => ({ ...n, via: h.holder })))
  }
  // 图钉不单独占一行，那篇直接排在图钉所在的区域下面
  for (const p of i.pins) {
    const scene = scenes.get(p.scene)
    if (scene) inside(scene, pinKey(p.scene, p.pin)).notes.push({ note: p.note, page: p.page, via: { kind: 'pin', scene: p.scene, pin: p.pin } })
  }
  return { maps: done(tops.values()), people: done(people.values()), items: done(items.values()), entries: done(entries.values()) }
}
