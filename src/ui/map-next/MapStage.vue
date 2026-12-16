<script setup lang="ts">
// 中央画布区（设计 D01、Q4）。1A 的画布只有「空白图」一种内容：无底图无坐标，不虚构位置、比例或底图。
// 有底图的图怎么在画布上显示属 1B（画布底图加载）——这里不画，等设计 agent 补图（见交付报告 Q8）。
import { computed } from 'vue'
import Icon from '../kit/Icon.vue'
import MapToolPill from './MapToolPill.vue'
import { BREAK_SCALE_SHORT, scaleText, type Tier } from './layout'
import { BLANK_SUB, BLANK_TITLE, NO_BASE_TIP } from './texts'

const props = defineProps<{ tier: Tier; width: number; blank: boolean; toolCollapsed: boolean }>()
defineEmits<{ toggleTools: [] }>()
const scale = computed(() => scaleText(1, props.blank ? { kind: 'none' } : { kind: 'uncalibrated' }, props.width))
const short = computed(() => props.width < BREAK_SCALE_SHORT)
</script>

<template>
  <div class="mn-stage" data-testid="map-stage" :data-blank="blank ? 'true' : 'false'">
    <div v-if="blank" class="mn-stage__hint" data-testid="map-blank-hint">
      <strong>{{ BLANK_TITLE }}</strong>
      <span>{{ BLANK_SUB }}</span>
    </div>
    <MapToolPill :collapsed="toolCollapsed" :narrow="tier === 'narrow'" @toggle="$emit('toggleTools')" />
    <div class="mn-zoom" data-testid="map-zoom">
      <button v-for="z in [['plus', '放大'], ['minus', '缩小'], ['corners-out', '适应窗口']]" :key="z[1]" class="mn-zoom__btn" type="button" :disabled="blank" :title="blank ? NO_BASE_TIP : z[1]" :aria-label="z[1]"><Icon :name="z[0]" :size="16" /></button>
    </div>
    <div class="mn-scale" :class="{ 'is-short': short }" data-testid="map-scale"><span>{{ scale }}</span></div>
    <button class="mn-locate" type="button" :disabled="blank" :title="blank ? NO_BASE_TIP : '居中'" aria-label="居中" data-testid="map-locate"><Icon name="crosshair-simple" :size="18" /></button>
  </div>
</template>
