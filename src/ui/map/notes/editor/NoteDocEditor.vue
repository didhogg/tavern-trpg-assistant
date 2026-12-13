<script setup lang="ts">
// 笔记写作框（UNIT 7 整改，骨架 §7.8.1 / §7.8.3 / §7.8.5）：窄栏 [✎] 和大窗 [⤢] 用同一个组件，阅读态也是它（editable = false）。
//   最常见的备忘录写法：回车分段，粗体 / 斜体，大标题 / 小标题，圆点列表；插进来的东西是药丸、渲染块、内联图，零裸露源码。
//   「/」开插入菜单、「@」开分类引用抽屉（窄栏也能用）；toolbar = 大窗的单行完整工具栏。
//   存档永远是 5etools 正文数组：打开时 entriesToDoc，停手 0.6 秒 / 离开时 docToEntries 交给外面存（core/map/note-doc.ts，无损）。
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, shallowRef, watch } from 'vue'
import { useAppStore } from '../../../../stores/app'
import { useCampaignStore } from '../../../../stores/campaign'
import { useLibViewStore } from '../../../../stores/libview'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import type { EditorView } from '@tiptap/pm/view'
import { NodeSelection } from '@tiptap/pm/state'
import { blockNodesOf, docToEntries, entriesToDoc, inlineNodesOf, type NoteDoc } from '../../../../core/map/note-doc'
import Icon from '../../../kit/Icon.vue'
import MoreMenu from '../../../kit/MoreMenu.vue'
import { reportError } from '../../actions'
import { pickRef } from '../actions'
import { noteBlocks, noteInserts, type NoteInsert, type NoteInsertCtx } from '../registry'
import { noteExtensions } from './extensions'
import { NOTE_EDITING } from './keys'
import NotePopover from './NotePopover.vue'

const props = defineProps<{ entries: unknown[]; editable: boolean; toolbar?: boolean; noteId: string; holder: string | null }>()
const emit = defineEmits<{ change: [entries: unknown[]] }>()
const editing = ref(props.editable)
provide(NOTE_EDITING, editing)
// 正文里嵌的库数值摘要块、库条目链接要知道本战役的库（同人物页：没读过就读一次）
const lib = useLibViewStore()
onMounted(() => { if (!lib.campaignLib || !lib.bound) void lib.load(useAppStore().svc(), useCampaignStore().owner?.ownerKey ?? null) })

let last = JSON.stringify(props.entries?.length ? props.entries : [''])
let timer: ReturnType<typeof setTimeout> | undefined
function flush(): void {
  clearTimeout(timer)
  const ed = editor.value
  if (!ed || ed.isDestroyed) return
  const next = docToEntries(ed.getJSON() as NoteDoc)
  const s = JSON.stringify(next)
  if (s === last) return
  last = s
  emit('change', next)
}
const editor = useEditor({
  extensions: noteExtensions(),
  // 基础样式放在插件自己的样式里（Shadow DOM），不往酒馆页面 <head> 注入
  injectCSS: false,
  content: entriesToDoc(props.entries),
  editable: props.editable,
  editorProps: {
    attributes: { class: 'map-doc', 'aria-label': '笔记正文', 'data-testid': 'note-doc' },
    // 「/」「@」：按键时拦（大多数输入走这里），输入法等直接打进字的走 handleTextInput 兜底
    handleKeyDown: (view, e) => {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || (e.key !== '/' && e.key !== '@')) return false
      if (!onTrigger(view, view.state.selection.from, e.key)) return false
      e.preventDefault()
      return true
    },
    handleTextInput: (view, from, _to, text) => onTrigger(view, from, text),
  },
  onUpdate: () => { clearTimeout(timer); timer = setTimeout(flush, 600) },
  onBlur: () => flush(),
})
onBeforeUnmount(flush)
// 别处（另一个窗口 / 撤销）改了：没在打字时跟上
watch(() => props.entries, (v) => {
  const s = JSON.stringify(v?.length ? v : [''])
  const ed = editor.value
  if (s === last || !ed || ed.isFocused) return
  last = s
  ed.commands.setContent(entriesToDoc(v), { emitUpdate: false })
})
watch(() => props.editable, (v) => { editing.value = v; editor.value?.setEditable(v, false); if (!v) flush() })

