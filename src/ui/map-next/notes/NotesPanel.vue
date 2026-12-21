<script setup lang="ts">
// 左栏「笔记」页签（P8-5E 设计 E02）：全战役笔记的目录，没建地图也能用。和地图树同一套行语法和整理操作：文件夹 → 笔记 → 页，搜索、筛选、排序、全部展开、
//   ⋮⋮ 拖动三分区（前 / 里 / 后）、⋯ 菜单（含「整理位置」，触屏用它代替拖动）；小动作松手即写，大动作（搬页、拆成独立笔记、并入）开确认窗；结构操作都有 6 秒 [撤销]。
//   限知下只列看得见的笔记；只读窗口不拖、不调序、写入项灰禁并写原因。
import { computed, markRaw, ref, watch } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { askConfirm } from '../../kit/confirm'
import { downloadBytes } from '../../download'
import SortMenu from '../SortMenu.vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { noteKey } from '../../../core/map/note-index'
import { noteRows, type NoteRow } from '../../../core/map/note-tree'
import { noteTags } from '../../../core/map/journal'
import { folderOrderIn, noteOrderIn, pageOrderIn } from '../../../core/map/note-order'
import { sceneOfHolder, parseKey } from '../../../core/map/refs'
import type { DragSrc, DropCtx, DropPlan } from '../../../core/map/note-drop'
import type { SortMode } from '../../../core/map/tree'
import { askText } from './asset-pick'
import { useNoteDrag } from './note-drag'
import NewNotePage from './NewNotePage.vue'
import { openAttachTo, openDraft, openNote, readRecent } from './open'
import { useNotesUi } from './use-notes'

const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const ui = useNotesUi()
const root = ref<HTMLElement | null>(null)
// ───── 本机记忆（不进存档）：排序、筛选、折叠 ─────
const mem = <T,>(key: string, def: T): T => { try { const v = localStorage.getItem(key); return v === null ? def : (JSON.parse(v) as T) } catch { return def } }
const save = (key: string, v: unknown): void => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* 记不住只影响下次默认 */ } }
const sort = ref<SortMode>(mem('trpg:nt-sort', 'manual'))
const filter = ref<string>(mem<string>('trpg:nt-filter', 'all') === 'spot' ? 'all' : mem<string>('trpg:nt-filter', 'all'))
/** 「看笔记」带来的临时筛选：只列删了对象后留下的那几篇（不记在本机）。 */
const spotIds = ref<Set<string>>(new Set())
watch(() => map.spotlight?.n, () => { if (map.spotlight) { spotIds.value = new Set(map.spotlight.ids); filter.value = 'spot' } }, { immediate: true })
const query = ref('')
const closedFolders = ref<Set<string>>(new Set(mem<string[]>('trpg:nt-closed', [])))
const openNotes = ref<Set<string>>(new Set())
const expandAll = ref(false)
const selFolder = ref<string | null>(null)
const renaming = ref<string | null>(null)
const draft = ref('')
const writable = computed(() => !map.readOnly)
const fail = (what: string, e: unknown): void => { toast.push('error', `${what}：${e instanceof Error ? e.message : String(e)}`) }
const flip = (s: ReadonlySet<string>, id: string): Set<string> => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n }
function setSort(m: SortMode): void { sort.value = m; save('trpg:nt-sort', m) }
function setFilter(f: string): void { filter.value = f; if (f !== 'spot') save('trpg:nt-filter', f) }
const toggleFolder = (id: string): void => { closedFolders.value = flip(closedFolders.value, id); save('trpg:nt-closed', [...closedFolders.value]) }
const toggleNote = (id: string): void => { openNotes.value = flip(openNotes.value, id) }
function openFolder(id: string): void { if (closedFolders.value.has(id)) toggleFolder(id) }

