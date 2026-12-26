<script setup lang="ts">
// 右栏「附近」区（设计 D20-B 规则表，P8-3 核心）：第 1 行 [范围半径 ▾] 真下拉 + 拖动栏 + 数字框；第 2 行 搜索 + [全部类别 ▾] + [↕][⇊]；下面按图层分组可折叠、全部列出不截断。
//   半径、类别筛选、折叠按图存本机（不写战役存档，只读窗也能用）；拖动中只改画布上的虚线圈，松手后列表才重排。附近不看左栏的显示开关（隐藏层的对象照常列出，行内带 [eye-slash]）。
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { displayToRadius, radiusRange, radiusToDisplay, sliderToValue, valueToSlider } from '../../core/map/nearby-radius'
import { selectKindOf } from '../../core/map/layers'
import { SCENE_NEARBY } from '../../core/map/scene-view'
import { gridOf } from '../../core/map/grid'
import { useMapStore } from '../../stores/map'
import Checkbox from '../kit/Checkbox.vue'
import FeatureMark from './FeatureMark.vue'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { calibratedGrid, categoryLabel, nearbyGroups, parseUnitValue, radiusUnit, unitValueText } from './nearby-view'
import { NEARBY_EMPTY, NEARBY_NONE_IN_RANGE, NEARBY_WAIT, NO_MAPS_NEARBY, nearbyFiltered, nearbyNoMatch } from './texts'
import { hoverRow } from './party-hover'

const props = defineProps<{ mode: 'none' | 'blank' | 'base' }>()
const map = useMapStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)

const placed = computed(() => !!map.partyMarker)
const off = computed(() => props.mode !== 'base' || !placed.value) // 没图 / 空白图 / 没放置：两行控件原位灰禁，不跳版
const width = computed(() => map.current?.width ?? 0)
const grid = computed(() => { const g = gridOf(map.current); return calibratedGrid(g) ? g : null })
const unit = computed(() => radiusUnit(grid.value))
const height = computed(() => map.current?.height ?? undefined)
const range = computed(() => radiusRange(width.value, map.cellPx, height.value))
const saved = computed(() => radiusToDisplay(map.radiusSaved, width.value, map.cellPx, height.value))
const live = ref<number | null>(null) // 拖动 / 输入中的界面数值
const shown = computed(() => live.value ?? saved.value)
const view = computed(() => map.ui?.nearby[map.current?._id ?? ''] ?? {})
const offSet = computed(() => new Set(view.value.off ?? []))
const foldSet = computed(() => new Set(view.value.fold ?? []))
const query = ref('')

// ── 半径：拖动栏（平方曲线）、数字框
const t = computed(() => valueToSlider(shown.value, range.value))
const dragging = ref(false)
const THUMB = 16
const fracOf = (v: number): number => displayToRadius(v, width.value, map.cellPx, height.value)
function setLive(v: number): void { live.value = v; map.radiusPreview = fracOf(v); map.adjusting = true; map.fadeRing = false }
let fadeTimer: ReturnType<typeof setTimeout> | undefined
function commit(): void {
  if (live.value !== null) map.setRadius(fracOf(live.value))
  live.value = null; map.radiusPreview = null; dragging.value = false
  clearTimeout(fadeTimer); fadeTimer = setTimeout(() => { map.adjusting = false; map.fadeRing = true }, 1500)
}
onBeforeUnmount(() => { clearTimeout(fadeTimer); map.radiusPreview = null; map.adjusting = false })
const slider = ref<HTMLElement | null>(null)
function fromPointer(e: PointerEvent): void {
  const el = slider.value
  if (!el) return
  const r = el.getBoundingClientRect()
  setLive(sliderToValue((e.clientX - r.left - THUMB / 2) / Math.max(1, r.width - THUMB), range.value)) // 轨道两端各让出半个拇指宽，拉满 = 拇指贴到最右端
}
function down(e: PointerEvent): void { if (off.value) return; dragging.value = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); fromPointer(e) }
function move(e: PointerEvent): void { if (dragging.value) fromPointer(e) }
function up(e: PointerEvent): void { if (!dragging.value) return; const el = e.currentTarget as HTMLElement; if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId); commit() }
function key(e: KeyboardEvent): void {
  const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0
  if (!d || off.value) return
  e.preventDefault()
  live.value = Math.min(range.value.hi, Math.max(range.value.lo, shown.value + d))
  commit()
}
const boxText = ref('')
const hint = ref('')
let hintTimer: ReturnType<typeof setTimeout> | undefined
watch([shown, unit], () => { boxText.value = unitValueText(shown.value, unit.value.per) }, { immediate: true })
function commitBox(): void {
  const v = parseUnitValue(boxText.value, unit.value.per)
  if (Number.isNaN(v)) { boxText.value = unitValueText(shown.value, unit.value.per); return }
  const c = Math.min(range.value.hi, Math.max(range.value.lo, v))
  if (c !== v) { hint.value = `最大 ${unitValueText(range.value.hi, unit.value.per)}（整张图）`; clearTimeout(hintTimer); hintTimer = setTimeout(() => { hint.value = '' }, 2400) }
  live.value = c; commit()
}
function boxKey(e: KeyboardEvent): void {
  if (e.key === 'Enter') { e.preventDefault(); commitBox(); (e.target as HTMLElement).blur() }
  else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const step = (e.shiftKey ? 10 : 1) * (e.key === 'ArrowUp' ? 1 : -1); live.value = Math.min(range.value.hi, Math.max(range.value.lo, shown.value + step)); commit() }
}
const modeValue = ref('radius')

