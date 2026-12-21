<script setup lang="ts">
// 笔记正文编辑器（P8-5E E2，设计 E03.2 / E04）：官方 TipTap（@tiptap/vue-3）+ note-doc.ts 无损转换。
//   阅读态不可写；可写态输入停 0.5 秒合并成一次写入（flush() 立即写，切页 / 跳转 / 关闭前由父级调用）；打开再保存什么都没改不写。
//   `/`（行首）出插入菜单，`@` 搜链接；两个触发用不同的插件键，中文输入法组词期间不抢回车。
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import { docToEntries, entriesToDoc } from '../../../core/map/note-doc'
import { docToHtml, htmlToDoc, type HtmlDoc } from '../../../core/map/html-doc'
import { imageEntry } from '../../../core/map/ref-images'
import { noteExtensions, type PillState, type SuggestItem, type SuggestState } from './note-extensions'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'

/** 一个能插进正文的链接候选（笔记、人物、物品、地点、【库】条目…）：raw = 写进正文的 {@link 显示字|trpg:…} 原样。 */
export interface LinkCandidate { key: string; label: string; hint?: string; raw: string }
const props = defineProps<{
  modelValue: readonly unknown[]
  editable: boolean
  /** 阅读态也能勾清单（有写权才给；右栏预览、只读窗口不给）。 */
  canCheck?: boolean
  placeholder?: string
  /** 'html' = FVTT 导入页的 HTML 正文（html 给原文；认得的部分可改，认不出的原样带着，没改过的块一字不差写回）；默认 = 5etools 正文数组。 */
  format?: 'entries' | 'html'
  html?: string
  /** 药丸现在的样子（目标改名跟着变、没了变灰）；函数换了（目标现状变了）= 所有药丸重画。 */
  pillState?: (raw: string) => PillState
  /** 这个编辑器是给哪一页开的（笔记编号 + 页编号）：写入时原样带回，不看写入那一刻界面停在哪一页。 */
  scope?: string
  /** `@` 和斜杠菜单里的链接候选（按输入的字搜；父级已按视角过滤）。 */
  candidates?: (query: string) => LinkCandidate[]
  /** 斜杠菜单里额外的项（图片、附件、打开完整选择页…），由父级给。 */
  extra?: SuggestItem[]
  /** 图片：把本机文件存进存档图片库，交回 trpg-asset/… 编号（失败抛错）；不给 = 斜杠菜单没有「图片」。 */
  storeImage?: (file: File) => Promise<string>
  /** 正文里的图（trpg-asset/…）换成能显示的地址。 */
  resolveImage?: (src: string) => Promise<string | null>
}>()
const emit = defineEmits<{ 'update:modelValue': [entries: unknown[], scope: string]; 'update:html': [html: string, scope: string]; pill: [raw: string]; busy: [saving: boolean] }>()
const scopeAtMount = props.scope ?? ''

const menu = ref<SuggestState | null>(null)
const shown = shallowRef<string>('')
let timer: ReturnType<typeof setTimeout> | undefined
let composing = false

const repaint = new Set<() => void>()
watch(() => props.pillState, () => repaint.forEach((f) => f()))
const editor = useEditor({
  editable: props.editable,
  content: (props.format === 'html' ? htmlToDoc(props.html ?? '') : entriesToDoc(props.modelValue as unknown[])) as never,
  extensions: noteExtensions({
    pill: { click: (raw) => emit('pill', raw), state: (raw) => props.pillState?.(raw) ?? { icon: '' }, watch: (fn) => { repaint.add(fn); return () => repaint.delete(fn) } },
    ...(props.resolveImage ? { image: props.resolveImage } : {}),
    placeholder: props.placeholder ?? '直接打字；行首输入 / 插入标题、清单、表格…',
    checkInReadOnly: () => !!props.canCheck,
    suggest: {
      show: (s) => { menu.value = s },
      items: (char, query) => {
        const link = (props.candidates?.(query) ?? []).map((c): SuggestItem => ({ key: `l:${c.key}`, label: c.label, ...(c.hint ? { hint: c.hint } : {}), run: () => { editor.value?.chain().focus().insertContent({ type: 'tagPill', attrs: { raw: c.raw } }).insertContent(' ').run() } }))
        if (char === '@') return link
        const q = query.trim().toLowerCase()
        return [...blocks(), ...(props.extra ?? []), ...link].filter((i) => (!isHtml.value || (i as { html?: boolean }).html || i.key.startsWith('l:')) && (!q || i.label.toLowerCase().includes(q)))
      },
    },
  }),
  onUpdate: () => schedule(),
  onCreate: ({ editor: e }) => { shown.value = props.format === 'html' ? docToHtml(e.getJSON() as HtmlDoc) : JSON.stringify(docToEntries(e.getJSON() as never)) },
  editorProps: { handleDOMEvents: { compositionstart: () => { composing = true; return false }, compositionend: () => { composing = false; schedule(); return false } } },
})

