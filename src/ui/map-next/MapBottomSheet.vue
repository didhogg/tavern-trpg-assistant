<script setup lang="ts">
// 极窄（<440px）下栏 = 原右栏下移，三态（设计 §4.5）：40px 摘要条 / 默认 36% 半展（顶部拉杠可拖高）/ 最高 65%。
import Icon from '../kit/Icon.vue'
import MapRightPanel from './MapRightPanel.vue'
import { NO_MAPS, NOT_PLACED, PHASE_1B } from './texts'
import { SHEET_MAX_RATIO, SHEET_MIN_RATIO, type SheetState } from './layout'

const props = defineProps<{ state: SheetState; height: number; total: number; mode: 'none' | 'blank' | 'base' }>()
const emit = defineEmits<{ state: [s: SheetState]; ratio: [r: number] }>()
let startY = 0
let startH = 0
let dragging = false
function down(e: PointerEvent): void { dragging = true; startY = e.clientY; startH = props.height; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
function move(e: PointerEvent): void {
  if (!dragging) return
  const r = Math.min(SHEET_MAX_RATIO, Math.max(SHEET_MIN_RATIO, (startH + (startY - e.clientY)) / props.total))
  emit('ratio', r)
}
function up(e: PointerEvent): void { dragging = false; const el = e.currentTarget as HTMLElement; if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId) }
</script>

<template>
  <section class="mn-sheet" :style="{ height: height + 'px' }" :data-state="state" data-testid="map-sheet">
    <div v-if="state === 'collapsed'" class="mn-sheet__bar" data-testid="map-sheet-bar">
      <button class="mn-iconbtn" type="button" aria-label="展开队伍与附近" data-testid="map-sheet-expand" @click="emit('state', 'half')"><Icon name="caret-up" :size="16" /></button>
      <span class="mn-sheet__sum"><Icon name="crosshair-simple" :size="16" />队伍 · {{ mode === 'none' ? NO_MAPS : NOT_PLACED }}{{ mode === 'blank' ? ' · 空白地图' : '' }}</span>
      <button class="mn-ghost mn-small" type="button" disabled :title="PHASE_1B">居中</button>
    </div>
    <template v-else>
      <div class="mn-sheet__grip" role="separator" aria-orientation="horizontal" aria-label="拖动调整下栏高度" tabindex="0" data-testid="map-sheet-grip" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"><i /></div>
      <button class="mn-iconbtn mn-sheet__fold" type="button" aria-label="收起为摘要条" data-testid="map-sheet-fold" @click="emit('state', 'collapsed')"><Icon name="caret-down" :size="16" /></button>
      <div class="mn-sheet__body"><MapRightPanel :mode="mode" /></div>
    </template>
  </section>
</template>
