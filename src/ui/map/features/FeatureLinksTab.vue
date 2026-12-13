<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { featureTo } from '../../../core/map/layers'
import SelectField from '../../kit/SelectField.vue'
import { reportError } from '../actions'
import RefImagesSection from '../notes/RefImagesSection.vue'

const props = defineProps<{ id: string }>()
const map = useMapStore()
const hit = computed(() => map.featureAt(props.id))
const ids = computed(() => hit.value ? featureTo(hit.value.feature) : [])
const choice = ref<string>()
const options = computed(() => map.scenes.filter(s => s._id !== map.current?._id && !ids.value.includes(s._id)).map(s => ({ value: s._id, label: s.name })))
const links = computed(() => {
  const refs = hit.value?.feature.properties.note
  return (Array.isArray(refs) ? refs : [refs]).flatMap(id => map.featureNotes.get(id)?.links ?? [])
})
function change(remove?: string) {
  if (!hit.value || map.readOnly) return
  const { layer, feature } = hit.value
  const to = remove ? ids.value.filter(id => id !== remove) : [...ids.value, choice.value!]
  try { map.setFeatures(layer.id,[feature.id],{ to }); choice.value = undefined }
  catch (e) { reportError(e, '修改关联失败') }
}
</script>

<template>
  <div class="map-finfo">
    <strong>关联地图</strong>
    <div v-for="sid in ids" :key="sid" class="map-entity-tags">
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-feature-to" @click="map.open(sid)">{{ map.scenes.find(s => s._id === sid)?.name ?? '地图已移除' }} ▸</button>
      <button v-if="!map.readOnly" class="trpg-icon-btn" type="button" aria-label="解除关联" @click="change(sid)">×</button>
    </div>
    <template v-if="!map.readOnly && options.length">
      <SelectField v-model="choice" :options="options" label="关联地图" placeholder="选择地图" />
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="!choice" @click="change()">添加关联</button>
    </template>
    <small v-else-if="!ids.length">暂无可关联的地图</small>
    <ul v-if="links.length" class="map-finfo__links">
      <li v-for="l in links" :key="l.url"><a :href="l.url" target="_blank" rel="noopener noreferrer">{{ l.title }}</a></li>
    </ul>
    <RefImagesSection :feature-key="id" />
  </div>
</template>
