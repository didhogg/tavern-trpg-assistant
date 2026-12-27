// 地图库书架的整理（P8-L1 重构，设计稿 §8.2.2）：书架只存地图原始版本和各版本，不开画布。
//   书架上的地图集、哪张图放在哪个集，都记在地图库自己的整理记录里（lib.work：引用 + 修正 + 文件夹，和战役 map 段同形状），
//   不改任何地图版本的内容。有没有开战役都能整理（交当前可用的结算小窗洗地图集文件夹）。
import { computed } from 'vue'
import { useMapLibraryStore } from './map-library'
import { atlasFolder, readMap, type FolderData, type SceneData } from '../core/map/data'
import { addFolder, atlasesOf, atlasOfScene, deleteAtlas, moveFolder, removeFolder, replaceFolder } from '../core/map/atlas'
import { composeMap, patchesOf, refsOf, splitMap, type Doc } from '../core/map/overlay'
import { docId } from '../core/map/ids'
import { type SortMode } from '../core/map/tree'
import { atlasOrderWith, atlasStepOrder, placeScene, placeSceneAcross, stepSlot, type Slot, type Step } from '../core/map/order'
import type { MapFolderOp, MapSceneOp } from '../rules/kernel/frame/commands-map'

export interface MapShelfDeps {
  kernelFolder: (op: MapFolderOp) => Promise<Record<string, unknown>>
  kernel: (op: MapSceneOp) => Promise<SceneData>
  readOnly: () => boolean
  /** 地图库那一份「手动 / 按名称」开关（本机记）。 */
  order: () => SortMode
}

