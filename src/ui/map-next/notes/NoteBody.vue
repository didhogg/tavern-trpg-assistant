<script setup lang="ts">
// 一篇笔记的正文（稿 §5.4）：查看和编辑是同一个编辑器，只开关能不能改，所以切换时画面不动、撤销不断。窗口、右栏、图钉都放它。
//   存：停手 2 秒、切换、离开、关窗时写一次；没改过不写、也不说「保存中」；写之前把要存的自己读回来和屏幕上对一遍，对不上就不写（稿 §5.4.12）。
import { computed, onBeforeUnmount, onMounted, ref, shallowReactive, shallowRef, watch } from 'vue'
import { Editor, EditorContent } from '@tiptap/vue-3'
import { EditorState, NodeSelection, TextSelection } from '@tiptap/pm/state'
import { getTextBetween, getTextSerializersFromSchema } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import { Placeholder } from '@tiptap/extensions'
import { docToEntries, entriesToDoc, readsBack, type DocNode, type NoteDoc } from '../../../core/map/note-doc'
import { kindAt, secretAt, type Kind } from './commands'
import { NoteCaret } from './caret'
import { findAll, NotePills, type PillHooks } from './autopill'
import { NoteFind } from './find'
import { NoteKeys } from './keys'
import type { SystemNotesSpec } from '../../../rules/system-modules'
import { NoteAsk, type Ask } from './suggest'
import { coverDoc, hasHole, uncoverDoc, type Unit } from '../../../core/map/note-cover'
import { hide, holesIn, NoteHoles, openIn, reveal as revealTr } from './cover'
import NoteCard from './NoteCard.vue'
import NoteRawBlock from './NoteRawBlock.vue'
import { headsOf, type Head } from './outline'
import NoteTableBlock from '../table/NoteTableBlock.vue'
import type { RowRef } from '../../../core/map/content/table-query'
import { NoteTableKeys } from './table/keys'
import { hasHead, tableInfo } from './table/ops'
import { NoteTableRoll, renewRolls, rollKey, type TableLook } from './table/roll'
import { tableContent } from '../../../core/table-draw'
import { useRollTablesStore, type TableRef } from '../../../stores/roll-tables'
import RollResults from '../../roll-table/RollResults.vue'
import TableBar from '../../roll-table/TableBar.vue'
import { createRollSession, type RollSession } from '../../roll-table/session'
import { posOfTable } from './table/view'
import { NoteHeads, headsKey, type Heads } from './heads'
import { noteViews, type BodyHooks, type PillHit, type PillLook } from './views'

export interface Snap { kind: Kind; bold: boolean; italic: boolean; underline: boolean; strike: boolean; secret: boolean; undo: boolean; redo: boolean; empty: boolean; picked: boolean }
const props = withDefaults(defineProps<{
  entries: readonly unknown[]
  editable?: boolean
  /** 限知：秘密盖着，点一下才露出来。entries 照样给完整的，没露出来的字不进页面。 */
  covered?: boolean
  /** 写进存档；写不进去抛错。不给 = 只能看。 */
  write?: (entries: unknown[], /** 页面要关了，不能等。 */ now?: boolean) => void | Promise<void>
  /** 查看时也能勾清单（有地方写才行）。 */
  checkable?: boolean
  look: (raw: string, text: string | null) => PillLook
  image: (src: string) => Promise<string | null>
  hint?: string
  /** 规则体系给笔记登记了什么（打什么字会变、药丸写什么名字）。 */
  spec?: SystemNotesSpec | null
  /** 这是哪一篇：随机表抽过的按它记。 */
  note?: string
  /** 右栏里：资料表多一个 [放大]。 */
  zoomable?: boolean
  /** 别处粘来的网页文字 → 正文。 */
  html?: (html: string) => unknown[]
  /** 挑笔记时标题前面的框；平时不给。 */
  heads?: Heads
  /** 单子开着时，方向键和回车先问它收不收。 */
  askKey?: (e: KeyboardEvent) => boolean
}>(), { editable: false, covered: false, checkable: false, spec: null })
const emit = defineEmits<{ state: [state: 'saved' | 'busy' | 'failed', why: string]; pill: [hit: PillHit]; /** 打开这一颗的小窗。 */ form: [pos: number]; /** 右栏里点了一张表的 [放大]。 */ table: [pos: number]; image: [hit: { pos: number; el: HTMLElement; src: string; title: string }]; dblclick: [e: MouseEvent]; /** 点了卡片上的名字。 */ card: [raw: string]; /** 资料表里点开一行。 */ row: [ref: RowRef, name: string]; fail: [why: string]; /** 粘进来、拖进来的图片。 */ files: [files: File[], pos: number] }>()

