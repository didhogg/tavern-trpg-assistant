<script setup lang="ts">
// 编辑时跟着正文走的几样（稿 §5.4.3～§5.4.5）：左边的 ＋ ⠿、选字浮条、打 / 和 @ 出来的单子、药丸的小窗。只在能改的时候挂上。
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import { NodeSelection, TextSelection } from '@tiptap/pm/state'
import { linkPill, pillTarget } from '../../../core/map/note-doc'
import { blankPill, type PillModel, type PillOut } from '../../../core/map/note-pill-edit'
import type { SystemNotesSpec } from '../../../rules/system-modules'
import type { Snap } from './NoteBody.vue'
import BlockHandle from './BlockHandle.vue'
import CardBar from './CardBar.vue'
import CiteMenu from './CiteMenu.vue'
import TableTools from './table/TableTools.vue'
import { cardable, toCard, toName } from './use-cards'
import { lookOfCard, withLook } from '../../../core/map/note-card'
import { pillText } from '../../../core/map/note-pill'
import ImageBar from './ImageBar.vue'
import InsertMenu from './InsertMenu.vue'
import MarkBar from './MarkBar.vue'
import PillPopover from './PillPopover.vue'
import Pop from './Pop.vue'
import { useModalStore } from '../../../stores/modal'
import TablePickDialog from '../table/TablePickDialog.vue'
import { openAddMap } from '../add-map'
import type { TableKey } from '../table/model'
import { putBlock } from './commands'
import { insertItems, type InsertHooks, type InsertItem, type PillId, type ToolHooks } from './insert-items'
import { seekOf } from './ref-insert'
import type { Ask } from './suggest'
import { useInsert } from './use-insert'

const props = defineProps<{ editor: Editor; snap: Snap; root: HTMLElement; ask: Ask | null; hooks: InsertHooks; touch?: boolean; /** 笔记窗口在最上面：上面又开了别的页时，浮着的几条都收起来。 */ front: boolean; spec: SystemNotesSpec | null; /** 一颗名字药丸指着什么。 */ about: (raw: string, text: string | null) => { name: string; kind: string; icon: string; why?: string } | null; /** 新建一篇叫这个名字的笔记，交回它的标签。 */ newNote: (name: string) => Promise<string> }>()
const emit = defineEmits<{ /** 小窗里点 [掷]、[打开]：等于查看时点它。 */ go: [raw: string, text: string | null, e: MouseEvent, pos: number]; /** 点卡片上的 [打开]。 */ card: [raw: string]; fail: [why: string] }>()
const items = computed(() => insertItems(props.spec))

// ───── 打 / 出来的单子，和左边的 ＋、工具条的 ＋插入 叫出来的是同一张 ─────
const opened = shallowRef<(() => DOMRect | null) | null>(null)
const menu = ref<InstanceType<typeof InsertMenu> | null>(null)
/** 一个都对不上：单子自己收掉，打的字留着。 */
const none = ref<string | null>(null)
watch(() => props.ask?.range.from, () => { none.value = null })
const slash = computed(() => (props.ask?.char === '/' && none.value !== props.ask.query ? props.ask : null))
function pick(i: InsertItem): void {
  const a = slash.value
  opened.value = null
  if (a) props.editor.view.dispatch(props.editor.state.tr.delete(a.range.from, a.range.to))
  props.editor.view.focus()
  i.run(props.editor, tools)
}
function open(at: () => DOMRect | null): void { opened.value = opened.value ? null : at }

