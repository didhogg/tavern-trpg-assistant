<script setup lang="ts">
// [迷雾] 下栏（6C-3 §5，2026-12-30 改成和 [画图] 一样：上栏选做什么，这里一行一项调怎么做）。
import Icon from '../kit/Icon.vue'
import { useMapStore } from '../../stores/map'
import { useFogTool } from './fog-tool'
import { useMapTools } from './tools'

const fog = useFogTool(), map = useMapStore(), tools = useMapTools()
const num = (e: Event): number => Number((e.target as HTMLInputElement).value)
</script>

<template>
  <div class="mn-bench__row" data-testid="map-fog-body">
    <b>画法</b>
    <span class="mn-seg" role="group" aria-label="画法"><button v-for="s in fog.shapes" :key="s.v" class="mn-seg__b" :class="{ 'is-on': fog.shape === s.v }" type="button" :disabled="s.off" :aria-pressed="fog.shape === s.v" :data-testid="`map-fog-${s.v}`" @click="fog.shape = s.v">{{ s.label }}</button></span>
    <button v-if="!map.gridOn" class="mn-link" type="button" data-testid="map-fog-calibrate" @click="tools.select('grid')">去校准</button>
  </div>
  <label v-if="fog.shape === 'brush'" class="mn-bench__row">
    <b>大小</b><input v-model.number="fog.size" class="mn-bench__range" type="range" :min="fog.sizeRange.min" :max="fog.sizeRange.max" :step="fog.sizeRange.step" aria-label="画笔大小" data-testid="map-fog-size"><output>{{ fog.sizeText }}</output>
  </label>
  <div class="mn-bench__row">
    <b>看多远</b><input class="mn-bench__range" type="range" :min="fog.range.min" :max="fog.range.max" :step="fog.range.step" :value="fog.distance ?? fog.range.max" :disabled="!map.fogNow" aria-label="看多远" data-testid="map-fog-reach" @input="fog.dragReach(num($event))" @change="fog.setReach(num($event))"><output data-testid="map-fog-reach-read">{{ fog.reachText }}</output>
    <button v-if="fog.reachSet" class="mn-iconbtn" type="button" title="用回默认" aria-label="看多远用回默认" data-testid="map-fog-reach-default" @click="fog.setReach(undefined)"><Icon name="arrow-counter-clockwise" :size="13" /></button>
  </div>
  <div class="mn-bench__row mn-bench__acts">
    <b>整张图</b>
    <button class="mn-pod mn-pod--tool" type="button" data-testid="map-fog-all-reveal" @click="fog.whole('reveal')">全部揭开</button>
    <button class="mn-pod mn-pod--tool" type="button" data-testid="map-fog-all-forget" @click="fog.whole('forget')">全部遮住</button>
    <button class="mn-pod mn-pod--tool" type="button" data-testid="map-fog-reset" @click="fog.whole('reset')">重置探索</button>
  </div>
</template>
