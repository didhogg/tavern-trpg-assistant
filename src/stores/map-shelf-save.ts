// 存到地图库 / 从地图库移除（P8-3 3B：D12、D13-A 删前留库、D14 书架移除、M5 删存档前留库）：书架上的写操作都在这里，界面只调这些。
//   写书架 = 追加（更新）或新增，从不改旧的；整批原子（core/map/library/service.ts saveBatch），失败回退，连刚建的书架地图集一起撤销。
//   战役这一侧只读出地图条目，不改战役；删地图本身仍走 map store 的 remove，它先调这里留库、成功才删。
import { portableMap } from '../core/map/token-carry'
import { useAppStore } from './app'
import { useMapLibraryStore } from './map-library'
import { TrpgError } from '../core/errors'
import { DEFAULT_ATLAS_NAME, parentOf, type FolderData, type SceneData } from '../core/map/data'
import { docId } from '../core/map/ids'
import { patchesOf, refsOf, type BaseDocs, type Doc } from '../core/map/overlay'
import { docsOfMaps, trimDocs, type PushInclude } from '../core/map/library/docs'
import { uniqueName } from '../core/map/library/place'
import { buildSave, planGroups, planSave, sourceKeyOf, type SaveEntry, type SaveItem, type SaveRow, type ShelfEntry } from '../core/map/library/save'
import { buildSavesToShelf, mapsOfSaves, type SaveMaps } from '../core/map/library/save-saves'
import { peopleOut, type Lineage } from '../core/map/lineage'
import { peopleNames } from '../core/map/lineage-names'
import { readSave } from '../core/saves/helpers'
import { readLineage } from '../core/saves/lineage-read'
import { checkLocation } from '../core/map/sources/records'
import type { SourceLocation } from '../core/map/sources/types'

export interface ShelfSaveDeps {
  /** 本战役地图块（合成后）。 */
  raw: () => unknown
  /** 本战役现在的存档线（人物、物品换成断链用）；读不出 = null。 */
  lineage: () => Promise<Lineage | null>
  /** 本战役的人物数据：断链里要写名字。 */
  kernel?: () => unknown
  /** 书架整理后的全部图（map-shelf 的 shelfView）。 */
  shelfScenes: () => SceneData[]
  /** 书架上这张图在哪个地图集（在子文件夹里的也算到最顶层）。 */
  shelfAtlasOf: (map: string) => string | null
  shelfAtlases: () => FolderData[]
  /** 书架上的全部场景文件夹（地图集和集里的分组）。 */
  shelfFolders: () => FolderData[]
  /** 在书架的地图集里建分组；没存成时用 shelfDropFolders 撤掉。 */
  shelfAddFolders: (folders: Doc[]) => Promise<void>
  shelfDropFolders: (ids: readonly string[]) => Promise<void>
  shelfCreateAtlas: (name: string) => Promise<string>
  /** 删书架地图集：里面的图挪去 moveTo（null = 挪到未归类）。 */
  shelfRemoveAtlas: (id: string, moveTo: string | null) => Promise<void>
  shelfRemoveFolder?: (id: string, how: 'keep' | 'delete') => Promise<void>
  /** 书架上这个文件夹里装着哪几张图。 */
  shelfFolderMaps?: (id: string) => string[]
}

/** original = 每张图原来所在的地图集名（地图包里的集 / 导入草稿里的集）：每个原集在书架上新建同名集（重名叫「名（2）」，不并进已有的集）；没有集名的放默认地图集。 */
export type SaveTarget = { atlas: string } | { newAtlas: string } | { original: Readonly<Record<string, string>>; /** 导入草稿里这次临时建的地图集（用完就去掉）：起名查重时不算数。 */ except?: readonly string[] }
export const ALL_INCLUDE: PushInclude = { features: true, notes: true }
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

