<script setup lang="ts">
// 一篇笔记的正文（稿 §5.4）：查看和编辑是同一个编辑器，只开关能不能改，所以切换时画面不动、撤销不断。窗口、右栏、图钉都放它。
//   存：停手 2 秒、切换、离开、关窗时写一次；没改过不写、也不说「保存中」；写之前把要存的自己读回来和屏幕上对一遍，对不上就不写（稿 §5.4.12）。
import { computed, onBeforeUnmount, onMounted, ref, shallowReactive, shallowRef, watch } from 'vue'
import { Editor, EditorContent } from '@tiptap/vue-3'
import { EditorState, NodeSelection, TextSelection } from '@tiptap/pm/state'
import type { Node as PMNode } from '@tiptap/pm/model'
import { Placeholder } from '@tiptap/extensions'
import { docToEntries, entriesToDoc, readsBack, type NoteDoc } from '../../../core/map/note-doc'
import { kindAt, secretAt, type Kind } from './commands'
import { NoteCaret } from './caret'
import { findAll, NotePills, type PillHooks } from './autopill'
import { NoteFind } from './find'
import { NoteKeys } from './keys'
import type { SystemNotesSpec } from '../../../rules/system-modules'
import { NoteAsk, type Ask } from './suggest'
import NoteCard from './NoteCard.vue'
import { NoteTableKeys } from './table/keys'
import { tableInfo } from './table/ops'
import { hitKey, NoteTableRoll } from './table/roll'
import TableResult from './table/TableResult.vue'
import { rollTable, type Rolled } from './table/use-roll'
import { posOfTable } from './table/view'
import { noteViews, type BodyHooks, type PillHit, type PillLook } from './views'

export interface Snap { kind: Kind; bold: boolean; italic: boolean; underline: boolean; strike: boolean; secret: boolean; undo: boolean; redo: boolean; empty: boolean; picked: boolean }
const props = withDefaults(defineProps<{
  entries: readonly unknown[]
  editable?: boolean
  /** 写进存档；写不进去抛错。不给 = 只能看。 */
  write?: (entries: unknown[], /** 页面要关了，不能等。 */ now?: boolean) => void | Promise<void>
  /** 查看时也能勾清单（有地方写才行）。 */
  checkable?: boolean
  look: (raw: string, text: string | null) => PillLook
  image: (src: string) => Promise<string | null>
  hint?: string
  /** 规则体系给笔记登记了什么（打什么字会变、药丸写什么名字）。 */
  spec?: SystemNotesSpec | null
  /** 别处粘来的网页文字 → 正文。 */
  html?: (html: string) => unknown[]
  /** 单子开着时，方向键和回车先问它收不收。 */
  askKey?: (e: KeyboardEvent) => boolean
}>(), { editable: false, checkable: false, spec: null })
const emit = defineEmits<{ state: [state: 'saved' | 'busy' | 'failed', why: string]; pill: [hit: PillHit]; /** 打开这一颗的小窗。 */ form: [pos: number]; image: [hit: { pos: number; el: HTMLElement; src: string; title: string }]; dblclick: [e: MouseEvent]; /** 点了卡片上的名字。 */ card: [raw: string]; fail: [why: string]; /** 粘进来、拖进来的图片。 */ files: [files: File[], pos: number] }>()

const root = ref<HTMLElement | null>(null)
const snap = shallowRef<Snap>({ kind: 'p', bold: false, italic: false, underline: false, strike: false, secret: false, undo: false, redo: false, empty: true, picked: false })
const blank = computed(() => snap.value.empty)
/** 正在打 / 或 @ 叫单子。 */
const ask = shallowRef<Ask | null>(null)