// ───── 数据 ─────
const attached = computed(() => {
  const m = new Map<string, number>()
  for (const n of map.visibleNotes) {
    const src = new Set<string>()
    for (const c of [...map.noteIndex.incoming(noteKey(n.id)), ...n.pages.flatMap((p) => map.noteIndex.incoming(noteKey(n.id, p.id)))]) if (c.reason === 'attach') src.add(c.source)
    m.set(n.id, src.size)
  }
  return m
})
/** 本图挂的：挂在这张地图（场景自己、图层要素、图块、图钉…）上的笔记。 */
const hereIds = computed(() => {
  const out = new Set<string>(), cur = map.current?._id
  if (!cur) return out
  const sceneOfLayer = (layer: string): string | null => map.allLayers.find((l) => l.id === layer)?.scene ?? null
  for (const n of map.visibleNotes) for (const k of [noteKey(n.id), ...n.pages.map((p) => noteKey(n.id, p.id))]) for (const c of map.noteIndex.incoming(k)) {
    const info = c.reason === 'attach' ? parseKey(c.source) : null
    if (info && 'kind' in info && info.kind !== 'note' && info.kind !== 'page' && info.kind !== 'ext' && sceneOfHolder(info, sceneOfLayer) === cur) out.add(n.id)
  }
  return out
})
const recent = computed(() => readRecent())
const tags = computed(() => noteTags(map.visibleNotes))
const keep = computed<((n: { id: string; pinned: boolean; tags: string[] }) => boolean) | undefined>(() => {
  const f = filter.value
  if (f === 'spot') return (n) => spotIds.value.has(n.id)
  if (f === 'here') return (n) => hereIds.value.has(n.id)
  if (f === 'none') return (n) => !(attached.value.get(n.id) ?? 0)
  if (f === 'recent') return (n) => recent.value.includes(n.id)
  if (f === 'pinned') return (n) => n.pinned
  if (f.startsWith('tag:')) return (n) => n.tags.includes(f.slice(4))
  return undefined
})
const rows = computed<NoteRow[]>(() => noteRows(map.visibleNotes, map.noteFolders, { query: query.value, unattachedOnly: false, attached: attached.value, closedFolders: closedFolders.value, openNotes: openNotes.value, sort: sort.value, expandAll: expandAll.value, ...(keep.value ? { keep: keep.value as never } : {}) }))
const filterTip = computed(() => (filter.value === 'all' ? '' : filter.value === 'spot' ? '删掉的对象挂过的笔记' : filter.value === 'here' ? '本图挂的' : filter.value === 'none' ? '没挂在任何地方' : filter.value === 'recent' ? '最近打开' : filter.value === 'pinned' ? '置顶的' : `标签「${filter.value.slice(4)}」`))
const filterMenu = computed<MenuItem[]>(() => [
  { key: 'all', label: '全部' }, { key: 'here', label: '本图挂的', ...(map.current ? {} : { disabled: true, reason: '先打开一张地图' }) }, { key: 'none', label: '没挂在任何地方' }, { key: 'recent', label: '最近打开' }, { key: 'pinned', label: '置顶的' },
  ...(tags.value.length ? [{ key: 'tags', label: '标签', sep: true, children: tags.value.map((t) => ({ key: `tag:${t.tag}`, label: `${t.tag}（${t.n} 篇）` })) }] : []),
])
const rawMap = (): Record<string, unknown> => map.noteRaw as Record<string, unknown>
const rowName = (kind: 'note' | 'folder' | 'page', id: string, note?: string): string => (kind === 'folder' ? map.noteFolders.find((f) => f.id === id)?.name : kind === 'note' ? map.noteById.get(id)?.name : map.noteById.get(note ?? '')?.pages.find((p) => p.id === id)?.name) || '未命名'

