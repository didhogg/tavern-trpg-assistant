// 图钉能做的两样：换成别的笔记、从地图上拿掉。【笔记】那篇的 ⋯ 和【详情】的 ⋯ 是同一份。
import type { HeldRow } from '../../../core/map/note-attach'
import { useNoteOps } from '../notes/note-ops'
import { usePutNotes } from '../notes/pick-notes'
import { useNotesUi } from '../notes/use-notes'

export function usePinOps() {
  const ui = useNotesUi(), put = usePutNotes(ui), ops = useNoteOps(ui)
  return {
    swap: (scene: string, id: string): void => { void put.pin(scene, id) },
    /** 只拿掉图钉，笔记还在，能撤销。 */
    takeOff: async (scene: string, id: string, name: string, unit: HeldRow, withNotes = false): Promise<void> => { try { await ops.takeOff(unit, { name, holder: null, pins: { scene, ids: [id], withNotes } }) } catch (e) { ops.fail('没能拿掉', e) } },
  }
}