// ── 列表、类别筛选、折叠
const layerList = computed(() => [...map.sceneLayers.map((l) => ({ id: l.id, name: l.name })), { id: SCENE_NEARBY, name: '场景物件' }])
const result = computed(() => nearbyGroups(map.nearbyVisible, layerList.value, { width: width.value, grid: grid.value }, { off: offSet.value, query: query.value }))
const catLabel = computed(() => categoryLabel(result.value.categories.filter((c) => c.on).length, result.value.categories.length))
const catQuery = ref('')
const catRows = computed(() => (catQuery.value.trim() ? result.value.categories.filter((c) => c.name.includes(catQuery.value.trim())) : result.value.categories))
function setOff(ids: string[]): void { map.setNearbyView({ off: ids }) }
function toggleCat(id: string, on: boolean): void { const s = new Set(offSet.value); if (on) s.delete(id); else s.add(id); setOff([...s]) }
function allCats(on: boolean): void { setOff(on ? [] : result.value.categories.map((c) => c.id)) }
const searching = computed(() => !!query.value.trim())
const isOpen = (id: string): boolean => searching.value || !foldSet.value.has(id)
function toggleFold(id: string): void { const s = new Set(foldSet.value); if (s.has(id)) s.delete(id); else s.add(id); map.setNearbyView({ fold: [...s] }) }
const groupIds = computed(() => result.value.groups.map((g) => g.id))
const allClosed = computed(() => groupIds.value.every((id) => foldSet.value.has(id)))
const emptyText = computed(() => {
  if (props.mode === 'none') return NO_MAPS_NEARBY
  if (props.mode === 'blank') return NEARBY_EMPTY
  if (!placed.value) return NEARBY_WAIT
  if (result.value.groups.length) return ''
  if (searching.value) return nearbyNoMatch(query.value.trim())
  if (offSet.value.size && result.value.categories.length) return nearbyFiltered(offSet.value.size)
  return map.sceneLayers.length ? NEARBY_NONE_IN_RANGE : NEARBY_EMPTY
})
function pick(key: string, layerId: string): void {
  if (layerId === SCENE_NEARBY) {
    const row = map.nearbyVisible.find((r) => r.key === key), [collection, id] = key.split(':')
    if (collection === 'notes') map.select('pin', id!); else map.select('object', key)
    if (row?.location) map.focusOn(row.location)
    return
  }
  const h = map.featureAt(key)
  const p = map.featurePoint(key)
  map.select(h ? selectKindOf(h.layer) : layerId, key)
  if (p) map.focusOn(p)
}
const hoverIn = (key: string): void => { hoverRow.key = key }
const hoverOut = (key: string): void => { if (hoverRow.key === key) hoverRow.key = null }
</script>

