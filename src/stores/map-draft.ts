// 新建 / 导入完一张图后定归属（P8-L1 重构，驾驶员 12-14：新地图默认只放当前战役）。
//   本战役选「存入地图库书架」= 存成库里的原始版本再改成引用；「仅保存在当前战役」= 不动。
//   没开战役（书架页往书架导入）= 导进地图库内部工作区后马上存成原始版本。
import type { ComputedRef } from 'vue'
import { useMapLibraryStore } from './map-library'
import type { MapVersionRecord } from '../core/map/library/records'

export interface MapDraftDeps {
  space: ComputedRef<'campaign' | 'library'>
  publish: (sceneId: string, note?: string) => Promise<MapVersionRecord>
  adoptIntoLibrary: (sceneIds: string[], note?: string, policy?: 'new' | 'merge') => Promise<Array<{ map: string }>>
  unrefMaps: (maps: string[]) => void
}

export function useMapDraft(deps: MapDraftDeps) {
  const lib = useMapLibraryStore()
  /** owner：library = 存入书架并放入本战役；branch = 仅当前战役；shelf = 只导入到书架（战役里从书架页 [导入到书架…] 进来：收进书架后不留在本战役）。 */
  async function settleNew(sceneIds: string[], owner: 'library' | 'branch' | 'shelf', note = '导入', policy: 'new' | 'merge' = 'merge'): Promise<void> {
    if (!sceneIds.length) return
    if (deps.space.value === 'library') { for (const id of sceneIds) await deps.publish(id, note); lib.clearUndo() }
    else if (owner === 'library') await deps.adoptIntoLibrary(sceneIds, note, policy)
    else if (owner === 'shelf') deps.unrefMaps((await deps.adoptIntoLibrary(sceneIds, note, policy)).map((r) => r.map))
    else return
    await lib.flush()
    await lib.refreshBases()
  }
  return { settleNew }
}
