// 【关联 · 地图】（稿 §5.9.10，纯计算）：上半截就是左栏【地图】那棵的行，下半截就是【要素】那棵的行，只留有关联的那几枝，不自己拼上级。
import { folderOf, type Folder } from '../../../core/map/folders'
import type { MapLayer } from '../../../core/map/layers'
import type { LinkItem } from '../../../core/map/links-of'
import { DATA_GROUP, GEOM_ICON, catHiddenKey, flatRows, type FlatRow } from '../feature-model'
import type { MapNode } from '../tree-model'
import { goneGroup, type RelNode } from './rel-tree'

export type MapTarget = { kind: 'scene'; scene: string; level?: string } | { kind: 'feature'; layer: string; feature: string } | { kind: 'embedded'; scene: string; field: string; id: string }
export interface MapLink { item: LinkItem; to: MapTarget }
export interface MapRowsCtx {
  /** 左栏【地图】完整的那棵（含楼层），先后也照它。 */
  roots: readonly MapNode[]
  /** 这张图的全部图层，先后照左栏。 */
  layers: (scene: string) => readonly MapLayer[]
  /** 图层在哪张图上；不知道 = null。 */
  sceneOf: (layer: string) => string | null
  /** 这个地点去找过了没有：没找过的，先不说它没了。 */
  settled: (key: string) => boolean
  /** 去读过、没读出来（来源打不开）：写没读出来，不说没了，也不算“还没查完”。 */
  failed?: (key: string) => boolean
  /** 图块、图钉：名字和在哪几层；没有了 = null。 */
  object: (scene: string, field: string, id: string) => { name: string; levels: readonly string[] } | null
  levelName: (scene: string, level: string) => string
  /** 地图那一行的灰字（2层 · 含玩家版）。 */
  mapLine: (scene: string) => string
  /** 换文件以后没找到的，原来叫什么；真删了 = null。 */
  lostName: (key: string) => string | null
}
const FIELD_NAME: Record<string, string> = { tiles: '图块', notes: '笔记图钉' }
const ICON: Partial<Record<MapNode['kind'], string>> = { atlas: 'folder-simple', chapter: 'folder-simple', scene: 'map-trifold', level: 'cube' }

/** 平的行（ind = 第几级）→ 一层层的；只留下面有关联的。 */
function nest(rows: readonly FlatRow[], make: (r: FlatRow) => RelNode | null): RelNode[] {
  const top: RelNode[] = [], up: Array<{ ind: number; kids: RelNode[] }> = [{ ind: -1, kids: top }]
  for (const r of rows) {
    if (r.kind === 'empty') continue
    while (up.length > 1 && up.at(-1)!.ind >= r.ind) up.pop()
    const n = make(r)
    if (!n) continue
    up.at(-1)!.kids.push(n); up.push({ ind: r.ind, kids: n.kids })
  }
  const keep = (l: readonly RelNode[]): RelNode[] => l.flatMap((x) => { const kids = keep(x.kids); return x.item || kids.length ? [{ ...x, kids }] : [] })
  return keep(top)
}