/** 斜杠菜单 / 工具条「插入」里的块（标题、列表、清单、表格、秘密段、骰式）。html = 导入页（HTML 正文）里也能用。 */
function blocks(): Array<SuggestItem & { html?: boolean }> {
  const e = (): NonNullable<typeof editor.value> => editor.value!
  return [
    { key: 'h1', label: '大标题', html: true, run: () => e().chain().focus().setHeading({ level: 1 }).run() },
    { key: 'h2', label: '小标题', html: true, run: () => e().chain().focus().setHeading({ level: 2 }).run() },
    { key: 'ul', label: '圆点列表', html: true, run: () => e().chain().focus().toggleBulletList().run() },
    { key: 'task', label: '清单（可勾选）', run: () => e().chain().focus().toggleTaskList().run() },
    { key: 'table', label: '表格', hint: '第一行是表头', html: true, run: () => e().chain().focus().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run() },
    { key: 'secret', label: '秘密段', hint: '限知看不到', html: true, run: () => e().chain().focus().insertContent({ type: 'secret', content: [{ type: 'paragraph' }] }).run() },
  ]
}
const isHtml = computed(() => props.format === 'html')
/** 「＋ 插入」菜单：块 + 父级给的项（图片、附件、网页链接、链接到…、骰式、检定说明、随机表）。 */
const insertItems = computed<Array<SuggestItem & { html?: boolean }>>(() => [...blocks(), ...(props.extra ?? []).filter((x) => !x.key.startsWith('t:'))].filter((x) => !isHtml.value || (x as { html?: boolean }).html))
const insertMenu = computed<MenuItem[]>(() => insertItems.value.map((i) => ({ key: i.key, label: i.label, ...(i.hint ? { hint: i.hint } : {}) })))
function onInsert(key: string): void { insertItems.value.find((i) => i.key === key)?.run() }
const styleMenu: MenuItem[] = [{ key: 'p', label: '正文' }, { key: 'h1', label: '大标题' }, { key: 'h2', label: '小标题' }]
function onStyle(key: string): void { const c = editor.value?.chain().focus(); if (!c) return; if (key === 'p') c.setParagraph().run(); else c.setHeading({ level: key === 'h1' ? 1 : 2 }).run() }
const on = (name: string, attrs?: Record<string, unknown>): boolean => !!editor.value?.isActive(name, attrs)

function save(): void {
  clearTimeout(timer)
  const e = editor.value
  if (!e || !props.editable && !props.canCheck) return
  if (props.format === 'html') {
    const html = docToHtml(e.getJSON() as HtmlDoc)
    if (html === shown.value) return
    shown.value = html
    emit('update:html', html, scopeAtMount)
    return
  }
  const next = docToEntries(e.getJSON() as never)
  const text = JSON.stringify(next)
  if (text === shown.value) return
  shown.value = text
  emit('update:modelValue', next, scopeAtMount)
}
function schedule(): void { clearTimeout(timer); emit('busy', true); timer = setTimeout(() => { if (composing) { schedule(); return } save(); emit('busy', false) }, 500) }
/** 立即写（切页、跳转、关闭、搬页前）：把还没写的最后一次输入提交。 */
function flush(): void { if (timer !== undefined) { save(); emit('busy', false) } }
/** 在光标处放一个药丸 / 图片 / 一段字（插入菜单、链接选择页、素材选择器选好后调）。 */
function insertPill(raw: string): void { editor.value?.chain().focus().insertContent({ type: 'tagPill', attrs: { raw } }).insertContent(' ').run() }
/** 图片块后面跟一个空段落：光标落在新段落里，下一次插入不会把刚插的图片（被选中的块）换掉。 */
function insertImage(src: string, title?: string): void { editor.value?.chain().focus().insertContent([{ type: 'entryBlock', attrs: { data: imageEntry({ src, ...(title ? { title } : {}) }) } }, { type: 'paragraph' }]).run() }
function insertText(text: string): void { editor.value?.chain().focus().insertContent(text).run() }
defineExpose({ flush, focus: () => editor.value?.commands.focus(), insertPill, insertImage, insertText })

