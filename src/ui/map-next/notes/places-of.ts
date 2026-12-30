// 一篇笔记出现在哪几处（笔记窗口顶上、顶级笔记页、左栏菜单、删之前的提醒都从这里取）。
// §3.6 & 盲审 B2–B4：统一复用 use-places.ts 的 holderStateOf / holderLabelOf / expandPin / pinSuffixOf，
// 先判可见再取名（隐藏地点、gm 要素、未知对象在限知下不露名不计数），每枚图钉独立一条。
import { unitKey } from '../../../core/map/note-places'
import type { HolderRef, KeyInfo } from '../../../core/map/refs'
import { collectVisiblePlacements } from './use-places'
import type { useNotesUi } from './use-notes'

export interface Place { key: string; name: string; info: KeyInfo | null; holder: HolderRef | null; pins?: { scene: string; ids: string[] } }
type Ui = ReturnType<typeof useNotesUi>

/** page = 只看这一页（好几页的日志）；不给 = 整篇。 */
export function placesOf(ui: Ui, note: string, page?: string): Place[] {
  if (!ui.map.visibleById.has(note)) return []
  const places = collectVisiblePlacements(ui)
  return (page && places.books.has(note) ? places.byUnit.get(unitKey({ note, page })) : places.byNote.get(note)) ?? []
}