const root = ref<HTMLElement | null>(null)
const snap = shallowRef<Snap>({ kind: 'p', bold: false, italic: false, underline: false, strike: false, secret: false, undo: false, redo: false, empty: true, picked: false })
const blank = computed(() => snap.value.empty)
/** 正在打 / 或 @ 叫单子。 */
const ask = shallowRef<Ask | null>(null)

/** 正文里的卡片：放的地方归编辑器，里面归 NoteCard。 */
const cards = shallowReactive(new Map<number, { el: HTMLElement; data: Record<string, unknown> }>())
const raws = shallowReactive(new Map<number, { el: HTMLElement; data: Record<string, unknown>; text: string }>())
let cardSeq = 0
/** 正文里的资料表：放的地方归编辑器，里面归 NoteTableBlock。 */
const dtables = shallowReactive(new Map<number, { el: HTMLElement; data: Record<string, unknown>; at: () => number | undefined }>())
/** 正文里的表：掷钮和抽过几张是一套，掷出来的结果写在各自那张表的上沿。 */
interface Held { dom: HTMLElement; slot: HTMLElement; ref: TableRef | null; session: RollSession }
const tables = shallowReactive(new Map<number, Held>())
let tableSeq = 0
const wholes = new WeakMap<PMNode, PMNode>(), EVERY: ReadonlySet<number> = { has: () => true } as unknown as ReadonlySet<number>
/** 这张表把盖着的换回来是什么样（只用来算点数和号，不画出来）。 */
function whole(t: PMNode): PMNode {
  if (!units.length) return t
  let w = wholes.get(t)
  if (!w) { const j = t.toJSON() as DocNode; w = hasHole(j) ? t.type.schema.nodeFromJSON(uncoverDoc(j, units, EVERY)) : t; wholes.set(t, w) }
  return w
}
const draws = useRollTablesStore()
/** 每张能掷的表现在是什么内容；内容改过了，掷过的那几条不作数。 */
function syncTables(): void {
  for (const [id, t] of tables) {
    const pos = posOfTable(t.dom), node = pos === null ? null : editor.state.doc.nodeAt(pos), info = node ? tableInfo(whole(node)) : null
    if (!info?.roll) { if (t.ref) { t.session.close(); tables.set(id, { ...t, ref: null }) } continue }
    if (t.ref?.table === info.table && t.ref.name === String(info.table.caption ?? '')) continue
    if (t.ref && tableContent(t.ref.table) !== tableContent(info.table)) t.session.close()
    tables.set(id, { ...t, ref: { from: 'note', note: props.note ?? '', table: info.table, name: String(info.table.caption ?? '') } })
  }
}
function rollOne(dom: HTMLElement): void {
  syncTables()
  ;[...tables.values()].find((x) => x.dom === dom)?.session.first()
}
/** 编辑器里每张表的样子：按它在正文里的位置问。 */
function lookOfTable(t: Held): TableLook {
  const state = t.ref ? draws.stateOf(t.ref) : null
  return { hits: t.session.list.value.flatMap((d) => d.rolls.map((r) => r.row)).filter((i): i is number => i !== null), drawn: state?.drawnRows ?? [], off: t.session.busy.value || (!!t.ref && draws.usedUp(t.ref)) }
}
const lookAt = (pos: number): TableLook | null => { const t = [...tables.values()].find((x) => posOfTable(x.dom) === pos); return t ? lookOfTable(t) : null }
function seeRow(t: Held, row: number): void {
  const pos = posOfTable(t.dom), node = pos === null ? null : editor.state.doc.nodeAt(pos)
  if (node) t.dom.querySelectorAll('tbody > tr')[row + (hasHead(node) ? 1 : 0)]?.scrollIntoView({ block: 'nearest' })
}
/** 结果里那一格：格子里可能是一串字，也可能是作者的 {type:'cell', entry}。 */
const cellEntries = (c: unknown): unknown[] => { const v = c && typeof c === 'object' && (c as { type?: unknown }).type === 'cell' ? (c as { entry?: unknown }).entry : c; return Array.isArray(v) ? v : v === undefined ? [] : [v] }
/** 资料表那一块改了排、筛、列；或者从这篇移出。 */
function saveTable(id: number, data: Record<string, unknown>): void {
  const pos = dtables.get(id)?.at(), node = pos === undefined ? null : editor.state.doc.nodeAt(pos)
  if (pos !== undefined && node?.type.name === 'dataTable') editor.view.dispatch(editor.state.tr.setNodeMarkup(pos, null, { ...node.attrs, data }))
}
function zoomTable(id: number): void { const pos = dtables.get(id)?.at(); if (pos !== undefined) emit('table', pos) }
function dropTable(id: number): void {
  const pos = dtables.get(id)?.at(), node = pos === undefined ? null : editor.state.doc.nodeAt(pos)
  if (pos === undefined || node?.type.name !== 'dataTable') return
  editor.view.dispatch(editor.state.tr.delete(pos, pos + node.nodeSize))
  // 菜单收起时焦点会掉到外面，⌘Z 就按不回来了：放回正文（手指操作的不弹键盘，用工具条上的撤销）
  if (!window.matchMedia?.('(pointer: coarse)').matches) setTimeout(() => editor.view.focus(), 50)
}
const paints = new Set<() => void>()
watch(() => props.heads, () => editor.view.dispatch(editor.state.tr.setMeta(headsKey, true).setMeta('addToHistory', false)))
watch(() => props.look, () => paints.forEach((f) => f()))
const hooks: BodyHooks = {
  look: (raw, text) => props.look(raw, text), pill: (h) => emit('pill', h), watch: (f) => { paints.add(f); return () => paints.delete(f) },
  image: (src) => props.image(src), imageClick: (h) => emit('image', h),
  reveal: (n) => showUnit(n),
  card(el, data) { const id = ++cardSeq; cards.set(id, { el, data }); return { update: (d) => { cards.set(id, { el, data: d }) }, remove: () => { cards.delete(id) } } },
  raw(el, data, text) { const id = ++cardSeq; raws.set(id, { el, data, text }); return { update: (d, t) => { raws.set(id, { el, data: d, text: t }) }, remove: () => { raws.delete(id) } } },
  dataTable(el, data, at) { const id = ++cardSeq; dtables.set(id, { el, data, at }); return { update: (d) => { dtables.set(id, { el, data: d, at }) }, remove: () => { dtables.delete(id) } } },
  table(slot, dom) { const id = ++tableSeq; tables.set(id, { dom, slot, ref: null, session: createRollSession(() => tables.get(id)?.ref ?? null) }); return () => { tables.delete(id) } },
  bigTable: (pos) => emit('table', pos),
  check(node, checked) {
    if (!props.checkable || !props.write) return false
    let at = -1
    editor.state.doc.descendants((n, p) => { if (n === node) at = p; return at < 0 })
    if (at < 0) return false
    editor.view.dispatch(editor.state.tr.setNodeAttribute(at, 'checked', checked))
    void flush()
    return true
  },
}

