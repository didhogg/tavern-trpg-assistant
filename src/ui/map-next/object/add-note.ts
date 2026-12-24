// 【笔记】的 ＋（稿 §5.1.4）和空着时直接摆出来的两个按钮：同一份。
import { shallowRef } from 'vue'
import { refKey, type HolderRef } from '../../../core/map/refs'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import { openDraft } from '../notes/open'
import { usePutNotes } from '../notes/pick-notes'
import { useNotesUi } from '../notes/use-notes'

export const ADD_NOTE: MenuItem[] = [{ key: 'new', label: '写一篇新的' }, { key: 'pick', label: '放已有的…' }]
/** 正从这个东西上写新的：窗口关了以后，多出来的那篇闪一下。 */
export const writingOn = shallowRef<string | null>(null)
export function useAddNote(holder: () => HolderRef, title: () => string) {
  const ui = useNotesUi(), put = usePutNotes(ui)
  return (k: string): void => { if (k === 'new') { writingOn.value = refKey(holder()); openDraft({ holder: holder() }) } else put.onto(holder(), title()) }
}
