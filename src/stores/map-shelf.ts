// 地图库书架的整理（P8-L1 重构，设计稿 §8.2.2）：书架只存地图原始版本和各版本，不开画布。
//   书架上的地图集、哪张图放在哪个集，都记在地图库自己的整理记录里（lib.work：引用 + 修正 + 文件夹，和战役 map 段同形状），
//   不改任何地图版本的内容。有没有开战役都能整理（交当前可用的结算小窗洗地图集文件夹）。
import { computed } from 'vue'
import { useMapLibraryStore } from './map-library'
import { atlasFolder, readMap, type FolderData, type SceneData } from '../core/map/data'
import { addFolder, atlasesOf, atlasOfScene, deleteAtlas, moveSceneToAtlas, replaceFolder } from '../core/map/atlas'
import { composeMap, patchesOf, refsOf, splitMap, type Doc } from '../core/map/overlay'
import { docId } from '../core/map/ids'
import { descendantsOf as treeDescendants, type SortMode } from '../core/map/tree'
import { atlasOrderWith, atlasStepOrder, placeScene, stepSlot, type Slot, type Step } from '../core/map/order'
import { useToastStore } from './toast'
import { withSceneFlag } from '../core/map/ops'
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
  /** 把书架上的一张图挪到另一个书架地图集（只改整理记录，地图版本内容不动）。 */
  /** 书架整理记录原样存一份 / 换回去（一步撤销用）。 */
  const snapshotWork = (): Doc | null => (lib.work ? structuredClone(lib.work.map) as Doc : null)
  async function restoreWork(snap: Doc): Promise<void> { guard(); lib.setWork(snap); await lib.flush() }
  function undoable(msg: string, snap: Doc | null): void {
    if (!snap) return
    useToastStore().undoable(msg, async () => { if (deps.readOnly()) return; try { await restoreWork(snap) } catch (e) { useToastStore().error(`撤销没成功：${e instanceof Error ? e.message : String(e)}`) } })
  }
  async function shelfMove(map: string, target: string, withChildren = false, undoTo?: Doc | null): Promise<void> {
    await ready()
    const snap = undoTo !== undefined ? undoTo : snapshotWork()
    const me = shelfView.value.scenes.find((s) => s._id === map)
    const kids = me ? treeDescendants(shelfView.value.scenes.filter((s) => atlasOfScene(shelfView.value, s) === atlasOfScene(shelfView.value, me)), map).size : 0
    const { map: next, changed } = moveSceneToAtlas(shelfBlock.value ?? {}, map, target, withChildren)
    const cleaned = await cleanScenes(next, changed)
    await writeShelf((full) => ({ ...full, scenes: (full.scenes as Doc[]).map((s) => (cleaned.scenes as Doc[]).find((c) => c._id === s._id) ?? s), folders: cleaned.folders }))
    const to = shelfAtlases.value.find((a) => a._id === target)?.name ?? ''
    undoable(`已将「${me?.name ?? ''}」${kids && withChildren ? `连同 ${kids} 张子地图` : ''}移到「${to}」${kids && !withChildren ? `，${kids} 张子地图留在原集` : ''}`, snap)
  }
  /**
   * 改书架上一张图的名字 / 上级（M2：整理类，地图库里能改；内容类只读）。只改整理记录，不动任何版本的内容。
   * 上级必须在同一个书架地图集里、不能是自己或自己的下级；null = 放集顶层。
   */
  async function shelfEdit(map: string, change: { name?: string; parent?: string | null }): Promise<void> {
    await ready()
    const scenes = shelfView.value.scenes
    const me = scenes.find((s) => s._id === map)
    if (!me) throw new Error('书架上找不到这张图')
    if (change.name !== undefined && !change.name.trim()) throw new Error('地图名字不能为空')
    let next: Record<string, unknown> = { ...(me as unknown as Record<string, unknown>), ...(change.name !== undefined ? { name: change.name.trim() } : {}) }
    if ('parent' in change) {
      const p = change.parent ?? null
      if (p) {
        const up = scenes.find((s) => s._id === p)
        if (!up) throw new Error('上级地图不存在')
        if (p === map || treeDescendants(scenes, map).has(p)) throw new Error('上级不能是它自己或它的下级')
        if (atlasOfScene(shelfView.value, up) !== atlasOfScene(shelfView.value, me)) throw new Error('上级地图要在同一个地图集里')
      }
      next = withSceneFlag(next, 'parent', p ?? undefined)
    }
    const clean = await deps.kernel({ kind: 'clean', data: next })
    await writeShelf((full) => ({ ...full, scenes: (full.scenes as Doc[]).map((x) => (x._id === map ? clean : x)) }))
  }
  /** 删书架地图集（只动整理记录）：moveTo = 里面的图转去那个集；null = 整理记录里这些图一并去掉（地图本身要不要从书架移除由调用方先处理，见 map-shelf-save）。 */
  async function shelfRemoveAtlas(id: string, moveTo: string | null): Promise<void> {
    await ready()
    const { map: next, changed } = deleteAtlas(shelfBlock.value ?? {}, id, moveTo)
    const cleaned = await cleanScenes(next, changed)
    await writeShelf((full) => ({ ...full, scenes: (full.scenes as Doc[]).map((s) => (cleaned.scenes as Doc[]).find((c) => c._id === s._id) ?? s), folders: cleaned.folders }))
  }
  /** 新建一个书架地图集并把这张图挪进去；挪不成就把刚建的空集删掉。 */
  async function shelfMoveToNewAtlas(map: string, name: string, withChildren: boolean): Promise<string> {
    await ready()
    const snap = snapshotWork()
    const atlas = await shelfCreateAtlas(name)
    try { await shelfMove(map, atlas, withChildren, snap) } catch (e) { await shelfRemoveAtlas(atlas, null).catch((u: unknown) => console.warn('[trpg-assistant] 撤销刚建的书架地图集没成功', u)); throw e }
    return atlas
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
  return { shelfAddFolders, shelfDropFolders, shelfPlaceScene, shelfStepScene, shelfPlaceAtlas, shelfStepAtlas, shelfAtlasesManual, shelfMoveToNewAtlas, shelfEdit, shelfOrder, shelfView, shelfAtlases, shelfAtlasOf, shelfCreateAtlas, shelfEditAtlas, shelfMove, shelfRemoveAtlas }
}