// ───── 拖放 ─────
const dropCtx = (): DropCtx => ({
  order: sort.value, searching: !!query.value.trim() || filter.value !== 'all', folders: map.noteFolders,
  notesIn: (f) => noteOrderIn(rawMap(), f), foldersIn: (p) => folderOrderIn(rawMap(), p),
  pagesOf: (n) => { const j = (Array.isArray(map.rawJournal) ? map.rawJournal : []).find((x) => (x as { _id?: string })._id === n); return j ? pageOrderIn(j as never) : [] },
  pageCount: (n) => map.noteById.get(n)?.pages.length ?? 0, name: rowName,
})
const undoToast = (msg: string, undo: () => void): void => { toast.push('undo', msg, { undo: () => { try { undo() } catch (e) { fail('没能撤销', e) } } }) }
async function runPlan(src: DragSrc, p: Extract<DropPlan, { ok: true }>): Promise<void> {
  if (p.op === 'place-note' && src.kind === 'note') { undoToast('已调整位置', map.placeNoteAt(src.id, { folder: p.folder, before: p.before })); if (p.folder) openFolder(p.folder) }
  else if (p.op === 'place-folder' && src.kind === 'folder') { undoToast('已调整位置', map.placeFolderAt(src.id, { parent: p.parent, before: p.before })); if (p.parent) openFolder(p.parent) }
  else if (p.op === 'place-page') undoToast('已调整页的顺序', map.placePageAt(p.note, (src as { id: string }).id, p.before))
  else if (p.op === 'move-page') await confirmMovePage(p.note, p.page, p.to)
  else if (p.op === 'split-page') await confirmSplit(p.note, p.page, p.folder)
  else if (p.op === 'merge-note') await confirmMerge(p.from, p.to)
}
const { drag, begin } = useNoteDrag({ root, readOnly: () => map.readOnly, ctx: dropCtx, run: runPlan, autoOpen: (kind, id) => { if (kind === 'folder') openFolder(id); else openNotes.value = new Set([...openNotes.value, id]) } })
const hint = computed(() => { const p = drag.value?.plan; return p ? (p.ok ? p.hint : p.why) : '' })
function dropClass(key: string): string {
  const o = drag.value?.over
  if (!drag.value?.live || !o || o.key !== key || !drag.value.plan?.ok) return ''
  return o.zone === 'into' ? 'is-drop-into' : o.zone === 'before' ? 'is-drop-before' : 'is-drop-after'
}

// ───── 大动作的确认窗 ─────
async function confirmMovePage(note: string, page: string, to: string): Promise<void> {
  const imp = map.pageMoveImpact(note, page, to)
  const ok = await askConfirm({ title: `把「${rowName('page', page, note)}」搬到「${rowName('note', to)}」`, message: `会跟着走：指定页挂接 ${imp.links} 处，地图主笔记 / 图钉 ${imp.scenes} 处，别的笔记里指向这一页的链接 ${imp.text} 处（仍指向这一页）。整篇挂接留在原来这一篇；目标那一篇上的整篇挂接（${imp.intoWhole} 处）从此会包含这一页。限知看不到的内容搬走后仍然看不到。`, confirmLabel: '搬过去' })
  if (!ok) return
  const r = map.movePageUndoable(note, page, to)
  undoToast('已搬页', r.undo)
  openNotes.value = new Set([...openNotes.value, to])
}
async function confirmSplit(note: string, page: string, folder: string | null): Promise<void> {
  const ok = await askConfirm({ title: `把「${rowName('page', page, note)}」拆成独立笔记`, message: '这一页会变成一篇新笔记，指向这一页的挂接、图钉和正文链接跟着它走（仍指向这一页）。', confirmLabel: '拆出来' })
  if (!ok) return
  const r = map.splitPage(note, page)
  if (folder) { try { map.moveNoteTo(r.note, folder) } catch (e) { fail('已拆出，但没能放进那个文件夹', e) } }
  undoToast('已拆成独立笔记', r.undo)
}
async function confirmMerge(from: string, to: string): Promise<void> {
  const chk = map.mergeCheck(from, to)
  if (chk.expands.length) { toast.push('error', `目标那一篇上有 ${chk.expands.length} 处整篇挂接，并入后它们会多看到这些页。请先把那些挂接改成指定页，或解除，再并入。`, { ms: 6000 }); return }
  const ok = await askConfirm({ title: `把「${rowName('note', from)}」并入「${rowName('note', to)}」`, message: `「${rowName('note', from)}」的全部页会变成「${rowName('note', to)}」的页，原来整篇挂着它的 ${chk.wholeFrom} 处改挂这几页（范围不变），然后删掉空出来的原笔记。`, confirmLabel: '并入' })
  if (!ok) return
  const r = map.mergeInto(from, to)
  undoToast('已并入', r.undo)
  openNotes.value = new Set([...openNotes.value, to])
}