/** 正文里的卡片：放的地方归编辑器，里面归 NoteCard。 */
const cards = shallowReactive(new Map<number, { el: HTMLElement; data: Record<string, unknown> }>())
let cardSeq = 0
/** 掷出来的结果：写在各自那张表的上沿。 */
const tables = shallowReactive(new Map<number, { dom: HTMLElement; slot: HTMLElement; name: string; list: ReadonlyArray<Rolled & { from: string }> }>())
let tableSeq = 0
async function rollOne(dom: HTMLElement, on = false): Promise<void> {
  const id = [...tables].find(([, x]) => x.dom === dom)?.[0], pos = posOfTable(dom), node = pos === null ? null : editor.state.doc.nodeAt(pos), t = id === undefined ? null : tables.get(id)!
  if (id === undefined || !t || pos === null || !node) return
  const more = on ? t.list.at(-1)?.next : null, info = tableInfo(node)
  if (on ? !more : !info.roll) return
  let got: Rolled
  try { got = more ? await rollTable(more.table) : await rollTable(info.table, info.roll!) } catch (e) { emit('fail', e instanceof Error ? e.message : String(e)); return }
  tables.set(id, { ...t, name: String(info.table.caption ?? ''), list: more ? [...t.list, { ...got, from: more.name }] : [{ ...got, from: '' }] })
  if (!more) { const at = posOfTable(dom); if (at !== null) editor.view.dispatch(editor.state.tr.setMeta(hitKey, { pos: at, row: got.row }).setMeta('addToHistory', false)) }
}
function hushTable(id: number): void { const t = tables.get(id); if (!t) return; tables.set(id, { ...t, list: [] }); const at = posOfTable(t.dom); if (at !== null) editor.view.dispatch(editor.state.tr.setMeta(hitKey, { pos: at, row: null }).setMeta('addToHistory', false)) }
const paints = new Set<() => void>()
watch(() => props.look, () => paints.forEach((f) => f()))
const hooks: BodyHooks = {
  look: (raw, text) => props.look(raw, text), pill: (h) => emit('pill', h), watch: (f) => { paints.add(f); return () => paints.delete(f) },
  image: (src) => props.image(src), imageClick: (h) => emit('image', h),
  card(el, data) { const id = ++cardSeq; cards.set(id, { el, data }); return { update: (d) => { cards.set(id, { el, data: d }) }, remove: () => { cards.delete(id) } } },
  table(slot, dom) { const id = ++tableSeq; tables.set(id, { dom, slot, name: '', list: [] }); return () => { tables.delete(id) } },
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
const docOf = (entries: readonly unknown[]): object => entriesToDoc(entries as unknown[])
const editor = new Editor({
  editable: props.editable, injectCSS: false, content: docOf(opened) as never, extensions: [
    ...noteViews(hooks), NoteCaret, NoteKeys, NotePills(pills), NoteTableKeys, NoteTableRoll({ roll: (dom) => void rollOne(dom) }), NoteFind, NoteAsk({ show: (a) => { ask.value = a }, key: (e) => props.askKey?.(e) ?? false }),
    Placeholder.configure({ showOnlyCurrent: true, includeChildren: false, placeholder: ({ editor: e, node }) => (node.type.name !== 'paragraph' ? '' : e.state.doc.childCount === 1 ? props.hint ?? '写点什么，打 / 加东西，打 @ 连人物、地点、资料' : '打 / 加东西，打 @ 连人物、地点、资料') }),
  ],
  editorProps: { attributes: { class: 'nw-pm', role: 'textbox', 'aria-multiline': 'true', 'aria-label': '正文', spellcheck: 'false' }, handleDOMEvents: { mousedown: edgeClick },
    handlePaste: (view, e) => pics(e.clipboardData, view.state.selection.from, !!e.clipboardData?.types.includes('text/html')),
    handleDrop: (view, e, _slice, moved) => !moved && pics(e.dataTransfer, view.posAtCoords({ left: e.clientX, top: e.clientY })?.pos ?? view.state.selection.from, false),
  },
  onUpdate: () => { dirty = true; schedule() },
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
function refresh(): void {
  frame = 0
  if (editor.isDestroyed) return
  const s = editor.state, has = (m: string): boolean => editor.isActive(m)
  const first = s.doc.firstChild
  snap.value = { kind: kindAt(s), bold: has('bold'), italic: has('italic'), underline: has('underline'), strike: has('strike'), secret: secretAt(s) !== null, undo: editor.can().undo(), redo: editor.can().redo(), empty: s.doc.childCount === 1 && first!.type.name === 'paragraph' && !first!.content.size, picked: !s.selection.empty }
}
refresh()

// ───── 存 ─────
function schedule(): void { clearTimeout(timer); timer = setTimeout(() => void flush(), 2000) }
/** 要存的正文；没改过 = null；自己读回来对不上 = 抛错。 */
function pending(): unknown[] | null {
  if (!dirty) return null
  const doc = editor.getJSON() as unknown as NoteDoc, next = docToEntries(doc, opened as unknown[])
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
watch(() => props.editable, (on) => { editor.setEditable(on, false); if (on) editor.view.dispatch(editor.state.tr) // 让最后那行空的补上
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
function reveal(needle: string): boolean {
  const hit = [...(root.value?.querySelectorAll<HTMLElement>('.nw-pill') ?? [])].find((x) => (x.dataset.raw ?? '').includes(needle))
  if (!hit) return false
  hit.scrollIntoView({ block: 'center' }); hit.classList.add('is-flash'); setTimeout(() => hit.classList.remove('is-flash'), 1800)
  return true
}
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
defineExpose({ nearOf, recognize, dropAt, editor, snap, blank, ask, root, flush, flushNow, replace, anchor, topOf, focusAt, focusStart, reveal, pickedNode, isDirty: () => dirty })
</script>

<template>
  <div ref="root" class="nw-body" :data-mode="editable ? 'edit' : 'view'" data-testid="note-body" @dblclick="emit('dblclick', $event)">
    <EditorContent :editor="editor" />
    <Teleport v-for="[id, c] in cards" :key="id" :to="c.el"><NoteCard :data="c.data" :spec="spec" :look="look" :image="image" @open="(raw) => emit('card', raw)" /></Teleport>
    <template v-for="[id, t] in tables" :key="`t${id}`"><Teleport v-if="t.list.length" :to="t.slot"><TableResult :name="t.name" :list="t.list" @again="rollOne(t.dom)" @next="rollOne(t.dom, true)" @close="hushTable(id)" /></Teleport></template>
    <slot />
  </div>
</template>