/** 打开时那一份：没动过的几条存回去照抄它，一个字节不变。撤销到头，存的也还是它。 */
let opened: readonly unknown[] = props.entries
let stored = JSON.stringify(props.entries)
let dirty = false, timer: ReturnType<typeof setTimeout> | undefined, saving: Promise<boolean> | null = null, frame = 0

const pills: PillHooks = { spec: () => props.spec, html: (h) => props.html?.(h) ?? [], open: (pos) => emit('form', pos) }
/** 盖着的几块原来是什么，和现在露着哪几块。只在内存里；关窗、换一篇、切全知限知都重新盖上。 */
let units: Unit[] = []
const shown = new Set<number>(), covers = ref({ all: 0, shown: 0 })
function docOf(entries: readonly unknown[]): object {
  const d = entriesToDoc(entries as unknown[])
  units = []; shown.clear()
  if (!props.covered) { covers.value = { all: 0, shown: 0 }; return d }
  const c = coverDoc(d)
  units = c.units; covers.value = { all: units.length, shown: 0 }
  return c.doc
}
const editor = new Editor({
  editable: props.editable, injectCSS: false, content: docOf(opened) as never, extensions: [
    ...noteViews(hooks), NoteCaret, NoteKeys, NotePills(pills), NoteTableKeys, NoteTableRoll({ roll: rollOne, whole, editing: () => props.editable, look: lookAt }), NoteHoles, NoteHeads(() => props.heads), NoteFind, NoteAsk({ show: (a) => { ask.value = a }, key: (e) => props.askKey?.(e) ?? false }),
    Placeholder.configure({ showOnlyCurrent: true, includeChildren: false, placeholder: ({ editor: e, node }) => (node.type.name !== 'paragraph' ? '' : e.state.doc.childCount === 1 ? props.hint ?? '写点什么，打 / 加东西，打 @ 连人物、地点、资料' : '打 / 加东西，打 @ 连人物、地点、资料') }),
  ],
  // 复制成纯文字：一块一行，不留一串空行（盖着的本来就没有字）
  editorProps: { clipboardTextSerializer: (l): string => getTextBetween(editor.schema.topNodeType.create(null, l.content), { from: 0, to: l.content.size }, { blockSeparator: '\n', textSerializers: getTextSerializersFromSchema(editor.schema) }).replace(/\n{2,}/g, '\n').trim(),
    attributes: { class: 'nw-pm', role: 'textbox', 'aria-multiline': 'true', 'aria-label': '正文', spellcheck: 'false' }, handleDOMEvents: { mousedown: edgeClick },
    transformPasted: renewRolls,
    handlePaste: (view, e) => pics(e.clipboardData, view.state.selection.from, !!e.clipboardData?.types.includes('text/html')),
    handleDrop: (view, e, _slice, moved) => !moved && pics(e.dataTransfer, view.posAtCoords({ left: e.clientX, top: e.clientY })?.pos ?? view.state.selection.from, false),
  },
  onUpdate: () => { dirty = true; if (units.length) { for (const h of holesIn(editor.state.doc)) shown.delete(h.n); for (const n of openIn(editor.state.doc)) shown.add(n); count() } schedule() }, // 撤销、重做会把一块换成盖着的或露着的，跟着正文记
  onTransaction: () => { if (!frame) frame = requestAnimationFrame(refresh) },
  onContentError: ({ error }) => { console.error('正文读不出来', error) },
})
/** 带着图片文件的粘贴、拖放（从网页、Word 复制的一段里也夹着图的截图，那种按字粘）。 */
function pics(d: DataTransfer | null, pos: number, rich: boolean): boolean {
  const files = [...(d?.files ?? [])].filter((f) => f.type.startsWith('image/'))
  if (!files.length || rich || !props.write) return false
  emit('files', files, pos)
  return true
}
/** 查看时把图拖进来：交回收没收。 */
const dropAt = (e: DragEvent): boolean => pics(e.dataTransfer, editor.view.posAtCoords({ left: e.clientX, top: e.clientY })?.pos ?? editor.state.doc.content.size, false)
/** 正文里的标题（目录用）；正文换了才重认。 */
const outline = shallowRef<Head[]>([])
let outlined: PMNode | null = null
function refresh(): void {
  frame = 0
  if (editor.isDestroyed) return
  syncTables()
  const s = editor.state, has = (m: string): boolean => editor.isActive(m)
  if (s.doc !== outlined) { outlined = s.doc; outline.value = headsOf(s.doc, (pos, n) => (editor.view.nodeDOM(pos) as HTMLElement | null)?.textContent ?? n.textContent) }
  const first = s.doc.firstChild
  snap.value = { kind: kindAt(s), bold: has('bold'), italic: has('italic'), underline: has('underline'), strike: has('strike'), secret: secretAt(s) !== null, undo: editor.can().undo(), redo: editor.can().redo(), empty: s.doc.childCount === 1 && first!.type.name === 'paragraph' && !first!.content.size, picked: !s.selection.empty }
}
refresh()