export function mapNodes(links: readonly MapLink[], c: MapRowsCtx): { nodes: RelNode[]; /** 还没读完、答案不全的图。 */ waiting: string[] } {
  const lost: RelNode[] = [], waiting = new Set<string>(), whole = new Map<string, LinkItem>(), inside = new Map<string, MapLink[]>()
  const gone = (l: MapLink, name: string, why: string): void => void lost.push({ key: l.item.key, name, kids: [], item: l.item, gone: why })
  for (const l of links) {
    if (l.to.kind === 'scene') { whole.set(l.to.level ? `l:${l.to.scene}:${l.to.level}` : `s:${l.to.scene}`, l.item); continue }
    const scene = l.to.kind === 'feature' ? c.sceneOf(l.to.layer) : l.to.scene
    if (!scene) { gone(l, l.to.kind === 'feature' ? c.lostName(`${l.to.layer}/${l.to.feature}`) ?? '地点' : '地图上的东西', '它被删掉了'); continue }
    const a = inside.get(scene); if (a) a.push(l); else inside.set(scene, [l])
  }
  const used = new Set<LinkItem>()
  /** 一张图里面的：null = 每层都有、写明好几层的，直接排在地图下面。 */
  function below(scene: string, floors: readonly string[]): Map<string | null, RelNode[]> {
    const mine = inside.get(scene) ?? [], layers = c.layers(scene), byKey = new Map<string, MapLink>(mine.flatMap((l) => (l.to.kind === 'feature' ? [[`${l.to.layer}/${l.to.feature}`, l] as const] : [])))
    const at = new Map<string | null, { open: Set<string>; layers: Set<string>; tiles: Array<{ id: string; name: string }>; pins: Array<{ id: string; name: string; gone: boolean }>; rest: RelNode[] }>(), items = new Map<string, LinkItem>(), many = new Map<string, string>()
    const spot = (levels: readonly string[] | undefined, key: string): NonNullable<ReturnType<typeof at.get>> => {
      const l = (levels ?? []).filter((x) => floors.includes(x)), one = floors.length > 1 && l.length === 1 ? l[0]! : null
      if (floors.length > 1 && l.length > 1) many.set(key, l.map((x) => c.levelName(scene, x)).join('、'))
      let g = at.get(one); if (!g) { g = { open: new Set(), layers: new Set(), tiles: [], pins: [], rest: [] }; at.set(one, g) }
      return g
    }
    for (const layer of layers) for (const f of layer.features) {
      const key = `${layer.id}/${f.id}`, l = byKey.get(key)
      if (!l) continue
      const g = spot(layer.level ? [layer.level] : f.levels, key)
      used.add(l.item); items.set(key, l.item); g.layers.add(layer.id); g.open.add(layer.id)
      for (let x: Folder | null | undefined = folderOf(layer, f); x; x = x.parent) g.open.add(catHiddenKey(layer.id, x.id))
      g.open.add(catHiddenKey(layer.id, null))
    }
    for (const l of mine) {
      if (used.has(l.item)) continue
      if (l.to.kind === 'feature') {
        const key = `${l.to.layer}/${l.to.feature}`, was = c.lostName(key)
        if (c.settled(key)) gone(l, was ?? '地点', was ? '换文件以后没找到它' : '它被删掉了')
        else if (c.failed?.(key)) spot(undefined, key).rest.push({ key: l.item.key, name: was ?? '地点', kids: [], item: l.item, state: 'failed', leaf: true })
        else { waiting.add(scene); spot(undefined, key).rest.push({ key: l.item.key, name: was ?? '地点', kids: [], item: l.item, state: 'pending', leaf: true }) }
        continue
      }
      if (l.to.kind !== 'embedded') continue
      const o = c.object(scene, l.to.field, l.to.id)
      if (!o) { gone(l, FIELD_NAME[l.to.field] ?? '地图上的东西', '它被删掉了'); continue }
      const key = `${l.to.field}:${l.to.id}`, g = spot(o.levels, key); items.set(key, l.item)
      if (l.to.field === 'tiles') g.tiles.push({ id: l.to.id, name: o.name }); else if (l.to.field === 'notes') g.pins.push({ id: l.to.id, name: o.name, gone: false }); else g.rest.push({ key: l.item.key, name: o.name, kids: [], item: l.item, icon: 'cube', leaf: true })
    }
    return new Map([...at].map(([floor, g]) => {
      const tk = `tiles:${scene}`, pk = `pins:${scene}`, mark = (k: string): Partial<RelNode> => (many.has(k) ? { lines: [many.get(k)!] } : {}), id = (k: string): string => `m:${scene}:${floor ?? ''}:${k}`
      const rows = flatRows(layers.filter((l) => g.layers.has(l.id)), { q: '', open: new Set([...g.open, tk, pk]), hidden: new Set(), colors: new Map(), base: null as never, ...(g.tiles.length ? { tiles: { hiddenKey: tk, rows: g.tiles, missing: 0 } } : {}), ...(g.pins.length ? { pins: { hiddenKey: pk, rows: g.pins } } : {}) })
      const nodes = nest(rows, (r) => {
        switch (r.kind) {
          case 'group': return { key: id(r.key), name: r.name, icon: r.scene ? 'cube' : 'folder-simple', kids: [], counted: true }
          case 'layer': return { key: id(r.key), name: r.row.name, ...(r.row.geom ? { icon: GEOM_ICON[r.row.geom] } : {}), kids: [], counted: true }
          case 'cat': return { key: id(r.key), name: r.cat.name, kids: [], counted: true }
          case 'item': { const i = items.get(r.item.key); return i ? { key: i.key, name: r.item.name, mark: r.item.key, kids: [], item: i, leaf: true, ...mark(r.item.key) } : null }
          case 'tiles': return { key: id(r.key), name: '图块', icon: 'image', kids: [], counted: true }
          case 'pins': return { key: id(r.key), name: '笔记图钉', icon: 'push-pin-fill', kids: [], counted: true }
          case 'tile': { const i = items.get(`tiles:${r.id}`)!; return { key: i.key, name: r.name, icon: 'image', kids: [], item: i, leaf: true, ...mark(`tiles:${r.id}`) } }
          case 'pin': { const i = items.get(`notes:${r.id}`)!; return { key: i.key, name: r.name, icon: 'push-pin-fill', kids: [], item: i, leaf: true, ...mark(`notes:${r.id}`) } }
          default: return null
        }
      })
      // 左栏里用来和「场景物件」分开的那个「数据图层」组头这里不列，图层直接往上接
      return [floor, [...nodes.flatMap((n) => (n.key === id(`grp:${DATA_GROUP}`) ? n.kids : [n])), ...g.rest]] as const
    }))
  }
  const walk = (n: MapNode): RelNode[] => {
    const link = whole.get(n.key)
    if (link) whole.delete(n.key)
    let kids: RelNode[]
    if (n.kind === 'scene') {
      const floors = n.kids.filter((k) => k.kind === 'level'), own = inside.has(n.id) ? below(n.id, floors.map((k) => k.id)) : new Map<string | null, RelNode[]>()
      const lv = floors.flatMap((k): RelNode[] => { const i = whole.get(k.key), sub = own.get(k.id) ?? []; if (i) whole.delete(k.key); return i || sub.length ? [{ key: i?.key ?? k.key, name: k.name, icon: ICON.level!, kids: sub, ...(i ? { item: i } : {}), ...(sub.length ? { counted: true as const } : {}) }] : [] })
      inside.delete(n.id)
      kids = [...lv, ...(own.get(null) ?? []), ...n.kids.filter((k) => k.kind === 'scene').flatMap(walk)]
    } else kids = n.kids.flatMap(walk)
    if (!link && !kids.length) return []
    const line = n.kind === 'scene' ? c.mapLine(n.id) : ''
    return [{ key: link?.key ?? n.key, name: n.name, ...(ICON[n.kind] ? { icon: ICON[n.kind]! } : {}), kids, ...(link ? { item: link } : {}), ...(kids.length ? { counted: true as const } : {}), ...(line ? { lines: [line] } : {}) }]
  }
  const nodes = c.roots.flatMap(walk)
  // 只有一层的图不列楼层：指着那一层的，就是这张图（已经关联了整张的，不再多一行）
  for (const [k, item] of whole) lost.push({ key: item.key, name: k.startsWith('l:') ? '楼层' : '地图', kids: [], item, gone: '它被删掉了' })
  for (const l of [...inside.values()].flat()) gone(l, l.to.kind === 'feature' ? '地点' : '地图上的东西', '它所在的地图已经不在了')
  return { nodes: [...nodes, ...goneGroup('m', lost)], waiting: [...waiting] }
}
