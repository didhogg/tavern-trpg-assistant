<script setup lang="ts">
// 左下状态里的比例（UNIT 4，骨架 §7.1：「1.5× · 5尺/格」；没校准 =「比例未校准」，点它打开 [# 网格]）。AI 那一半归 UNIT 9。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { scaleShort } from '../../../core/map/grid'
import { useMapShell } from '../shell'

const map = useMapStore()
const shell = useMapShell()
const text = computed(() => scaleShort(map.gridOn))
const canOpen = computed(() => !map.ui?.tool && !map.readOnly && !map.placeBlocker)
</script>

<template>
  <span v-if="text" data-testid="map-scale">{{ text }}</span>
  <button v-else class="map-status__link" type="button" :disabled="!canOpen" data-testid="map-scale" @click="shell.startTool('grid')">比例未校准</button>
</template>
