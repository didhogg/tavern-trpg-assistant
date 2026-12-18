// 缺地图库原版的旧图清单（设计 §5.4 M7，只在本战役空间报）：旧存档里「书架引用 + 补丁」的图，库里读不到它的版本时才会在这里；读得到的在打开存档时已经静默转成独立图。
//   每一项写出本战役自己留着的东西（修改 / 笔记 / 图层 / 队伍位置），恢复页按它说「已完好保留 …」。
import { computed, type ComputedRef, type Ref } from 'vue'
import { isObject } from '../core/saves/state'
import { patchesOf, type Composed, type Doc, type MapRef } from '../core/map/overlay'
import { useMapLibraryStore } from './map-library'

export interface MissingBase { ref: MapRef; changes: number; notes: number; positions: number; layers: number }
const arr = (d: Doc, k: string): Doc[] => (Array.isArray(d[k]) ? (d[k] as unknown[]).filter(isObject) as Doc[] : [])

export function useMapMissing(deps: { composition: ComputedRef<Composed>; space: Ref<string>; stored: () => Doc; patchCount: (map: string) => number }): { missingBases: ComputedRef<MissingBase[]> } {
  const lib = useMapLibraryStore()
  const missingBases = computed<MissingBase[]>(() => {
    if (deps.space.value !== 'campaign') return []
    const s = deps.stored()
    const patches = patchesOf(s)
    return deps.composition.value.missing
      .filter((r) => lib.stateOf(r.version) === 'missing')
      .map((ref) => ({
        ref,
        changes: deps.patchCount(ref.map),
        notes: Object.keys(patches[ref.map]?.docs ?? {}).filter((k) => k.startsWith('note:')).length,
        positions: arr(s, 'positions').filter((x) => x.scene === ref.map).length,
        layers: arr(s, 'layers').filter((l) => l.scene === ref.map).length,
      }))
  })
  return { missingBases }
}