<template>
  <section class="mn-near" :data-off="off ? 'true' : undefined" data-testid="map-nearby-area">
    <div class="mn-near__ctl">
      <div class="mn-near__row1">
        <SelectField v-model="modeValue" label="附近模式" :options="[{ value: 'radius', label: '范围半径' }]" :disabled="off" class="mn-near__mode" data-testid="map-near-mode" />
        <div ref="slider" class="mn-near__slider" :class="{ 'is-drag': dragging }" role="slider" tabindex="0" :aria-disabled="off" aria-label="附近范围半径" :aria-valuemin="range.lo" :aria-valuemax="range.hi" :aria-valuenow="shown" :aria-valuetext="`${boxText} ${unit.label}`" data-testid="map-near-slider" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @keydown="key">
          <i class="mn-near__track"><b :style="{ width: `calc((100% - 16px) * ${t})` }" /></i>
          <i class="mn-near__thumb" :style="{ left: `calc(8px + (100% - 16px) * ${t})` }" />
          <span v-if="dragging" class="mn-near__bubble" :style="{ left: `calc(8px + (100% - 16px) * ${t})` }" data-testid="map-near-bubble">{{ boxText }}{{ unit.label === '% 图宽' ? '%' : unit.label }}</span>
        </div>
        <input v-model="boxText" class="mn-near__box" type="text" inputmode="numeric" :disabled="off" aria-label="附近范围半径数值" data-testid="map-near-box" @keydown="boxKey" @blur="commitBox" />
        <span class="mn-near__unit">{{ unit.label }}</span>
      </div>
      <p v-if="hint" class="mn-near__hint" role="status" data-testid="map-near-hint">{{ hint }}</p>
      <div class="mn-near__row2">
        <label class="mn-search mn-search--tree"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="text" :placeholder="`搜附近 ${result.total} 项…`" :disabled="off" aria-label="搜附近" data-testid="map-near-search" autocomplete="off" /><button v-if="query" class="mn-iconbtn" type="button" aria-label="清除搜索" data-testid="map-near-search-x" @click="query = ''"><Icon name="x" :size="12" /></button></label>
        <PopoverRoot>
          <PopoverTrigger as-child>
            <button class="mn-ghost mn-small mn-near__cat" type="button" :disabled="off" aria-label="按类别筛选" data-testid="map-near-cat">{{ catLabel }}<Icon name="caret-down" :size="12" /></button>
          </PopoverTrigger>
          <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
            <PopoverContent class="mn-near__catpop" side="bottom" align="end" :side-offset="6" :collision-padding="8" data-testid="map-near-catpop">
              <input v-if="result.categories.length > 8" v-model="catQuery" class="mn-near__catfind" type="text" placeholder="搜类别…" aria-label="搜类别" />
              <Checkbox :model-value="!offSet.size" label="全部类别" @update:model-value="allCats($event)">全部类别</Checkbox>
              <i class="mn-near__catsep" />
              <div class="mn-near__catlist">
                <div v-for="c in catRows" :key="c.id" class="mn-near__catrow"><Checkbox :model-value="c.on" :label="c.name" :data-testid="`map-near-cat-${c.id}`" @update:model-value="toggleCat(c.id, $event)"><span class="mn-near__catname">{{ c.name }}</span></Checkbox><span class="mn-near__catn">{{ c.count }}</span></div>
              </div>
            </PopoverContent>
          </PopoverPortal>
        </PopoverRoot>
        <button class="mn-ghost mn-small mn-near__fold" type="button" :disabled="off || !groupIds.length" :aria-label="allClosed ? '全部展开' : '全部收起'" data-testid="map-near-fold-all" @click="map.setNearbyView({ fold: allClosed ? [] : groupIds })">{{ allClosed ? '展开' : '收起' }}</button>
      </div>
    </div>
    <div class="mn-near__list" data-testid="map-nearby">
      <p v-if="emptyText" class="mn-near__empty" data-testid="map-nearby-empty">
{{ emptyText }}
        <button v-if="searching && placed && props.mode === 'base'" class="mn-link" type="button" @click="query = ''">清除搜索</button>
        <button v-else-if="offSet.size && placed && result.total === 0 && map.nearbyVisible.length" class="mn-link" type="button" @click="allCats(true)">显示全部类别</button>
      </p>
      <template v-else>
        <section v-for="g in result.groups" :key="g.id" class="mn-near__group" :data-testid="`map-near-group-${g.id}`">
          <button class="mn-near__ghead" type="button" :aria-expanded="isOpen(g.id)" @click="toggleFold(g.id)"><Icon :name="isOpen(g.id) ? 'caret-down' : 'caret-right'" :size="12" /><span class="mn-near__gname">{{ g.name }}</span><span class="mn-near__gn">{{ g.count }}</span></button>
          <ul v-if="isOpen(g.id)">
            <li v-for="it in g.items" :key="it.key">
              <button class="mn-near__item" :class="{ 'is-sel': map.selected?.id === it.key }" type="button" :data-testid="`map-near-item-${it.key}`" @click="pick(it.key, g.id)" @pointerenter="hoverIn(it.key)" @pointerleave="hoverOut(it.key)" @focus="hoverIn(it.key)" @blur="hoverOut(it.key)">
                <Icon v-if="g.id === SCENE_NEARBY" name="map-pin" :size="14" /><FeatureMark v-else :feature-key="it.key" :layer-id="g.id" /><span class="mn-near__iname" :title="it.name">{{ it.name }}</span>
                <span class="mn-near__dist">{{ it.text }}</span>
              </button>
            </li>
          </ul>
        </section>
      </template>
    </div>
  </section>
</template>