export function useMapShelfSave(deps: ShelfSaveDeps) {
  const app = useAppStore()
  const lib = useMapLibraryStore()
  const service = () => app.svc().mapLibrary

  const rawBlock = (): Doc => { const r = deps.raw(); return isObject(r) ? r : {} }
  const foldersIn = (b: Doc): Doc[] => (Array.isArray(b.folders) ? b.folders.filter(isObject) : [])
  /** 先把用到的分组建在书架上，再写图；写图没成功就把刚建的分组撤掉。 */
  async function withGroups<T>(folders: Doc[], write: () => Promise<T>): Promise<T> {
    if (folders.length) await deps.shelfAddFolders(folders)
    try { return await write() } catch (e) {
      if (folders.length) await deps.shelfDropFolders(folders.map((f) => String(f._id))).catch((u: unknown) => console.warn('[trpg-assistant] 撤销刚建的书架分组没成功', u))
      throw e
    }
  }
  /** 书架每张图最新一份读进内存（查重、更新要用场景名、来源身份）。 */
  async function loadShelf(): Promise<void> {
    // 书架上的图要照整理记录摆：刚打开插件还没读过它，光读目录列出来是空的
    if (!lib.work) await lib.loadWork()
    await lib.refreshBases()
    await lib.ensure(lib.shownBases.map((b) => b.versions.at(-1)!).filter(Boolean))
  }
  /** 书架上每张图现在的样子（名字、所属集、上级以整理记录为准）。 */
  function shelfEntries(): ShelfEntry[] {
    const scenes = new Map(deps.shelfScenes().map((s) => [s._id, s]))
    return lib.shownBases.flatMap((b) => {
      const v = b.versions.at(-1)
      const d = v ? lib.lookup(v) : undefined
      if (!d) return []
      const s = scenes.get(b.map)
      return [{ map: b.map, name: s?.name ?? String(d.scene.name ?? b.name), atlas: s ? deps.shelfAtlasOf(b.map) : typeof d.scene.folder === 'string' ? d.scene.folder : null, ...(s?.folder ? { folder: s.folder } : {}), parent: s ? parentOf(s) : null, sort: s?.sort ?? d.scene.sort, updatedAt: b.updatedAt, sourceKey: sourceKeyOf(d.scene as Doc) }]
    })
  }

  /** D12：这几张战役地图存到书架，每张有哪些可更新的候选、默认怎么存（目标集 = null 时只按来源认候选）。 */
  async function plan(sceneIds: readonly string[], atlas: string | null, include: PushInclude = ALL_INCLUDE, source?: (id: string) => BaseDocs | null): Promise<{ items: SaveItem[]; rows: SaveRow[] }> {
    await loadShelf()
    const here = source ? null : await deps.lineage()
    const own = source ? null : docsOfMaps(portableMap(rawBlock(), deps.kernel?.(), () => false), sceneIds), names = peopleNames(deps.kernel?.())
    const items = sceneIds.map((id) => {
      const d = own ? own.get(id) : source!(id)
      if (!d) throw new TrpgError('E_NOT_FOUND', `找不到地图：${id}`)
      return { scene: id, docs: trimDocs(source ? d : peopleOut(d, here, names), include) }
    })
    return { items, rows: planSave(items, shelfEntries(), atlas) }
  }

  /** 新建的书架地图集失败时一起撤销（取消 / 失败 = 书架上什么都没多）。 */
  async function undoAtlas(id: string | null): Promise<void> {
    if (id) await deps.shelfRemoveAtlas(id, null).catch((e: unknown) => console.warn('[trpg-assistant] 撤销刚建的书架地图集没成功', e))
  }
  async function resolveAtlas(target: { atlas: string } | { newAtlas: string }): Promise<{ id: string; created: string | null }> {
    if ('atlas' in target) return { id: target.atlas, created: null }
    const id = await deps.shelfCreateAtlas(target.newAtlas)
    return { id, created: id }
  }
  /** 按原集放入：每个有名字的原集新建一个书架地图集（重名加（2）、（3）…）；没有集名的放默认地图集（有就沿用，没有就建）。交回每张图的地图集和这次新建的集（失败时一起撤销）。 */
  async function resolveOriginal(original: Readonly<Record<string, string>>, scenes: readonly string[], except: readonly string[] = []): Promise<{ of: Map<string, string>; created: string[] }> {
    const taken = new Set(deps.shelfAtlases().filter((a) => !except.includes(a._id)).map((a) => a.name.trim()))
    const byName = new Map<string, string>()
    const created: string[] = []
    const of = new Map<string, string>()
    try {
      const idFor = async (name: string): Promise<string> => {
        const had = byName.get(name)
        if (had) return had
        let id: string
        if (!name) {
          const dflt = deps.shelfAtlases().find((a) => a.name === DEFAULT_ATLAS_NAME && !except.includes(a._id))
          if (dflt) id = dflt._id
          else { id = await deps.shelfCreateAtlas(DEFAULT_ATLAS_NAME); created.push(id) }
        } else {
          const unique = uniqueName(name, taken)
          taken.add(unique)
          id = await deps.shelfCreateAtlas(unique)
          created.push(id)
        }
        byName.set(name, id)
        return id
      }
      for (const sc of scenes) of.set(sc, await idFor((original[sc] ?? '').trim()))
    } catch (e) { for (const id of created) await undoAtlas(id); throw e }
    return { of, created }
  }

  /** D12 确认保存：整批原子；全部跳过 = 什么都不写。from = 这些图原来的文件夹（不给 = 当前地图块里的）。交回写进去的内容（含新编号 / 被更新的书架图编号）。 */
  async function apply(items: readonly SaveItem[], rows: readonly SaveRow[], target: SaveTarget, from: readonly Doc[] = foldersIn(rawBlock())): Promise<SaveEntry[]> {
    if (!rows.some((r) => r.decision.kind !== 'skip')) return []
    await loadShelf()
    const write = async (atlasOf: (scene: string) => string): Promise<SaveEntry[]> => {
      const fresh = new Set(rows.filter((r) => r.decision.kind === 'new').map((r) => r.scene))
      const groups = planGroups(items.filter((i) => fresh.has(i.scene)).map((i) => ({ scene: i.scene, folder: i.docs.scene.folder })), from, atlasOf, deps.shelfFolders(), docId)
      const entries = buildSave(items, rows, shelfEntries(), atlasOf, docId, (sc) => groups.of.get(sc))
      await withGroups(groups.folders, () => service().saveBatch(entries.map((e) => ({ map: e.map, docs: e.docs }))))
      await loadShelf()
      return entries
    }
    if ('original' in target) {
      const scenes = rows.filter((r) => r.decision.kind !== 'skip').map((r) => r.scene)
      const got = await resolveOriginal(target.original, scenes, target.except)
      try { return await write((sc) => got.of.get(sc) ?? [...got.of.values()][0]!) } catch (e) { for (const id of got.created) await undoAtlas(id); throw e }
    }
    const at = await resolveAtlas(target)
    try { return await write(() => at.id) } catch (e) { await undoAtlas(at.created); throw e }
  }

  /** 删战役地图前留库（D13-A 勾选）：同名书架地图集沿用，没有就新建；重复的一律另存，不更新书架里已有的。成功才交回，失败抛错（调用方不得再删）。 */
  async function saveBeforeDelete(sceneIds: readonly string[], atlasName: string): Promise<SaveEntry[]> {
    const { items, rows } = await plan(sceneIds, null)
    const same = deps.shelfAtlases().find((a) => a.name === atlasName)
    return apply(items, rows.map((r) => ({ ...r, decision: { kind: 'new' as const } })), same ? { atlas: same._id } : { newAtlas: atlasName })
  }

  /** M5：这些存档（彻底删除前）的地图各存成新地图，每个存档一个以存档名命名的书架地图集（同名沿用）；整批原子，任一失败整批不写。 */
  async function saveSavesBeforePurge(saves: ReadonlyArray<{ id: string; name: string; snapshot: unknown }>): Promise<SaveEntry[]> {
    await lib.ensure(saves.flatMap((s) => (isObject(s.snapshot) ? refsOf(s.snapshot.map).map((r) => r.version) : [])))
    // 每份存档的人物、物品按自己那条存档线、那时候的名字换成断链
    const all = (await app.svc().db.saves.toArray()).map(readSave)
    const groups: SaveMaps[] = mapsOfSaves(saves, lib.lookup).map((g) => { const here = readLineage(all, { currentSaveId: g.id }), snap = saves.find((s) => s.id === g.id)?.snapshot, names = peopleNames(isObject(snap) ? snap.kernel : null); return { ...g, items: g.items.map((i) => ({ ...i, docs: peopleOut({ ...i.docs, scene: portableMap({ scenes: [i.docs.scene] }, isObject(snap) ? snap.kernel : null, () => false).scenes[0] as typeof i.docs.scene }, here, names) })) } })
    if (!groups.length) return []
    await loadShelf()
    const atlasIds = new Map<string, string>()
    const created: string[] = []
    try {
      for (const g of groups) {
        const same = deps.shelfAtlases().find((a) => a.name === g.name)
        if (same) { atlasIds.set(g.id, same._id); continue }
        const id = await deps.shelfCreateAtlas(g.name)
        created.push(id); atlasIds.set(g.id, id)
      }
      // 哪个存档存不进去要说清楚：先逐个存档检查来源地址（带密钥的不能进书架），报错带上存档名
      for (const g of groups) for (const it of g.items) for (const src of it.docs.sources) { const loc = (src as { location?: SourceLocation }).location; if (loc && typeof loc === 'object') { try { checkLocation(loc) } catch (e) { throw new Error(`存档「${g.name}」里的地图「${String(it.docs.scene.name ?? '')}」：${e instanceof Error ? e.message : String(e)}`, { cause: e }) } } }
      const known = [...deps.shelfFolders()] as Array<{ _id: string; name: string; folder?: string | null }>, fresh: Doc[] = []
      const inGroup = new Map(groups.map((g) => { const p = planGroups(g.items.map((i) => ({ scene: i.scene, folder: i.docs.scene.folder })), g.folders, () => atlasIds.get(g.id)!, known, docId); fresh.push(...p.folders); known.push(...p.folders as never[]); return [g.id, p.of] }))
      const entries = buildSavesToShelf(groups, (g) => atlasIds.get(g.id)!, shelfEntries(), (g, sc) => inGroup.get(g.id)?.get(sc))
      await withGroups(fresh, () => service().saveBatch(entries.map((e) => ({ map: e.map, docs: e.docs }))))
      await loadShelf()
      return entries
    } catch (e) { for (const id of created) await undoAtlas(id); throw e }
  }

  /** D14-A 删书架地图（S2）：只动书架，不连删战役；旧档还在读它的版本 = 只隐藏。成功后把整理记录里关于它的改动也去掉（不留死引用）。 */
  async function removeFromShelf(map: string): Promise<'purged' | 'hidden' | 'absent'> {
    const r = await service().removeFromShelf(map)
    if (r === 'purged') {
      if (!lib.work) await lib.loadWork()
      const w = lib.work!.map
      const patches = patchesOf(w)
      if (patches[map]) { const { [map]: _gone, ...rest } = patches; lib.setWork({ ...w, patches: rest }) }
    }
    await lib.refreshBases()
    return r
  }
  /**
   * D14-B 删书架地图集：move = 集里的图转去「默认地图集」（没有就在书架上建一个），只删这个空集；delete = 连集里的图一起从书架移除（战役里的不动）。
   * 要删的就是默认地图集本身时没有别的集可转，move 不可用（界面灰禁并写原因）。
   */
  async function removeShelfAtlas(id: string, inside: 'move' | 'delete'): Promise<void> {
    await loadShelf()
    if (inside === 'delete') {
      for (const m of shelfEntries().filter((e) => e.atlas === id).map((e) => e.map)) await removeFromShelf(m)
      await deps.shelfRemoveAtlas(id, null)
      return
    }
    const home = deps.shelfAtlases().find((a) => a.name === DEFAULT_ATLAS_NAME && a._id !== id)?._id ?? (deps.shelfAtlases().some((a) => a._id === id && a.name === DEFAULT_ATLAS_NAME) ? null : await deps.shelfCreateAtlas(DEFAULT_ATLAS_NAME))
    if (!home) throw new TrpgError('E_BAD_CONTENT', '这就是默认地图集，没有别的集可转，请选「连同里面的图一起删除」')
    await deps.shelfRemoveAtlas(id, home)
  }

  /** 删书架上的中间文件夹：连图删 = 里面的图从书架移除（和删地图集同一套，不能撤销）。 */
  async function removeShelfFolder(id: string, how: 'keep' | 'delete'): Promise<void> {
    await loadShelf()
    const maps = how === 'delete' ? deps.shelfFolderMaps!(id) : []
    await deps.shelfRemoveFolder!(id, how)
    for (const m of maps) await removeFromShelf(m)
  }
  return { loadShelf, shelfEntries, plan, apply, saveBeforeDelete, saveSavesBeforePurge, removeFromShelf, removeShelfAtlas, removeShelfFolder }
}