// ───── 往光标处插 ─────
function insert(text: string): void {
  const ed = editor.value
  if (!ed) return
  const nodes = inlineNodesOf(text)
  // 药丸后面空一格，接着打字不粘在一起
  const content = nodes.at(-1)?.type === 'tagPill' ? [...nodes, { type: 'text', text: ' ' }] : nodes
  put(content)
}
/**
 * 插进正文。选中的是整块 / 整枚药丸时插在它后面（不然会把选中的那块换掉）。
 * 等一帧再插：刚关掉的选择页（弹窗）在这一帧里还把底下标成不可聚焦，马上聚焦写作框浏览器会拒绝放光标。
 */
function put(content: unknown[]): void {
  void nextTick(() => requestAnimationFrame(() => {
    const ed = editor.value
    if (!ed || ed.isDestroyed) return
    // 先插（这时写作框没拿焦点，编辑器不去放浏览器光标），最后再聚焦
    const sel = ed.state.selection
    if (sel instanceof NodeSelection) ed.commands.insertContentAt(sel.to, content as never)
    else ed.commands.insertContent(content as never)
    // 块插在最后：后面补一个空段、光标放进去（接着能打字；光标不落在还没画完的块旁边）
    const d = ed.state.doc
    if (d.lastChild?.type.name === 'entryBlock') ed.chain().insertContentAt(d.content.size, { type: 'paragraph' }).setTextSelection(d.content.size + 1).run()
    ed.commands.focus()
  }))
}
function addBlocks(blocks: unknown[]): void { put(blockNodesOf(blocks)) }
const ctx: NoteInsertCtx = { insert, addBlocks, codeSet: 'cn', get noteId() { return props.noteId }, get holder() { return props.holder } }

// ───── 浮层：小气泡 / 「/」菜单 ─────
const pop = shallowRef<{ kind: 'slash' } | { kind: 'bubble'; it: NoteInsert } | null>(null)
const root = ref<HTMLElement | null>(null)
const popAt = shallowRef<{ left: number; top: number; height: number } | null>(null)
/** 屏幕上的位置 → 相对写作框左上角（锚点放在写作框里）。 */
function place(r: { left: number; top: number; bottom: number }): { left: number; top: number; height: number } | null {
  const box = root.value?.getBoundingClientRect()
  return box ? { left: r.left - box.left, top: r.top - box.top, height: r.bottom - r.top } : null
}
function caretAt(): { left: number; top: number; height: number } | null {
  const ed = editor.value
  return ed ? place(ed.view.coordsAtPos(ed.state.selection.from)) : null
}
function closePop(): void { pop.value = null; editor.value?.commands.focus() }
/** 开选择页（弹窗）前先放掉写作框的焦点：被盖住的写作框还拿着焦点时，一有更新编辑器就去放光标、浏览器拒绝（光标位置照样记着，插入时再聚焦）。 */
function release(): void { const ed = editor.value; if (ed && !ed.isDestroyed && ed.view.hasFocus()) (ed.view.dom as HTMLElement).blur() }
async function useInsert(it: NoteInsert, from?: HTMLElement): Promise<void> {
  if (it.bubble) { popAt.value = from ? place(from.getBoundingClientRect()) : caretAt(); pop.value = { kind: 'bubble', it }; return }
  pop.value = null
  release()
  try { await it.run?.(ctx) } catch (e) { reportError(e, `${it.label}没成功`) }
}
async function atRef(): Promise<void> {
  release()
  const a = await pickRef()
  if (!a) { void nextTick(() => requestAnimationFrame(() => { if (editor.value && !editor.value.isDestroyed) editor.value.commands.focus() })); return }
  if (a.kind === 'inline') insert(a.tag); else addBlocks([a.block])
}
/** 打「/」「@」（在一段开头或空格后）：不打进字里，换成插入菜单 / 引用抽屉。 */
function onTrigger(view: EditorView, from: number, text: string): boolean {
  if (text !== '/' && text !== '@') return false
  const $from = view.state.doc.resolve(from)
  const before = $from.parent.textBetween(Math.max(0, $from.parentOffset - 1), $from.parentOffset, undefined, '￼')
  if (before && !/\s/.test(before)) return false
  if (text === '@') { void atRef(); return true }
  popAt.value = caretAt()
  pop.value = { kind: 'slash' }
  return true
}
const slashItems = computed(() => [...noteInserts.value, ...noteBlocks.value])
function slashKey(e: KeyboardEvent): void {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
  const btns = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('button')]
  const i = btns.indexOf(document.activeElement as HTMLButtonElement)
  btns[(i + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length]?.focus()
  e.preventDefault()
}

