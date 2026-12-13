// 笔记的操作入口（UNIT 7，骨架 §7.8.3 / §7.8.4）：开全功能大窗、三个抽屉式选择器（@引用 / 图片 / 挂到别处）、看大图、问名字、选文件夹 / 笔记、删除确认。
// 数据改动都在 stores/map-notes.ts，这里只接线。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { askChoice } from '../../kit/choice'
import { askConfirm } from '../../kit/confirm'
import type { RefImage } from '../../../core/map/ref-images'
import { reportError } from '../actions'
import NoteDrawer from './NoteDrawer.vue'
import NoteDrawerMenu from './NoteDrawerMenu.vue'
import NamePromptPage from './NamePromptPage.vue'
import FolderPickPage from './FolderPickPage.vue'
import NotePickPage from './NotePickPage.vue'
import RefPickPage from './RefPickPage.vue'
import ImagePickPage from './ImagePickPage.vue'
import AttachPickPage from './AttachPickPage.vue'
import ImageViewPage from './ImageViewPage.vue'
import type { RefAnswer } from './registry'

/** [⤢] 全功能「笔记抽屉」（骨架 §7.8.3）；holder = 从哪个实体打开的（要素键）。 */
export function openNote(id: string, holder: string | null = null): void {
  const n = useMapStore().noteById.get(id)
  if (!n) { useToastStore().push('error', '这条笔记已经不在了'); return }
  useModalStore().open({ key: `map-note:${id}`, title: '笔记编辑', component: markRaw(NoteDrawer), header: markRaw(NoteDrawerMenu), props: { id, holder }, variant: 'dialog', width: 820, height: 860 })
}

/** 看大图（正文图片、参考图）。 */
export function openImage(src: string, title = ''): void {
  useModalStore().open({ key: `map-image:${src}`, title: title || '图片', component: markRaw(ImageViewPage), props: { src, title }, variant: 'dialog', width: 900, height: 760 })
}

/** 问一个名字（新建文件夹、改名、小分组、图注）；suggest = 下面可直接点的现成名字。取消 = null。 */
export function askName(opts: { title: string; label: string; value?: string; suggest?: string[]; allowEmpty?: boolean; confirm?: string }): Promise<string | null> {
  return askChoice<string | null>({ key: `map-note-name:${opts.title}`, title: opts.title, component: markRaw(NamePromptPage), props: (onAnswer) => ({ ...opts, onAnswer }) }, null)
}

/** 选文件夹（移到…）：交回文件夹编号，null = 最外层；取消 = undefined。exclude = 不能选的（自己和下级）。 */
export function pickFolder(title: string, exclude?: string): Promise<string | null | undefined> {
  return askChoice<string | null | undefined>({ key: 'map-note-folder', title, component: markRaw(FolderPickPage), props: (onAnswer) => ({ exclude: exclude ?? null, onAnswer }) }, undefined)
}

/** 关联已有笔记：交回笔记编号；取消 = null。 */
export function pickNote(exclude: readonly string[]): Promise<string | null> {
  return askChoice<string | null>({ key: 'map-note-pick', title: '关联已有笔记', component: markRaw(NotePickPage), props: (onAnswer) => ({ exclude: [...exclude], onAnswer }) }, null)
}

/** [@引用] 分类抽屉（骨架 §7.8.4-1）：only = 只看某一类（[＋块▾] 库数值摘要块用）；mode = 默认插入方式。取消 = null。 */
export function pickRef(opts: { only?: string | string[]; mode?: 'inline' | 'block' } = {}): Promise<RefAnswer | null> {
  return askChoice<RefAnswer | null>({ key: 'map-note-ref', title: '插入引用', component: markRaw(RefPickPage), props: (onAnswer) => ({ ...opts, onAnswer }) }, null)
}

/** [图片] 插入抽屉（骨架 §7.8.4-2）：交回图和「收进参考图」的勾选；取消 = null。 */
export function pickImage(noteId: string, holder: string | null): Promise<{ image: RefImage; collect: boolean } | null> {
  return askChoice<{ image: RefImage; collect: boolean } | null>({ key: 'map-note-image', title: '插入图片', component: markRaw(ImagePickPage), props: (onAnswer) => ({ noteId, holder, onAnswer }) }, null)
}

/** [＋ 挂到其他地点 / 地图]（骨架 §7.8.3）：交回要素键或 scene:地图编号；取消 = null。 */
export function pickAttach(noteId: string): Promise<string | null> {
  return askChoice<string | null>({ key: 'map-note-attach', title: '挂到其他地点 / 地图', component: markRaw(AttachPickPage), props: (onAnswer) => ({ noteId, onAnswer }) }, null)
}

/** [关联 → 相关地点 ＋]：同一个地点搜索抽屉（默认当前地图地点，可切全部地图 / 地图），交回要素键或 scene:地图编号；取消 = null。 */
export function pickPlace(taken: string[], self: string): Promise<string | null> {
  return askChoice<string | null>({ key: 'map-rel-place', title: '加相关地点', component: markRaw(AttachPickPage), props: (onAnswer) => ({ taken, self, onAnswer }) }, null)
}

/** 彻底删除笔记：先列它挂在哪（删了会一起摘掉；参考图不删）。 */
export async function confirmDeleteNote(id: string): Promise<boolean> {
  const map = useMapStore()
  const n = map.noteById.get(id)
  if (!n) return false
  const held = map.holders.get(id) ?? []
  const names = held.map((h) => (h.kind === 'scene' ? `地图「${map.scenes.find((s) => s._id === h.scene)?.name ?? '？'}」的说明` : (map.featureLabel(h.key) ?? '图上的东西')))
  const ok = await askConfirm({
    title: '彻底删除笔记', message: `删除「${n.name || '（无标题）'}」？正文一起删掉。`,
    sections: names.length ? [{ title: '这些地方挂着它，会一起摘掉（参考图不删）', items: names, tone: 'must' }] : [], confirmLabel: '删除', danger: true,
  })
  if (!ok) return false
  try { map.deleteNote(id); return true } catch (e) { reportError(e, '删除笔记没成功'); return false }
}

export async function confirmDeleteFolder(id: string): Promise<void> {
  const map = useMapStore()
  const f = map.noteFolders.find((x) => x.id === id)
  if (!f) return
  const up = f.parent ? map.noteFolders.find((x) => x.id === f.parent)?.name ?? '上一级' : '最外层'
  const ok = await askConfirm({ title: '删除文件夹', message: `删除文件夹「${f.name}」？里面的笔记和子文件夹移到「${up}」，不会删掉，挂在图上的也不受影响。`, confirmLabel: '删除文件夹', danger: true })
  if (!ok) return
  try { map.deleteNoteFolder(id) } catch (e) { reportError(e, '删除文件夹没成功') }
}