// ───── 存 ─────
function schedule(): void { clearTimeout(timer); timer = setTimeout(() => void flush(), 2000) }
/** 要存的正文；没改过 = null；自己读回来对不上 = 抛错。 */
function pending(): unknown[] | null {
  if (!dirty) return null
  const now = editor.getJSON() as unknown as NoteDoc, doc = units.length ? uncoverDoc(now, units, shown) : now, next = docToEntries(doc, opened as unknown[])
  if (JSON.stringify(next) === stored) { dirty = false; return null }
  if (!readsBack(doc, next, opened as unknown[])) throw new Error('存之前自己读回来，和屏幕上对不上')
  return next
}
/** 把还没写的写进去。交回：都存好了没有。 */
async function flush(): Promise<boolean> {
  clearTimeout(timer)
  if (saving) await saving
  if (!props.write || editor.isDestroyed) return !dirty
  // 输入法还在选字：等它选完（字还没进正文）
  if (editor.view.composing) { schedule(); return true }
  saving = (async () => {
    try {
      const next = pending()
      if (!next) return true
      emit('state', 'busy', '')
      dirty = false
      await props.write!(next)
      stored = JSON.stringify(next)
      emit('state', 'saved', '')
      return true
    } catch (e) { dirty = true; emit('state', 'failed', e instanceof Error ? e.message : String(e)); return false }
  })()
  const ok = await saving
  saving = null
  return ok
}
/** 关窗、页面要没了：当场写，不等。交回写好了没有（写进存档是一口气的，只有第一次建笔记要等一下）。 */
function flushNow(gone = false): boolean {
  clearTimeout(timer)
  if (!props.write) return true
  try {
    const next = pending()
    if (!next) return true
    dirty = false
    const later = props.write(next, gone)
    if (later) void later.catch((e: unknown) => { dirty = true; emit('state', 'failed', e instanceof Error ? e.message : String(e)) })
    stored = JSON.stringify(next)
    emit('state', 'saved', '')
    return true
  } catch (e) { dirty = true; emit('state', 'failed', e instanceof Error ? e.message : String(e)); return false }
}
const leaving = (): void => { flushNow(true) }
function hidden(): void { if (document.visibilityState === 'hidden') flushNow(true) }