// ───── 工具栏 ─────
const is = (name: string, attrs?: Record<string, unknown>) => !!editor.value?.isActive(name, attrs)
const FORMAT = [
  { id: 'bold', label: '粗体', icon: 'text-b', run: () => editor.value?.chain().focus().toggleBold().run(), on: () => is('bold') },
  { id: 'italic', label: '斜体', icon: 'text-italic', run: () => editor.value?.chain().focus().toggleItalic().run(), on: () => is('italic') },
  { id: 'h1', label: '大标题', icon: 'text-h-one', run: () => editor.value?.chain().focus().toggleHeading({ level: 1 }).run(), on: () => is('heading', { level: 1 }) },
  { id: 'h2', label: '小标题', icon: 'text-h-two', run: () => editor.value?.chain().focus().toggleHeading({ level: 2 }).run(), on: () => is('heading', { level: 2 }) },
  { id: 'list', label: '列表', icon: 'list-bullets', run: () => editor.value?.chain().focus().toggleBulletList().run(), on: () => is('bulletList') },
]
function onBlockMenu(k: string): void { const it = noteBlocks.value.find((b) => b.id === k); if (it) void useInsert(it) }
defineExpose({ flush, focus: () => editor.value?.commands.focus('end'), addBlocks, insert })
</script>

<template>
  <div ref="root" class="map-note-doc" :class="{ 'is-editing': editable }">
    <div v-if="toolbar && editable" class="map-note-doc__bar" role="toolbar" aria-label="格式与插入" data-testid="note-toolbar">
      <button v-for="f in FORMAT" :key="f.id" class="trpg-icon-btn" type="button" :aria-label="f.label" :title="f.label" :aria-pressed="f.on()" :data-testid="`note-fmt-${f.id}`" @mousedown.prevent @click="f.run()"><Icon :name="f.icon" :size="16" /></button>
      <span class="map-note-doc__sep" aria-hidden="true" />
      <button v-for="it in noteInserts" :key="it.id" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :data-testid="`note-insert-${it.id}`" @mousedown.prevent @click="useInsert(it, $event.currentTarget as HTMLElement)"><Icon :name="it.icon" :size="14" />{{ it.label }}</button>
      <template v-if="noteBlocks.length">
        <span class="map-note-doc__sep" aria-hidden="true" />
        <MoreMenu label="插入互动块" text="＋块" :items="noteBlocks.map((b) => ({ key: b.id, label: b.label, icon: b.icon }))" testid="note-insert-block" @select="onBlockMenu" />
      </template>
    </div>
    <EditorContent :editor="editor" class="map-note-doc__body" />
    <NotePopover :open="!!pop" :at="popAt" :label="pop?.kind === 'slash' ? '插入什么' : pop?.kind === 'bubble' ? pop.it.label : ''" @close="closePop">
      <div v-if="pop?.kind === 'slash'" class="map-note-slash" role="menu" aria-label="插入什么" data-testid="note-slash" @keydown="slashKey">
        <button v-for="it in slashItems" :key="it.id" role="menuitem" class="map-note-slash__item" type="button" @click="useInsert(it)"><Icon :name="it.icon" :size="15" />{{ it.label }}</button>
      </div>
      <div v-else-if="pop?.kind === 'bubble' && pop.it.bubble" class="map-note-bubble-wrap" data-testid="note-bubble">
        <component :is="pop.it.bubble" :ctx="ctx" @done="closePop" />
      </div>
    </NotePopover>
  </div>
</template>
