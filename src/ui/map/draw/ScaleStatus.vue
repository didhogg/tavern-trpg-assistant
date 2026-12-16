<script setup lang="ts">
// 左下视图胶囊里的网格段（UNIT 4，设计 v5 D01 / §3.3 方案 G-A）：「[#] 5尺/格」。
// [#] = 网格一键显示 / 隐藏（亮 = 显示），只记在本机，只读也能用；和左栏「要素」网格那一行的眼睛、校准药丸里的「网格显示」是同一个开关。
// 没校准 =「比例未校准」，点它进网格校准。AI 那一半归 UNIT 9。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { scaleShort } from '../../../core/map/grid'
import Icon from '../../kit/Icon.vue'
import { useMapShell } from '../shell'

const map = useMapStore()
const shell = useMapShell()
const text = computed(() => scaleShort(map.gridOn))
const canOpen = computed(() => !map.ui?.tool && !map.readOnly && !map.placeBlocker)
</script>

<template>
  <template v-if="text">
    <button class="map-status__key" type="button" :aria-pressed="map.gridShown" :aria-label="map.gridShown ? '隐藏网格' : '显示网格'" :title="map.gridShown ? '隐藏网格（只影响你的屏幕）' : '显示网格（只影响你的屏幕）'" data-testid="map-grid-toggle" @click="map.setGridShown(!map.gridShown)"><Icon name="grid-four" :size="15" /></button>
    <span data-testid="map-scale">{{ text }}</span>
  </template>
  <button v-else class="map-status__link" type="button" :disabled="!canOpen" data-testid="map-scale" @click="shell.startTool('grid')">比例未校准</button>
</template>
