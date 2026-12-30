// 笔记的整理动作（左栏的菜单和拖动、笔记窗口的「文件夹」同一份）：算什么在 core/map/note-moves.ts，写进存档在 stores/map-notes.ts，这里只把两头接起来，给提示条和撤销。
//   好几页的日志，第一次往里放、往外拿、删一篇的时候，先拆成一个普通文件夹（tidyBook），合成一步撤销。
import { deleteNoteFolderIn, deleteNoteIn, foldersInside, setNoteSecretIn } from '../../../core/map/journal'
import { placeBox, placeNote, type BoxRef } from '../../../core/map/note-order'
import type { NoteMove } from '../../../core/map/note-moves'
import { unitKey } from '../../../core/map/note-places'
import type { NoteNode, Unit } from '../../../core/map/note-rows'
import { parseKey, type HolderRef } from '../../../core/map/refs'
import { useToastStore } from '../../../stores/toast'
import { askConfirm } from '../../kit/confirm'
import { askDeleteGroup } from '../../kit/tree/ask'
import { placesOf, type Place } from './places-of'
import { carryFold } from './tree-state'
import type { useNotesUi } from './use-notes'

const MINE = 'g:mine'
export const holderOf = (key: string | null | undefined): HolderRef | null => { const i = key ? parseKey(key) : null; return i && i.kind !== 'note' && i.kind !== 'page' && i.kind !== 'ext' ? i : null }
/** 一篇在左栏某一处的那一行。 */
export const rowKey = (u: Unit, under: string): string => `n:${unitKey(u)}@${under}`
/** 做完以后：哪一行露出来（没有 = 不用露）。 */
export interface Done { undo: () => void | Promise<void>; row?: string }

