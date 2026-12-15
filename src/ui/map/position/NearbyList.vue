<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { categoryName, featureCategory, featureName, LAYER_KINDS, SOURCE_FEATURE, selectKindOf } from '../../../core/map/layers'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import { formatCellDistance } from '../../../core/map/grid'
import { reportError } from '../actions'

const map = useMapStore()
// 按图层筛（P8-F3 前端②，设计 P07）：参与「附近」的层 ≤ 3 个用按钮，多了用可搜索的多选；不选 = 全部。
//   半径内 0 个结果时保留筛选，给 [清除图层筛选] [扩大附近范围]。筛选只在这一页记着（本机界面态，不进存档）。
const limit = ref(50)
const layerOf = (key: string) => key.slice(0, key.lastIndexOf('/'))
/** 这张图上参与附近的层（按设置算，和显隐无关）。 */
const nearLayers = computed(() => map.sceneLayers.filter((l) => l.spatial?.nearby !== false).map((l) => ({ id: l.id, name: l.name })))
const picked = ref<Set<string>>(new Set())
watch(nearLayers, (list) => { const ids = new Set(list.map((l) => l.id)); if ([...picked.value].some((x) => !ids.has(x))) picked.value = new Set([...picked.value].filter((x) => ids.has(x))) })
watch(picked, () => { limit.value = 50 })
const togglePick = (id: string) => { const s = new Set(picked.value); if (s.has(id)) s.delete(id); else s.add(id); picked.value = s }
const pickQ = ref('')
const pickOpen = ref(false)
const pickList = computed(() => { const t = pickQ.value.trim().toLowerCase(); return t ? nearLayers.value.filter((l) => l.name.toLowerCase().includes(t)) : nearLayers.value })
const pickedNames = computed(() => nearLayers.value.filter((l) => picked.value.has(l.id)).map((l) => l.name))
function widen(): void { try { map.setRadius(Math.min(0.8, map.radius * 1.5)) } catch (error) { reportError(error, '调整半径没成功') } }
// 有网格（UNIT 4）：半径和距离按格与换算单位（骨架 §7.2.2）；存的仍是「占图宽的比例」（UNIT 1 数据不变）
const sceneW = computed(() => map.current?.width ?? 0)
const perCell = computed(() => (map.gridOn && sceneW.value ? map.gridOn.size / sceneW.value : null))
const cellsOf = (fraction: number) => (perCell.value ? fraction / perCell.value : null)
const radiusValue = computed(() => { const c = cellsOf(map.radius); return c === null ? +(map.radius * 100).toFixed(4) : +c.toFixed(2) })
const radiusText = computed(() => { const c = cellsOf(map.radius); return c === null ? (map.radius * 100).toFixed(1) + '% 图宽' : formatCellDistance(c, map.gridOn) })
const filtered = computed(() => map.nearby.filter(r => !picked.value.size || picked.value.has(layerOf(r.key))))
const rows = computed(() => filtered.value.slice(0,limit.value).flatMap(row => {
  const hit = map.featureAt(row.key)
  if (!hit) return []
  const { layer, feature } = hit
  const kind = LAYER_KINDS.find(k => k.kind === layer.kind) ?? SOURCE_FEATURE
  const category = categoryName(layer,featureCategory(layer,feature)) ?? kind.label
  const cells = cellsOf(row.distancePercent / 100)
  const detail = [row.adjacent ? '相邻' + category : category, cells === null ? +row.distancePercent.toFixed(2) + '%' : formatCellDistance(cells, map.gridOn), row.direction]
  return [{ key: row.key, name: featureName(layer, feature), detail: detail.join(' · '), icon: kind.icon, kind: selectKindOf(layer) }]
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
    try { map.setRadius(perCell.value ? value * perCell.value : value / 100) }
    catch (error) { reportError(error, '调整半径没成功') }
  }
  field.value = String(radiusValue.value)
  release()
}
onBeforeUnmount(reset)
</script>

<template>
  <div v-if="map.local" class="map-near" data-testid="map-near">
    <div class="map-range">附近半径
      <label><input type="number" class="map-input" :min="perCell ? undefined : 0.1" :max="perCell ? undefined : 80" step="any" inputmode="decimal" :aria-label="perCell ? '附近半径（格）' : '附近半径占图宽百分比'" data-testid="map-percent"
        :value="radiusValue" :disabled="map.readOnly" @focus="show" @blur="applyPercent"
        @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" @keydown.esc.stop="($event.target as HTMLInputElement).value = String(radiusValue); ($event.target as HTMLInputElement).blur()"> {{ perCell ? '格' : '% 图宽' }}</label>
      <small v-if="perCell && map.gridOn" class="map-row__meta" data-testid="map-radius-unit">{{ radiusText }}</small>
      <input type="range" aria-label="附近半径" min="1" max="800" :value="Math.round(map.radius * 1000)" :aria-valuetext="radiusText" :disabled="map.readOnly" data-testid="map-radius"
        @pointerdown="held = true; show()" @pointerup="release" @pointercancel="held = false; reset()" @input="preview" @change="commit">
    </div>
    <Checkbox v-model="map.local.ringWhileAdjusting" label="附近圈只在调整范围时显示" @update:model-value="reset">附近圈只在调整范围时显示</Checkbox>
    <Checkbox v-model="map.local.snapPlaces" label="拖动时吸附地点">拖动时吸附地点（Alt 自由放）</Checkbox>
    <div v-if="nearLayers.length > 1 && nearLayers.length <= 3" class="map-filters" aria-label="按图层筛选附近" data-testid="map-near-filter">
      <button type="button" :aria-pressed="!picked.size" @click="picked = new Set()">全部</button>
      <button v-for="l in nearLayers" :key="l.id" type="button" :aria-pressed="picked.has(l.id)" :data-layer="l.id" @click="togglePick(l.id)">{{ l.name }}</button>
    </div>
    <div v-else-if="nearLayers.length > 3" class="map-near-pick" data-testid="map-near-filter">
      <button class="trpg-btn trpg-btn--small" type="button" :aria-expanded="pickOpen" data-testid="map-near-filter-open" @click="pickOpen = !pickOpen">筛选图层：{{ picked.size ? `已选 ${picked.size} 层` : `全部 (${nearLayers.length})` }} ▾</button>
      <div v-if="pickOpen" class="map-near-pick__list">
        <input v-model="pickQ" class="map-input" type="search" placeholder="搜图层…" aria-label="搜图层">
        <Checkbox v-for="l in pickList" :key="l.id" :model-value="picked.has(l.id)" :label="`只看「${l.name}」`" @update:model-value="togglePick(l.id)">{{ l.name }}</Checkbox>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!picked.size" @click="picked = new Set()">清除图层筛选</button>
      </div>
    </div>
    <div v-if="!rows.length && picked.size" class="map-pos__hint" data-testid="map-near-empty-filtered">
      已筛选「{{ pickedNames.join('、') }}」（当前半径内暂无结果）
      <span class="map-form__inline"><button class="trpg-btn trpg-btn--small" type="button" @click="picked = new Set()">清除图层筛选</button><button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly" @click="widen">扩大附近范围</button></span>
    </div>
    <div v-else-if="!rows.length" class="map-pos__hint">半径内没有东西，把半径调大试试</div>
    <div v-else class="map-near-list">
      <button v-for="r in rows" :key="r.key" type="button" :data-key="r.key" @click="select(r.key,r.kind)">
        <Icon :name="r.icon" :size="16" /><span>{{ r.name }}</span><small>{{ r.detail }}</small>
      </button>
      <button v-if="filtered.length > limit" type="button" @click="limit += 50">显示更多（还剩 {{ filtered.length - limit }}）</button>
    </div>
  </div>
</template>
