// 左栏树的行模型（设计 D05 / §5.2，纯计算）：集 → 递归地图 → 层级。只算出「现在看得见的行」，界面只排版。
import type { SceneData } from '../../core/map/data'
import { parentOf } from '../../core/map/data'
import { buildTree, type MapTreeNode, type SortMode } from '../../core/map/tree'

export const LOOSE_ID = '__loose__'
/** 缩进封顶：超过 4 级只加浅竖导引线，不再继续右移（设计 D05）。 */
export const INDENT_CAP = 4

export interface AtlasLite { id: string; name: string }
export interface LevelLite { _id: string; name: string }
export type TreeRow =
  | { kind: 'atlas'; key: string; id: string; name: string; count: number; open: boolean; loose: boolean; depth: 0 }
  | { kind: 'scene'; key: string; id: string; atlas: string; name: string; depth: number; open: boolean; expandable: boolean; levelCount: number; kids: number; dim: boolean; hit: boolean }
  | { kind: 'level'; key: string; id: string; scene: string; name: string; depth: number; dim: boolean }
  | { kind: 'empty'; key: string; atlas: string; depth: 1 }

export interface TreeInput {
  atlases: readonly AtlasLite[]
  /** 地图集编号 → 里面的图（未归类用 LOOSE_ID）。 */
  scenes: ReadonlyMap<string, readonly SceneData[]>
  levelsOf: (scene: SceneData) => readonly LevelLite[]
  /** 用户在内存里记住的展开态：集默认只展开「当前集」，图默认展开（含层级）。 */
  openAtlas: ReadonlySet<string>
  closedScene: ReadonlySet<string>
  /** 搜索：命中 + 保留（命中的图连同上级）；null = 没有搜索字。搜索时忽略折叠，只留保留的行。 */
  match: { hits: ReadonlySet<string>; keep: ReadonlySet<string> } | null
  /** 同级怎么排（P8-4 A1）：手动 = 官方 Scene.sort；按名称。不给 = 按名称。集的顺序由调用方排好再传进来。 */
  order?: SortMode
}

export const indentOf = (depth: number): number => Math.min(depth, INDENT_CAP)

export function treeRows(inp: TreeInput): TreeRow[] {
  const rows: TreeRow[] = []
  const list = [...inp.atlases.map((a) => ({ id: a.id, name: a.name, loose: false })), ...((inp.scenes.get(LOOSE_ID)?.length ?? 0) > 0 ? [{ id: LOOSE_ID, name: '未归类', loose: true }] : [])]
  for (const a of list) {
    const scenes = inp.scenes.get(a.id) ?? []
    const nodes = buildTree(scenes, inp.order ?? 'name')
    const searching = !!inp.match
    const anyKeep = searching && scenes.some((s) => inp.match!.keep.has(s._id))
    if (searching && !anyKeep) continue
    const open = searching ? true : inp.openAtlas.has(a.id)
    rows.push({ kind: 'atlas', key: `a:${a.id}`, id: a.id, name: a.name, count: scenes.length, open, loose: a.loose, depth: 0 })
    if (!open) continue
    if (!scenes.length) { rows.push({ kind: 'empty', key: `e:${a.id}`, atlas: a.id, depth: 1 }); continue }
    const walk = (list: readonly MapTreeNode[], depth: number): void => {
      for (const n of list) {
        const s = n.scene
        if (searching && !inp.match!.keep.has(s._id)) continue
        const lv = inp.levelsOf(s)
        const kids = searching ? n.children.filter((c) => inp.match!.keep.has(c.scene._id)).length : n.children.length
        const levelRows = !searching && lv.length >= 2
        const expandable = kids > 0 || levelRows
        const isOpen = searching ? true : expandable && !inp.closedScene.has(s._id)
        rows.push({ kind: 'scene', key: `s:${s._id}`, id: s._id, atlas: a.id, name: s.name, depth, open: isOpen, expandable, levelCount: lv.length, kids: n.children.length, dim: searching && !inp.match!.hits.has(s._id), hit: searching && inp.match!.hits.has(s._id) })
        if (!isOpen) continue
        if (levelRows) for (const l of lv) rows.push({ kind: 'level', key: `l:${s._id}:${l._id}`, id: l._id, scene: s._id, name: l.name, depth: depth + 1, dim: false })
        walk(n.children, depth + 1)
      }
    }
    walk(nodes, 1)
  }
  return rows
}

/** 重开默认：展开当前集；当前图的祖先链保持展开（图默认就是展开的，所以这里只需保证集展开）。 */
export function defaultOpenAtlas(currentAtlas: string | null): Set<string> { return new Set([currentAtlas ?? LOOSE_ID]) }

/** 「全部展开 / 收起」：所有集和图一起开或一起关。 */
export function allOpen(atlasIds: readonly string[], scenes: ReadonlyMap<string, readonly SceneData[]>, open: boolean): { openAtlas: Set<string>; closedScene: Set<string> } {
  if (open) return { openAtlas: new Set(atlasIds), closedScene: new Set() }
  const closed = new Set<string>()
  for (const list of scenes.values()) for (const s of list) closed.add(s._id)
  return { openAtlas: new Set(), closedScene: closed }
}

/** 一张图的上级链编号（从近到远），用来让「当前图」所在的祖先全部可见。 */
export function ancestorsOf(scenes: readonly SceneData[], id: string): string[] {
  const by = new Map(scenes.map((s) => [s._id, s]))
  const out: string[] = []
  const seen = new Set([id])
  let cur = by.get(id) ? parentOf(by.get(id)!) : null
  while (cur && by.has(cur) && !seen.has(cur)) { out.push(cur); seen.add(cur); cur = parentOf(by.get(cur)!) }
  return out
}
