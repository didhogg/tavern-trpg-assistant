// 地图管理 / 地图库 / 添加工作台「从地图库选取」/ 导出勾选树共用的行模型（设计 §5.4 M1，纯计算）：
//   集 → 地图（子地图排在同棵树下）→ 整图共用 + 各楼层 → 文件。左栏树（D05，裁到楼层）用 tree-model.ts，灰字同一个算法 core/map/row-info.ts。
import type { SceneData } from '../../core/map/data'
import { levelsOf } from '../../core/map/data'
import type { CatalogEntry, MapCatalog } from '../../core/map/content/catalog'
import { buildTree, descendantsOf, type MapTreeNode, type SortMode } from '../../core/map/tree'
import { LOOSE_ID, type AtlasLite } from './tree-model'

export type ManageRow =
  | { kind: 'atlas'; key: string; id: string; name: string; count: number; open: boolean; loose: boolean; depth: 0 }
  | { kind: 'scene'; key: string; id: string; atlas: string; name: string; depth: number; open: boolean; expandable: boolean; hit: boolean; dim: boolean }
  | { kind: 'shared'; key: string; scene: string; depth: number; entries: CatalogEntry[] }
  | { kind: 'level'; key: string; scene: string; id: string; name: string; depth: number; open: boolean; entries: CatalogEntry[] }
  | { kind: 'file'; key: string; scene: string; level: string | null; depth: number; entry: CatalogEntry }
  | { kind: 'empty'; key: string; atlas: string; depth: 1 }

export interface ManageInput {
  atlases: readonly AtlasLite[]
  scenes: ReadonlyMap<string, readonly SceneData[]>
  catalogOf: (scene: string) => MapCatalog | null
  openAtlas: ReadonlySet<string>
  /** 展开着的图 / 楼层（默认全收起，长列表不爆）。 */
  openScene: ReadonlySet<string>
  openLevel: ReadonlySet<string>
  match: { hits: ReadonlySet<string>; keep: ReadonlySet<string> } | null
  /** 只到地图一级（导出勾选树）：不展开楼层和文件。 */
  scenesOnly?: boolean
  /** 同级怎么排（P8-4 A1）；不给 = 按名称。 */
  order?: SortMode
}

export function manageRows(inp: ManageInput): ManageRow[] {
  const rows: ManageRow[] = []
  const list = [...inp.atlases.map((a) => ({ id: a.id, name: a.name, loose: false })), ...((inp.scenes.get(LOOSE_ID)?.length ?? 0) > 0 ? [{ id: LOOSE_ID, name: '未归类', loose: true }] : [])]
  const searching = !!inp.match
  for (const a of list) {
    const scenes = inp.scenes.get(a.id) ?? []
    if (searching && !scenes.some((s) => inp.match!.keep.has(s._id))) continue
    const open = searching ? true : inp.openAtlas.has(a.id)
    rows.push({ kind: 'atlas', key: `a:${a.id}`, id: a.id, name: a.name, count: scenes.length, open, loose: a.loose, depth: 0 })
    if (!open) continue
    if (!scenes.length) { rows.push({ kind: 'empty', key: `e:${a.id}`, atlas: a.id, depth: 1 }); continue }
    const walk = (nodes: readonly MapTreeNode[], depth: number): void => {
      for (const n of nodes) {
        const s = n.scene
        if (searching && !inp.match!.keep.has(s._id)) continue
        const cat = inp.catalogOf(s._id)
        const shared = inp.scenesOnly ? [] : cat?.groups.find((g) => g.level === null)?.entries ?? []
        const lv = inp.scenesOnly ? [] : levelsOf(s)
        const kids = searching ? n.children.filter((c) => inp.match!.keep.has(c.scene._id)) : n.children
        const expandable = lv.length > 0 || shared.length > 0 || kids.length > 0
        const isOpen = expandable && (searching || inp.openScene.has(s._id))
        rows.push({ kind: 'scene', key: `s:${s._id}`, id: s._id, atlas: a.id, name: s.name, depth, open: isOpen, expandable, hit: searching && inp.match!.hits.has(s._id), dim: searching && !inp.match!.hits.has(s._id) })
        if (!isOpen) continue
        if (shared.length) rows.push({ kind: 'shared', key: `h:${s._id}`, scene: s._id, depth: depth + 1, entries: shared })
        for (const l of lv) {
          const entries = cat?.groups.find((g) => g.level === l._id)?.entries ?? []
          const lopen = inp.openLevel.has(`${s._id}:${l._id}`) && entries.length > 0
          rows.push({ kind: 'level', key: `l:${s._id}:${l._id}`, scene: s._id, id: l._id, name: l.name, depth: depth + 1, open: lopen, entries })
          if (lopen) for (const e of entries) rows.push({ kind: 'file', key: `f:${s._id}:${l._id}:${e.key}`, scene: s._id, level: l._id, depth: depth + 2, entry: e })
        }
        if (inp.openLevel.has(`${s._id}:`) && shared.length) for (const e of shared) rows.push({ kind: 'file', key: `f:${s._id}::${e.key}`, scene: s._id, level: null, depth: depth + 2, entry: e })
        walk(kids, depth + 1)
      }
    }
    walk(buildTree(scenes, inp.order ?? 'name'), 1)
  }
  return rows
}

// ───────── 勾选（页签③ 放入 / 导出树）：勾父带子，可单独取消；只勾子图 = 子图自己；勾集头 = 整集 ─────────
export type Check = 'all' | 'some' | 'none'

/** 切换一张图：勾上 = 它和它名下所有图一起；取消 = 只取消它自己和它名下所有图（父图保持）。 */
export function toggleScene(selected: ReadonlySet<string>, scene: string, scenes: readonly SceneData[], on: boolean): Set<string> {
  const out = new Set(selected)
  const family = [scene, ...descendantsOf(scenes, scene)]
  for (const id of family) { if (on) out.add(id); else out.delete(id) }
  return out
}
export function toggleAtlas(selected: ReadonlySet<string>, atlasScenes: readonly SceneData[], on: boolean): Set<string> {
  const out = new Set(selected)
  for (const s of atlasScenes) { if (on) out.add(s._id); else out.delete(s._id) }
  return out
}
export function checkOf(selected: ReadonlySet<string>, ids: readonly string[]): Check {
  const n = ids.filter((id) => selected.has(id)).length
  return n === 0 ? 'none' : n === ids.length ? 'all' : 'some'
}