/** 别处改了同一篇（勾了清单、撤销了整个战役的一步）：换成新的；这边正写着没存的不盖。 */
watch(() => props.entries, (v) => {
  const text = JSON.stringify(v)
  if (text === stored || dirty || saving) return
  replace(v)
})
function replace(v: readonly unknown[]): void {
  opened = v; stored = JSON.stringify(v); dirty = false
  const doc = editor.schema.nodeFromJSON(docOf(v))
  editor.view.updateState(EditorState.create({ doc, plugins: editor.state.plugins }))
  refresh()
}
watch(() => props.editable, (on) => { editor.setEditable(on, false); if (on) for (const t of tables.values()) t.session.close(); if (on) editor.view.dispatch(editor.state.tr) // 让最后那行空的补上
  if (!on) { clearTimeout(timer); void flush(); editor.view.dispatch(editor.state.tr.setSelection(TextSelection.near(editor.state.doc.resolve(editor.state.selection.to)))) } })

// ───── 点在块外面的空白 ─────
/** 最上面、最下面是一整块（框、表格、图片）时，点它外面也点得出一行空的；没写字就不存。 */
function edgeClick(view: Editor['view'], e: MouseEvent): boolean {
  if (!view.editable || e.button) return false
  const doc = view.state.doc, first = view.nodeDOM(0) as HTMLElement | null, last = view.nodeDOM(doc.content.size - doc.lastChild!.nodeSize) as HTMLElement | null
  const under = !!last?.getBoundingClientRect && e.clientY > last.getBoundingClientRect().bottom + 2, over = !!first?.getBoundingClientRect && e.clientY < first.getBoundingClientRect().top - 2
  const edge = under ? doc.lastChild! : over ? doc.firstChild! : null
  if (!edge || edge.isTextblock) return false
  const at = under ? doc.content.size : 0, tr = view.state.tr.insert(at, view.state.schema.nodes.paragraph!.create())
  e.preventDefault()
  view.dispatch(tr.setSelection(TextSelection.create(tr.doc, at + 1)))
  view.focus()
  return true
}

