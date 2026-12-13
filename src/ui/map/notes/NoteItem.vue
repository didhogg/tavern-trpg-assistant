<script setup lang="ts">
import MapStateChip from "../library/MapStateChip.vue"
// 一条笔记的条目卡（骨架 §7.8.1，左栏笔记库和右栏实体详情 100% 同一个，照人物页 NotesTab 的手风琴）：
//   折叠：单行标题（省略号）· 置顶针（置顶才有）· 1 行正文预览 · [⋯]；
//   展开 = 纯阅读：第一眼就是渲染好的正文（药丸、骰表、图片都能点），右上固定 [✎] [⤢] [⋯]；
//   [✎] = 原地轻量编辑：标题框 + 写作框（回车分段；「/」插入、「@」引用），自动保存，[✓完成] 回到阅读；[⤢] = 全功能大窗。
//   底部微灰一行：标签、「还挂于」（只挂在当前这个实体时不显示「挂于自己」）。来源只在大窗属性区出现一次，这里不重复。
import { computed, nextTick, provide, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { DICE_SOURCE } from '../../../stores/library-dice'
import type { Note } from '../../../core/map/journal'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { useImageSrc } from '../../kit/use-image'
import { reportError } from '../actions'
import { askName, confirmDeleteNote, openNote, pickFolder } from './actions'
import NoteDocEditor from './editor/NoteDocEditor.vue'

const props = defineProps<{ id: string; holder: string | null; startOpen?: boolean; startEditing?: boolean; grouped?: boolean }>()
const emit = defineEmits<{ started: [] }>()
const map = useMapStore()
const ro = computed(() => map.readOnly)
const note = computed<Note | null>(() => map.noteById.get(props.id) ?? null)
provide(DICE_SOURCE, computed(() => note.value?.name ?? ''))
const open = ref(false)
const editing = ref(false)
const page = computed(() => note.value?.pages[0] ?? null)
const htmlText = (h: string) => h.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
const preview = computed(() => {
  const n = note.value
  if (!n) return ''
  return n.text.split('\n').slice(1).map((x) => x.replace(/\{@\w+\s([^|}]*)[^}]*\}/g, '$1').trim()).find(Boolean)?.slice(0, 80) ?? ''
})
const imgSrc = useImageSrc(() => (page.value?.type === 'image' ? page.value.src : null))

// 标题
const title = ref('')
watch(() => note.value?.name, (v) => { title.value = v ?? '' }, { immediate: true })
const titleBox = ref<HTMLInputElement | null>(null)
const doc = ref<InstanceType<typeof NoteDocEditor> | null>(null)
function saveTitle(): void {
  const v = title.value.trim()
  // 标题不能空（官方日志要有名字）：清空了就退回原来的
  if (!v && note.value) { title.value = note.value.name; return }
  if (!note.value || ro.value || v === note.value.name) return
  try { map.renameNoteAt(props.id, v) } catch (e) { reportError(e, '改标题没成功') }
}
function onBody(entries: unknown[]): void {
  if (!page.value || ro.value) return
  try { map.setNotePage(props.id, page.value.id, entries) } catch (e) { reportError(e, '笔记没存上') }
}
async function startEdit(): Promise<void> {
  open.value = true
  editing.value = true
  await nextTick()
  doc.value?.focus()
}
function done(): void { saveTitle(); doc.value?.flush(); editing.value = false }
// 刚新建的（父层在新建完成后才标上）：原地展开编辑、光标在标题、默认名全选；刚关联来的：展开
watch(() => props.startEditing, async (v) => { if (!v) return; emit('started'); open.value = true; editing.value = true; await nextTick(); titleBox.value?.focus(); titleBox.value?.select() }, { immediate: true })
watch(() => props.startOpen, (v) => { if (v) open.value = true }, { immediate: true })

// 底部：标签、还挂于
const others = computed(() => (map.holders.get(props.id) ?? []).filter((h) => !(h.kind === 'feature' && h.key === props.holder)).map((h) => (h.kind === 'scene'
  ? { key: `s:${h.scene}`, label: map.scenes.find((s) => s._id === h.scene)?.name ?? '？', icon: 'map-trifold', go: () => map.open(h.scene) }
  : { key: h.key, label: map.featureLabel(h.key) ?? '？', icon: 'map-pin', go: () => map.goToFeature(h.key) })))

