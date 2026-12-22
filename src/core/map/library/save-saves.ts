// 删存档前把存档里的地图留到地图库（P8-3 3B，S3，设计 §5.4 M5）：纯函数，算要写什么，不读库不写库。
//   存档快照里的地图段 = 那一刻的独立地图（旧档里还是「书架引用 + 补丁」的，先按书架版本合成再取）；
//   一个存档 = 一个以存档名命名的地图集，里面放这个存档的全部地图；重复的一律另存为新地图，不更新书架里已有的。
//   编号按存档编号定序列：同一个存档重试时得到同一批编号，库里不会多出重复的。
import { isObject } from '../../saves/state'
import { composeMap, type BaseLookup, type Doc } from '../overlay'
import { readMap } from '../data'
import { docsOfMap } from './docs'
import { buildSave, planSave, seededIds, type SaveEntry, type SaveItem, type ShelfEntry } from './save'

export interface SaveMaps { id: string; name: string; items: SaveItem[]; /** 这个存档里的文件夹（分组跟着存用）。 */ folders: Doc[] }

/** 存档快照里的全部地图（每张 = 它的条目）；没有地图 = 不进结果。 */
export function mapsOfSaves(saves: ReadonlyArray<{ id: string; name: string; snapshot: unknown }>, lookup: BaseLookup): SaveMaps[] {
  const out: SaveMaps[] = []
  for (const s of saves) {
    const stored = isObject(s.snapshot) ? s.snapshot.map : undefined
    if (!isObject(stored)) continue
    const block = composeMap(stored, lookup).block as Doc
    const items: SaveItem[] = []
    for (const scene of readMap(block).view.scenes) {
      const docs = docsOfMap(block, scene._id)
      if (docs) items.push({ scene: scene._id, docs })
    }
    if (items.length) out.push({ id: s.id, name: s.name, items, folders: (Array.isArray(block.folders) ? block.folders : []).filter(isObject) as Doc[] })
  }
  return out
}

/** 每个存档的地图都存成新地图，放进 atlasOf(存档) 那个书架地图集；整批一个 entries 列表（交 MapLibrary.saveBatch 一次原子写入）。 */
export function buildSavesToShelf(groups: readonly SaveMaps[], atlasOf: (g: SaveMaps) => string, shelf: readonly ShelfEntry[], folderOf?: (g: SaveMaps, scene: string) => string | undefined): SaveEntry[] {
  const landed: ShelfEntry[] = []
  const out: SaveEntry[] = []
  for (const g of groups) {
    const atlas = atlasOf(g)
    const rows = planSave(g.items, shelf, atlas, true)
    // 同一批里前面存档放进去的名字，后面的存档查重名时也要算（不同存档各一个集，实际只在同集同名时才冲突）
    const made = buildSave(g.items, rows, [...shelf, ...landed], atlas, seededIds(g.id), folderOf && ((sc) => folderOf(g, sc)))
    out.push(...made); landed.push(...made.map((e) => entryOf(e, atlas)))
  }
  return out
}
const entryOf = (e: SaveEntry, atlas: string): ShelfEntry => {
  const flags = isObject(e.docs.scene.flags) && isObject(e.docs.scene.flags['trpg-assistant']) ? e.docs.scene.flags['trpg-assistant'] as Doc : {}
  return { map: e.map, name: String(e.docs.scene.name ?? ''), atlas, parent: typeof flags.parent === 'string' ? flags.parent : null, sort: e.docs.scene.sort, updatedAt: 0, sourceKey: null }
}
