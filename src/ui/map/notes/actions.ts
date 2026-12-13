// 笔记的操作入口（UNIT 7）：开弹窗页、问名字、选文件夹 / 笔记 / 引用、删除确认。数据改动都在 stores/map.ts，这里只接线。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { askChoice } from '../../kit/choice'
import { askConfirm } from '../../kit/confirm'
import { reportError } from '../actions'
import NoteReadPage from './NoteReadPage.vue'
import NamePromptPage from './NamePromptPage.vue'
import FolderPickPage from './FolderPickPage.vue'
import NotePickPage from './NotePickPage.vue'
import RefPickPage from './RefPickPage.vue'

/** 放大阅读 / 编辑（骨架 §7.8.1 [⋯]→放大阅读；左栏点笔记也开这一页）。 */
export function openNote(id: string): void {
  const n = useMapStore().noteById.get(id)
  if (!n) { useToastStore().push('error', '这条笔记已经不在了'); return }
  useModalStore().open({ key: `map-note:${id}`, title: '笔记', component: markRaw(NoteReadPage), props: { id }, variant: 'dialog', width: 720, height: 800 })
}

/** 问一个名字（新建文件夹、改名、小分组）；suggest = 下面可直接点的现成名字。取消 = null。 */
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

/** [🔗@引用]：交回要插进正文的标签；取消 = null。 */
export function pickRef(): Promise<string | null> {
  return askChoice<string | null>({ key: 'map-note-ref', title: '引用', component: markRaw(RefPickPage), props: (onAnswer) => ({ onAnswer }) }, null)
}

/** 彻底删除笔记：先列它挂在哪（删了会一起摘掉）。 */
export async function confirmDeleteNote(id: string): Promise<boolean> {
  const map = useMapStore()
  const n = map.noteById.get(id)
  if (!n) return false
  const held = map.holders.get(id) ?? []
  const names = held.map((h) => (h.kind === 'scene' ? `地图「${map.scenes.find((s) => s._id === h.scene)?.name ?? '？'}」的说明` : (map.featureLabel(h.key) ?? '图上的东西')))
  const ok = await askConfirm({
    title: '彻底删除笔记', message: `删除「${n.name || '（无标题）'}」？正文和所有页一起删掉。`,
    sections: names.length ? [{ title: '这些地方挂着它，会一起摘掉', items: names, tone: 'must' }] : [], confirmLabel: '删除', danger: true,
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
