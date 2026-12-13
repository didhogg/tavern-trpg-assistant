<script setup lang="ts">
// 左栏 [笔记] 全局笔记库（骨架 §7.8.2）：搜索框由外壳画（只搜笔记标题和正文）→ [全部 | 手写 N | 来源 N] 分流 → #标签（有标签才出现）→ 文件夹树 + 条目卡（和右栏同一个 NoteItem）。
// 地图包导入的来源笔记自动收进按地图命名的真文件夹（驾驶员 12-13；规则由体系登记，通用「来源 · 地图名」兜底），打开这一栏时补一次。
// 移动文件夹不影响图上的挂接（挂接认笔记编号，跟文件夹无关）。
import { computed, onMounted } from 'vue'
import { useMapStore } from '../../../stores/map'
import { matchNote, noteTags, type Note } from '../../../core/map/journal'
import { reportError } from '../actions'
import { systemNotes } from './registry'
import NoteTreeNode from './NoteTreeNode.vue'
import { notesUi, type NoteKind } from './state'

const props = defineProps<{ query: string }>()
const map = useMapStore()
const counts = computed(() => { const source = map.notes.filter((n) => !!n.origin).length; return { all: map.notes.length, source, manual: map.notes.length - source } })
const KINDS: { key: NoteKind; label: string }[] = [{ key: 'all', label: '全部' }, { key: 'manual', label: '手写' }, { key: 'source', label: '来源' }]
const ofKind = (n: Note) => notesUi.kind === 'all' || (notesUi.kind === 'source') === !!n.origin
const tags = computed(() => noteTags(map.notes.filter(ofKind)))
const filtering = computed(() => !!props.query.trim() || notesUi.tags.length > 0 || notesUi.kind !== 'all')
const shown = computed(() => (filtering.value ? new Set(map.notes.filter((n) => ofKind(n) && matchNote(n, props.query) && notesUi.tags.every((t) => n.tags.includes(t))).map((n) => n.id)) : null))
/** 筛选时要列出的文件夹：命中笔记所在的文件夹和它们的上级。 */
const hitFolders = computed(() => {
  if (!shown.value) return null
  const out = new Set<string>()
  for (const n of map.notes) if (shown.value.has(n.id)) for (let f = n.folder; f && !out.has(f); f = map.noteFolders.find((x) => x.id === f)?.parent ?? null) out.add(f)
  return out
})
function toggleTag(t: string): void { notesUi.tags = notesUi.tags.includes(t) ? notesUi.tags.filter((x) => x !== t) : [...notesUi.tags, t] }
onMounted(() => { map.fileSourceNotes(systemNotes.sourceFolders).catch((e: unknown) => reportError(e, '来源笔记归档没成功')) })
</script>

<template>
  <div class="map-notes map-notes--tree" data-testid="notes-panel">
    <div v-if="counts.source" class="map-notes__kinds" role="radiogroup" aria-label="笔记分流" data-testid="notes-kinds">
      <button v-for="k in KINDS" :key="k.key" class="map-chip" type="button" role="radio" :aria-checked="notesUi.kind === k.key" :data-testid="`notes-kind-${k.key}`" @click="notesUi.kind = k.key">{{ k.label }}<small v-if="k.key !== 'all'">{{ counts[k.key] }}</small></button>
    </div>
    <div v-if="tags.length" class="map-notes__tags" role="group" aria-label="按标签筛">
      <button v-for="t in tags" :key="t.tag" class="map-chip" type="button" :aria-pressed="notesUi.tags.includes(t.tag)" data-testid="notes-tag" @click="toggleTag(t.tag)">#{{ t.tag }} <small>{{ t.n }}</small></button>
    </div>
    <NoteTreeNode :parent="null" :depth="0" :shown="shown" :hit-folders="hitFolders" />
    <p v-if="!map.notes.length && !map.noteFolders.length" class="map-empty">还没有笔记。点上面的 [＋] 写第一条，或者在图上点一个地点，在它的 [笔记] 里新建。</p>
    <p v-else-if="filtering && !shown?.size" class="map-empty">没有找到</p>
  </div>
</template>