// ───── 药丸的小窗：改的几下合成一步撤销；从单子里加的，没填就关掉等于没加 ─────
interface Editing { pos: number; /** 打开时是什么样；null = 刚加的。 */ before: { raw: string; text: string | null } | null; blank: PillModel | null; changed: boolean }
const form = shallowRef<Editing | null>(null)
/** 手机上点一颗，先只换工具条；点了工具条上的那几格才开小窗。 */
const sheet = ref(false)
const barRect = (): DOMRect | null => props.root.closest('.nw')?.querySelector('.nw-phonebar')?.getBoundingClientRect() ?? null
const pillAt = (pos: number) => { const n = props.editor.state.doc.nodeAt(pos); return n?.type.name === 'pill' ? n : null }
const quiet = (tr: typeof props.editor.state.tr): typeof tr => tr.setMeta('addToHistory', false)
function openPill(pos: number, blank: PillModel | null = null): void {
  if (form.value) shut(false)
  const n = pillAt(pos)
  if (!n) return
  sheet.value = !!blank
  form.value = { pos, before: blank ? null : { raw: String(n.attrs.raw), text: n.attrs.text as string | null }, blank, changed: false }
}
function change(out: PillOut): void {
  const f = form.value, n = f && pillAt(f.pos)
  if (!f || !n) return
  props.editor.view.dispatch(quiet(props.editor.state.tr.setNodeMarkup(f.pos, null, { raw: out.raw, text: out.text }, n.marks)))
  form.value = { ...f, changed: true }
}
/** 收起：先悄悄放回打开时的样子，再一口气换成现在的，↶ 按一次就回去。 */
function shut(focus = true): void {
  const f = form.value, view = props.editor.view, n = f && pillAt(f.pos)
  form.value = null
  if (!f || !n) return
  if (f.changed || !f.before) {
    const tr = props.editor.state.tr
    view.dispatch(quiet(f.before ? tr.setNodeMarkup(f.pos, null, f.before, n.marks) : tr.delete(f.pos, f.pos + 1)))
    if (f.changed) view.dispatch(closeHistory(f.before ? props.editor.state.tr.setNodeMarkup(f.pos, null, n.attrs, n.marks) : props.editor.state.tr.insert(f.pos, n)))
  }
  if (!focus) return
  const doc = props.editor.state.doc
  view.dispatch(props.editor.state.tr.setSelection(TextSelection.create(doc, Math.min(f.pos + (pillAt(f.pos) ? 1 : 0), doc.content.size))))
  view.focus()
}
function drop(): void { const f = form.value; if (!f) return; if (f.before && f.changed) shut(false); form.value = null; const view = props.editor.view, tr = props.editor.state.tr.delete(f.pos, f.pos + 1); view.dispatch(f.before ? closeHistory(tr) : quiet(tr)); view.focus() }
function go(e: MouseEvent): void { const f = form.value, n = f && pillAt(f.pos); if (!f || !n) return; const a = { raw: String(n.attrs.raw), text: n.attrs.text as string | null }; shut(false); emit('go', a.raw, a.text, e, f.pos) }
const formOf = computed(() => { void props.snap; const f = form.value, n = f && pillAt(f.pos); return n ? { raw: String(n.attrs.raw), text: n.attrs.text as string | null } : null })
/** 先放一颗样子，小窗里的几格空着。 */
function addBlank(raw: string, model: PillModel): void {
  const { state, view } = props.editor, $p = state.selection.$to, pos = $p.pos
  view.dispatch(quiet(state.tr.insert(pos, state.schema.nodes.pill!.create({ raw, text: null }, null, state.storedMarks ?? $p.marks()))))
  openPill(pos, model)
}
const refs = useInsert({ editor: () => props.editor, spec: () => props.spec })
/** 挑一张资料表，插在光标这里。 */
function pickTable(): void {
  useModalStore().open({ key: 'table-pick', title: '插入资料表', component: markRaw(TablePickDialog), variant: 'dialog', width: 420, height: 460, props: { importFile: () => openAddMap({ tab: 'import' }), pick: (t: TableKey) => {
    const e = props.editor
    if (e.isDestroyed) return
    putBlock(e.state, (tr) => e.view.dispatch(tr), e.schema.nodes.dataTable!.create({ data: { type: 'trpgTable', source: t.source, item: t.item } }))
  } } })
}
const tools: ToolHooks = { ...props.hooks, addPill: (id: PillId) => { const b = blankPill(id); addBlank(b.raw, b.model) }, addUrl: () => addBlank('{@link 网址|https://}', { kind: 'link', text: '', to: '' }), pickRef: (where) => refs.insert(where), pickTable }

