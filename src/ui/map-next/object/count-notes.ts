import { paneNotes } from '../../../core/map/note-pane'
import type { HolderRef } from '../../../core/map/refs'
import type { useMapStore } from '../../../stores/map'

/** 页签上写的数：【笔记】里一共列几块（限知下看不到的不算）。 */
export const countNotes = (map: ReturnType<typeof useMapStore>, holder: HolderRef): number => paneNotes(map.heldRowsOf(holder), map.noteById, map.visibleById).length
