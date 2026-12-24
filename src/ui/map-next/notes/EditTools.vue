<script setup lang="ts">
// 编辑时跟着正文走的几样（稿 §5.4.3～§5.4.5）：左边的 ＋ ⠿、选字浮条、打 / 和 @ 出来的单子、药丸的小窗。只在能改的时候挂上。
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import { NodeSelection, TextSelection } from '@tiptap/pm/state'
import { linkPill, pillTarget } from '../../../core/map/note-doc'
import { blankPill, type PillModel, type PillOut } from '../../../core/map/note-pill-edit'
import type { SystemNotesSpec } from '../../../rules/system-modules'
import type { Snap } from './NoteBody.vue'
import BlockHandle from './BlockHandle.vue'
import CiteMenu from './CiteMenu.vue'
import ImageBar from './ImageBar.vue'
import InsertMenu from './InsertMenu.vue'
import MarkBar from './MarkBar.vue'
import PillPopover from './PillPopover.vue'
import Pop from './Pop.vue'
import { insertItems, type InsertHooks, type InsertItem, type PillId, type ToolHooks } from './insert-items'
import type { Ask } from './suggest'

const props = defineProps<{ editor: Editor; snap: Snap; root: HTMLElement; ask: Ask | null; hooks: InsertHooks; touch?: boolean; spec: SystemNotesSpec | null; /** 一颗名字药丸指着什么。 */ about: (raw: string, text: string | null) => { name: string; kind: string; icon: string; why?: string } | null; /** 新建一篇叫这个名字的笔记，交回它的标签。 */ newNote: (name: string) => Promise<string> }>()
const emit = defineEmits<{ /** 小窗里点 [掷]、[打开]：等于查看时点它。 */ go: [raw: string, text: string | null, e: MouseEvent, pos: number] }>()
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
const pillAt = (pos: number) => { const n = props.editor.state.doc.nodeAt(pos); return n?.type.name === 'pill' ? n : null }
const quiet = (tr: typeof props.editor.state.tr): typeof tr => tr.setMeta('addToHistory', false)
function openPill(pos: number, blank: PillModel | null = null): void {
  if (form.value) shut(false)
  const n = pillAt(pos)
  if (!n) return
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
const tools: ToolHooks = { ...props.hooks, addPill: (id: PillId) => { const b = blankPill(id); addBlank(b.raw, b.model) }, addUrl: () => addBlank('{@link 网址|https://}', { kind: 'link', text: '', to: '' }) }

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
async function putNew(name: string, a: Ask | null): Promise<void> { const raw = await props.newNote(name); if (raw) put(raw, a && props.editor.state.doc.textBetween(a.range.from, a.range.to) === `@${a.query}` ? a : null) }

defineExpose({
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
const nodeRect = (pos: number) => (): DOMRect | null => (props.editor.view.nodeDOM(pos) as HTMLElement | null)?.getBoundingClientRect?.() ?? null
const down = (): void => { held.value = true }, up = (): void => { held.value = false }
const onFocus = (): void => { focused.value = true }, onBlur = (): void => { focused.value = false }
onMounted(() => { props.root.addEventListener('pointerdown', down); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true); props.root.addEventListener('keydown', keys, true); props.editor.on('focus', onFocus); props.editor.on('blur', onBlur) })
onBeforeUnmount(() => { if (form.value) shut(false); props.root.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); props.root.removeEventListener('keydown', keys, true); props.editor.off('focus', onFocus); props.editor.off('blur', onBlur) })
</script>

<template>
  <BlockHandle v-if="!touch" :editor="editor" :snap="snap" :root="root" @add="opened = $event" />
  <Pop v-if="opened || slash" label="加东西" :at="opened ?? slash!.at" @close="opened = null"><InsertMenu ref="menu" :editor="editor" :items="items" :query="opened ? '' : slash!.query" @pick="pick" @none="none = slash?.query ?? null" /></Pop>
  <Pop v-if="image" :key="image.pos" label="这张图" role="toolbar" side="above" loose :at="nodeRect(image.pos)" :within="() => root.getBoundingClientRect()"><ImageBar :editor="editor" :pos="image.pos" :data="image.data" @view="hooks.viewImage" @keep="hooks.keepImage" @swap="(p) => hooks.pickImage(p)" /></Pop>
  <Pop v-if="bubble" label="选中的字" role="toolbar" side="above" align="center" loose :at="rect" :within="() => root.getBoundingClientRect()"><div class="nw-bubble" data-testid="note-bubble"><MarkBar :editor="editor" :snap="snap" short @cite="openCite" /></div></Pop>
  <Pop v-if="at" label="连到" :at="at.at"><CiteMenu ref="citeMenu" :query="at.query" @pick="(raw) => put(raw, at)" @create="(n) => putNew(n, at)" /></Pop>
  <Pop v-if="cite" label="连到" role="dialog" :at="caret" @close="cite = null"><CiteMenu @pick="(raw) => put(raw, null)" @create="(n) => putNew(n, null)" /></Pop>
  <Pop v-if="form && formOf" :key="form.pos" label="这颗药丸" role="dialog" :at="nodeRect(form.pos)" :within="() => root.getBoundingClientRect()" @close="shut()"><PillPopover :raw="formOf.raw" :text="formOf.text" :blank="form.blank" :spec="spec" :about="about(formOf.raw, formOf.text)" @change="change" @go="go" @drop="drop" @done="shut()" /></Pop>
</template>
