// 地图库空间的草稿条动作（P8-L1 L-A，设计稿 §8.1.2 + 设计补稿第 6 条）：发布当前图 / 放弃当前图的草稿 / 草稿撤销重做。
//   发布、放弃之后清空草稿撤销栈（已发布的版本不能靠撤销退回）；草稿撤销时画图的撤销记录跟着清掉（两套撤销不打架）。
import { computed, type ComputedRef } from 'vue'
import { useMapLibraryStore } from './map-library'
import type { SceneMark } from './map-marks'
import type { MapVersionRecord } from '../core/map/library/records'

export interface MapDraftDeps {
  space: ComputedRef<'campaign' | 'library'>
  currentId: () => string | null
  sceneMark: (id: string) => SceneMark
  publish: (sceneId: string, note?: string) => Promise<MapVersionRecord>
  restoreBase: (map: string, key?: string) => void
  clearDrawHistory: () => void
  adoptIntoLibrary: (sceneIds: string[], note?: string) => Promise<unknown>
}

export function useMapDraft(deps: MapDraftDeps) {
  const lib = useMapLibraryStore()
  /** 草稿条显示什么（不在地图库空间或没开图 = null）。 */
  const draft = computed(() => {
    const id = deps.currentId()
    if (deps.space.value !== 'library' || !id) return null
    const m = deps.sceneMark(id)
    const next = m.kind === 'new' ? 1 : (lib.latestOf(m.map!)?.seq ?? m.seq ?? 0) + 1
    return { mark: m, next, canUndo: lib.undoStack.length > 0, canRedo: lib.redoStack.length > 0 }
  })
  async function publishCurrent(note = ''): Promise<MapVersionRecord> {
    const id = deps.currentId()
    if (!id) throw new Error('先打开一张地图')
    const v = await deps.publish(id, note)
    await lib.flush()
    await lib.refreshBases()
    lib.clearUndo(); deps.clearDrawHistory()
    return v
  }
  function discardCurrent(): void {
    const id = deps.currentId()
    const m = id ? deps.sceneMark(id) : null
    if (!m?.map) return
    deps.restoreBase(m.map)
    lib.clearUndo(); deps.clearDrawHistory()
  }
  function undoDraft(): boolean { const ok = lib.undoWork(); if (ok) deps.clearDrawHistory(); return ok }
  function redoDraft(): boolean { const ok = lib.redoWork(); if (ok) deps.clearDrawHistory(); return ok }
  /** 新建 / 导入完一张图后定归属（设计稿 §8.2.4）：地图库空间 = 马上发布成 v1；本战役选「收进地图库」= 存成底本 v1 再改成引用；「只放本分支」= 不动。 */
  async function settleNew(sceneIds: string[], owner: 'library' | 'branch', note = '导入'): Promise<void> {
    if (!sceneIds.length) return
    if (deps.space.value === 'library') { for (const id of sceneIds) await deps.publish(id, note); lib.clearUndo() }
    else if (owner === 'library') await deps.adoptIntoLibrary(sceneIds, note)
    else return
    await lib.flush()
    await lib.refreshBases()
  }
  return { draft, publishCurrent, settleNew, discardCurrent, undoDraft, redoDraft }
}