export function useMapShelf(deps: MapShelfDeps) {
  const lib = useMapLibraryStore()
  /** 书架上的全部图（没隐藏的）一律按最新版摆：整理记录里只用到它的场景放在哪个集。 */
  const normalized = (w: Doc): Doc => {
    const names = new Map(refsOf(w).map((r) => [r.map, r.name]))
    return { ...w, refs: lib.shownBases.filter((b) => b.versions.length).map((b) => ({ map: b.map, version: b.versions.at(-1)!, name: names.get(b.map) ?? b.name })) }
  }
  /** 书架整理记录合成后的样子。 */
  const shelfBlock = computed(() => { const w = lib.work?.map; return w ? composeMap(normalized(w), lib.lookup).block : null })
  const shelfView = computed(() => readMap(shelfBlock.value ?? {}).view)
  const shelfAtlases = computed<FolderData[]>(() => atlasesOf(shelfView.value, deps.order()))
  const shelfAtlasesManual = computed<FolderData[]>(() => atlasesOf(shelfView.value, 'manual'))
  /** 书架上这张图放在哪个集（图编号 = 原始版本的场景编号）。 */
  const shelfAtlasOf = (map: string): string | null => { const s = shelfView.value.scenes.find((x) => x._id === map); return s ? atlasOfScene(shelfView.value, s) : null }
  function guard(): void { if (deps.readOnly()) throw new Error('插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。') }
  async function ready(): Promise<Doc> { if (!lib.work) await lib.loadWork(); return lib.work!.map }
  /** 写书架整理记录：在合成块上改 → 拆回引用 + 修正（只改了放在哪个集 / 文件夹）。 */
  async function writeShelf(fn: (block: Record<string, unknown>) => Record<string, unknown>): Promise<void> {
    guard()
    const w = normalized(await ready())
    const full = composeMap(w, lib.lookup).block
    lib.setWork(splitMap(fn(full), lib.lookup, patchesOf(w)))
    await lib.flush()
  }
  async function shelfCreateAtlas(name: string, description = ''): Promise<string> {
    const n = name.trim()
    if (!n) throw new Error('地图集名字不能为空')
    const _id = docId()
    const top = Math.max(0, ...shelfAtlases.value.map((a) => a.sort ?? 0))
    const folder = await deps.kernelFolder({ kind: 'clean', data: { ...atlasFolder(_id, n, top + 1), description } })
    await writeShelf((m) => addFolder(m, folder))
    return _id
  }
  /** 地图集里的分组（子文件夹）：存到地图库时照原来的样子建；没存成就撤掉。 */
  async function shelfAddFolders(folders: readonly Doc[]): Promise<void> {
    const clean: Record<string, unknown>[] = []
    for (const f of folders) clean.push(await deps.kernelFolder({ kind: 'clean', data: f }))
    await writeShelf((m) => clean.reduce((acc, f) => addFolder(acc, f), m))
  }
  const shelfDropFolders = (ids: readonly string[]): Promise<void> => writeShelf((m) => ({ ...m, folders: (m.folders as Doc[]).filter((f) => !ids.includes(String(f._id))) }))
  async function shelfEditAtlas(id: string, change: { name?: string; description?: string }): Promise<void> {
    const before = shelfView.value.folders.find((f) => f._id === id)
    if (!before) throw new Error('找不到这个地图集')
    if (change.name !== undefined && !change.name.trim()) throw new Error('地图集名字不能为空')
    const folder = await deps.kernelFolder({ kind: 'clean', data: { ...structuredClone(before as unknown as Record<string, unknown>), ...(change.name !== undefined ? { name: change.name.trim() } : {}), ...(change.description !== undefined ? { description: change.description } : {}) } })
    await writeShelf((m) => replaceFolder(m, folder))
  }
  async function cleanScenes(m: Record<string, unknown>, ids: string[]): Promise<Record<string, unknown>> {
    let next = m
    for (const id of ids) {
      const s = readMap(next).view.scenes.find((x) => x._id === id)
      if (!s) continue
      const clean = await deps.kernel({ kind: 'clean', data: s as unknown as Record<string, unknown> })
      next = { ...next, scenes: (next.scenes as Doc[]).map((x) => (x._id === id ? clean : x)) }
    }
    return next
  }
  /** 书架整理记录原样存一份 / 换回去（一步撤销用）。 */
  const snapshotWork = (): Doc | null => (lib.work ? structuredClone(lib.work.map) as Doc : null)
  async function restoreWork(snap: Doc): Promise<void> { guard(); lib.setWork(snap); await lib.flush() }
  /** 做一件整理的事，交回一步撤销；什么都没变 = null。中途出错 = 退回原样再报；这之后又有别的改动就不撤。 */
  async function shelfTracked(fn: () => Promise<unknown>): Promise<(() => Promise<void>) | null> {
    guard(); await ready()
    const snap = snapshotWork()!, was = JSON.stringify(snap)
    try { await fn() } catch (e) { if (JSON.stringify(lib.work?.map) !== was) await restoreWork(snap); throw e }
    const done = JSON.stringify(lib.work?.map)
    if (done === was) return null
    return async () => { if (JSON.stringify(lib.work?.map) !== done) throw new Error('这之后又有别的改动，不能整体撤销了'); await restoreWork(snap) }
  }
  /** 换集、上级、先后一次写（和本战役同一套算法），只改整理记录。 */
  async function shelfPlaceAcross(map: string, to: Parameters<typeof placeSceneAcross>[2]): Promise<void> {
    await ready()
    const { map: next, changed } = placeSceneAcross(shelfBlock.value ?? {}, map, to)
    if (!changed.length) return
    const cleaned = await cleanScenes(next, changed)
    await writeShelf((full) => ({ ...full, scenes: (full.scenes as Doc[]).map((s) => (cleaned.scenes as Doc[]).find((c) => c._id === s._id) ?? s), folders: cleaned.folders }))
  }
  /** 改书架上一张图的名字（整理类，地图库里能改；内容类只读）。只改整理记录，不动任何版本的内容。 */
  async function shelfRename(map: string, name: string): Promise<void> {
    await ready()
    const me = shelfView.value.scenes.find((s) => s._id === map), n = name.trim()
    if (!me) throw new Error('书架上找不到这张图')
    if (!n) throw new Error('地图名字不能为空')
    const clean = await deps.kernel({ kind: 'clean', data: { ...(me as unknown as Record<string, unknown>), name: n } })
    await writeShelf((full) => ({ ...full, scenes: (full.scenes as Doc[]).map((x) => (x._id === map ? clean : x)) }))
  }
  /** 删书架地图集（只动整理记录）：moveTo = 里面的图转去那个集；null = 整理记录里这些图一并去掉（地图本身要不要从书架移除由调用方先处理，见 map-shelf-save）。 */
  async function shelfRemoveAtlas(id: string, moveTo: string | null): Promise<void> {
    await ready()
    const { map: next, changed } = deleteAtlas(shelfBlock.value ?? {}, id, moveTo)
    const cleaned = await cleanScenes(next, changed)
    await writeShelf((full) => ({ ...full, scenes: (full.scenes as Doc[]).map((s) => (cleaned.scenes as Doc[]).find((c) => c._id === s._id) ?? s), folders: cleaned.folders }))
  }
  /** 书架地图集手动排序。 */
  async function shelfOrder(ids: string[]): Promise<void> {
    const folders: Record<string, unknown>[] = []
    for (const [i, id] of ids.entries()) {
      const f = shelfView.value.folders.find((x) => x._id === id)
      if (f) folders.push(await deps.kernelFolder({ kind: 'clean', data: { ...structuredClone(f as unknown as Record<string, unknown>), sort: (i + 1) * 100 } }))
    }
    await writeShelf((m) => folders.reduce((acc, f) => replaceFolder(acc, f), m))
  }
  /** 手动顺序（P8-4 A3）：和本战役同一套算法，写整理记录里的 Scene.sort（不是「更新」，不另存一份）。 */
  async function shelfPlaceScene(map: string, slot: Slot): Promise<boolean> {
    await ready()
    const { map: next, changed } = placeScene(shelfBlock.value ?? {}, map, slot)
    if (!changed.length) return false
    const cleaned = await cleanScenes(next, changed)
    await writeShelf((full) => ({ ...full, scenes: (full.scenes as Doc[]).map((s) => (cleaned.scenes as Doc[]).find((c) => c._id === s._id) ?? s) }))
    return true
  }
  async function shelfStepScene(map: string, step: Step): Promise<boolean> {
    await ready()
    const me = shelfView.value.scenes.find((s) => s._id === map)
    if (!me) throw new Error('书架上找不到这张图')
    const slot = stepSlot(shelfView.value.scenes.filter((s) => atlasOfScene(shelfView.value, s) === atlasOfScene(shelfView.value, me)), map, step)
    return slot ? shelfPlaceScene(map, slot) : false
  }
  async function shelfPlaceAtlas(id: string, before: string | null): Promise<boolean> {
    const order = atlasOrderWith(shelfAtlasesManual.value, id, before)
    if (!order) return false
    await shelfOrder(order)
    return true
  }
  async function shelfStepAtlas(id: string, step: Step): Promise<boolean> {
    const order = atlasStepOrder(shelfAtlasesManual.value, id, step)
    if (!order) return false
    await shelfOrder(order)
    return true
  }
  async function shelfFolderWrite(op: () => { map: Record<string, unknown>; changed: string[] }): Promise<void> {
    await ready()
    const before = (shelfBlock.value?.scenes ?? []) as Doc[], { map: next, changed } = op()
    const cleaned = await cleanScenes(next, changed), left = new Set((cleaned.scenes as Doc[]).map((s) => s._id)), gone = new Set(before.map((s) => s._id).filter((id) => !left.has(id)))
    await writeShelf((full) => ({ ...full, scenes: (full.scenes as Doc[]).filter((s) => !gone.has(s._id)).map((s) => (cleaned.scenes as Doc[]).find((c) => c._id === s._id) ?? s), folders: cleaned.folders }))
  }
  const shelfMoveFolder = (id: string, to: { folder: string; before: string | null }): Promise<void> => shelfFolderWrite(() => moveFolder(shelfBlock.value ?? {}, id, to))
  /** 只动整理记录；连图删时地图本身由 map-shelf-save 从书架移除。 */
  const shelfRemoveFolder = (id: string, how: 'keep' | 'delete'): Promise<void> => shelfFolderWrite(() => removeFolder(shelfBlock.value ?? {}, id, how))
  return { shelfMoveFolder, shelfRemoveFolder, shelfAddFolders, shelfDropFolders, shelfPlaceScene, shelfStepScene, shelfPlaceAtlas, shelfStepAtlas, shelfAtlasesManual, shelfTracked, shelfPlaceAcross, shelfRename, shelfOrder, shelfView, shelfAtlases, shelfAtlasOf, shelfCreateAtlas, shelfEditAtlas, shelfRemoveAtlas }
}