// ───── 新建 / 改名 / 菜单 ─────
function newNote(folder: string | null = selFolder.value): void { openDraft({ folder }) }
function newFromTemplate(folder: string | null): void { modal.open({ key: 'note-new', title: '从示例新建笔记', component: markRaw(NewNotePage), props: { folder }, variant: 'dialog', width: 460, height: 360 }) }
async function newFolder(parent: string | null = null): Promise<void> {
  try { const id = await map.createNoteFolder('新文件夹', parent); renaming.value = `f:${id}`; draft.value = '新文件夹'; if (parent) openFolder(parent) } catch (e) { fail('没能新建文件夹', e) }
}
function startRename(r: NoteRow): void { renaming.value = r.key; draft.value = r.name }
async function commitRename(r: NoteRow): Promise<void> {
  if (renaming.value !== r.key) return
  renaming.value = null
  const name = draft.value.trim()
  if (!name || name === r.name) return
  try { if (r.kind === 'folder') await map.editNoteFolder(r.id, { name }); else if (r.kind === 'note') map.renameNoteAt(r.id, name); else map.renameNotePage(r.note, r.id, name) } catch (e) { fail('没能改名', e) }
}
const ro = (reason = '只读，不能改'): { disabled?: true; reason?: string } => (writable.value ? {} : { disabled: true, reason })
const full = computed(() => ui.full.value)
function arrange(kind: 'note' | 'folder' | 'page', extra: MenuItem[] = []): MenuItem {
  void kind
  return { key: 'arrange', label: '整理位置', ...ro(), children: [{ key: 'm:up', label: '上移' }, { key: 'm:down', label: '下移' }, { key: 'm:first', label: '移到最前' }, { key: 'm:last', label: '移到最后' }, { key: 'm:at', label: '移到指定位置…' }, ...extra] as MenuItem[] }
}
function menuOf(r: NoteRow): MenuItem[] {
  const folderTargets: MenuItem[] = [{ key: 'to:', label: '最外层' }, ...map.noteFolders.map((f) => ({ key: `to:${f.id}`, label: f.name || '未命名文件夹' }))]
  if (r.kind === 'folder') return [
    { key: 'rename', label: '编辑名称…', ...ro() }, arrange('folder', [{ key: 'parent', label: '改上级…', children: folderTargets.filter((t) => t.key !== `to:${r.id}`).map((t) => ({ ...t, key: `up:${t.key.slice(3)}` })) }]),
    { key: 'new-note', label: '在此新建笔记', ...ro() }, { key: 'new-tpl', label: '从示例新建笔记…', ...ro() }, { key: 'new-folder', label: '新建子文件夹', ...ro() }, { key: 'import', label: '导入到此文件夹…', ...ro() },
    { key: 'export', label: '导出整个文件夹…', ...(full.value ? {} : { disabled: true, reason: '请切到全知后操作' }) },
    { key: 'del-folder', label: '删除文件夹…', danger: true, sep: true, ...ro() },
  ]
  if (r.kind === 'note') return [
    { key: 'open', label: '打开' }, arrange('note', [{ key: 'folder', label: '移到其他文件夹…', children: folderTargets.map((t) => ({ ...t, key: `f:${t.key.slice(3)}` })) }]),
    { key: 'rename', label: '改名…', ...ro() }, { key: 'dup', label: '复制一份', ...ro() }, { key: 'pin', label: r.pinned ? '取消置顶' : '置顶', ...ro() }, { key: 'attach-to', label: '挂到…', ...ro() },
    { key: 'pin-map', label: '在地图上放图钉…', ...(!map.current ? { disabled: true, reason: '先打开一张地图' } : ro()) },
    { key: 'secret', label: r.secret ? '取消秘密笔记' : '设为秘密笔记', ...ro() }, { key: 'merge', label: '并入其他笔记作为页…', ...(full.value ? ro() : { disabled: true, reason: '请切到全知后操作' }) },
    { key: 'export', label: '导出…', ...(full.value ? {} : { disabled: true, reason: '请切到全知后操作' }) },
    { key: 'del-note', label: '删除笔记…', danger: true, sep: true, ...(full.value ? ro() : { disabled: true, reason: '请切到全知后操作' }) },
  ]
  return [
    { key: 'open', label: '打开这一页' }, arrange('page'), { key: 'rename', label: '改名…', ...ro() }, { key: 'secret', label: r.secret ? '取消秘密页' : '设为秘密页', ...ro() }, { key: 'attach-to', label: '挂这一页到…', ...ro() },
    { key: 'pin-map', label: '在地图上为这一页放图钉…', ...(!map.current ? { disabled: true, reason: '先打开一张地图' } : ro()) }, { key: 'dup', label: '复制这一页', ...ro() },
    { key: 'move', label: '搬到其他笔记…', ...ro() }, { key: 'split', label: '拆成独立笔记…', ...ro() }, { key: 'del-page', label: '删除这一页…', danger: true, sep: true, ...ro() },
  ]
}
/** 整理位置：上移 / 下移 / 最前 / 最后 / 指定位置 → 同一个「放到某篇前面」动作（触屏等价操作）。 */
async function arrangeBy(r: NoteRow, key: string): Promise<void> {
  const sibs = r.kind === 'note' ? noteOrderIn(rawMap(), r.folder) : r.kind === 'folder' ? folderOrderIn(rawMap(), r.parent) : (dropCtx().pagesOf(r.note) as string[])
  const me = sibs.indexOf(r.id)
  let at = me
  if (key === 'm:up') at = me - 1; else if (key === 'm:down') at = me + 1; else if (key === 'm:first') at = 0; else if (key === 'm:last') at = sibs.length - 1
  else if (key === 'm:at') { const v = await askText('移到第几个位置', `1 到 ${sibs.length}`, String(me + 1)); const n = Number(v); if (!v || !Number.isInteger(n) || n < 1 || n > sibs.length) { if (v) toast.push('error', '位置要是 1 到 ' + sibs.length + ' 之间的整数', { ms: 3000 }); return } at = n - 1 }
  if (at < 0 || at >= sibs.length || at === me) { toast.push('info', '已经在这个位置了', { ms: 2000 }); return }
  const rest = sibs.filter((x) => x !== r.id)
  const before = rest[at] ?? null
  const undo = r.kind === 'note' ? map.placeNoteAt(r.id, { folder: r.folder, before }) : r.kind === 'folder' ? map.placeFolderAt(r.id, { parent: r.parent, before }) : map.placePageAt(r.note, r.id, before)
  undoToast('已调整位置', undo)
}
async function pickNote(except: string): Promise<string | null> { const { askNote } = await import('./open'); return askNote(except) }
async function onMenu(r: NoteRow, key: string): Promise<void> {
  try {
    if (key.startsWith('m:')) { await arrangeBy(r, key); return }
    if (key.startsWith('f:') && r.kind === 'note') { undoToast('已换文件夹', map.placeNoteAt(r.id, { folder: key.slice(2) || null, before: null })); return }
    if (key.startsWith('up:') && r.kind === 'folder') { undoToast('已改上级', map.placeFolderAt(r.id, { parent: key.slice(3) || null, before: null })); return }
    if (key === 'open') { if (r.kind === 'note') openNote({ note: r.id }); else if (r.kind === 'page') openNote({ note: r.note, page: r.id }); return }
    if (key === 'rename') { startRename(r); return }
    if (key === 'new-note' && r.kind === 'folder') { newNote(r.id); return }
    if (key === 'new-tpl' && r.kind === 'folder') { newFromTemplate(r.id); return }
    if (key === 'new-folder' && r.kind === 'folder') { await newFolder(r.id); return }
    if (key === 'import' && r.kind === 'folder') { importInto.value = r.id; imp.value?.click(); return }
    if (key === 'export') { exportOf(r); return }
    if (key === 'pin' && r.kind === 'note') { map.setNotePinned(r.id, !r.pinned); return }
    if (key === 'secret') { if (r.kind === 'note') map.setNoteSecret(r.id, !r.secret); else if (r.kind === 'page') map.setPageSecret(r.note, r.id, !r.secret); return }
    if (key === 'attach-to') { openAttachTo(r.kind === 'note' ? r.id : (r as { note: string }).note, r.kind === 'page' ? r.id : undefined); return }
    if (key === 'pin-map') { placePin(r); return }
    if (key === 'dup') {
      if (r.kind === 'note') { const x = map.duplicateNote(r.id); undoToast('已复制一份', x.undo) } else if (r.kind === 'page') { const x = map.duplicatePage(r.note, r.id); undoToast('已复制这一页', x.undo) }
      return
    }
    if (key === 'merge' && r.kind === 'note') { const to = await pickNote(r.id); if (to) await confirmMerge(r.id, to); return }
    if (key === 'move' && r.kind === 'page') { const to = await pickNote(r.note); if (to) await confirmMovePage(r.note, r.id, to); return }
    if (key === 'split' && r.kind === 'page') { await confirmSplit(r.note, r.id, r.folder); return }
    if (key === 'del-folder' && r.kind === 'folder') {
      if (await askConfirm({ title: `删除文件夹「${r.name}」`, message: '里面的笔记和子文件夹会移到上一级，不会删笔记。', confirmLabel: '删除文件夹', danger: true })) undoToast('已删除文件夹', map.deleteFolderUndoable(r.id))
      return
    }
    if (key === 'del-note' && r.kind === 'note') { await deleteNote(r); return }
    if (key === 'del-page' && r.kind === 'page') { await deletePage(r); return }
  } catch (e) { fail('没能完成', e) }
}
async function deleteNote(r: Extract<NoteRow, { kind: 'note' }>): Promise<void> {
  const imp = map.noteDeleteImpact(r.id)
  const parts = [imp.attaches ? `解除 ${imp.attaches} 处挂接` : '', imp.pins ? `移除 ${imp.pins} 个笔记图钉` : ''].filter(Boolean).join('、')
  const msg = `${parts ? `会${parts}；` : ''}${imp.links ? `${imp.links} 处链接会显示为找不到了。` : '没有别处挂着或链接它。'}`
  if (!(await askConfirm({ title: `删除「${r.name}」`, message: msg, confirmLabel: '删除', danger: true }))) return
  const undo = map.deleteNoteUndoable(r.id)
  undoToast(`已删除「${r.name}」`, undo)
}
async function deletePage(r: Extract<NoteRow, { kind: 'page' }>): Promise<void> {
  const imp = map.noteDeleteImpact(r.note, r.id)
  if (imp.attaches || imp.pins || imp.links) {
    const parts = [imp.attaches ? `摘掉 ${imp.attaches} 处指定页挂接` : '', imp.pins ? `移除 ${imp.pins} 个笔记图钉` : ''].filter(Boolean).join('、')
    if (!(await askConfirm({ title: `删除「${r.name}」这一页`, message: `${parts ? `会${parts}；` : ''}${imp.links ? `${imp.links} 处链接会显示为找不到了。` : ''}`, confirmLabel: '删除这一页', danger: true }))) return
  }
  undoToast('已删除这一页', map.deletePageUndoable(r.note, r.id))
}
function placePin(r: NoteRow): void {
  const sc = map.current
  if (!sc || r.kind === 'folder') return
  if (map.placeBlocker) { toast.push('info', map.placeBlocker, { ms: 4000 }); return }
  const note = r.kind === 'note' ? r.id : r.note, page = r.kind === 'page' ? r.id : null
  map.startPicking({ hint: `点地图放「${r.name}」的图钉`, accept: (pt) => {
    void map.addNotePin(sc._id, note, page, pt).then((id) => {
      map.select('pin', id)
      toast.push('undo', '已放图钉', { undo: () => { void map.deletePin(sc._id, id).catch((e: unknown) => fail('没能撤销', e)) }, actions: [{ label: '回到笔记', run: () => openNote({ note, ...(page ? { page } : {}) }) }], ms: 8000 })
    }).catch((e: unknown) => fail('没能放图钉', e))
    return true
  } })
}
function exportOf(r: NoteRow): void {
  try {
    if (r.kind === 'folder') { const x = map.exportFolderText(r.id); downloadBytes(new TextEncoder().encode(x.text), `${r.name || '文件夹'}.json`); toast.push('success', `导出了 ${x.count} 篇笔记`, { ms: 3000 }) }
    else if (r.kind === 'note') downloadBytes(new TextEncoder().encode(map.exportNoteText(r.id)), `${r.name || '笔记'}.json`)
  } catch (e) { fail('没能导出', e) }
}
const imp = ref<HTMLInputElement | null>(null)
const importInto = ref<string | null>(null)
async function onFile(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!f) return
  try {
    const r = await map.importJournal(await f.text())
    if (importInto.value) for (const id of Object.values(r.ids)) map.moveNoteTo(id, importInto.value)
    toast.push('success', `导入了 ${r.count} 篇笔记`, { ms: 3000 })
  } catch (err) { fail('没能导入', err) } finally { importInto.value = null }
}
const rowStyle = (depth: number): Record<string, string> => ({ paddingLeft: `${8 + Math.min(depth, 4) * 12}px` })
const tipOf = (r: NoteRow): string => (r.depth > 4 ? r.name : '')
const counts = computed(() => ({ notes: map.visibleNotes.length }))
</script>

