// 地图库书架的整理（P8-L1 重构，设计稿 §8.2.2）：书架只存地图原始版本和各版本，不开画布。
//   书架上的地图集、哪张图放在哪个集，都记在地图库自己的整理记录里（lib.work：引用 + 修正 + 文件夹，和战役 map 段同形状），
//   不改任何地图版本的内容。有没有开战役都能整理（交当前可用的结算小窗洗地图集文件夹）。
import { computed } from 'vue'
import { useMapLibraryStore } from './map-library'
import { atlasFolder, readMap, type FolderData, type SceneData } from '../core/map/data'
import { addFolder, atlasesOf, atlasOfScene, deleteAtlas, moveSceneToAtlas, replaceFolder } from '../core/map/atlas'
import { composeMap, patchesOf, refsOf, splitMap, type Doc } from '../core/map/overlay'
import { docId } from '../core/map/ids'
import type { MapFolderOp, MapSceneOp } from '../rules/kernel/frame/commands-map'

export interface MapShelfDeps {
  kernelFolder: (op: MapFolderOp) => Promise<Record<string, unknown>>
  kernel: (op: MapSceneOp) => Promise<SceneData>
  readOnly: () => boolean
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
  const shelfAtlases = computed<FolderData[]>(() => atlasesOf(shelfView.value, 'manual'))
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
  async function shelfMove(map: string, target: string): Promise<void> {
    await ready()
    const { map: next, changed } = moveSceneToAtlas(shelfBlock.value ?? {}, map, target, false)
    const cleaned = await cleanScenes(next, changed)
    await writeShelf((full) => ({ ...full, scenes: (full.scenes as Doc[]).map((s) => (cleaned.scenes as Doc[]).find((c) => c._id === s._id) ?? s), folders: cleaned.folders }))
  }
  /** 删书架地图集：里面的图挪去 moveTo（不给 = 挪到未归类）。书架上的图本身不删（删图走「从书架移除」）。 */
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
  return { shelfOrder, shelfView, shelfAtlases, shelfAtlasOf, shelfCreateAtlas, shelfEditAtlas, shelfMove, shelfRemoveAtlas }
}
