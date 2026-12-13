<script setup lang="ts">
// 左栏 [笔记]（UNIT 7，骨架 §7.8.3：存放处 C 全局笔记库）：多级文件夹树 + #标签筛选；搜索框由外壳画（只搜笔记标题和正文）。
// 移动文件夹不影响图上的挂接（挂接认笔记编号，跟文件夹无关）。[👁] 不在这里（UNIT 9）。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { matchNote, noteTags } from '../../../core/map/journal'
import NoteTreeNode from './NoteTreeNode.vue'
import { notesUi } from './state'

const props = defineProps<{ query: string }>()
const map = useMapStore()
const tags = computed(() => noteTags(map.notes))
const filtering = computed(() => !!props.query.trim() || notesUi.tags.length > 0)
const shown = computed(() => (filtering.value ? new Set(map.notes.filter((n) => matchNote(n, props.query) && notesUi.tags.every((t) => n.tags.includes(t))).map((n) => n.id)) : null))
/** 筛选时要列出的文件夹：命中笔记所在的文件夹和它们的上级。 */
const hitFolders = computed(() => {
  if (!shown.value) return null
  const out = new Set<string>()
  for (const n of map.notes) if (shown.value.has(n.id)) for (let f = n.folder; f && !out.has(f); f = map.noteFolders.find((x) => x.id === f)?.parent ?? null) out.add(f)
  return out
})
function toggleTag(t: string): void { notesUi.tags = notesUi.tags.includes(t) ? notesUi.tags.filter((x) => x !== t) : [...notesUi.tags, t] }
</script>

<template>
  <div class="map-notes map-notes--tree" data-testid="notes-panel">
    <div v-if="tags.length" class="map-entity-tags" role="group" aria-label="按标签筛">
      <button v-for="t in tags" :key="t.tag" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-pressed="notesUi.tags.includes(t.tag)" data-testid="notes-tag" @click="toggleTag(t.tag)">#{{ t.tag }} <small>{{ t.n }}</small></button>
    </div>
    <NoteTreeNode :parent="null" :depth="0" :shown="shown" :hit-folders="hitFolders" />
    <p v-if="!map.notes.length && !map.noteFolders.length" class="map-empty">还没有笔记。点上面的 [＋笔记] 写第一条，或者在图上点一个地点，在它的 [笔记] 里新建。</p>
    <p v-else-if="filtering && !shown?.size" class="map-empty">没有找到</p>
  </div>
</template>
