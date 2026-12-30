// 【笔记】的 ＋（稿 §5.1.4）和空着时直接摆出来的两个按钮：同一份。没有自己编号的东西（底图里的图形），写或放第一篇就在那里插一个图钉。
import { shallowRef } from 'vue'
import { refKey, type HolderRef } from '../../../core/map/refs'
import { askOne } from '../../../stores/pick'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import { useNoteOps } from '../notes/note-ops'
import { resolveMapNoteFolder } from '../notes/map-folder'
import { openDraft, type PinAt } from '../notes/open'
import { pickNotes, usePutNotes } from '../notes/pick-notes'
import { useNotesUi } from '../notes/use-notes'

export const ADD_NOTE: MenuItem[] = [{ key: 'new', label: '写一篇新的' }, { key: 'pick', label: '放已有的…' }]
/** 正从这个东西上写新的：窗口关了以后，多出来的那篇闪一下。 */
export const writingOn = shallowRef<string | null>(null)
export function useAddNote(to: () => HolderRef | PinAt, title: () => string) {
  const ui = useNotesUi(), put = usePutNotes(ui), ops = useNoteOps(ui)
  /** 挑一篇，在这个位置插图钉，选中它。 */
  async function pinHere(at: PinAt): Promise<void> {
    const got = await askOne((j) => pickNotes(j), { title: `在「${title()}」插一个图钉，挑一篇`, done: '插在这里', state: () => null, lost: () => null })
    if (got?.to.kind !== 'note') return
    try { const pin = await ui.map.addNotePin(at.scene, got.to.note, got.to.page, at); if (ui.map.current?._id === at.scene) ui.map.select('pin', pin.id); ops.undoToast('已放图钉', pin.undo) } catch (e) { ops.fail('没能插上图钉', e) }
  }
  return (k: string): void => {
    const t = to()
    if (!('kind' in t)) {
      if (k === 'new') void resolveMapNoteFolder(ui.map, t.scene).then((folder) => openDraft({ pin: t, folder }), (e) => ops.fail('没能建文件夹', e))
      else void pinHere(t)
      return
    }
    if (k !== 'new') { put.onto(t, title()); return }
    writingOn.value = refKey(t)
    const sceneId = t.kind === 'feature' ? ui.map.allLayers.find((l) => l.id === t.layer)?.scene ?? null : t.kind === 'scene' || t.kind === 'embedded' ? t.scene : null
    if (sceneId) void resolveMapNoteFolder(ui.map, sceneId).then((folder) => openDraft({ holder: t, folder }), (e) => ops.fail('没能建文件夹', e))
    else openDraft({ holder: t })
  }
}
