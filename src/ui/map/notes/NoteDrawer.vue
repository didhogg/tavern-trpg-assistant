<script setup lang="ts">
// 全功能「笔记抽屉」（骨架 §7.8.3，点条目右上 [⤢] 进来，走全站 ModalHost）：
//   无边框大标题 → 属性摘要条（点了才展开）→ [多页旧日志才有的兼容页签] → 单行完整工具栏 + 写作框（同窄栏同一个组件）→ 底部 [预览互动] [完成关闭]。
//   [⋯]（标题栏右上，NoteDrawerMenu）里的源码模式在这里换成库的 JSON 框。
import { computed, onBeforeUnmount, provide, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { DICE_SOURCE } from '../../../stores/library-dice'
import Icon from '../../kit/Icon.vue'
import { useImageSrc } from '../../kit/use-image'
import JsonBox from '../../libview/JsonBox.vue'
import { reportError } from '../actions'
import NoteDocEditor from './editor/NoteDocEditor.vue'
import NoteProps from './NoteProps.vue'
import { drawerState, dropDrawerState } from './drawer-state'

const props = defineProps<{ id: string; holder: string | null }>()
const map = useMapStore()
const modal = useModalStore()
const ro = computed(() => map.readOnly)
const note = computed(() => map.noteById.get(props.id) ?? null)
provide(DICE_SOURCE, computed(() => note.value?.name ?? ''))
const st = drawerState(props.id)
onBeforeUnmount(() => { doc.value?.flush(); dropDrawerState(props.id) })

const pageId = ref<string | null>(null)
const page = computed(() => note.value?.pages.find((p) => p.id === pageId.value) ?? note.value?.pages[0] ?? null)
const imgSrc = useImageSrc(() => (page.value?.type === 'image' ? page.value.src : null))
const htmlText = (h: string) => h.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
const doc = ref<InstanceType<typeof NoteDocEditor> | null>(null)
const saved = ref(true)

const title = ref('')
watch(() => note.value?.name, (v) => { title.value = v ?? '' }, { immediate: true })
function saveTitle(): void {
  const v = title.value.trim()
  if (!v && note.value) { title.value = note.value.name; return }
  if (!note.value || ro.value || v === note.value.name) return
  try { map.renameNoteAt(props.id, v) } catch (e) { reportError(e, '改标题没成功') }
}
function onBody(entries: unknown[]): void {
  if (!page.value || ro.value) return
  try { map.setNotePage(props.id, page.value.id, entries); saved.value = true } catch (e) { saved.value = false; reportError(e, '笔记没存上') }
}
// [⋯] 粘贴文字自动整理为正文：追加到光标处
watch(() => st.append, (b) => { if (b?.length) { doc.value?.addBlocks(b); st.append = null } })

// 源码（库现成的 JSON 框）
const json = ref('')
const jsonError = ref<string | null>(null)
watch(() => st.source, (on) => { if (on) { doc.value?.flush(); json.value = JSON.stringify(page.value?.entries ?? [''], null, 1); jsonError.value = null } })
function applyJson(): void {
  try {
    const v = JSON.parse(json.value) as unknown
    if (!Array.isArray(v)) throw new Error('正文要是一串段落（[ … ]）')
    onBody(v)
    st.source = false
  } catch (e) { jsonError.value = e instanceof Error ? e.message : String(e) }
}
function finish(): void { saveTitle(); doc.value?.flush(); modal.close() }
</script>

<template>
  <div v-if="note" class="map-note-drawer" data-testid="note-drawer">
    <input v-model="title" class="map-note-drawer__title" :readonly="ro" aria-label="笔记标题" placeholder="标题" data-testid="note-drawer-title" @blur="saveTitle" @keydown.enter.prevent="saveTitle(); doc?.focus()">
    <NoteProps :note="note" />
    <div v-if="note.pages.length > 1" class="map-note-drawer__pages" role="tablist" aria-label="导入日志的页">
      <button v-for="p in note.pages" :key="p.id" role="tab" type="button" class="map-chip" :aria-selected="p.id === page?.id" data-testid="note-page-tab" @click="doc?.flush(); pageId = p.id">
        <Icon v-if="p.type === 'image'" name="image" :size="12" />{{ p.name || '（无名页）' }}
      </button>
    </div>
    <template v-if="page">
      <img v-if="page.type === 'image'" class="map-note-drawer__img" :src="imgSrc ?? undefined" :alt="page.name" referrerpolicy="no-referrer">
      <p v-else-if="page.html" class="map-note-drawer__html">{{ htmlText(page.html) }}</p>
      <template v-else-if="st.source">
        <JsonBox v-model="json" label="这一页正文的源码（5etools 写法）" />
        <p v-if="jsonError" class="trpg-field__err" role="alert">{{ jsonError }}</p>
        <div class="lib-inline"><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="note-source-apply" @click="applyJson">用这份源码</button><button class="trpg-btn trpg-btn--small" type="button" @click="st.source = false">不改了</button></div>
      </template>
      <NoteDocEditor v-else :key="page.id" ref="doc" :entries="page.entries ?? []" :editable="!ro && !st.preview" toolbar :note-id="note.id" :holder="holder" @change="onBody" />
      <p v-if="!ro && !st.preview && !st.source && page.type === 'text' && !page.html" class="map-note-item__hint">直接回车自然分段 · 打 / 快捷插入 · 打 @ 呼出分类引用 · 自动保存</p>
    </template>
    <footer class="map-note-drawer__foot">
      <span>{{ ro ? '只读' : saved ? '已自动保存' : '没存上' }}</span>
      <button v-if="!ro && !st.source" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-pressed="st.preview" data-testid="note-preview" @click="doc?.flush(); st.preview = !st.preview">{{ st.preview ? '继续编辑' : '预览互动' }}</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="note-finish" @click="finish">完成关闭</button>
    </footer>
  </div>
  <p v-else class="map-empty">这条笔记已经不在了</p>
</template>
