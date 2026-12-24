// 【地图】、地图管理、放入和导出时勾选的那几棵共用的行（稿 §5.8、§5.4 M1，纯计算）：地图集 › 章节 › 地图（子地图排在下面）› 楼层、文件。
//   先排成一棵完整的树，再按展开、搜索摊平；拖放（drop-plan.ts）和「移到…」看的是完整的那棵，不是看得见的几行。
import type { CatalogEntry, MapCatalog } from '../../core/map/content/catalog'
import { levelsOf, type FolderData, type SceneData } from '../../core/map/data'
import { hitRanges } from '../../core/map/journal'
import { buildTree, siblingCmp, type MapTreeNode, type SortMode } from '../../core/map/tree'

export const LOOSE_ID = '__loose__'
export interface AtlasLite { id: string; name: string }
export type MapRowKind = 'atlas' | 'chapter' | 'scene' | 'shared' | 'level' | 'file' | 'empty'
export interface MapNode {
  key: string; kind: MapRowKind; name: string
  /** 地图集、章节、地图、楼层自己的编号。 */
  id: string
  /** 在哪个地图集里（LOOSE_ID = 没有归进地图集）；楼层、文件是哪张图的。 */
  atlas: string; scene?: string
  /** 整图共用、楼层下面有几份文件；文件行是哪一份。 */
  entries?: readonly CatalogEntry[]; entry?: CatalogEntry; level?: string | null
  /** 地图集、章节里一共几张图。 */
  count?: number
  kids: MapNode[]; up?: MapNode; depth: number; path: string
}
export interface MapModelInput {
  atlases: readonly AtlasLite[]
  /** 地图集编号 → 里面的图（没归进去的用 LOOSE_ID）。 */
  scenes: ReadonlyMap<string, readonly SceneData[]>
  /** 场景文件夹：地图集里面的下级文件夹就是章节。 */
  folders?: readonly FolderData[]
  order: SortMode
  /** 地图下面还列什么：几层楼（多于一层才列）、楼层和文件、什么都不列。 */
  inside: 'floors' | 'files' | 'none'
  catalogOf?: (scene: string) => MapCatalog | null
}

export function mapModel(i: MapModelInput): MapNode[] {
  const loose = i.scenes.get(LOOSE_ID) ?? [], tops = [...i.atlases, ...(loose.length ? [{ id: LOOSE_ID, name: '未归类' }] : [])], chapters = (i.folders ?? []).filter((f) => f.type === 'Scene' && f.folder)
  const node = (kind: MapRowKind, key: string, id: string, name: string, atlas: string, more: Partial<MapNode> = {}): MapNode => ({ key, kind, id, name, atlas, kids: [], depth: 0, path: '', ...more })
  const files = (atlas: string, scene: string, level: string | null, l: readonly CatalogEntry[]): MapNode[] => l.map((e) => node('file', `f:${scene}:${level ?? ''}:${e.key}`, e.key, e.name, atlas, { scene, level, entry: e }))
  function inside(s: SceneData, atlas: string): MapNode[] {
    const lv = levelsOf(s)
    if (i.inside === 'none' || (i.inside === 'floors' && lv.length < 2)) return []
    const cat = i.inside === 'files' ? i.catalogOf?.(s._id) ?? null : null, of = (level: string | null): readonly CatalogEntry[] => cat?.groups.find((g) => g.level === level)?.entries ?? [], shared = of(null)
    return [
      ...(shared.length ? [node('shared', `h:${s._id}`, s._id, '整图共用', atlas, { scene: s._id, level: null, entries: shared, kids: files(atlas, s._id, null, shared) })] : []),
      ...lv.map((l) => node('level', `l:${s._id}:${l._id}`, l._id, l.name, atlas, { scene: s._id, level: l._id, entries: of(l._id), kids: files(atlas, s._id, l._id, of(l._id)) })),
    ]
  }
  const lay = (n: MapTreeNode, atlas: string): MapNode => node('scene', `s:${n.scene._id}`, n.scene._id, n.scene.name, atlas, { kids: [...inside(n.scene, atlas), ...n.children.map((c) => lay(c, atlas))] })
  const roots = tops.map((a) => {
    const scenes = i.scenes.get(a.id) ?? [], trees = buildTree(scenes, i.order), at = node('atlas', `a:${a.id}`, a.id, a.name, a.id, { count: scenes.length }), seen = new Set<string>()
    /** 章节在没分章的地图前面；文件夹绕成一圈的不进来，里面的图照样列在最外层。 */
    const under = (folder: string): MapNode[] => {
      if (seen.has(folder)) return []
      seen.add(folder)
      const boxes = chapters.filter((f) => f.folder === folder).sort(siblingCmp(i.order)).map((f) => { const kids = under(f._id); return node('chapter', `c:${f._id}`, f._id, f.name, a.id, { kids, count: kids.reduce((n, k) => n + tally(k), 0) }) })
      return [...boxes, ...trees.filter((t) => t.scene.folder === folder).map((t) => lay(t, a.id))]
    }
    at.kids = under(a.id)
    at.kids.push(...trees.filter((t) => !seen.has(t.scene.folder ?? '')).map((t) => lay(t, a.id)))
    if (!scenes.length) at.kids.push(node('empty', `e:${a.id}`, a.id, '这个地图集里还没有地图', a.id))
    return at
  })
  const finish = (x: MapNode, depth: number, up?: MapNode): void => { if (up) x.up = up; x.depth = depth; x.path = up ? `${up.path} › ${x.name}` : x.name; for (const k of x.kids) finish(k, depth + 1, x) }
  for (const r of roots) finish(r, 0)
  return roots
}
/** 这一枝里有几张图。 */
export const tally = (n: MapNode): number => (n.kind === 'scene' ? 1 : 0) + n.kids.reduce((s, k) => s + tally(k), 0)

