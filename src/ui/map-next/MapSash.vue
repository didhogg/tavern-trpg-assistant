<script setup lang="ts">
// 左右栏与画布之间的分隔线（设计 §4.4）：平时只有一条 1px 发丝线；8px 隐形热区悬停 120ms 或拖动时亮 2px 半透主色。
// 双击还原默认宽；键盘聚焦后 ←/→ 微调 16px。
import { ref } from 'vue'
import { SASH_HOT, SASH_KEY_STEP } from './layout'

const props = defineProps<{ side: 'left' | 'right'; width: number; min: number; max: number; label: string }>()
const emit = defineEmits<{ resize: [width: number]; reset: [] }>()
const dragging = ref(false)
let startX = 0
let startW = 0
const clamp = (n: number): number => Math.min(props.max, Math.max(props.min, Math.round(n)))
function down(e: PointerEvent): void {
  if (e.button !== 0) return
  e.preventDefault()
  dragging.value = true
  startX = e.clientX
  startW = props.width
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function move(e: PointerEvent): void {
  if (!dragging.value) return
  const dx = e.clientX - startX
  emit('resize', clamp(props.side === 'left' ? startW + dx : startW - dx))
}
function up(e: PointerEvent): void {
  dragging.value = false
  const el = e.currentTarget as HTMLElement
  if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
}
function key(e: KeyboardEvent): void {
  const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
  if (!dir) return
  e.preventDefault()
  emit('resize', clamp(props.width + (props.side === 'left' ? dir : -dir) * SASH_KEY_STEP))
}
</script>

<template>
  <div
class="mn-sash" :class="{ 'is-drag': dragging }" :style="{ width: SASH_HOT + 'px' }" role="separator" aria-orientation="vertical" tabindex="0" :aria-label="label" :aria-valuenow="width" :aria-valuemin="min" :aria-valuemax="max" :data-testid="`map-sash-${side}`"
    @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @dblclick="emit('reset')" @keydown="key">
<i />
</div>
</template>
