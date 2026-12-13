<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { reportError } from '../actions'

const props = defineProps<{ id: string }>()
const map = useMapStore()
const notes = computed(() => {
  const refs = map.featureAt(props.id)?.feature.properties.note
  return (Array.isArray(refs) ? refs : [refs]).flatMap(id => map.featureNotes.get(id) ?? [])
})
const draft = ref<{ id: string; text: string } | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined
function add() {
  try { draft.value = { id: map.addFeatureNote(props.id), text: '' } }
  catch (e) { reportError(e, '新建笔记失败') }
}
watch(() => draft.value?.text, () => {
  clearTimeout(timer)
  timer = setTimeout(save, 2000)
})
onBeforeUnmount(save)
function save() {
  clearTimeout(timer)
  if (!draft.value || map.readOnly) return
  try {
    if (map.featureNotes.get(draft.value.id)?.text !== draft.value.text) map.editNote(draft.value.id, draft.value.text)
  }
  catch (e) { reportError(e, '笔记修改失败') }
}
</script>

<template>
  <div v-if="!map.readOnly" class="map-finfo">
    <button type="button" class="trpg-btn trpg-btn--small" data-testid="note-add" @click="add">＋ 笔记</button>
  </div>
  <article v-for="n in notes" :key="n.id" class="map-finfo" data-testid="feature-note">
    <strong>{{ n.name }}</strong>
    <small v-if="n.source">来源 · {{ n.source }}</small>
    <template v-if="draft && draft.id === n.id">
      <textarea v-model="draft.text" class="map-input" rows="10" aria-label="笔记正文" @blur="save" />
      <button class="trpg-btn trpg-btn--small" type="button" @click="save(); draft = null">完成</button>
    </template>
    <template v-else>
      <button v-if="!map.readOnly" class="trpg-btn trpg-btn--small" type="button" @click="draft = { id: n.id, text: n.text }">编辑笔记</button>
      <div class="map-finfo__text">{{ n.text }}</div>
    </template>
    <ul v-if="n.links.length" class="map-finfo__links">
      <li v-for="l in n.links" :key="l.url"><a :href="l.url" target="_blank" rel="noopener noreferrer">{{ l.title }}</a></li>
    </ul>
  </article>
  <div v-if="!notes.length" class="map-empty">暂无笔记</div>
</template>