// ───── 引用的样子：名字 ⇄ 卡片、整张 ─────
const bad = (e: unknown): void => emit('fail', e instanceof Error ? e.message : String(e))
/** 这一行只有这颗名字就原地变；夹在句子里的，名字留着，卡片放到这一段下面。 */
async function nameToCard(look: 'card' | 'full'): Promise<void> {
  const f = form.value, n = f && pillAt(f.pos)
  if (!f || !n) return
  const raw = String(n.attrs.raw), shown = pillText(raw, n.attrs.text as string | null)
  shut(false)
  try {
    const data = await toCard(raw, shown, look), { state, view } = props.editor, $p = state.doc.resolve(f.pos), node = state.schema.nodes.card!.create({ data })
    if (String(state.doc.nodeAt(f.pos)?.attrs.raw) !== raw) return
    const alone = $p.parent.type.name === 'paragraph' && $p.parent.textContent.trim() === '' && $p.parent.childCount <= 2 && $p.node(-1).canReplaceWith($p.index(-1), $p.indexAfter(-1), node.type)
    const d = alone ? $p.depth : (() => { for (let i = $p.depth; i > 0; i--) if ($p.node(i - 1).canReplaceWith($p.indexAfter(i - 1), $p.indexAfter(i - 1), node.type)) return i; return 0 })()
    if (!d) { bad('这里放不下卡片，换个地方'); return }
    const at = alone ? $p.before(d) : $p.after(d), tr = closeHistory(alone ? state.tr.replaceWith(at, $p.after(d), node) : state.tr.insert(at, node))
    if (!tr.doc.resolve(at + 1).nodeAfter) tr.insert(at + 1, state.schema.nodes.paragraph!.create())
    view.dispatch(tr.setSelection(TextSelection.near(tr.doc.resolve(at + 1)))); view.focus()
    await nextTick() // 里面画好了再选中它：空着的时候浏览器会把选区挪走
    view.dispatch(props.editor.state.tr.setSelection(NodeSelection.create(props.editor.state.doc, at)))
    reveal(at)
  } catch (e) { bad(e) }
}
/** 换了样子以后下半截在窗口外面：滚到让它的顶上露出来。资料要等一会儿才画好，这几秒里长高了再对一次；人自己滚了就不管。 */
function reveal(pos: number): void {
  const dom = props.editor.view.nodeDOM(pos) as HTMLElement | null, box = props.root.closest<HTMLElement>('.nw-scroll')
  if (!dom || !box) return
  const fit = (): void => { const r = dom.getBoundingClientRect(), b = box.getBoundingClientRect(); if (r.bottom > b.bottom - 8 || r.top < b.top + 44) box.scrollTop += r.top - b.top - 48 }
  const ro = new ResizeObserver(fit), stop = (): void => { ro.disconnect(); clearTimeout(timer); for (const k of ['wheel', 'pointerdown', 'keydown']) window.removeEventListener(k, stop, true) }, timer = setTimeout(stop, 4000)
  ro.observe(dom)
  for (const k of ['wheel', 'pointerdown', 'keydown']) window.addEventListener(k, stop, true)
}
const card = computed(() => { void props.snap; const s = props.editor.state.selection; return s instanceof NodeSelection && s.node.type.name === 'card' && !held.value ? { pos: s.from, data: s.node.attrs.data as Record<string, unknown> } : null })
async function setLook(l: 'name' | 'card' | 'full'): Promise<void> {
  const c = card.value
  if (!c) return
  try {
    if (l !== 'name') { const tr = closeHistory(props.editor.state.tr.setNodeAttribute(c.pos, 'data', withLook(c.data, l))); props.editor.view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, c.pos))); reveal(c.pos); return }
    const a = await toName(c.data), { state, view } = props.editor
    if (state.doc.nodeAt(c.pos)?.type.name !== 'card') return
    const tr = closeHistory(state.tr.replaceWith(c.pos, c.pos + 1, state.schema.nodes.paragraph!.create(null, state.schema.nodes.pill!.create(a))))
    view.dispatch(tr.setSelection(TextSelection.create(tr.doc, c.pos + 2))); view.focus()
  } catch (e) { bad(e) }
}
const openCard = (): void => { const c = card.value; if (c) void toName(c.data).then((a) => emit('card', a.raw), bad) }
function dropCard(): void { const c = card.value; if (!c) return; props.editor.view.dispatch(props.editor.state.tr.delete(c.pos, c.pos + 1)); props.editor.view.focus() }