// ───── 给窗口用的 ─────
/** 现在看得见的第一行：切换前后停在原来的高度。 */
function anchor(box: DOMRect): { pos: number; top: number } | null {
  const view = editor.view
  let hit: { pos: number; top: number } | null = null
  view.state.doc.forEach((_n: PMNode, pos) => { if (hit) return; const r = (view.nodeDOM(pos) as HTMLElement | null)?.getBoundingClientRect?.(); if (r && r.bottom > box.top + 8) hit = { pos, top: r.top } })
  return hit
}
const topOf = (pos: number): number | null => (editor.view.nodeDOM(pos) as HTMLElement | null)?.getBoundingClientRect?.().top ?? null
/** 光标放到屏幕上的这一点（双击进编辑）。 */
function focusAt(x: number, y: number): void { focusStart((editor.view.posAtCoords({ left: x, top: y })?.pos ?? 1) - 1) }
/** 当场拿到焦点（编辑器自带的 focus 要等下一帧，这一下打的字会落在别处）。 */
function focusStart(pos = 0): void { const s = TextSelection.near(editor.state.doc.resolve(Math.min(pos + 1, editor.state.doc.content.size))); editor.view.dispatch(editor.state.tr.setSelection(s)); editor.view.focus() }
/** 停在写着这个去处的那一处，亮一下。 */
/** needle：药丸原文里的一段；# 开头的是标题的字。 */
function reveal(needle: string): boolean {
  const all = (q: string): HTMLElement[] => [...(root.value?.querySelectorAll<HTMLElement>(q) ?? [])]
  const hit = needle.startsWith('#') ? all('h1, h2').find((x) => x.textContent!.trim() === needle.slice(1).trim()) : all('.nw-pill').find((x) => (x.dataset.raw ?? '').includes(needle))
  if (!hit) return false
  hit.scrollIntoView({ block: 'center' }); hit.classList.add('is-flash'); setTimeout(() => hit.classList.remove('is-flash'), 1800)
  return true
}
// ───── 盖着、露出 ─────
function count(): void { const open = openIn(editor.state.doc).size; covers.value = { all: open + holesIn(editor.state.doc).length, shown: open } }
/** 点掉的那块带着焦点一起没了：先把焦点放回正文或外面那一层，Esc、快捷键照样管用。 */
function keepFocus(): void { if (props.editable) editor.view.focus(); else (editor.view.dom.closest('[tabindex="-1"]') as HTMLElement | null)?.focus({ preventScroll: true }) }
function showUnit(n: number): void {
  const tr = units[n] && revealTr(editor.state, n, units[n]!)
  if (!tr) return
  shown.add(n); keepFocus(); editor.view.dispatch(tr); count()
}
function hideUnit(n: number): void {
  const r = hide(editor.state, n, units.length)
  if (!r) return
  const next = [...units]
  for (const x of r.units) next[x.n] = x.unit
  units = next; shown.delete(n); keepFocus(); editor.view.dispatch(r.tr); count()
}
const showAll = (): void => { for (const h of holesIn(editor.state.doc)) showUnit(h.n) }
const hideAll = (): void => { for (const n of [...shown]) hideUnit(n) }
/** 查看时再点一下露着的，盖回去；点里面的药丸、名字、按钮，拖着选字，都不算。 */
function clicked(e: MouseEvent): void {
  const t = e.target as HTMLElement, c = t.closest<HTMLElement>('[data-cover]')
  if (props.editable || !c || t.closest('.nw-pill, .nw-card, button, a, input') || !editor.state.selection.empty) return
  hideUnit(Number(c.dataset.cover))
}
watch(() => props.covered, async () => { await flush(); for (const t of tables.values()) t.session.close(); replace(props.entries) })
/** 掷中的、抽过的、掷钮点不点得动变了：让编辑器重画那几处。 */
watch(() => JSON.stringify([...tables.values()].map((t) => [!!t.ref, lookOfTable(t)])), () => { if (!editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(rollKey, true).setMeta('addToHistory', false)) })

