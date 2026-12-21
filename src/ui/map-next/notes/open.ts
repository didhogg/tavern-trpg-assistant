// 打开笔记弹窗 / 链接选择（P8-5E）：弹窗里再打开另一篇 = 在同一个弹窗里前进一页（返回回到原来那篇），不叠第二个弹窗。
import { markRaw } from 'vue'
import { useModalStore } from '../../../stores/modal'
import NoteDialog from './NoteDialog.vue'
import AskNotePage from './AskNotePage.vue'
import { askChoice } from '../../kit/choice'

export interface OpenNote { note: string; /** 停在哪一页（页编号）；不给 = 第一页。 */ page?: string; /** 直接进编辑态。 */ edit?: boolean }
/** 笔记弹窗要不要拦着不让走（这页还有没保存上的修改）：每个弹窗页按自己的 key 挂上去，卸载时摘掉；返回 false = 还有没处理完的。 */
export const noteLeave = new Map<string, () => boolean>()
export const noteKeyOf = (o: { note: string; page?: string }): string => `note:${o.note}:${o.page ?? ''}`
export function openNote(o: OpenNote): void {
  const key = noteKeyOf(o)
  useModalStore().open({ key, title: '笔记', component: markRaw(NoteDialog), props: { ...o }, variant: 'dialog', width: 760, height: 640, canLeave: () => noteLeave.get(key)?.() ?? true })
}

/** 选一篇笔记（搬页的目标）：在弹窗里前进一页选，选好返回 id；取消 / 返回 = null。 */
export function askNote(except: string): Promise<string | null> {
  return askChoice<string | null>(
    { key: `note-ask:${except}`, title: '搬到哪一篇', component: markRaw(AskNotePage), props: (answer) => ({ except, onAnswer: answer }) },
    null,
  )
}