export function useNoteOps(ui: ReturnType<typeof useNotesUi>) {
  const map = ui.map, toast = useToastStore()
  const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))
  const fail = (what: string, e: unknown): void => { toast.push('error', `${what}：${said(e)}`, { ms: 8000 }) }
  function undoToast(message: string, undo: () => void | Promise<void>): void { toast.push('undo', message, { undo: () => { void (async () => undo())().catch((e: unknown) => fail('没能撤销', e)) } }) }
  const ready = async (...l: Array<HolderRef | null>): Promise<void> => { for (const h of l) if (h?.kind === 'feature') { const k = `${h.layer}/${h.feature}`; if (!map.featureAnywhere(k)) await map.ensureFeature(k) } }

  /** 先拆成普通文件夹再做 then；左栏里展开着的还展开着。只有一页的不拆。 */
  const tidy = async (id: string, then?: Parameters<typeof map.tidyBook>[1]): ReturnType<typeof map.tidyBook> => { const book = map.noteById.get(id), many = !!book && book.pages.length > 1, r = await map.tidyBook(id, then); if (many && r.folder) carryFold(`b:${id}`, `f:${r.folder}`); return r }
  /** 往一本里放新的（写、建文件夹、导入）之前：换成文件夹，交回它的编号。 */
  const folderOf = async (box: BoxRef): Promise<string> => (box.kind === 'folder' ? map.ensureOriginFolder(box.id) : box.kind === 'note' ? (await map.underNote(box.id)).folder : (await tidy(box.id)).folder!)

  /** 设秘密、取消秘密。整本是秘密时只公开其中一篇：先拆开，别的几篇还是秘密。 */
  async function setSecret(u: Unit, on: boolean): Promise<void> {
    if (u.page === null) { map.setNoteSecret(u.note, on); return }
    if (on || !map.noteById.get(u.note)?.secret) { map.setPageSecret(u.note, u.page, on); return }
    undoToast('已取消秘密，这本日志变成了普通文件夹', (await tidy(u.note, (raw, at) => ({ ...raw, journal: setNoteSecretIn(raw.journal, at.noteOf(u.page!), false) }))).undo)
  }

  async function move(m: NoteMove): Promise<Done> {
    switch (m.do) {
      case 'order': { const h = holderOf(m.at)!; await ready(h); return { undo: map.orderHeldAt(h, m.units) } }
      case 'put': { const to = holderOf(m.to)!, from = holderOf(m.from); await ready(to, from); return { undo: map.carryNote(m.unit, { to, from, before: m.before }), row: rowKey(m.unit, `p:${m.to}`) } }
      case 'box': {
        const key = `${m.box.kind === 'book' ? 'b' : 'f'}:${m.box.id}`
        if (m.into?.kind === 'note') return { undo: (await map.underNote(m.into.id, (raw, folder) => placeBox(raw, m.box, { parent: folder, before: m.before }))).undo, row: key }
        if (m.into?.kind !== 'book') return { undo: map.placeBoxAt(m.box, { parent: m.into?.id ?? null, before: m.before }), row: key }
        return { undo: (await tidy(m.into.id, (raw, at) => placeBox(raw, m.box, { parent: at.folder, before: null }))).undo, row: key }
      }
      case 'file': return file(m.unit, m.into, m.before)
    }
  }
  async function file(u: Unit, into: BoxRef | null, before: Unit | null): Promise<Done> {
    if (into?.kind === 'note') { // 放到一篇身上：好几页日志里的一页先拆出来
      const a = u.page === null ? null : await tidy(u.note), id = a ? a.noteOf(u.page!) : u.note
      const b = await map.underNote(into.id, (raw, folder) => placeNote(raw, id, { folder, before: before?.note ?? null }))
      return { undo: () => { b.undo(); a?.undo() }, row: rowKey({ note: id, page: null }, `f:${b.folder}`) }
    }
    if (u.page === null && into?.kind !== 'book') {
      const targetFolder = into?.kind === 'folder' ? await map.ensureOriginFolder(into.id) : into?.id ?? null
      return { undo: map.placeNoteAt(u.note, { folder: targetFolder, before: before?.note ?? null }), row: rowKey(u, targetFolder ? `f:${targetFolder}` : MINE) }
    }
    if (into?.kind === 'book' && into.id === u.note) return { undo: map.placePageAt(u.note, u.page!, before?.page ?? null), row: rowKey(u, `b:${into.id}`) }
    let id = u.note, first: (() => void) | null = null
    if (into?.kind === 'book') {
      if (u.page !== null) { const a = await tidy(u.note); id = a.noteOf(u.page); first = a.undo }
      const b = await tidy(into.id, (raw, at) => placeNote(raw, id, { folder: at.folder, before: before ? (before.page === null ? before.note : at.noteOf(before.page)) : null }))
      return { undo: () => { b.undo(); first?.() }, row: rowKey({ note: id, page: null }, `f:${b.folder}`) }
    }
    const targetFolder = into?.kind === 'folder' ? await map.ensureOriginFolder(into.id) : into?.id ?? null
    const a = await tidy(u.note, (raw, at) => placeNote(raw, at.noteOf(u.page!), { folder: targetFolder, before: before?.note ?? null }))
    return { undo: a.undo, row: rowKey({ note: a.noteOf(u.page!), page: null }, targetFolder ? `f:${targetFolder}` : MINE) }
  }

  /** 从一处拿掉；笔记还在。图钉那一处 = 去掉这几个图钉。 */
  async function takeOff(u: Unit, at: { name: string; holder: HolderRef | null; pins?: { scene: string; ids: string[]; withNotes?: boolean } }): Promise<void> {
    if (at.pins) { const back = await map.deletePins(at.pins.scene, at.pins.ids, { withNotes: !!at.pins.withNotes }); undoToast(at.pins.ids.length > 1 ? `已去掉「${at.name}」上的 ${at.pins.ids.length} 个图钉` : `已去掉「${at.name}」上的图钉`, back); return }
    if (!at.holder) return
    await ready(at.holder)
    undoToast(`已从「${at.name}」拿掉`, map.carryNote(u, { from: at.holder }))
  }

  /** 删一篇：没放在别处、也没别的笔记提到它，直接删；不然先问一次，列出在哪几处。交回删没删。 */
  async function removeNote(u: Unit, before?: () => void): Promise<boolean> {
    const n = map.noteById.get(u.note), p = u.page === null ? null : n?.pages.find((x) => x.id === u.page), name = (p ? p.name : n?.name) || '没有名字的笔记'
    const at: Place[] = placesOf(ui, u.note, u.page ?? undefined), links = map.noteDeleteImpact(u.note, u.page ?? undefined).links
    // 带下级的：只删这篇（下级提一层），还是连下级一起删
    const box = u.page === null ? map.noteFolders.find((f) => f.note === u.note && n?.folder === f.id) : undefined
    if (box) {
      const inside = foldersInside(map.noteFolders, box.id), below = [...map.noteById.values()].filter((x) => x.id !== u.note && x.folder && inside.has(x.folder)).length
      const how = await askDeleteGroup({ title: `删除《${name}》？`, lead: `它下面还有 ${below} 篇笔记，怎么办？`, keep: '只删这篇，下级往上提一层', all: '连下级一起删', go: '删除', ...(at.length || links ? { notes: [...(at.length ? [`它还放在 ${at.length} 处。`] : []), ...(links ? [`另有 ${links} 篇笔记提到它。`] : [])] } : {}) })
      if (!how) return false
      const undo = how === 'all' ? map.removeFolder(box.id, true) : map.deleteNoteUndoable(u.note)
      before?.()
      undoToast(`已删除「${name}」`, undo)
      return true
    }
    if (at.length || links) {
      const message = at.length ? `它还出现在下面 ${at.length} 处${links ? `，另有 ${links} 篇笔记提到它` : ''}。` : `有 ${links} 篇笔记提到它，删了以后那里写着“找不到了”。`
      if (!(await askConfirm({ title: `删除《${name}》？`, message, ...(at.length ? { details: at.map((x) => x.name) } : {}), confirmLabel: '删除笔记', danger: true }))) return false
    }
    const undo = u.page === null ? map.deleteNoteUndoable(u.note) : (await tidy(u.note, (raw, t) => deleteNoteIn(raw, t.noteOf(u.page!)))).undo
    before?.()
    undoToast(`已删除「${name}」`, undo)
    return true
  }
  /** 删文件夹：空的直接删；有东西的问是留着还是一起删。 */
  async function removeBox(n: NoteNode): Promise<boolean> {
    const book = n.kind === 'book', id = n.at!, up = n.up?.kind === 'folder' || n.up?.box ? n.up.name : null, subs = book ? 0 : foldersInside(map.noteFolders, id).size - 1
    let how: 'keep' | 'all' | null = 'keep'
    if (n.count || subs) {
      const placed = new Set<string>(), walk = (x: NoteNode): void => { if (x.unit && placesOf(ui, x.unit.note, x.unit.page ?? undefined).length) placed.add(unitKey(x.unit)); x.kids.forEach(walk) }
      walk(n)
      how = await askDeleteGroup({
        title: `删除文件夹「${n.name}」？`, lead: `里面有 ${[n.count ? `${n.count} 篇笔记` : '', subs ? `${subs} 个子文件夹` : ''].filter(Boolean).join('、')}，怎么办？`, keep: up ? `留着，移到「${up}」` : '留着，移到最外层',
        notes: placed.size ? [`其中 ${placed.size} 篇还放在地图、人物这些东西上，选下面那项，那里也会没有。`] : [], go: '删除文件夹',
      })
    }
    if (!how) return false
    const undo = !book ? map.removeFolder(id, how === 'all') : how === 'all' ? map.deleteNoteUndoable(id) : (await tidy(id, (raw, at) => deleteNoteFolderIn(raw, at.folder!))).undo
    undoToast(`已删除文件夹「${n.name}」`, undo)
    return true
  }
  /** 复制一份，放在原来那篇旁边。日志里的一页也一样：先拆开。 */
  async function copy(u: Unit, open?: (id: string) => void): Promise<string> {
    const told = (id: string, undo: () => void): string => { toast.push('undo', '已复制一份', { undo: () => { try { undo() } catch (e) { fail('没能撤销', e) } }, ...(open ? { actions: [{ label: '打开', run: () => open(id) }] } : {}) }); return id }
    if (u.page === null) { const r = map.duplicateNote(u.note); return told(r.note, r.undo) }
    const a = await tidy(u.note), r = map.duplicateNote(a.noteOf(u.page))
    return told(r.note, () => { r.undo(); a.undo() })
  }
  return { move, folderOf, setSecret, takeOff, removeNote, removeBox, copy, undoToast, fail, ready }
}