// ───── @ 引用：打 @ 出来的，和工具条、浮条上按出来的 ─────
const cite = shallowRef<{ from: number; to: number } | null>(null)
const citeMenu = ref<InstanceType<typeof CiteMenu> | null>(null)
const at = computed(() => (props.ask?.char === '@' ? props.ask : null))
function openCite(): void { if (cite.value) { cite.value = null; return } const { from, to } = props.editor.state.selection; cite.value = { from, to } }
/** 选中了几个字：字还在，连到选的那个；没选中：放一颗写着名字的。 */
function put(raw: string, a: Ask | null): void {
  const { state, view } = props.editor, span = a ? a.range : cite.value ?? { from: state.selection.from, to: state.selection.to }, $a = state.doc.resolve(span.from), $b = state.doc.resolve(span.to)
  const word = a || !$a.sameParent($b) ? '' : state.doc.textBetween(span.from, span.to).trim(), to = word ? pillTarget(raw) : null
  const node = state.schema.nodeFromJSON(to ? linkPill(word, to) : { type: 'pill', attrs: { raw, text: null } }).mark($a.marksAcross($b) ?? $a.marks())
  cite.value = null
  const tr = a || to ? state.tr.replaceWith(span.from, span.to, node) : state.tr.insert(span.to, node), end = (a || to ? span.from : span.to) + 1
  view.dispatch(closeHistory(tr).setSelection(TextSelection.create(tr.doc, end)).scrollIntoView())
  view.focus()
}
/** 不知道名字，去界面里翻：@ 后面打的几个字，挑好了才换掉，取消了还在。 */
function seek(where: 'library' | 'map', a: Ask | null): void { cite.value = null; refs.insert(where, a) }
function swapForm(): void { const f = form.value, n = f && pillAt(f.pos); if (!f || !n) return; const was = { raw: String(n.attrs.raw), text: n.attrs.text as string | null }, pos = f.pos; shut(false); refs.swapPill(pos, was, pillText(was.raw, was.text), props.about(was.raw, was.text)?.name ?? null) }
async function putNew(name: string, a: Ask | null): Promise<void> { const raw = await props.newNote(name); if (raw) put(raw, a && props.editor.state.doc.textBetween(a.range.from, a.range.to) === `@${a.query}` ? a : null) }

defineExpose({
  pill: formOf, openForm: (): void => { sheet.value = true }, shut, drop, goPill: go,
  open, openPill, openCite, items, run: (i: InsertItem) => i.run(props.editor, tools), /** 打 / 或 @ 叫出来的单子正开着。 */ asking: (): boolean => !!slash.value || !!at.value,
  key: (e: KeyboardEvent): boolean => e.key !== 'Escape' && (slash.value ? !!menu.value?.key(e) : !!at.value && !!citeMenu.value?.key(e)),
})
/** 单子开着、焦点还在正文里：方向键和回车归单子。 */
function keys(e: KeyboardEvent): void { if (opened.value && !e.isComposing && menu.value?.key(e)) { e.preventDefault(); e.stopPropagation() } else if (opened.value && e.key.length === 1 && !e.ctrlKey && !e.metaKey) opened.value = null }