// 父级换了内容（切页 / 别处改了同一页）：编辑器里的和新的不一样才换，换的时候不触发写入
watch(() => props.html, (h) => {
  const e = editor.value
  if (!e || props.format !== 'html') return
  if ((h ?? '') === shown.value) return
  shown.value = h ?? ''
  e.commands.setContent(htmlToDoc(h ?? '') as never, { emitUpdate: false })
})
watch(() => props.modelValue, (v) => {
  const e = editor.value
  if (!e || props.format === 'html') return
  const text = JSON.stringify(v)
  if (text === shown.value) return
  shown.value = text
  e.commands.setContent(entriesToDoc(v as unknown[]) as never, { emitUpdate: false })
})
watch(() => props.editable, (on) => editor.value?.setEditable(on))
onBeforeUnmount(() => { flush(); editor.value?.destroy() })

const menuStyle = computed(() => {
  const r = menu.value?.rect
  return r ? { left: `${Math.round(r.left)}px`, top: `${Math.round(r.bottom + 4)}px` } : {}
})
function pick(i: SuggestItem): void { menu.value?.select(i); menu.value = null }
</script>

<template>
  <div class="nt-editor" :data-editable="editable ? 'true' : 'false'" data-testid="note-editor">
    <div v-if="editable" class="nt-tools" role="toolbar" aria-label="编辑工具" data-testid="note-toolbar">
      <MoreMenu label="插入" text="＋ 插入" :items="insertMenu" testid="note-insert" @select="onInsert" />
      <MoreMenu label="段落样式" text="正文" :items="styleMenu" testid="note-style" @select="onStyle" />
      <button class="nt-tools__b" :class="{ 'is-on': on('bold') }" type="button" title="粗体" aria-label="粗体" data-testid="tool-bold" @click="editor?.chain().focus().toggleBold().run()"><Icon name="text-b" :size="15" /></button>
      <button class="nt-tools__b" :class="{ 'is-on': on('italic') }" type="button" title="斜体" aria-label="斜体" data-testid="tool-italic" @click="editor?.chain().focus().toggleItalic().run()"><Icon name="text-italic" :size="15" /></button>
      <button class="nt-tools__b" :class="{ 'is-on': on('bulletList') }" type="button" title="圆点列表" aria-label="圆点列表" data-testid="tool-list" @click="editor?.chain().focus().toggleBulletList().run()"><Icon name="list-bullets" :size="15" /></button>
      <button v-if="!isHtml" class="nt-tools__b" :class="{ 'is-on': on('taskList') }" type="button" title="勾选清单" aria-label="勾选清单" data-testid="tool-task" @click="editor?.chain().focus().toggleTaskList().run()"><Icon name="check-circle" :size="15" /></button>
      <button class="nt-tools__b" type="button" title="表格" aria-label="插入表格" data-testid="tool-table" @click="editor?.chain().focus().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run()"><Icon name="table" :size="15" /></button>
      <button class="nt-tools__b" :class="{ 'is-on': on('secret') }" type="button" title="秘密段（限知看不到）" aria-label="秘密段" data-testid="tool-secret" @click="editor?.chain().focus().insertContent({ type: 'secret', content: [{ type: 'paragraph' }] }).run()"><Icon name="lock" :size="15" /> 秘密</button>
      <span class="nt-tools__gap" />
      <button class="nt-tools__b" type="button" title="撤销" aria-label="撤销" :disabled="!editor?.can().undo()" data-testid="tool-undo" @click="editor?.chain().focus().undo().run()"><Icon name="arrow-counter-clockwise" :size="15" /></button>
      <button class="nt-tools__b" type="button" title="重做" aria-label="重做" :disabled="!editor?.can().redo()" data-testid="tool-redo" @click="editor?.chain().focus().redo().run()"><Icon name="arrow-clockwise" :size="15" /></button>
    </div>
    <EditorContent :editor="editor" class="nt-editor__body" />
    <ul v-if="menu && menu.items.length" class="nt-menu" role="listbox" :style="menuStyle" data-testid="note-suggest">
      <li v-for="(it, i) in menu.items" :key="it.key" role="option" :aria-selected="i === menu.index" :class="{ 'is-on': i === menu.index }">
        <button type="button" tabindex="-1" :data-testid="`note-suggest-${it.key}`" @mousedown.prevent="pick(it)"><span>{{ it.label }}</span><em v-if="it.hint">{{ it.hint }}</em></button>
      </li>
    </ul>
    <p v-else-if="menu && menu.char === '@'" class="nt-menu nt-menu--none" :style="menuStyle" data-testid="note-suggest-none">没有找到</p>
  </div>
</template>