/** 同一段里，这颗前面、后面的药丸（近的在前）。 */
function nearOf(pos: number): { before: string[]; after: string[] } {
  const $p = editor.state.doc.resolve(pos), before: string[] = [], after: string[] = []
  $p.parent.forEach((n, off) => { if (n.type.name !== 'pill') return; const at = $p.start() + off; if (at < pos) before.unshift(String(n.attrs.raw)); else if (at > pos) after.push(String(n.attrs.raw)) })
  return { before, after }
}
/** 整篇认一遍骰式和检定。交回认出几处。 */
function recognize(): number { const r = findAll(editor.state, props.spec); if (r) editor.view.dispatch(r.tr); return r?.count ?? 0 }
const pickedNode = (): { pos: number; node: PMNode } | null => { const s = editor.state.selection; return s instanceof NodeSelection ? { pos: s.from, node: s.node } : null }

onMounted(() => { document.addEventListener('visibilitychange', hidden); window.addEventListener('pagehide', leaving) })
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', leaving)
  clearTimeout(timer); if (frame) cancelAnimationFrame(frame)
  flushNow(); editor.destroy()
})
defineExpose({ outline, covers, showAll, hideAll, nearOf, recognize, dropAt, editor, snap, blank, ask, root, flush, flushNow, replace, anchor, topOf, focusAt, focusStart, reveal, pickedNode, isDirty: () => dirty })
</script>

<template>
  <div ref="root" class="nw-body" :data-mode="editable ? 'edit' : 'view'" data-testid="note-body" @click="clicked" @dblclick="emit('dblclick', $event)">
    <EditorContent :editor="editor" />
    <Teleport v-for="[id, t] in dtables" :key="`d${id}`" :to="t.el"><NoteTableBlock :data="t.data" :editing="editable" :zoomable="zoomable" @zoom="zoomTable(id)" @save="(d) => saveTable(id, d)" @remove="dropTable(id)" @open="(r, n) => emit('row', r, n)" /></Teleport>
    <Teleport v-for="[id, r] in raws" :key="`r${id}`" :to="r.el"><NoteRawBlock :data="r.data" :text="r.text" /></Teleport>
    <Teleport v-for="[id, c] in cards" :key="id" :to="c.el"><NoteCard :data="c.data" :spec="spec" :look="look" :image="image" @open="(raw) => emit('card', raw)" /></Teleport>
    <template v-for="[id, t] in tables" :key="`t${id}`">
      <Teleport v-if="t.ref && !editable" :to="t.slot">
        <TableBar :table-ref="t.ref" />
        <RollResults :session="t.session" @see="(row) => seeRow(t, row)">
          <template #cell="{ cell }"><NoteBody :entries="cellEntries(cell)" :covered="covered" :look="look" :image="image" :spec="spec" :note="note" @pill="(h) => emit('pill', { ...h, pos: 0 })" @card="(raw) => emit('card', raw)" @row="(r, n) => emit('row', r, n)" /></template>
        </RollResults>
      </Teleport>
    </template>
    <slot />
  </div>
</template>
