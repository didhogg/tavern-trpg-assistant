<script setup lang="ts">
// 中央画布区（设计 D01、D04 全空态区分总规范）。战役已开时画布控件一个不少：工具丸、缩放柱、比例胶囊、[◎] 永远在原位，
// 没有底图 / 没有地图时只是灰禁。画布中央按状态换同构方框：
//   none  = C1 战役完全没有地图 → 可点主方框「添加地图」（直进 D09）
//   blank = C5 空白图 → 静默方框「这张地图还没有底图」（1A/1B 导入未开放前）
// 有底图的图怎么在画布上显示统一归 1B（随新画布宿主），这里不画。
import { computed, ref } from 'vue'
import { baseOf } from '../../core/map/base'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MapCanvas from './MapCanvas.vue'
import MapCard from './MapCard.vue'
import MapToolPill from './MapToolPill.vue'
import { BREAK_SCALE_SHORT, scaleText, type Tier } from './layout'
import { openNewBlank } from './open-new-blank'
import { ADD_MAP, ADD_MAP_SUB, BLANK_SUB, BLANK_TITLE, LOCATE_TIP, NO_BASE_TIP, READ_ONLY_LINES, READ_ONLY_TIP } from './texts'

const props = defineProps<{ tier: Tier; width: number; mode: 'none' | 'blank' | 'base'; toolCollapsed: boolean }>()
defineEmits<{ toggleTools: [] }>()
const map = useMapStore()
const noBase = computed(() => props.mode !== 'base')
/** 目前只有图片底图能在画布上画；别的底图种类归后面的小单元。 */
const canvasOn = computed(() => props.mode === 'base' && !!map.current && !!map.level && baseOf(map.level).kind === 'image')
const canvas = ref<InstanceType<typeof MapCanvas> | null>(null)
const phase = ref<'loading' | 'ready' | 'file-missing' | 'net-failed'>('loading')
const zoom = ref({ factor: 1, canIn: false, canOut: false })
const ready = computed(() => canvasOn.value && phase.value === 'ready')
const scale = computed(() => scaleText(zoom.value.factor, props.mode === 'base' ? { kind: 'uncalibrated' } : { kind: 'none' }, props.width))
const zoomBtns = computed(() => [
  { icon: 'plus', label: '放大', on: ready.value && zoom.value.canIn, run: () => canvas.value?.zoomIn() },
  { icon: 'minus', label: '缩小', on: ready.value && zoom.value.canOut, run: () => canvas.value?.zoomOut() },
  { icon: 'corners-out', label: '适应窗口', on: ready.value, run: () => canvas.value?.fit() },
])
const short = computed(() => props.width < BREAK_SCALE_SHORT)
</script>

<template>
  <div class="mn-stage" data-testid="map-stage" :data-mode="mode">
    <div class="mn-stage__center">
      <template v-if="mode === 'none'">
        <MapCard icon="map-trifold" :title="ADD_MAP" :sub="ADD_MAP_SUB" :disabled="map.readOnly" :reason="READ_ONLY_TIP" testid="map-card-add" @pick="openNewBlank()" />
        <p v-if="map.readOnly" class="mn-lock" data-testid="map-readonly-note"><Icon name="lock" :size="14" /><span><span v-for="s in READ_ONLY_LINES" :key="s" class="mn-lock__s">{{ s }}</span></span></p>
      </template>
      <MapCard v-else-if="mode === 'blank'" static icon="map-trifold" :title="BLANK_TITLE" :sub="BLANK_SUB" testid="map-blank-hint" />
    </div>
    <MapCanvas v-if="canvasOn && map.current && map.level" :key="`${map.current._id}:${map.level._id}`" ref="canvas" :scene="map.current" :level="map.level" @zoom="zoom = $event" @phase="phase = $event" />
    <MapToolPill :collapsed="toolCollapsed" :narrow="tier === 'narrow'" @toggle="$emit('toggleTools')" />
    <div class="mn-zoom" data-testid="map-zoom">
      <button v-for="z in zoomBtns" :key="z.label" class="mn-zoom__btn" type="button" :disabled="!z.on" :title="noBase ? NO_BASE_TIP : z.label" :aria-label="z.label" :data-testid="`map-zoom-${z.icon}`" @click="z.run()"><Icon :name="z.icon" :size="16" /></button>
    </div>
    <div class="mn-scale" :class="{ 'is-short': short }" data-testid="map-scale"><span>{{ scale }}</span></div>
    <button class="mn-locate" type="button" disabled :title="noBase ? NO_BASE_TIP : LOCATE_TIP" aria-label="居中" data-testid="map-locate"><Icon name="crosshair-simple" :size="18" /></button>
  </div>
</template>
