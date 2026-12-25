// 打开笔记弹窗（P8-5E）：弹窗里再打开另一篇 = 在同一个弹窗里前进一页（返回回到原来那篇），不叠第二个弹窗。
import { markRaw, ref } from 'vue'
import type { HolderRef } from '../../../core/map/refs'
import { useModalStore, type ModalPage } from '../../../stores/modal'
import NoteWindow from './NoteWindow.vue'
import AssetViewPage from '../../assets/AssetViewPage.vue'

/** 地图上的一个位置（画布坐标）。 */
export interface PinAt { scene: string; x: number; y: number }
export interface OpenNote { note: string; /** 停在哪一页（页编号）；不给 = 第一页。 */ page?: string; /** 直接进编辑态。 */ edit?: boolean; /** 停在正文的哪一处；编辑时光标落在那里。 */ at?: number; /** 打开后滚到这一段药丸（目标在原文里的写法）。 */ focus?: string; /** 打开后停在写着这几个字的第一处。 */ find?: string; /** 从哪个东西上打开的：编辑时能「只改这一处」。 */ holder?: HolderRef }
/** 正打开的是哪一篇（unitKey）；没有 = null。 */
export const opened = ref<string | null>(null)
/** 刚在窗口里新写出来的那一篇（笔记编号）：窗口关掉以后左栏把它露出来，用完清掉。 */
export const born = ref<string | null>(null)
/** 笔记弹窗要不要拦着不让走（这页还有没保存上的修改）：每个弹窗页按自己的 key 挂上去，卸载时摘掉；返回 false = 还有没处理完的。 */
export const noteLeave = new Map<string, (again: () => void) => boolean>()
const noteKeyOf = (o: { note: string; page?: string }): string => `note:${o.note}:${o.page ?? ''}`
/** 窗口多大（稿 §5.4.1）：718 × 550，手机铺满；标题栏是窗口自己画的。 */
const shape = (key: string): Omit<ModalPage, 'component' | 'props'> => ({ key, title: '笔记', bare: true, variant: 'dialog', width: 718, height: 550, canLeave: (again) => noteLeave.get(key)?.(again) ?? true })
export function openNote(o: OpenNote): void {
  const key = noteKeyOf(o)
  useModalStore().open({ ...shape(key), component: markRaw(NoteWindow), props: { winKey: key, openId: o.note, ...(o.page ? { openPage: o.page } : {}), ...(o.edit ? { edit: true } : {}), ...(o.at === undefined ? {} : { at: o.at }), ...(o.focus ? { focus: o.focus } : {}), ...(o.find ? { find: o.find } : {}), ...(o.holder ? { holder: o.holder } : {}) } })
}

/** 新写一篇：打开就是编辑，光标在标题；真写了字才有这一篇（并放到 holder 上），什么都没写就关不留下。 */
export function openDraft(o: { holder?: HolderRef; /** 写在地图的这个位置：第一个字写下去，笔记和图钉一起落。 */ pin?: PinAt; folder?: string | null; /** 写成这一篇的下级。 */ under?: string; /** 从 ＋ 建在最外层的。 */ top?: boolean; /** 写进一本好几页的日志里：真写了才把它变成文件夹。 */ book?: string; name?: string; entries?: unknown[] }): void {
  const key = `note-draft:${Date.now()}`
  useModalStore().open({ ...shape(key), component: markRaw(NoteWindow), props: { winKey: key, draft: { ...(o.holder ? { holder: o.holder } : {}), ...(o.pin ? { pin: o.pin } : {}), folder: o.folder ?? null, ...(o.under ? { under: o.under } : {}), ...(o.top ? { top: true } : {}), ...(o.book ? { book: o.book } : {}), name: o.name ?? '', ...(o.entries ? { entries: o.entries } : {}) } } })
}

/** 点了正文里的图：放大看。 */
export function viewImage(src: string, title: string): void { useModalStore().push({ key: `asset-view:${src}`, title: title || '图片', component: markRaw(AssetViewPage), variant: 'dialog', width: 720, height: 600, props: { source: { src }, name: title || '图片' } }) }
