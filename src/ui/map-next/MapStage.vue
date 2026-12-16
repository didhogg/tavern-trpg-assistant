<script setup lang="ts">
// 中央画布区（设计 D01、D04-A、Q4）。1A 的画布只有两种内容：
//   none  = 已开战役、一张图都没有 → 只在正中放「新建空白地图」起手卡，隐藏工具丸、缩放柱、比例尺、[◎]（防抢戏）
//   blank = 空白图（无底图无坐标）→ 不虚构位置、比例或底图
// 有底图的图在画布上怎么显示统一归 1B（随新画布宿主），这里不画。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MapCard from './MapCard.vue'
import MapToolPill from './MapToolPill.vue'
import { BREAK_SCALE_SHORT, scaleText, type Tier } from './layout'
import { openNewBlank } from './open-new-blank'
import { BLANK_SUB, BLANK_TITLE, NO_BASE_TIP, NO_MAPS, READ_ONLY_TIP } from './texts'

const props = defineProps<{ tier: Tier; width: number; mode: 'none' | 'blank' | 'base'; toolCollapsed: boolean }>()
defineEmits<{ toggleTools: [] }>()
const map = useMapStore()
const none = computed(() => props.mode === 'none')
const noBase = computed(() => props.mode !== 'base')
const scale = computed(() => scaleText(1, props.mode === 'base' ? { kind: 'uncalibrated' } : { kind: 'none' }, props.width))
const short = computed(() => props.width < BREAK_SCALE_SHORT)
</script>

<template>
  <div class="mn-stage" data-testid="map-stage" :data-mode="mode">
    <div v-if="none" class="mn-stage__start" data-testid="map-stage-start">
      <h2>{{ NO_MAPS }}</h2>
      <MapCard icon="map-trifold" title="新建空白地图" sub="先建位后补底图" :disabled="map.readOnly" :reason="READ_ONLY_TIP" testid="map-card-blank" @pick="openNewBlank()" />
    </div>
    <template v-else>
      <div v-if="mode === 'blank'" class="mn-stage__hint" data-testid="map-blank-hint">
        <strong>{{ BLANK_TITLE }}</strong>
        <span>{{ BLANK_SUB }}</span>
      </div>
      <MapToolPill :collapsed="toolCollapsed" :narrow="tier === 'narrow'" @toggle="$emit('toggleTools')" />
      <div class="mn-zoom" data-testid="map-zoom">
        <button v-for="z in [['plus', '放大'], ['minus', '缩小'], ['corners-out', '适应窗口']]" :key="z[1]" class="mn-zoom__btn" type="button" :disabled="noBase" :title="noBase ? NO_BASE_TIP : z[1]" :aria-label="z[1]"><Icon :name="z[0]" :size="16" /></button>
      </div>
      <div class="mn-scale" :class="{ 'is-short': short }" data-testid="map-scale"><span>{{ scale }}</span></div>
      <button class="mn-locate" type="button" :disabled="noBase" :title="noBase ? NO_BASE_TIP : '居中'" aria-label="居中" data-testid="map-locate"><Icon name="crosshair-simple" :size="18" /></button>
    </template>
  </div>
</template>
