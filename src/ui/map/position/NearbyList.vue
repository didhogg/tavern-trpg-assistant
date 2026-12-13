<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { categoryName, featureCategory, featureName, LAYER_KINDS } from '../../../core/map/layers'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import { reportError } from '../actions'

const map = useMapStore()
const filter = ref('all')
const limit = ref(50)
const kinds = computed(() => [
  { key: 'all', name: '全部', show: true },
  { key: 'place', name: '地点', show: map.featureItems.markers.length > 0 },
  { key: 'road', name: '道路', show: map.featureItems.streets.length > 0 },
  { key: 'region', name: '区块', show: map.featureItems.regions.length > 0 },
].filter(k => k.show))
watch(kinds, list => { if (!list.some(k => k.key === filter.value)) filter.value = 'all' })
watch(filter, () => { limit.value = 50 })
const filtered = computed(() => map.nearby.filter(r => filter.value === 'all' || r.kind === filter.value))
const rows = computed(() => filtered.value.slice(0,limit.value).flatMap(row => {
  const hit = map.featureAt(row.key)
  if (!hit) return []
  const { layer, feature } = hit
  const kind = LAYER_KINDS.find(k => k.kind === layer.kind)!
  const category = categoryName(layer,featureCategory(layer,feature)) ?? kind.label
  const detail = [row.adjacent ? '相邻' + category : category, +row.distancePercent.toFixed(2) + '%', row.direction]
  return [{ key: row.key, name: featureName(layer, feature), detail: detail.join(' · '), icon: kind.icon, kind: layer.kind }]
}))
function select(key: string, kind: string) {
  const p = map.nearby.find(row => row.key === key)?.location ?? map.featurePoint(key)
  if (p) map.focusOn(p)
  map.stopPicking()
  map.select(kind,key)
}

let held = false
let timer: ReturnType<typeof setTimeout> | undefined
function show() {
  clearTimeout(timer)
  map.fadeRing = false
  map.adjusting = true
}
function release() {
  held = false
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (map.local?.ringWhileAdjusting && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      map.fadeRing = true
      timer = setTimeout(reset, 300)
    } else reset()
  }, 1000)
}
function reset() {
  clearTimeout(timer)
  map.adjusting = false
  map.fadeRing = false
  map.radiusPreview = null
}
function preview(event: Event) {
  show()
  map.radiusPreview = (event.target as HTMLInputElement).valueAsNumber / 1000
  if (!held) release()
}
function commit(event: Event) {
  try { map.setRadius((event.target as HTMLInputElement).valueAsNumber / 1000) }
  catch (error) { reportError(error, '调整半径没成功') }
  map.radiusPreview = null
}
function applyPercent(event: Event) {
  const field = event.target as HTMLInputElement
  const value = field.valueAsNumber
  if (Number.isFinite(value)) {
    try { map.setRadius(value / 100) }
    catch (error) { reportError(error, '调整半径没成功') }
  }
  field.value = String(+(map.radius * 100).toFixed(4))
  release()
}
onBeforeUnmount(reset)
</script>

<template>
  <div v-if="map.local" class="map-near" data-testid="map-near">
    <div class="map-range">附近半径
      <label><input type="number" class="map-input" min="0.1" max="80" step="any" inputmode="decimal" aria-label="附近半径占图宽百分比" data-testid="map-percent"
        :value="+(map.radius * 100).toFixed(4)" :disabled="map.readOnly" @focus="show" @blur="applyPercent"
        @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" @keydown.esc.stop="($event.target as HTMLInputElement).value = String(+(map.radius * 100).toFixed(4)); ($event.target as HTMLInputElement).blur()"> % 图宽</label>
      <input type="range" aria-label="附近半径" min="1" max="800" :value="Math.round(map.radius * 1000)" :aria-valuetext="(map.radius * 100).toFixed(1) + '% 图宽'" :disabled="map.readOnly" data-testid="map-radius"
        @pointerdown="held = true; show()" @pointerup="release" @pointercancel="held = false; reset()" @input="preview" @change="commit">
    </div>
    <Checkbox v-model="map.local.ringWhileAdjusting" label="附近圈只在调整范围时显示" @update:model-value="reset">附近圈只在调整范围时显示</Checkbox>
    <Checkbox v-model="map.local.snapPlaces" label="拖动时吸附地点">拖动时吸附地点（Alt 自由放）</Checkbox>
    <div v-if="kinds.length > 1" class="map-filters" aria-label="附近类别">
      <button v-for="k in kinds" :key="k.key" type="button" :aria-pressed="filter === k.key" :data-testid="'near-' + k.key" @click="filter = k.key">{{ k.name }}</button>
    </div>
    <div v-if="!rows.length" class="map-pos__hint">半径内没有东西，把半径调大试试</div>
    <div v-else class="map-near-list">
      <button v-for="r in rows" :key="r.key" type="button" :data-key="r.key" @click="select(r.key,r.kind)">
        <Icon :name="r.icon" :size="16" /><span>{{ r.name }}</span><small>{{ r.detail }}</small>
      </button>
      <button v-if="filtered.length > limit" type="button" @click="limit += 50">显示更多（还剩 {{ filtered.length - limit }}）</button>
    </div>
  </div>
</template>
