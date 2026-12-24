// 地图管理 / 地图库 / 选取 / 导出树读的「一个空间」（设计 §5.4 规则 1：到哪都长一个样，空间只决定能不能改）：
//   本战役、地图库书架、地图包三种来源统一成同一个形状，树组件只认这个形状。
import { computed, type ComputedRef } from 'vue'
import { atlasOfScene } from '../../core/map/atlas'
import type { MapCatalog } from '../../core/map/content/catalog'
import type { FolderData, SceneData } from '../../core/map/data'
import type { SortMode } from '../../core/map/tree'
import { useMapLibraryStore } from '../../stores/map-library'
import { useMapStore } from '../../stores/map'
import { LOOSE_ID, type AtlasLite } from './tree-model'

export interface MapSpace {
  kind: 'campaign' | 'shelf' | 'package'
  atlases: AtlasLite[]
  /** 地图集编号 → 里面的图（未归类 = LOOSE_ID）。 */
  scenes: ReadonlyMap<string, readonly SceneData[]>
  all: readonly SceneData[]
  /** 场景文件夹：地图集里面的下级文件夹是章节。 */
  folders?: readonly FolderData[]
  /** 同级和地图集怎么排（本战役一个、地图库一个；地图包导出树按名称）。 */
  order: SortMode
  catalogOf: (scene: string) => MapCatalog | null
}

/** 本战役：和左栏树同一份数据。 */
export function useCampaignSpace(): ComputedRef<MapSpace> {
  const map = useMapStore()
  return computed(() => {
    const scenes = new Map<string, readonly SceneData[]>()
    for (const a of map.atlasList) scenes.set(a._id, map.scenesOf(a._id))
    scenes.set(LOOSE_ID, map.loose)
    return { kind: 'campaign', atlases: map.atlasList.map((a) => ({ id: a._id, name: a.name })), scenes, all: map.scenes, folders: map.mapView.folders, order: map.campaignOrder, catalogOf: (id) => map.mapContent(id) }
  })
}

/** 地图库书架：每张图按最新一份显示，名字 / 所属集 / 上级以整理记录为准。 */
export function useShelfSpace(): ComputedRef<MapSpace> {
  const map = useMapStore()
  const lib = useMapLibraryStore()
  return computed(() => {
    const view = map.shelfView
    const scenes = new Map<string, SceneData[]>()
    for (const a of map.shelfAtlases) scenes.set(a._id, [])
    scenes.set(LOOSE_ID, [])
    // 只列书架上真有这张图（有保存记录、没隐藏）的：地图库草稿里还没存的临时图不算
    const shown = new Set(lib.shownBases.map((b) => b.map))
    const own = view.scenes.filter((s) => shown.has(s._id))
    for (const s of own) { const a = atlasOfScene(view, s) ?? LOOSE_ID; (scenes.get(a) ?? scenes.get(LOOSE_ID)!).push(s) }
    return {
      kind: 'shelf', atlases: map.shelfAtlases.map((a) => ({ id: a._id, name: a.name })), scenes, all: own, folders: view.folders, order: map.libraryOrder,
      catalogOf: (id) => { const v = lib.baseOf(id)?.versions.at(-1); return v ? map.versionContent(v) : null },
    }
  })
}
