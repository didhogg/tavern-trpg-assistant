<script setup lang="ts">
// 一页笔记正文的编辑（UNIT 7，骨架 §7.8.1 零代码 5etools 快捷编辑器；执行文档 §2 ④）：
//   整机用【库】的正文编辑：每段 EntryBlock（文字框 / 小标题段 / 列表 / 表格），加段走作者转换器（custom.markdownBlocks），粘贴转正文、[</>] JSON 框都是库现成的。
//   顶上插入栏按登记表画（registry.ts：骰式 / 检定 / 骰表 / @引用）；文字框里打「/」开插入菜单、打「@」开引用搜索。
//   打字自动存（停手 0.8 秒；离开页面马上存），不锁（驾驶员 12-13）。存的是 5etools 正文数组，写进页 flags.entries。
import { computed, onBeforeUnmount, provide, ref, shallowRef, watch } from 'vue'
import { useAppStore } from '../../../stores/app'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import EntryBlock from '../../libview/EntryBlock.vue'
import JsonBox from '../../libview/JsonBox.vue'
import { CODESET_KEY, NEW_BLOCKS, openEntriesPaste } from '../../libview/entry-blocks'
import { reportError } from '../actions'
import { pickRef } from './actions'
import { noteInserts, type NoteInsert, type NoteInsertCtx } from './registry'

const props = defineProps<{ noteId: string; pageId: string; entries: unknown[]; codeSet: string }>()
const emit = defineEmits<{ done: [] }>()
const app = useAppStore()
const map = useMapStore()
provide(CODESET_KEY, computed(() => props.codeSet))

const draft = shallowRef<unknown[]>(props.entries.length ? structuredClone(props.entries) : [''])
let dirty = false
let timer: ReturnType<typeof setTimeout> | undefined
function save(): void {
  clearTimeout(timer)
  if (!dirty || map.readOnly) return
  dirty = false
  try { map.setNotePage(props.noteId, props.pageId, draft.value) } catch (e) { reportError(e, '笔记没存上') }
}
function change(next: unknown[]): void {
  draft.value = next
  dirty = true
  clearTimeout(timer)
  timer = setTimeout(save, 800)
}
onBeforeUnmount(save)
// 别处（另一个窗口 / 撤销）改了这一页：没在打字时跟上
watch(() => props.entries, (v) => { if (!dirty) draft.value = v.length ? structuredClone(v) : [''] })

const setAt = (i: number, v: unknown) => { const next = [...draft.value]; next[i] = v; change(next) }
const removeAt = (i: number) => { const next = draft.value.filter((_, j) => j !== i); change(next.length ? next : ['']) }
const adding = ref(false)
const addError = ref<string | null>(null)
async function addBlock(md: string): Promise<void> {
  adding.value = true
  addError.value = null
  try {
    const blocks = await app.svc().backend.library.custom.markdownBlocks(props.codeSet, md)
    if (!blocks.length) throw new Error('没有生成正文，请再试一次。')
    addBlocks(blocks)
  } catch (e) { addError.value = e instanceof Error ? e.message : String(e) } finally { adding.value = false }
}
function addBlocks(blocks: unknown[]): void {
  const base = draft.value.length === 1 && draft.value[0] === '' ? [] : draft.value
  change([...base, ...blocks])
}
async function paste(): Promise<void> {
  const blocks = await openEntriesPaste(props.codeSet)
  if (blocks?.length) addBlocks(blocks)
}

// ───── 往光标处插字：记住最后一个文字框和光标，插完照常发 input（EntryBlock 自己交出新值） ─────
let caret: { el: HTMLTextAreaElement | HTMLInputElement; start: number; end: number } | null = null
const isBox = (t: EventTarget | null): t is HTMLTextAreaElement | HTMLInputElement => t instanceof HTMLTextAreaElement || (t instanceof HTMLInputElement && t.type === 'text')
/** 只记正文里的框（插入栏的气泡、源码框里的输入不算）。 */
function remember(e: Event): void { const t = e.target; if (isBox(t) && t.closest('.map-note-editor__block')) caret = { el: t, start: t.selectionStart ?? t.value.length, end: t.selectionEnd ?? t.value.length } }
function replaceRange(el: HTMLTextAreaElement | HTMLInputElement, start: number, end: number, text: string): void {
  el.value = el.value.slice(0, start) + text + el.value.slice(end)
  el.dispatchEvent(new Event('input', { bubbles: true }))
  const at = start + text.length
  requestAnimationFrame(() => { el.focus(); el.setSelectionRange(at, at); caret = { el, start: at, end: at } })
}
function insert(text: string): void {
  // 紧挨着前一个胶囊时空一格（不然显示时连成一串）
  if (caret && caret.el.isConnected) { const before = caret.el.value[caret.start - 1]; replaceRange(caret.el, caret.start, caret.end, before === '}' ? ` ${text}` : text); return }
  // 没点过任何文字框：加成新的一段
  const last = draft.value[draft.value.length - 1]
  if (typeof last === 'string') setAt(draft.value.length - 1, last ? `${last} ${text}` : text)
  else change([...draft.value, text])
}
const ctx: NoteInsertCtx = { insert, addBlocks, get codeSet() { return props.codeSet } }

