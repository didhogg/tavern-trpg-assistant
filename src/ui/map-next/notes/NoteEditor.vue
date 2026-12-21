<script setup lang="ts">
// 笔记正文编辑器（P8-5E E2，设计 E03.2 / E04）：官方 TipTap（@tiptap/vue-3）+ note-doc.ts 无损转换。
//   阅读态不可写；可写态输入停 0.5 秒合并成一次写入（flush() 立即写，切页 / 跳转 / 关闭前由父级调用）；打开再保存什么都没改不写。
//   `/`（行首）出插入菜单，`@` 搜链接；两个触发用不同的插件键，中文输入法组词期间不抢回车。
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import { docToEntries, entriesToDoc } from '../../../core/map/note-doc'
import { docToHtml, htmlToDoc, type HtmlDoc } from '../../../core/map/html-doc'
import { imageEntry } from '../../../core/map/ref-images'
import { noteExtensions, type SuggestItem, type SuggestState } from './note-extensions'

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
const picker = ref<HTMLInputElement | null>(null)
const imgError = ref('')
const shown = shallowRef<string>('')
let timer: ReturnType<typeof setTimeout> | undefined
let composing = false

const editor = useEditor({
  editable: props.editable,
  content: (props.format === 'html' ? htmlToDoc(props.html ?? '') : entriesToDoc(props.modelValue as unknown[])) as never,
  extensions: noteExtensions({
    pill: { click: (raw) => emit('pill', raw) },
    ...(props.resolveImage ? { image: props.resolveImage } : {}),
    placeholder: props.placeholder ?? '直接打字；行首输入 / 插入标题、清单、表格…',
    checkInReadOnly: () => !!props.canCheck,
    suggest: {
      show: (s) => { menu.value = s },
      items: (char, query) => {
        const link = (props.candidates?.(query) ?? []).map((c): SuggestItem => ({ key: `l:${c.key}`, label: c.label, ...(c.hint ? { hint: c.hint } : {}), run: () => { editor.value?.chain().focus().insertContent({ type: 'tagPill', attrs: { raw: c.raw } }).insertContent(' ').run() } }))
        if (char === '@') return link
        const q = query.trim().toLowerCase()
        return [...blocks(), ...(props.extra ?? []), ...link].filter((i) => !q || i.label.toLowerCase().includes(q))
      },
    },
  }),
  onUpdate: () => schedule(),
  onCreate: ({ editor: e }) => { shown.value = props.format === 'html' ? docToHtml(e.getJSON() as HtmlDoc) : JSON.stringify(docToEntries(e.getJSON() as never)) },
  editorProps: { handleDOMEvents: { compositionstart: () => { composing = true; return false }, compositionend: () => { composing = false; schedule(); return false } } },
})

/** 斜杠菜单里的块（标题、列表、清单、表格、秘密段、骰式）。 */
function blocks(): SuggestItem[] {
  const e = (): NonNullable<typeof editor.value> => editor.value!
  return [
    { key: 'h1', label: '大标题', run: () => e().chain().focus().setHeading({ level: 1 }).run() },
    { key: 'h2', label: '小标题', run: () => e().chain().focus().setHeading({ level: 2 }).run() },
    { key: 'ul', label: '圆点列表', run: () => e().chain().focus().toggleBulletList().run() },
    { key: 'task', label: '清单（可勾选）', run: () => e().chain().focus().toggleTaskList().run() },
    { key: 'table', label: '表格', hint: '第一行是表头', run: () => e().chain().focus().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run() },
    { key: 'secret', label: '秘密段', hint: '限知看不到', run: () => e().chain().focus().insertContent({ type: 'secret', content: [{ type: 'paragraph' }] }).run() },
    ...(props.storeImage ? [{ key: 'image', label: '图片', hint: '从本机选一张', run: () => picker.value?.click() }] : []),
    { key: 'dice', label: '骰式 1d20', run: () => e().chain().focus().insertContent({ type: 'tagPill', attrs: { raw: '{@dice 1d20}' } }).insertContent(' ').run() },
  ]
}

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
defineExpose({ flush, focus: () => editor.value?.commands.focus() })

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
async function onImage(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!f || !props.storeImage) return
  imgError.value = ''
  try {
    const src = await props.storeImage(f)
    editor.value?.chain().focus().insertContent({ type: 'entryBlock', attrs: { data: imageEntry({ src, title: f.name.replace(/\.[^.]+$/, '') }) } }).run()
  } catch (err) { imgError.value = err instanceof Error ? err.message : String(err) }
}
</script>

<template>
  <div class="nt-editor" :data-editable="editable ? 'true' : 'false'" data-testid="note-editor">
    <EditorContent :editor="editor" class="nt-editor__body" />
    <input v-if="storeImage" ref="picker" type="file" accept="image/*" hidden data-testid="note-image-input" @change="onImage" />
    <p v-if="imgError" class="nt-dlg__fail" role="alert" data-testid="note-image-error">没能插入图片：{{ imgError }}</p>
    <ul v-if="menu && menu.items.length" class="nt-menu" role="listbox" :style="menuStyle" data-testid="note-suggest">
      <li v-for="(it, i) in menu.items" :key="it.key" role="option" :aria-selected="i === menu.index" :class="{ 'is-on': i === menu.index }">
        <button type="button" tabindex="-1" :data-testid="`note-suggest-${it.key}`" @mousedown.prevent="pick(it)"><span>{{ it.label }}</span><em v-if="it.hint">{{ it.hint }}</em></button>
      </li>
    </ul>
    <p v-else-if="menu && menu.char === '@'" class="nt-menu nt-menu--none" :style="menuStyle" data-testid="note-suggest-none">没有找到</p>
  </div>
</template>
