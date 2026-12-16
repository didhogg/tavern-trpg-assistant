<script setup lang="ts">
// 测距的药丸控制条（设计 v5 D03 · T1，只做现有能力）：「测距 · 共 45 尺（9 格）│ [清除]」。不写存档，没有工作台。
import { computed } from 'vue'
import Icon from '../../kit/Icon.vue'
import { preview } from './objects-layer'

const text = computed(() => (preview.ruler.length >= 2 && preview.rulerText ? `测距 · 共 ${preview.rulerText}` : '测距'))
function clear(): void { preview.ruler = []; preview.rulerText = '' }
</script>

<template>
  <span class="map-pill__label" data-testid="map-pill-label"><Icon name="ruler" :size="15" /> {{ text }}</span>
  <span class="map-pill__sep" aria-hidden="true" />
  <button class="map-tool" type="button" :disabled="preview.ruler.length < 2" data-testid="map-ruler-clear" @click="clear">清除</button>
</template>
