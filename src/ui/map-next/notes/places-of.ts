// 一篇笔记出现在哪几处（笔记窗口顶上、左栏的菜单、删之前的提醒都从这里取）；同一张图上的许多图钉合成一处。
import { noteKey } from '../../../core/map/note-index'
import type { HolderRef, KeyInfo } from '../../../core/map/refs'
import { askConfirm } from '../../kit/confirm'
import { useToastStore } from '../../../stores/toast'
import { useNotesUi } from './use-notes'

export interface Place { key: string; name: string; info: KeyInfo | null; holder: HolderRef | null; pins?: { scene: string; ids: string[] } }
type Ui = ReturnType<typeof useNotesUi>
/** page = 只看这一页（好几页的日志）；不给 = 整篇。 */
export function placesOf(ui: Ui, note: string, page?: string): Place[] {
  const map = ui.map, n = map.visibleById.get(note), out: Place[] = [], seen = new Set<string>()
  if (!n) return out
  for (const k of [noteKey(n.id), ...n.pages.filter((p) => !page || p.id === page).map((p) => noteKey(n.id, p.id))]) for (const c of map.noteIndex.incoming(k)) {
    if (c.reason !== 'attach' || seen.has(c.source)) continue
    seen.add(c.source)
    const v = ui.viewKey(c.source), info = v?.info
    if (!v || v.state === 'gone' || !info) continue
    out.push({ key: c.source, name: v.name, info, holder: info.kind === 'note' || info.kind === 'page' || info.kind === 'ext' ? null : info })
  }
  for (const s of map.scenes as Array<{ _id: string; name: string; notes?: Array<{ _id?: string; entryId?: string; pageId?: string | null }> }>) {
    const ids = (s.notes ?? []).filter((x) => x.entryId === n.id && (!page || !x.pageId || x.pageId === page)).map((x) => String(x._id ?? '')).filter(Boolean)
    if (ids.length) out.push({ key: `pins:${s._id}`, name: ids.length > 1 ? `${s.name} · ${ids.length} 个图钉` : `${s.name} · 图钉`, info: { kind: 'scene', scene: s._id }, holder: null, pins: { scene: s._id, ids } })
  }
  return out
}

/** 删一篇：没放在别处、也没别的笔记提到它，直接删；不然先问一次，列出在哪几处。删完 6 秒内能撤销。交回删没删。 */
export async function deleteNoteAsk(ui: Ui, id: string, before?: () => void): Promise<boolean> {
  const map = ui.map, toast = useToastStore(), name = map.noteById.get(id)?.name || '没有名字的笔记', at = placesOf(ui, id), links = map.noteDeleteImpact(id).links
  if (at.length || links) {
    const message = [at.length ? `它还出现在下面 ${at.length} 处${links ? `，另有 ${links} 篇笔记提到它` : ''}。` : `有 ${links} 篇笔记提到它，删了以后那里写着"找不到了"。`].join('')
    if (!(await askConfirm({ title: `删除《${name}》？`, message, ...(at.length ? { details: at.map((p) => p.name) } : {}), confirmLabel: '删除笔记', danger: true }))) return false
  }
  const undo = map.deleteNoteUndoable(id)
  before?.()
  toast.push('undo', `已删除「${name}」`, { undo: () => { try { undo() } catch (e) { toast.push('error', `没能放回来：${e instanceof Error ? e.message : String(e)}`) } } })
  return true
}