<template>
  <div class="nt-panel" data-testid="notes-panel">
    <div class="mn-left__find">
      <label class="mn-search mn-search--tree"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="text" placeholder="搜笔记标题和正文…" aria-label="搜笔记" data-testid="notes-search" autocomplete="off" /><button v-if="query" class="mn-iconbtn" type="button" aria-label="清除搜索" @click="query = ''"><Icon name="x" :size="12" /></button></label>
      <button class="mn-iconbtn" type="button" aria-label="新建笔记" title="新建笔记" :disabled="!writable" data-testid="notes-new" @click="newNote()"><Icon name="plus" :size="16" /></button>
    </div>
    <div class="nt-panel__tools">
      <MoreMenu label="筛选" icon="funnel" :items="filterMenu" testid="notes-filter" @select="setFilter" />
      <SortMenu :mode="sort" testid="notes-sort" @pick="setSort" />
      <button class="mn-iconbtn" type="button" :aria-label="expandAll ? '全部收起' : '全部展开'" :title="expandAll ? '全部收起' : '全部展开'" data-testid="notes-expand-all" @click="expandAll = !expandAll"><Icon :name="expandAll ? 'arrows-in-line-vertical' : 'arrows-out-line-vertical'" :size="16" /></button>
    </div>
    <p v-if="filterTip" class="nt-panel__filter" data-testid="notes-filter-tip">筛选：{{ filterTip }} <button class="mn-link" type="button" data-testid="notes-filter-clear" @click="setFilter('all')">清除</button></p>
    <input ref="imp" type="file" accept=".json,application/json" hidden data-testid="notes-import-file" @change="onFile" />
    <div class="mn-left__scroll">
      <div v-if="!rows.length" class="mn-left__none" data-testid="notes-none">
        <p>{{ query ? '没有找到' : filterTip ? `没有符合「${filterTip}」的笔记` : '还没有笔记' }}</p>
        <button v-if="!query && !filterTip && writable" class="trpg-btn trpg-btn--small" type="button" data-testid="notes-empty-new" @click="newNote()">＋ 新笔记</button>
        <button v-if="!query && !filterTip && writable && !counts.notes" class="mn-link" type="button" data-testid="notes-empty-import" @click="importInto = null; imp?.click()">导入笔记文件…</button>
        <button v-if="filterTip" class="mn-link" type="button" @click="setFilter('all')">清除筛选</button>
      </div>
      <div v-else ref="root" class="mn-tree" :class="{ 'is-dragging': drag?.live }" role="tree" data-testid="notes-tree">
        <div v-for="r in rows" :key="r.key" class="mn-tree__row" :class="[`is-${r.kind}`, dropClass(r.key), { 'is-sel': r.kind === 'folder' && selFolder === r.id, 'is-src': drag?.live && ((drag.src.kind === 'note' && r.kind === 'note' && drag.src.id === r.id) || (drag.src.kind === 'folder' && r.kind === 'folder' && drag.src.id === r.id) || (drag.src.kind === 'page' && r.kind === 'page' && drag.src.id === r.id)) }]" role="treeitem" :aria-expanded="r.kind !== 'page' ? (r.open as boolean) : undefined" :data-row-key="r.key" :data-row-kind="r.kind" :data-row-id="r.id" :data-row-note="r.kind === 'page' ? r.note : undefined" :data-row-folder="r.kind === 'folder' ? (r.parent ?? '') : (r.folder ?? '')" :data-row-open="r.kind !== 'page' ? r.open : undefined" :data-testid="`notes-row-${r.key}`" :style="rowStyle(r.depth)" :title="tipOf(r)">
          <button v-if="!map.readOnly" class="mn-tree__grip" type="button" tabindex="-1" aria-hidden="true" :data-testid="`notes-grip-${r.key}`" @pointerdown="begin($event, r.kind === 'note' ? { kind: 'note', id: r.id } : r.kind === 'folder' ? { kind: 'folder', id: r.id } : { kind: 'page', note: r.note, id: r.id }, r.name)"><Icon name="dots-six-vertical" :size="12" /></button>
          <template v-if="r.kind === 'folder'">
            <button class="mn-tree__main" type="button" :title="r.name" @click="selFolder = r.id; toggleFolder(r.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /><Icon name="folder-simple" :size="16" />
              <input v-if="renaming === r.key" v-model="draft" class="nt-panel__rename" maxlength="80" aria-label="文件夹名" @click.stop @blur="commitRename(r)" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" @keydown.esc.prevent="renaming = null" />
              <span v-else class="mn-tree__name">{{ r.name }}</span><em class="mn-tree__meta">{{ r.count }}</em></button>
          </template>
          <template v-else-if="r.kind === 'note'">
            <button v-if="r.expandable" class="mn-tree__tog" type="button" :aria-label="r.open ? '收起页' : '展开页'" data-testid="notes-toggle" @click="toggleNote(r.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button><span v-else class="mn-tree__tog is-blank" />
            <button class="mn-tree__main" type="button" :title="r.name" :data-testid="`notes-open-${r.id}`" @click="openNote({ note: r.id })">
              <Icon v-if="r.bad" name="warning" :size="14" class="nt-panel__bad" aria-label="这篇导入正文没读懂，已原样保留" /><Icon name="file-text" :size="16" />
              <input v-if="renaming === r.key" v-model="draft" class="nt-panel__rename" maxlength="80" aria-label="笔记名" @click.stop @blur="commitRename(r)" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" @keydown.esc.prevent="renaming = null" />
              <span v-else class="mn-tree__name" :class="{ 'is-hit': r.hit }">{{ r.name }}</span>
              <Icon v-if="r.pinned" name="push-pin-fill" :size="12" aria-label="置顶" /><Icon v-if="r.secret" name="lock" :size="12" aria-label="秘密笔记" /><em v-if="r.pages > 1" class="mn-tree__meta">{{ r.pages }}页</em></button>
          </template>
          <template v-else>
            <span class="mn-tree__tog is-blank" />
            <button class="mn-tree__main" type="button" :data-testid="`notes-page-${r.id}`" @click="openNote({ note: r.note, page: r.id })"><Icon v-if="r.bad" name="warning" :size="14" class="nt-panel__bad" aria-label="这一页没读懂，已原样保留" />
              <input v-if="renaming === r.key" v-model="draft" class="nt-panel__rename" maxlength="80" aria-label="页名" @click.stop @blur="commitRename(r)" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" @keydown.esc.prevent="renaming = null" />
              <span v-else class="mn-tree__name" :class="{ 'is-hit': r.hit }">{{ r.name }}</span><Icon v-if="r.secret" name="lock" :size="12" aria-label="秘密页" /></button>
          </template>
          <MoreMenu :label="`${r.name} 的更多操作`" :items="menuOf(r)" :testid="`notes-menu-${r.key}`" @select="onMenu(r, $event)" />
        </div>
      </div>
    </div>
    <Teleport to="body" :disabled="true">
      <div v-if="drag?.live" class="mn-dragghost" :style="{ position: 'fixed', left: `${drag.x - drag.dx}px`, top: `${drag.y + 8}px`, width: `${drag.gw}px`, height: `${drag.gh}px`, pointerEvents: 'none', zIndex: 9999 }" data-testid="notes-ghost">
        <span class="mn-dragghost__rect"><Icon :name="drag.src.kind === 'folder' ? 'folder-simple' : 'file-text'" :size="16" /><span class="mn-dragghost__name">{{ drag.label }}</span></span>
        <span v-if="hint" class="mn-dragghost__hint" :data-bad="drag.plan && !drag.plan.ok && !drag.plan.soft ? 'true' : undefined" data-testid="notes-ghost-hint">{{ hint }}</span>
      </div>
    </Teleport>
  </div>
</template>
