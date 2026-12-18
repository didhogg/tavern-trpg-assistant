// 小弹窗（编辑地图集 / 改上级 / 移至其他集）在本战役和地图库书架里是同一套界面（设计 §5.4 规则 2：整理类两边都能改），
// 这里把两边的数据和动作接成同一个形状，弹窗只认这个，不为书架另写一份。
import { computed, type ComputedRef } from 'vue'
import type { FolderData, MapView } from '../../core/map/data'
import { useMapStore } from '../../stores/map'

export interface SpaceOps {
  readOnly: ComputedRef<boolean>
  atlases: ComputedRef<FolderData[]>
  view: ComputedRef<MapView>
  createAtlas: (name: string, description?: string) => Promise<string>
  editAtlas: (id: string, change: { name?: string; description?: string }) => Promise<void>
  setParent: (scene: string, parent: string | null) => Promise<void>
  moveToAtlas: (scene: string, target: string, withKids: boolean) => Promise<void>
  moveToNewAtlas: (scene: string, name: string, withKids: boolean) => Promise<unknown>
}

export function useSpaceOps(shelf: boolean): SpaceOps {
  const map = useMapStore()
  const readOnly = computed(() => map.readOnly)
  if (!shelf) {
    return {
      readOnly, atlases: computed(() => map.atlasList), view: computed(() => map.mapView),
      createAtlas: (n, d) => map.createAtlas(n, d), editAtlas: (id, c) => map.editAtlas(id, c), setParent: (s, p) => map.setParent(s, p),
      moveToAtlas: (s, t, k) => map.moveToAtlas(s, t, k), moveToNewAtlas: (s, n, k) => map.moveToNewAtlas(s, n, k),
    }
  }
  return {
    readOnly, atlases: computed(() => map.shelfAtlases), view: computed(() => map.shelfView),
    createAtlas: (n, d) => map.shelfCreateAtlas(n, d), editAtlas: (id, c) => map.shelfEditAtlas(id, c), setParent: (s, p) => map.shelfEdit(s, { parent: p }),
    moveToAtlas: (s, t, k) => map.shelfMove(s, t, k), moveToNewAtlas: (s, n, k) => map.shelfMoveToNewAtlas(s, n, k),
  }
}
