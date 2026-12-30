// 顶级【笔记】页的跨页跳转请求（纯内存响应式信号，不落盘）。
import { ref } from 'vue'
import { useUiStore } from '../../stores/ui'

export interface NotesJump {
  note?: string
  page?: string
  edit?: boolean
  find?: string
  query?: string
  book?: string
  mode?: 'folder' | 'related'
  n: number
}

export const notesJump = ref<NotesJump | null>(null)
let seq = 0

/** 跳到顶级【笔记】页并定位到指定笔记、整本日志或搜索词。 */
export function openNotesPage(target: Omit<NotesJump, 'n'> = {}): void {
  notesJump.value = { ...target, n: ++seq }
  useUiStore().go('notes')
}
