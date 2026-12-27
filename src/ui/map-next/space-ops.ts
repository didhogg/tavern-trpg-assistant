// 整理地图的动作：本战役和地图库书架是同一套界面（设计 §5.4 规则 2），这里把两边的数据和动作接成同一个形状，树、菜单、小窗只认这个。
import { computed, type ComputedRef } from 'vue'
import { atlasOfScene } from '../../core/map/atlas'
import { DEFAULT_ATLAS_NAME, type FolderData, type MapView } from '../../core/map/data'
import type { Slot, Step } from '../../core/map/order'
import type { SortMode } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import { LOOSE_ID } from './tree-model'

/** 放到哪：哪个集、哪张图下面、谁前面；不在同一个集时 withKids = 子地图一起带走。 */
export type PlaceTo = Slot & { atlas: string; withKids: boolean }
export interface SpaceOps {
  atlases: ComputedRef<FolderData[]>
  /** 手动顺序下的地图集（算位置用，不管现在怎么看）。 */
  atlasesManual: ComputedRef<FolderData[]>
  view: ComputedRef<MapView>
  order: ComputedRef<SortMode>
  /** 做一件整理的事，交回一步撤销；什么都没变 = null。 */
  tracked: (fn: () => Promise<unknown>) => Promise<(() => void | Promise<void>) | null>
  createAtlas: (name: string) => Promise<string>
  editAtlas: (id: string, change: { name?: string; description?: string }) => Promise<void>
  renameScene: (id: string, name: string) => Promise<void>
  place: (id: string, to: PlaceTo) => Promise<unknown>
  stepScene: (id: string, step: Step) => Promise<boolean>
  placeAtlas: (id: string, before: string | null) => Promise<boolean>
  stepAtlas: (id: string, step: Step) => Promise<boolean>
  /** 中间文件夹。 */
  moveFolder: (id: string, to: { folder: string; before: string | null }) => Promise<void>
  removeFolder: (id: string, how: 'keep' | 'delete') => Promise<void>
  /** keep = 里面的图移到默认地图集（没有就建一个）；不留 = 连图一起删。 */
  removeAtlas: (id: string, keep: boolean) => Promise<void>
}

export function useSpaceOps(shelf: boolean): SpaceOps {
  const map = useMapStore()
  const place = (view: () => MapView, here: (id: string, slot: Slot) => Promise<unknown>, across: (id: string, to: PlaceTo) => Promise<unknown>) => (id: string, to: PlaceTo): Promise<unknown> => {
    const me = view().scenes.find((s) => s._id === id)
    if (!me) throw new Error('这张地图已经不在了')
    return (atlasOfScene(view(), me) ?? LOOSE_ID) === to.atlas ? here(id, { parent: to.parent, before: to.before, ...(to.folder ? { folder: to.folder } : {}) }) : across(id, to)
  }
  if (!shelf) {
    return {
      atlases: computed(() => map.atlasList), atlasesManual: computed(() => map.atlasListManual), view: computed(() => map.mapView), order: computed(() => map.campaignOrder), tracked: (fn) => map.tracked(fn),
      createAtlas: (n) => map.createAtlas(n), editAtlas: (id, c) => map.editAtlas(id, c), renameScene: (id, n) => map.rename(id, n), place: place(() => map.mapView, (id, s) => map.placeScene(id, s), (id, to) => map.placeAcross(id, to)),
      stepScene: (s, st) => map.stepScene(s, st), placeAtlas: (a, b) => map.placeAtlas(a, b), stepAtlas: (a, st) => map.stepAtlas(a, st),
      moveFolder: (id, to) => map.moveMapFolder(id, to), removeFolder: (id, how) => map.removeMapFolder(id, how),
      removeAtlas: async (id, keep) => map.removeAtlas(id, keep ? map.atlasList.find((a) => a.name === DEFAULT_ATLAS_NAME && a._id !== id)?._id ?? await map.createAtlas(DEFAULT_ATLAS_NAME) : null),
    }
  }
  return {
    atlases: computed(() => map.shelfAtlases), atlasesManual: computed(() => map.shelfAtlasesManual), view: computed(() => map.shelfView), order: computed(() => map.libraryOrder), tracked: (fn) => map.shelfTracked(fn),
    createAtlas: (n) => map.shelfCreateAtlas(n), editAtlas: (id, c) => map.shelfEditAtlas(id, c), renameScene: (id, n) => map.shelfRename(id, n), place: place(() => map.shelfView, (id, s) => map.shelfPlaceScene(id, s), (id, to) => map.shelfPlaceAcross(id, to)),
    stepScene: (s, st) => map.shelfStepScene(s, st), placeAtlas: (a, b) => map.shelfPlaceAtlas(a, b), stepAtlas: (a, st) => map.shelfStepAtlas(a, st),
    moveFolder: (id, to) => map.shelfMoveFolder(id, to), removeFolder: (id, how) => map.shelfSave.removeShelfFolder(id, how),
    removeAtlas: (id, keep) => map.shelfSave.removeShelfAtlas(id, keep ? 'move' : 'delete'),
  }
}