// [⋯]（骨架 §7.8.1：实体内 = 置顶 · 归入小分组 · 取消挂接 · 彻底删除；左栏 = 置顶 · 移到文件夹 · 彻底删除）
const menu = computed<MenuItem[]>(() => {
  const n = note.value
  if (!n) return []
  return [
    { key: 'pin', label: n.pinned ? '取消置顶' : '置顶', icon: n.pinned ? 'push-pin-slash' : 'push-pin' },
    ...(props.holder ? [{ key: 'group', label: '归入小分组…', icon: 'folder-simple' }] : [{ key: 'move', label: '移到文件夹…', icon: 'folder-simple' }]),
    ...(props.holder ? [{ key: 'detach', label: '取消挂接到这里（不删笔记）', icon: 'x' }] : []),
    { key: 'delete', label: '彻底删除', icon: 'trash', danger: true },
  ]
})
const allGroups = computed(() => [...new Set(map.notes.map((x) => x.group).filter((g): g is string => !!g))])
async function onMenu(k: string): Promise<void> {
  const n = note.value
  if (!n) return
  try {
    if (k === 'pin') map.setNotePinned(n.id, !n.pinned)
    else if (k === 'group') {
      const g = await askName({ title: '归入小分组', label: '小分组名（留空 = 不分组）', value: n.group ?? '', suggest: allGroups.value.filter((x) => x !== n.group), allowEmpty: true })
      if (g !== null) map.setNoteGroup(n.id, g || null)
    } else if (k === 'move') { const to = await pickFolder(`把「${n.name || '笔记'}」移到…`); if (to !== undefined) map.moveNoteTo(n.id, to) }
    else if (k === 'detach' && props.holder) map.detachNote(props.holder, n.id)
    else if (k === 'delete') await confirmDeleteNote(n.id)
  } catch (e) { reportError(e, '操作没成功') }
}
</script>

<template>
  <article v-if="note" class="map-note-item" :class="{ 'is-open': open, 'is-grouped': grouped }" data-testid="note-item" :data-note="note.id">
    <div class="map-note-item__row">
      <button class="map-note-item__head" type="button" :aria-expanded="open" data-testid="note-item-head" @click="open = !open; if (!open) done()">
        <Icon :name="open ? 'caret-down' : 'caret-right'" :size="14" />
        <span class="map-note-item__title">{{ note.name || '（无标题）' }}</span>
        <Icon v-if="note.pinned" name="push-pin-fill" :size="13" aria-label="已置顶" />
      </button>
      <template v-if="open && !ro">
        <button v-if="!editing" class="trpg-icon-btn" type="button" aria-label="轻量编辑" title="轻量编辑" data-testid="note-edit" @click="startEdit"><Icon name="pencil-simple" :size="15" /></button>
        <button v-else class="trpg-btn trpg-btn--small" type="button" data-testid="note-done" @click="done"><Icon name="check" :size="14" />完成</button>
        <button class="trpg-icon-btn" type="button" aria-label="放大到全功能编辑" title="放大" data-testid="note-expand" @click="done(); openNote(note.id, holder)"><Icon name="corners-out" :size="15" /></button>
      </template>
      <MoreMenu v-if="!ro && !editing" :label="note.name || '笔记'" :items="menu" testid="note-menu" @select="onMenu" />
    </div>
    <p v-if="!open && preview" class="map-note-item__preview">{{ preview }}</p>
    <div v-if="open" class="map-note-item__body">
      <MapStateChip :id="props.id" kind="note" />
      <input v-if="editing" ref="titleBox" v-model="title" class="map-input map-note-item__titlebox" aria-label="笔记标题" placeholder="标题" data-testid="note-title" @blur="saveTitle" @keydown.enter.prevent="saveTitle(); doc?.focus()">
      <template v-if="page">
        <img v-if="page.type === 'image'" class="map-note-item__img" :src="imgSrc ?? undefined" :alt="page.name" referrerpolicy="no-referrer">
        <p v-else-if="page.html" class="map-note-item__html">{{ htmlText(page.html) }}</p>
        <NoteDocEditor v-else ref="doc" :entries="page.entries ?? []" :editable="editing" :note-id="note.id" :holder="holder" @change="onBody" />
      </template>
      <p v-if="note.pages.length > 1" class="map-note-item__hint">共 {{ note.pages.length }} 页（导入的旧日志），点右上 [放大] 看全部</p>
      <p v-if="editing" class="map-note-item__hint">自动保存 · 打 / 插入骰式、检定等 · 打 @ 引用</p>
      <div v-if="note.tags.length || others.length" class="map-note-item__foot" data-testid="note-foot">
        <span v-for="t in note.tags" :key="t">#{{ t }}</span>
        <template v-if="others.length">
          <span>{{ holder ? '还挂于：' : '挂于：' }}</span>
          <button v-for="h in others" :key="h.key" class="map-note-item__held" type="button" data-testid="note-held" @click="h.go()"><Icon :name="h.icon" :size="12" />{{ h.label }}</button>
        </template>
      </div>
    </div>
  </article>
</template>
