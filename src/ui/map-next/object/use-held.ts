// 【笔记】【关联】两个页签（稿 §5.2）：人物页、物品卡、资料卡、地图设置、地点卡片都把它接进自己那一排页签。数字、＋ 加什么、里面画什么都在这一份里。
import { computed, type ComputedRef } from 'vue'
import type { HolderRef } from '../../../core/map/refs'
import { useMapStore } from '../../../stores/map'
import { useLinks } from '../related/use-links'
import { useAddNote } from './add-note'
import { countNotes } from './count-notes'

export type HeldPage = 'notes' | 'related'
export interface Held { holder: ComputedRef<HolderRef>; title: ComputedRef<string>; links: ReturnType<typeof useLinks>; add: (k: string) => void; tabs: ComputedRef<Array<{ id: HeldPage; label: string; count: number }>> }
/** on = 要不要算关联（要认全部笔记里的标签，没点开过的地方先不算）。 */
export function useHeld(holder: () => HolderRef, title: () => string, on: () => boolean = () => true): Held {
  const map = useMapStore(), links = useLinks(holder, on)
  return { holder: computed(holder), title: computed(title), links, add: useAddNote(holder, title), tabs: computed(() => [{ id: 'notes', label: '笔记', count: countNotes(map, holder()) }, { id: 'related', label: '关联', count: links.count.value }]) }
}
