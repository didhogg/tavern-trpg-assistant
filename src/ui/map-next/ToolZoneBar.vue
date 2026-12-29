<script setup lang="ts">
// 明暗区的下栏（6C-1 §4）：画之前挑时段；选中后改。导入的“调亮 / 调暗”两种算法原样保留，只改数。
import { computed } from 'vue'
import { TIMES_OF_DAY } from '../../core/map/vendor/atlas-lighting/app/lighting/timesOfDay'
import { useLightTool } from './light-tool'
import { useMapStore } from '../../stores/map'

const map = useMapStore(), tool = useLightTool()
const NAMES = ['白昼', '黄昏', '夜晚', '漆黑'], HOW = ['暗度设为', '在原来基础上调亮', '在原来基础上调暗']
const times = TIMES_OF_DAY.map((t, i) => ({ id: t.value, label: NAMES[i]!, darkness: Math.round((1 - t.ambient) * 100) / 100 }))
const zone = computed(() => tool.selectedZone)
const mode = computed(() => zone.value?.mode ?? 0)
const value = computed(() => zone.value?.modifier ?? tool.zonePen)
const pick = (darkness: number): void => { if (zone.value) void tool.changeZone({ mode: 0, modifier: darkness }); else tool.zonePen = darkness }
const typed = (e: Event): void => { const v = Math.max(0, Math.min(100, Number((e.target as HTMLInputElement).value))) / 100; if (!Number.isFinite(v)) return; if (zone.value) void tool.changeZone({ modifier: v }); else tool.zonePen = v }
</script>

<template>
  <div class="mn-bench__row" data-testid="map-bench-zone">
    <b>里面</b>
    <span class="mn-seg mn-seg--wrap" role="group" aria-label="明暗区时段"><button v-for="t in times" :key="t.id" class="mn-seg__b" :class="{ 'is-on': mode === 0 && Math.abs(value - t.darkness) < 0.005 }" type="button" :disabled="map.readOnly" :data-testid="`map-zone-${t.id}`" @click="pick(t.darkness)">{{ t.label }}</button></span>
    <label class="mn-gf"><span>{{ HOW[mode] ?? HOW[0] }}</span><input class="trpg-input mn-bench__num" type="number" min="0" max="100" :value="Math.round(value * 100)" :disabled="map.readOnly" data-testid="map-zone-value" @change="typed" @keydown.stop @keyup.stop><span>%</span></label>
    <span v-if="zone && !map.readOnly" class="mn-bench__hint">{{ tool.shapeRing ? '拖角改形状，拖边中间的小点加一个角，拖中间的十字整块搬' : '这块不是单个多边形，只能改明暗或删掉' }}</span>
  </div>
</template>
