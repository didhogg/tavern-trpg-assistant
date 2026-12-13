<script setup lang="ts">
// 底部「# 网格校准」工作台（UNIT 4，骨架 §7.5.2 的控件；排法照 tavern-map 0.4.5 网格面板）：
//   类型（无 / 方格 / 4 种六角 = 官方 GRID_TYPES 0–5）· 格宽 [−][数][+] + 滑杆 · X / Y 偏移 · 1 格 ≈ [数][单位]（单位照 tavern-map 输入框 + 候选）· ☑ 退出后仍显示网格。
//   画布上「0,0」/「↘」拉手和 Alt+滚轮见 grid-handles.ts。改动先画草稿，停手 0.3 秒写存档；关工作台时马上写（stores/map.ts setGrid / flushGrid）。
import { computed, onBeforeUnmount } from 'vue'
import { useMapStore } from '../../../stores/map'
import { GRID_TYPES, gridOrigin, type GridSpec, type GridType } from '../../../core/map/grid'
import Stepper from '../../kit/Stepper.vue'
import Checkbox from '../../kit/Checkbox.vue'

const map = useMapStore()
const g = computed<GridSpec | null>(() => map.grid)
// 没校准过（官方默认网格）= 显示成「无」，点一种才算校准
const type = computed(() => (g.value?.calibrated ? g.value.type : 0))
const off = computed(() => map.readOnly || !g.value)
// tavern-map 的单位候选（datalist），前面加 5e 中文常用的「尺」
const UNITS = ['尺', '米', '公里', '英里', '英尺', '里', '格']
const maxSize = computed(() => Math.max(50, Math.round(Math.min(800, Math.max(map.current?.width ?? 0, map.current?.height ?? 0) / 4))))
const set = (patch: Partial<GridSpec>) => { if (!off.value) map.setGrid(patch) }
const setType = (t: GridType) => set({ type: t })
const size = computed(() => g.value?.size ?? 100)
const step = (k: number) => set({ size: Math.max(4, Math.round((size.value + k) * 100) / 100) })
const origin = computed(() => (g.value ? gridOrigin(g.value) : { x: 0, y: 0 }))
const num = (e: Event) => (e.target as HTMLInputElement).valueAsNumber
onBeforeUnmount(() => { void map.flushGrid() })
</script>

<template>
  <div class="map-grid-bench" data-testid="map-grid-bench">
    <div v-if="!g" class="map-note">这张图的网格读不出来</div>
    <template v-else>
      <div class="map-draw__row" role="group" aria-label="网格类型">
        <span class="map-draw__label">类型</span>
        <button v-for="t in GRID_TYPES" :key="t.type" class="map-draw__kind" type="button" :aria-pressed="type === t.type" :disabled="off" :data-testid="`map-grid-type-${t.type}`" @click="setType(t.type)">{{ t.label }}</button>
      </div>
      <div v-if="type !== 0" class="map-draw__row">
        <span class="map-draw__label">格宽</span>
        <Stepper :value="`${Math.round(size * 10) / 10} 像素`" minus-label="格宽减一" plus-label="格宽加一" :minus-disabled="off || size <= 4" :plus-disabled="off" @minus="step(-1)" @plus="step(1)" />
        <input class="map-grid-bench__range" type="range" min="4" :max="maxSize" step="0.5" :value="size" :disabled="off" aria-label="格宽" data-testid="map-grid-size-range" @input="set({ size: num($event) })">
        <input class="map-input map-grid-bench__num" type="number" min="4" step="0.5" :value="size" :disabled="off" aria-label="格宽像素" data-testid="map-grid-size" @change="set({ size: Math.max(4, num($event) || size) })">
      </div>
      <div v-if="type !== 0" class="map-draw__row">
        <label class="map-draw__size">X 偏移 <input class="map-input map-grid-bench__num" type="number" step="1" :value="Math.round(origin.x)" :disabled="off" aria-label="X 偏移" data-testid="map-grid-x" @change="set({ shiftX: -(num($event) || 0) })"></label>
        <label class="map-draw__size">Y 偏移 <input class="map-input map-grid-bench__num" type="number" step="1" :value="Math.round(origin.y)" :disabled="off" aria-label="Y 偏移" data-testid="map-grid-y" @change="set({ shiftY: -(num($event) || 0) })"></label>
      </div>
      <div v-if="type !== 0" class="map-draw__row">
        <span class="map-draw__label">换算</span>
        <label class="map-draw__size">1 格 ≈ <input class="map-input map-grid-bench__num" type="number" min="0" step="any" :value="g.distance" :disabled="off" aria-label="每格距离" data-testid="map-grid-distance" @change="set({ distance: Math.max(0, num($event) || 0) })"></label>
        <input class="map-input map-grid-bench__unit" type="text" list="map-grid-units" :value="g.units" placeholder="尺" :disabled="off" aria-label="换算单位" data-testid="map-grid-units" @change="set({ units: ($event.target as HTMLInputElement).value.trim() })">
        <datalist id="map-grid-units"><option v-for="u in UNITS" :key="u" :value="u" /></datalist>
        <Checkbox :model-value="g.visible" label="退出后仍显示网格" :disabled="off" data-testid="map-grid-visible" @update:model-value="(v: boolean) => set({ visible: v })">退出后仍显示网格</Checkbox>
      </div>
      <div v-if="type !== 0" class="map-draw__hint">提示：拖画布上的「0,0」挪网格、拖「↘」改格宽；Alt+滚轮细调格宽</div>
    </template>
  </div>
</template>
