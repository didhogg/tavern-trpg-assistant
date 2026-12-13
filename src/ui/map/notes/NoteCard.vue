<script setup lang="ts">
// 一条笔记展开后的样子（UNIT 7，骨架 §7.8.1）：标题（能直接改）· 标签 · 挂于胶囊 · 页签条（[＋加一页] 长出来）· 这一页的正文。
// 正文平时用库的渲染器显示（P7-12 已接好：骰式 / 检定胶囊点了交骰盘，骰表表头能掷）；点正文里的字（不是胶囊）就地改，[完成] 回到显示。
// 空的页直接是编辑框。图片页：显示图，可换图（本机上传 / 网址）。FVTT 导入的 HTML 页（7b 接官方增强器）现在只显示文字。
import { computed, provide, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { DICE_SOURCE } from '../../../stores/library-dice'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { useImageSrc } from '../../kit/use-image'
import EntryBody from '../../libview/EntryBody.vue'
import { reportError } from '../actions'
import { askName } from './actions'
import NoteEditor from './NoteEditor.vue'

const props = defineProps<{ id: string; full?: boolean; startEditing?: boolean }>()
const map = useMapStore()
const CODESET = 'cn'
const note = computed(() => map.noteById.get(props.id) ?? null)
provide(DICE_SOURCE, computed(() => note.value?.name ?? ''))
const pageId = ref<string | null>(null)
const page = computed(() => note.value?.pages.find((p) => p.id === pageId.value) ?? note.value?.pages[0] ?? null)
watch(note, (n) => { if (n && !n.pages.some((p) => p.id === pageId.value)) pageId.value = n.pages[0]?.id ?? null }, { immediate: true })
const isEmpty = (e: unknown[] | null) => !e || !e.length || e.every((x) => x === '')
const editing = ref(!!props.startEditing)
watch(page, (p, old) => { if (p?.id !== old?.id) editing.value = !!p && p.type === 'text' && !p.html && isEmpty(p.entries) })
const ro = computed(() => map.readOnly)

// 标题：失焦 / 回车存
const title = ref('')
watch(() => note.value?.name, (v) => { title.value = v ?? '' }, { immediate: true })
function saveTitle(): void {
  const v = title.value.trim()
  if (!note.value || ro.value || v === note.value.name) return
  try { map.renameNoteAt(props.id, v) } catch (e) { reportError(e, '改标题没成功') }
}
// 标签（同要素详情的标签控件）
const tagDraft = ref('')
const addingTag = ref(false)
function setTags(next: string[]): void { try { map.setNoteTags(props.id, next) } catch (e) { reportError(e, '改标签没成功') } }
function addTag(): void { const t = tagDraft.value.trim().replace(/^#/, ''); if (!t || !note.value) return; setTags([...note.value.tags, t]); tagDraft.value = ''; addingTag.value = false }

// 挂于（反链，现算）
const held = computed(() => (map.holders.get(props.id) ?? []).map((h) => (h.kind === 'scene'
  ? { key: `s:${h.scene}`, label: `🗺 ${map.scenes.find((s) => s._id === h.scene)?.name ?? '？'}`, go: () => map.open(h.scene) }
  : { key: h.key, label: `📍 ${map.featureLabel(h.key) ?? '？'}`, go: () => map.goToFeature(h.key) })))

function onBodyClick(e: MouseEvent): void {
  if (ro.value || !page.value || page.value.type !== 'text' || page.value.html) return
  if ((e.target as HTMLElement).closest('button, a, input, [role="button"]')) return
  editing.value = true
}

// 页
async function addPage(type: 'text' | 'image'): Promise<void> {
  if (!note.value) return
  const name = await askName({ title: type === 'image' ? '加一张图片页' : '加一页', label: '这一页叫什么', value: `第 ${note.value.pages.length + 1} 页` })
  if (name === null) return
  try { pageId.value = await map.addNotePage(props.id, type, name); editing.value = type === 'text' } catch (e) { reportError(e, '加页没成功') }
}
const pageMenu = computed(() => [{ key: 'rename', label: '给这一页改名' }, { key: 'remove', label: '删除这一页', danger: true, disabled: (note.value?.pages.length ?? 0) <= 1, reason: '至少要留一页' }])
async function onPageMenu(k: string): Promise<void> {
  const p = page.value
  if (!p) return
  try {
    if (k === 'rename') { const n = await askName({ title: '给这一页改名', label: '页名', value: p.name }); if (n !== null) map.renameNotePage(props.id, p.id, n) }
    if (k === 'remove') map.removeNotePage(props.id, p.id)
  } catch (e) { reportError(e, '改页没成功') }
}
// 图片页
const imgSrc = useImageSrc(() => page.value?.src)
const urlDraft = ref('')
async function upload(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f || !page.value) return
  try { map.setNotePageImage(props.id, page.value.id, await map.storeImage(f)) } catch (err) { reportError(err, '图片没存上') }
}
function useUrl(): void {
  const u = urlDraft.value.trim()
  if (!u || !page.value) return
  try { map.setNotePageImage(props.id, page.value.id, u); urlDraft.value = '' } catch (e) { reportError(e, '图片没换上') }
}
const htmlText = (h: string) => h.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
</script>

<template>
  <div v-if="note" class="map-note-card" :class="{ 'map-note-card--full': full }" data-testid="note-card">
    <input v-model="title" class="map-input map-note-card__title" :readonly="ro" aria-label="笔记标题" placeholder="（无标题）" data-testid="note-title" @blur="saveTitle" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()">
    <small v-if="note.source" class="map-note-card__source">来源 · {{ note.source }}</small>
    <div class="map-entity-tags">
      标签
      <button v-for="t in note.tags" :key="t" type="button" class="trpg-btn trpg-btn--small" :disabled="ro" :aria-label="'移除标签' + t" @click="setTags(note.tags.filter((x) => x !== t))">#{{ t }} ×</button>
      <button v-if="!ro" class="trpg-icon-btn" type="button" aria-label="添加标签" data-testid="note-tag-add" @click="addingTag = !addingTag">＋</button>
    </div>
    <form v-if="addingTag" class="map-entity-tags" @submit.prevent="addTag">
      <input v-model="tagDraft" class="map-input" aria-label="标签名称" placeholder="输入标签，回车添加" data-testid="note-tag-input" @keydown.esc.stop="addingTag = false">
      <button type="submit" class="trpg-btn trpg-btn--small">添加</button>
    </form>
    <div v-if="held.length" class="map-entity-tags map-note-card__held" data-testid="note-held">
      挂于
      <button v-for="h in held" :key="h.key" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="h.go()">{{ h.label }}</button>
    </div>
    <div class="map-note-card__pages" role="tablist" aria-label="笔记的页">
      <template v-if="note.pages.length > 1">
        <button v-for="p in note.pages" :key="p.id" role="tab" class="map-note-card__tab" type="button" :aria-selected="p.id === page?.id" data-testid="note-page-tab" @click="pageId = p.id">{{ p.type === 'image' ? '🖼 ' : '' }}{{ p.name || '（无名页）' }}</button>
      </template>
      <span class="map-note-card__pagectl">
        <MoreMenu v-if="!ro" label="加一页" text="＋加一页" :items="[{ key: 'text', label: '文字页' }, { key: 'image', label: '图片页' }]" testid="note-page-add" @select="(k) => addPage(k as 'text' | 'image')" />
        <MoreMenu v-if="!ro && note.pages.length > 1" label="这一页" :items="pageMenu" testid="note-page-menu" @select="onPageMenu" />
      </span>
    </div>
    <template v-if="page">
      <div v-if="page.type === 'image'" class="map-note-card__image">
        <img v-if="imgSrc" :src="imgSrc" :alt="page.name" referrerpolicy="no-referrer" data-testid="note-image">
        <p v-else class="map-empty">还没有图</p>
        <div v-if="!ro" class="lib-inline">
          <label class="trpg-btn trpg-btn--small trpg-btn--quiet"><Icon name="upload-simple" :size="14" />上传图片<input class="map-note-card__file" type="file" accept="image/*" data-testid="note-image-file" @change="upload"></label>
          <input v-model="urlDraft" class="map-input" type="url" placeholder="或填图片网址" aria-label="图片网址" @keydown.enter.prevent="useUrl">
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="!urlDraft.trim()" @click="useUrl">用网址</button>
        </div>
      </div>
      <div v-else-if="page.html" class="map-note-card__body">{{ htmlText(page.html) }}</div>
      <NoteEditor v-else-if="editing && !ro" :key="page.id" :note-id="note.id" :page-id="page.id" :entries="page.entries ?? []" :code-set="CODESET" @done="editing = false" />
      <div v-else class="map-note-card__body lib-reader-body" :class="{ 'is-editable': !ro }" :title="ro ? undefined : '点正文就能改'" data-testid="note-body" @click="onBodyClick">
        <EntryBody v-if="!isEmpty(page.entries)" :block="page.entries" :code-set="CODESET" />
        <p v-else class="map-empty">（空）点这里开始写</p>
      </div>
    </template>
  </div>
</template>