// ───── 选字浮条：松手才出，拖着选的时候不出 ─────
const held = ref(false), focused = ref(props.editor.isFocused)
const bubble = computed(() => !props.touch && !held.value && focused.value && !form.value && props.snap.picked && props.editor.state.selection instanceof TextSelection && !opened.value && !props.ask)
function rect(): DOMRect | null {
  const { from, to } = props.editor.state.selection, view = props.editor.view
  if (from === to) return null
  const a = view.coordsAtPos(from), b = view.coordsAtPos(to, -1), one = Math.abs(a.top - b.top) < 4
  const top = Math.max(a.top, props.root.parentElement?.getBoundingClientRect().top ?? 0)
  return new DOMRect(one ? a.left : a.left, top, one ? Math.max(1, b.left - a.left) : 1, Math.max(1, b.bottom - top))
}
/** 光标（没选中字时）或选中的那几个字。 */
function caret(): DOMRect | null { const c = cite.value; if (!c) return null; const v = props.editor.view, a = v.coordsAtPos(c.from), b = v.coordsAtPos(c.to, -1); return new DOMRect(a.left, a.top, Math.abs(a.top - b.top) < 4 ? Math.max(1, b.left - a.left) : 1, b.bottom - a.top) }
/** 点中的一张图。 */
const image = computed(() => { void props.snap; const s = props.editor.state.selection; return s instanceof NodeSelection && s.node.type.name === 'image' && !held.value ? { pos: s.from, data: s.node.attrs.data as Record<string, unknown> } : null })
const nodeEl = (pos: number) => (): HTMLElement | null => props.editor.view.nodeDOM(pos) as HTMLElement | null
/** 看得见的那一块正文。 */
const shown = (): DOMRect | null => (props.root.closest('.nw-scroll') ?? props.root).getBoundingClientRect()
const nodeRect = (pos: number) => (): DOMRect | null => (props.editor.view.nodeDOM(pos) as HTMLElement | null)?.getBoundingClientRect?.() ?? null
const down = (e: PointerEvent): void => { held.value = true; if (props.touch && form.value && !(e.target as HTMLElement).closest('.nw-pill')) shut(false) }, up = (): void => { held.value = false }
const onFocus = (): void => { focused.value = true }, onBlur = (): void => { focused.value = false }
onMounted(() => { props.root.addEventListener('pointerdown', down); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true); props.root.addEventListener('keydown', keys, true); props.editor.on('focus', onFocus); props.editor.on('blur', onBlur) })
onBeforeUnmount(() => { if (form.value) shut(false); props.root.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); props.root.removeEventListener('keydown', keys, true); props.editor.off('focus', onFocus); props.editor.off('blur', onBlur) })
</script>

<template>
  <BlockHandle v-if="!touch" :editor="editor" :snap="snap" :root="root" @add="opened = $event" />
  <TableTools v-if="!touch" :editor="editor" :root="root" />
  <template v-if="front">
    <Pop v-if="opened || slash" label="加东西" :at="opened ?? slash!.at" @close="opened = null"><InsertMenu ref="menu" :editor="editor" :items="items" :query="opened ? '' : slash!.query" @pick="pick" @none="none = slash?.query ?? null" /></Pop>
    <Pop v-if="image" :key="image.pos" label="这张图" role="toolbar" side="above" loose :at="nodeRect(image.pos)" :follow="nodeEl(image.pos)" :within="shown"><ImageBar :editor="editor" :pos="image.pos" :data="image.data" @view="hooks.viewImage" @keep="hooks.keepImage" @swap="(p) => hooks.pickImage(p)" /></Pop>
    <Pop v-if="card" :key="`c${card.pos}`" label="这张卡片" role="toolbar" side="above" loose :at="nodeRect(card.pos)" :follow="nodeEl(card.pos)" :within="shown"><CardBar :look="lookOfCard(card.data)" data-testid="note-card-bar" swap @look="setLook" @open="openCard" @swap="card && refs.swapCard(card.pos, card.data)" @drop="dropCard" /></Pop>
    <Pop v-if="bubble" label="选中的字" role="toolbar" side="above" align="center" loose :at="rect" :within="shown"><div class="nw-bubble" data-testid="note-bubble"><MarkBar :editor="editor" :snap="snap" short @cite="openCite" /></div></Pop>
    <Pop v-if="at" label="连到" :at="at.at"><CiteMenu ref="citeMenu" :query="at.query" @pick="(raw) => put(raw, at)" @create="(n) => putNew(n, at)" @seek="(w) => seek(w, at)" /></Pop>
    <Pop v-if="cite" label="连到" role="dialog" :at="caret" @close="cite = null"><CiteMenu @pick="(raw) => put(raw, null)" @create="(n) => putNew(n, null)" @seek="(w) => seek(w, null)" /></Pop>
    <Pop v-if="form && formOf && (!touch || sheet)" :key="form.pos" label="这颗药丸" role="dialog" :at="touch ? barRect : nodeRect(form.pos)" :within="touch ? undefined : shown" @close="shut()"><PillPopover :raw="formOf.raw" :text="formOf.text" :blank="form.blank" :spec="spec" :about="about(formOf.raw, formOf.text)" :looks="cardable(formOf.raw)" :swap="!!seekOf(formOf.raw)" @swap="swapForm" @look="nameToCard" @change="change" @go="go" @drop="drop" @done="shut()" /></Pop>
  </template>
</template>