const bubble = ref<NoteInsert | null>(null)
const slash = ref(false)
async function useInsert(it: NoteInsert): Promise<void> {
  slash.value = false
  if (it.bubble) { bubble.value = bubble.value?.id === it.id ? null : it; return }
  bubble.value = null
  try { await it.run?.(ctx) } catch (e) { reportError(e, `${it.label}没成功`) }
}
async function onInput(e: Event): Promise<void> {
  const t = e.target
  if (!isBox(t) || !t.closest('.map-note-editor__block') || !(e instanceof InputEvent) || e.inputType !== 'insertText') return
  const at = t.selectionStart ?? 0
  const ch = t.value[at - 1]
  const before = at >= 2 ? t.value[at - 2] : ''
  if (ch !== '/' && ch !== '@') return
  if (before && !/\s/.test(before)) return
  // 去掉打的那个字，换成插入菜单 / 引用搜索
  caret = { el: t, start: at - 1, end: at }
  if (ch === '/') { slashAt = { el: t, start: at - 1, end: at }; slash.value = true; return }
  const el = t
  const tag = await pickRef()
  if (tag && el.isConnected) replaceRange(el, at - 1, at, tag)
}
/** 打「/」时的位置（之后的 keyup 会改 caret，所以单独记）。 */
let slashAt: { el: HTMLTextAreaElement | HTMLInputElement; start: number; end: number } | null = null
function closeSlash(): void {
  slash.value = false
  if (slashAt?.el.isConnected) { const el = slashAt.el; requestAnimationFrame(() => el.focus()) }
  slashAt = null
}
function useSlash(it: NoteInsert): void {
  const c = slashAt
  slashAt = null
  if (c?.el.isConnected && c.el.value.slice(c.start, c.end) === '/') replaceRange(c.el, c.start, c.end, '')
  void useInsert(it)
}

// ───── [</>] 源码（库现成的 JSON 框）─────
const json = ref(false)
const jsonText = ref('')
const jsonError = ref<string | null>(null)
function openJson(): void { save(); jsonText.value = JSON.stringify(draft.value, null, 1); jsonError.value = null; json.value = true }
function applyJson(): void {
  try {
    const v = JSON.parse(jsonText.value) as unknown
    if (!Array.isArray(v)) throw new Error('正文要是一串段落（[ … ]）')
    change(v)
    save()
    json.value = false
  } catch (e) { jsonError.value = e instanceof Error ? e.message : String(e) }
}
defineExpose({ save })
</script>

<template>
  <div class="map-note-editor" data-testid="note-editor" @focusin="remember" @keyup="remember" @click="remember" @input.capture="onInput">
    <div class="map-note-editor__bar" role="toolbar" aria-label="插入">
      <button v-for="it in noteInserts" :key="it.id" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-pressed="bubble?.id === it.id" :data-testid="`note-insert-${it.id}`" @mousedown.prevent @click="useInsert(it)"><Icon :name="it.icon" :size="14" />{{ it.label }}</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet map-note-editor__src" type="button" :aria-pressed="json" title="源码（5etools 写法）" data-testid="note-source" @click="json ? (json = false) : openJson()">&lt;/&gt;</button>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="note-done" @click="save(); emit('done')">完成</button>
    </div>
    <div v-if="slash" class="map-note-editor__slash" role="menu" aria-label="插入什么" data-testid="note-slash" @keydown.esc.stop="closeSlash">
      <button v-for="it in noteInserts" :key="it.id" role="menuitem" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-autofocus @click="useSlash(it)"><Icon :name="it.icon" :size="14" />{{ it.label }}</button>
      <button class="trpg-icon-btn" type="button" aria-label="关掉插入菜单" @click="closeSlash">×</button>
    </div>
    <div v-if="bubble?.bubble" class="map-note-editor__bubble" data-testid="note-bubble">
      <component :is="bubble.bubble" :ctx="ctx" @done="bubble = null" />
    </div>
    <template v-if="json">
      <JsonBox v-model="jsonText" label="这一页正文的源码" />
      <p v-if="jsonError" class="trpg-field__err" role="alert">{{ jsonError }}</p>
      <div class="lib-inline"><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="note-source-apply" @click="applyJson">用这份源码</button><button class="trpg-btn trpg-btn--small" type="button" @click="json = false">不改了</button></div>
    </template>
    <template v-else>
      <div v-for="(b, i) in draft" :key="i" class="lib-edittext__item map-note-editor__block">
        <EntryBlock :value="b" :label="`第 ${i + 1} 段`" @update="setAt(i, $event)" @json="openJson" />
        <button v-if="draft.length > 1" class="trpg-icon-btn" type="button" :aria-label="`删除第 ${i + 1} 段`" @click="removeAt(i)"><Icon name="x" :size="14" /></button>
      </div>
      <p v-if="addError" class="trpg-field__err" role="alert">{{ addError }}</p>
      <div class="lib-inline" role="toolbar" aria-label="加一段">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="note-add-para" @click="change([...draft, ''])"><Icon name="plus" :size="14" />文字段</button>
        <button v-for="nb in NEW_BLOCKS" :key="nb.key" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="adding" @click="addBlock(nb.md)"><Icon :name="nb.icon" :size="14" />{{ nb.label }}</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="paste">粘贴文字转成正文</button>
      </div>
    </template>
  </div>
</template>