export interface MapRow {
  key: string; kind: MapRowKind; depth: number; name: string; path: string; node: MapNode
  open?: boolean; dim?: boolean; leaf?: boolean; count?: number; countTip?: string; hits?: Array<[number, number]>
}
/** 摊平成看得见的行。open 的第二个数 = 用户没动过这一行时该不该开着（只有搜索时给）。 */
export function mapRows(roots: readonly MapNode[], o: { open: (n: MapNode, fallback?: boolean) => boolean; query?: string }): MapRow[] {
  const q = o.query?.trim() ?? '', out: MapRow[] = []
  const row = (x: MapNode, more: Partial<MapRow> = {}): MapRow => ({ key: x.key, kind: x.kind, depth: x.depth, name: x.name, path: x.path, node: x, ...(x.kind === 'level' || x.kind === 'file' ? { leaf: true } : {}), ...(x.count === undefined ? {} : { count: x.count, countTip: `${x.count} 张地图` }), ...more })
  const walk = (x: MapNode, into: MapRow[]): void => { const open = x.kids.length ? o.open(x, q ? false : undefined) : undefined; into.push(row(x, open === undefined ? {} : { open })); if (open) for (const k of x.kids) walk(k, into) }
  if (!q) { for (const r of roots) walk(r, out); return out }
  /** 搜到的和它们的上级留下；搜到的那一行自己下面的收着，点开照样看得到全部。交回这一枝要不要留。 */
  const find = (x: MapNode, into: MapRow[]): boolean => {
    if (x.kind !== 'atlas' && x.kind !== 'chapter' && x.kind !== 'scene') return false
    const hits = hitRanges(x.name, q), below: MapRow[] = []
    for (const k of x.kids) find(k, below)
    if (!below.length && !hits.length) return false
    if (!below.length) { const at = into.length; walk(x, into); into[at]!.hits = hits; return true }
    const open = o.open(x, true)
    into.push(row(x, { open, ...(hits.length ? { hits } : { dim: true }) })); if (open) into.push(...below)
    return true
  }
  for (const r of roots) find(r, out)
  return out
}

export const everyNode = (roots: readonly MapNode[]): MapNode[] => roots.flatMap((r) => [r, ...everyNode(r.kids)])
export const nodeOf = (roots: readonly MapNode[], key: string): MapNode | null => { for (const r of roots) { if (r.key === key) return r; const k = nodeOf(r.kids, key); if (k) return k } return null }
/** 各级上级，从近到远。 */
export const abovesOf = (n: MapNode): MapNode[] => (n.up ? [n.up, ...abovesOf(n.up)] : [])
/** 它下面的子地图一共几张。 */
export const kidsOf = (n: MapNode): number => tally(n) - 1
/** 能展开的行（全部展开、收起用）。 */
export const foldKeys = (roots: readonly MapNode[]): string[] => everyNode(roots).filter((n) => n.kids.length).map((n) => n.key)
