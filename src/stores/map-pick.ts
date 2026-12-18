// 从地图库加入本战役（P8-L1 L-A，设计稿 §8.2.3）：目录（按库里的地图集分组）+ 整集加入 / 勾选单图加入 + 同名地图集冲突两选一。
//   放入 = 一份独立副本（overlay.addFromLibrary，3A）：整份换新编号放进本战役，不复制图片；同一张图可以反复放，各份互不串改，不再有「已在本战役」这回事。
import { computed, type ComputedRef } from 'vue'
import { useMapLibraryStore } from './map-library'
import type { Doc, MapRef } from '../core/map/overlay'
import type { FolderData, SceneData } from '../core/map/data'

export interface MapPickDeps {
  stored: () => Doc
  atlasList: ComputedRef<FolderData[]>
  createAtlas: (name: string) => Promise<string>
  addFromLibrary: (items: { map: string; version: string }[], target?: { atlas?: string; parent?: string | null }) => Promise<MapRef[]>
  /** 书架上这张图放在哪个集 / 书架地图集（map-shelf：整理记录里挪过集的以整理记录为准）。 */
  shelfAtlasOf: (map: string) => string | null
  shelfAtlases: ComputedRef<FolderData[]>
}

export interface PickItem { map: string; version: string; seq: number; scene: SceneData; used: { version: string; seq?: number } | null }
export interface PickGroup { atlas: string | null; name: string; items: PickItem[]; clash: FolderData | null }


export function useMapPick(deps: MapPickDeps) {
  const lib = useMapLibraryStore()
  /** 先把库里每张底本的最新版读进来（目录要用场景名、规格）。 */
  async function loadCatalog(): Promise<void> {
    await lib.refreshBases()
    if (!lib.work) await lib.loadWork()
    await lib.ensure(lib.shownBases.map((b) => b.versions.at(-1)!).filter(Boolean))
  }
  /** 本战役里和这个库地图集同编号或同名的地图集（整集加入时要问合并还是新建）。 */
  const clashOf = (atlas: string | null, name: string): FolderData | null => (atlas ? deps.atlasList.value.find((a) => a._id === atlas || a.name === name) ?? null : null)

  const catalog = computed<PickGroup[]>(() => {
        const groups = new Map<string, PickGroup>()
    for (const b of lib.shownBases) {
      const version = b.versions.at(-1)
      const docs = version ? lib.lookup(version) : undefined
      if (!version || !docs) continue
      const folder = deps.shelfAtlasOf(b.map) ?? (typeof docs.scene.folder === 'string' ? docs.scene.folder : null)
      const f = folder ? deps.shelfAtlases.value.find((x) => x._id === folder) : undefined
      const key = f ? folder! : '__loose__'
      const name = f ? String(f.name ?? '') : '未归类'
      if (!groups.has(key)) groups.set(key, { atlas: f ? folder : null, name, items: [], clash: clashOf(f ? folder : null, name) })
      groups.get(key)!.items.push({ map: b.map, version, seq: lib.versionOf(version)?.seq ?? b.versions.length, scene: docs.scene as unknown as SceneData, used: null })
    }
    // 书架上的空地图集也列出来（书架页能看到、能往里挪）
    for (const a of deps.shelfAtlases.value) if (!groups.has(a._id)) groups.set(a._id, { atlas: a._id, name: a.name, items: [], clash: clashOf(a._id, a.name) })
    const rank = new Map(deps.shelfAtlases.value.map((a, i) => [a._id, i]))
    return [...groups.values()].sort((a, b) => (rank.get(a.atlas ?? '') ?? 1e9) - (rank.get(b.atlas ?? '') ?? 1e9))
  })

  /** 整集加入：合并进本战役同名 / 同编号的地图集（已在的跳过）或新建「名字 (2)」。 */
  async function addAtlas(group: PickGroup, mode: 'merge' | 'new' = 'merge'): Promise<MapRef[]> {
    const items = group.items.filter((i) => !i.used).map(({ map, version }) => ({ map, version }))
    if (mode === 'new') return deps.addFromLibrary(items, { atlas: await deps.createAtlas(nextName(group.name)) })
    // 同编号 = 加入时复制过来的库地图集文件夹直接对上；只同名 = 放进本战役那个地图集
    if (group.clash && group.clash._id !== group.atlas) return deps.addFromLibrary(items, { atlas: group.clash._id })
    return deps.addFromLibrary(items)
  }
  /** 勾选单图加入：target = 'auto'（沿用原地图集名：本战役有同名 / 同编号的就放进去，没有就把库里的地图集带过来）或本战役地图集编号。 */
  async function addMaps(picked: PickItem[], target: 'auto' | string = 'auto'): Promise<MapRef[]> {
    const items = picked.filter((i) => !i.used)
    if (target !== 'auto') return deps.addFromLibrary(items.map(({ map, version }) => ({ map, version })), { atlas: target })
    const out: MapRef[] = []
    for (const g of catalog.value) {
      const mine = items.filter((i) => g.items.some((x) => x.map === i.map)).map(({ map, version }) => ({ map, version }))
      if (!mine.length) continue
      out.push(...await deps.addFromLibrary(mine, g.clash && g.clash._id !== g.atlas ? { atlas: g.clash._id } : {}))
    }
    return out
  }
  function nextName(name: string): string {
    const taken = new Set(deps.atlasList.value.map((a) => a.name))
    for (let i = 2; ; i++) if (!taken.has(`${name} (${i})`)) return `${name} (${i})`
  }
  return { loadCatalog, catalog, addAtlas, addMaps, nextAtlasName: nextName }
}
