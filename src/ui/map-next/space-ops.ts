// 小弹窗（编辑地图集 / 改上级 / 移至其他集）在本战役和地图库书架里是同一套界面（设计 §5.4 规则 2：整理类两边都能改），
// 这里把两边的数据和动作接成同一个形状，弹窗只认这个，不为书架另写一份。
import { computed, type ComputedRef } from 'vue'
import type { FolderData, MapView } from '../../core/map/data'
import type { Slot, Step } from '../../core/map/order'
import type { SortMode } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'

export interface SpaceOps {
  readOnly: ComputedRef<boolean>
  atlases: ComputedRef<FolderData[]>
  /** 手动顺序下的地图集（算位置用，不管现在怎么看）。 */
  atlasesManual: ComputedRef<FolderData[]>
  view: ComputedRef<MapView>
  createAtlas: (name: string, description?: string) => Promise<string>
  editAtlas: (id: string, change: { name?: string; description?: string }) => Promise<void>
  setParent: (scene: string, parent: string | null) => Promise<void>
  moveToAtlas: (scene: string, target: string, withKids: boolean) => Promise<void>
  moveToNewAtlas: (scene: string, name: string, withKids: boolean) => Promise<unknown>
  /** 手动顺序（P8-4）：本战役 / 地图库同一套。返回 false = 没有变化。 */
  order: ComputedRef<SortMode>
  placeScene: (scene: string, slot: Slot) => Promise<boolean>
  stepScene: (scene: string, step: Step) => Promise<boolean>
  placeAtlas: (atlas: string, before: string | null) => Promise<boolean>
  stepAtlas: (atlas: string, step: Step) => Promise<boolean>
}

export function useSpaceOps(shelf: boolean): SpaceOps {
  const map = useMapStore()
  const readOnly = computed(() => map.readOnly)
  if (!shelf) {
    return {
      readOnly, atlases: computed(() => map.atlasList), atlasesManual: computed(() => map.atlasListManual), view: computed(() => map.mapView),
      createAtlas: (n, d) => map.createAtlas(n, d), editAtlas: (id, c) => map.editAtlas(id, c), setParent: (s, p) => map.setParent(s, p),
      moveToAtlas: (s, t, k) => map.moveToAtlas(s, t, k), moveToNewAtlas: (s, n, k) => map.moveToNewAtlas(s, n, k),
      order: computed(() => map.sceneOrder), placeScene: (s, sl) => map.placeScene(s, sl), stepScene: (s, st) => map.stepScene(s, st), placeAtlas: (a, b) => map.placeAtlas(a, b), stepAtlas: (a, st) => map.stepAtlas(a, st),
    }
  }
  return {
    readOnly, atlases: computed(() => map.shelfAtlases), atlasesManual: computed(() => map.shelfAtlasesManual), view: computed(() => map.shelfView),
    createAtlas: (n, d) => map.shelfCreateAtlas(n, d), editAtlas: (id, c) => map.shelfEditAtlas(id, c), setParent: (s, p) => map.shelfEdit(s, { parent: p }),
    moveToAtlas: (s, t, k) => map.shelfMove(s, t, k), moveToNewAtlas: (s, n, k) => map.shelfMoveToNewAtlas(s, n, k),
    order: computed(() => map.libraryOrder), placeScene: (s, sl) => map.shelfPlaceScene(s, sl), stepScene: (s, st) => map.shelfStepScene(s, st), placeAtlas: (a, b) => map.shelfPlaceAtlas(a, b), stepAtlas: (a, st) => map.shelfStepAtlas(a, st),
  }
}
