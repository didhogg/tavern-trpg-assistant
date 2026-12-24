import { paneNotes, pinnedNote } from '../../../core/map/note-pane'
import type { HolderRef } from '../../../core/map/refs'
import type { useMapStore } from '../../../stores/map'
import type { ObjectModel } from './object-model'

/** 页签上写的数：【笔记】里一共列几块（限知下看不到的不算）。 */
export function countNotes(map: ReturnType<typeof useMapStore>, holder: HolderRef | null, pin?: ObjectModel['pin']): number {
  const own = pin ? pinnedNote(pin, map.noteById, map.visibleById).own : null, held = holder ? paneNotes(map.heldRowsOf(holder), map.noteById, map.visibleById) : []
  return held.filter((n) => n.key !== own?.key).length + (own && !own.gone ? 1 : 0)
}
