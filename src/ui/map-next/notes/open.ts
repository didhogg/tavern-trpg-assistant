// 打开笔记弹窗 / 链接选择（P8-5E）：弹窗里再打开另一篇 = 在同一个弹窗里前进一页（返回回到原来那篇），不叠第二个弹窗。
import { markRaw, ref } from 'vue'
import type { HolderRef } from '../../../core/map/refs'
import { useModalStore, type ModalPage } from '../../../stores/modal'
import NoteWindow from './NoteWindow.vue'
import AskNotePage from './AskNotePage.vue'
import PickLinkPage from './PickLinkPage.vue'
import AssetViewPage from '../../assets/AssetViewPage.vue'
import { askChoice } from '../../kit/choice'

export interface OpenNote { note: string; /** 停在哪一页（页编号）；不给 = 第一页。 */ page?: string; /** 直接进编辑态。 */ edit?: boolean; /** 打开后滚到这一段药丸（目标在原文里的写法）。 */ focus?: string; /** 打开后停在写着这几个字的第一处。 */ find?: string; /** 从哪个东西上打开的：编辑时能「只改这一处」。 */ holder?: HolderRef }
/** 正打开的是哪一篇（unitKey）；没有 = null。 */
export const opened = ref<string | null>(null)
/** 笔记弹窗要不要拦着不让走（这页还有没保存上的修改）：每个弹窗页按自己的 key 挂上去，卸载时摘掉；返回 false = 还有没处理完的。 */
export const noteLeave = new Map<string, () => boolean>()
export const noteKeyOf = (o: { note: string; page?: string }): string => `note:${o.note}:${o.page ?? ''}`
/** 最近打开的笔记（本机记忆，不进存档；笔记树的「最近打开」筛选读它）。 */
export const RECENT_KEY = 'trpg:nt-recent'
export function readRecent(): string[] { try { const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as unknown; return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [] } catch { return [] } }
function rememberRecent(id: string): void { try { localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...readRecent().filter((x) => x !== id)].slice(0, 20))) } catch { /* 记不住只影响「最近打开」 */ } }
/** 窗口多大（稿 §5.4.1）：718 × 550，手机铺满；标题栏是窗口自己画的。 */
const shape = (key: string): Omit<ModalPage, 'component' | 'props'> => ({ key, title: '笔记', bare: true, variant: 'dialog', width: 718, height: 550, canLeave: () => noteLeave.get(key)?.() ?? true })
export function openNote(o: OpenNote): void {
  rememberRecent(o.note)
  const key = noteKeyOf(o)
  useModalStore().open({ ...shape(key), component: markRaw(NoteWindow), props: { winKey: key, openId: o.note, ...(o.page ? { openPage: o.page } : {}), ...(o.edit ? { edit: true } : {}), ...(o.focus ? { focus: o.focus } : {}), ...(o.find ? { find: o.find } : {}), ...(o.holder ? { holder: o.holder } : {}) } })
}

/** 选一篇笔记（搬页的目标）：在弹窗里前进一页选，选好返回 id；取消 / 返回 = null。 */
export function askNote(except: string): Promise<string | null> {
  return askChoice<string | null>(
    { key: `note-ask:${except}`, title: '搬到哪一篇', component: markRaw(AskNotePage), props: (answer) => ({ except, onAnswer: answer }) },
    null,
  )
}

/** 完整链接选择页：选好交回 {@link …} 原文；取消 = null。kinds / libProp 限定能选的种类（例如只选随机表）。 */
export function askLink(o: { kinds?: string[]; libProp?: string } = {}): Promise<string | null> {
  return askChoice<string | null>({ key: `link-pick:${(o.kinds ?? []).join(',')}:${o.libProp ?? ''}`, title: '选择要链接的内容', component: markRaw(PickLinkPage), props: (answer) => ({ mode: 'insert', onAnswer: answer, ...(o.kinds ? { kinds: o.kinds } : {}), ...(o.libProp ? { libProp: o.libProp } : {}) }) }, null)
}
/** 挂上已有笔记 / 手动关联：弹窗内换页，选好直接写。 */
export function openLinkPicker(mode: 'attach' | 'relate', holder: HolderRef): void {
  useModalStore().open({ key: `link-${mode}`, title: mode === 'attach' ? '挂上已有的笔记' : '关联到…', component: markRaw(PickLinkPage), props: { mode, holder }, variant: 'dialog', width: 760, height: 600 })
}

/** 新写一篇：打开就是编辑，光标在标题；真写了字才有这一篇（并放到 holder 上），什么都没写就关不留下。 */
export function openDraft(o: { holder?: HolderRef; folder?: string | null; /** 从 ＋ 建在最外层的。 */ top?: boolean; name?: string; entries?: unknown[] }): void {
  const key = `note-draft:${Date.now()}`
  useModalStore().open({ ...shape(key), component: markRaw(NoteWindow), props: { winKey: key, draft: { ...(o.holder ? { holder: o.holder } : {}), folder: o.folder ?? null, ...(o.top ? { top: true } : {}), name: o.name ?? '', ...(o.entries ? { entries: o.entries } : {}) } } })
}

/** 「挂到…」：把一篇笔记（或其中一页）挂到一个对象上（人物、物品、地点、资料条目）。 */
export function openAttachTo(note: string, page?: string): void {
  useModalStore().open({ key: `attach-to:${note}:${page ?? ''}`, title: page ? '把这一页挂到…' : '把这篇挂到…', component: markRaw(PickLinkPage), props: { mode: 'holder', note, ...(page ? { page } : {}) }, variant: 'dialog', width: 760, height: 600 })
}

/** 点了正文里的图：放大看。 */
export function viewImage(src: string, title: string): void { useModalStore().push({ key: `asset-view:${src}`, title: title || '图片', component: markRaw(AssetViewPage), variant: 'dialog', width: 720, height: 600, props: { source: { src }, name: title || '图片' } }) }
