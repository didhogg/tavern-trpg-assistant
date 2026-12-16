<script setup lang="ts">
// 侧栏拖宽分隔线（P8-3 A1，设计 v5 §4.1）：贴在侧栏靠画布的内边缘，悬停亮 2px 主色线。
// 拖动改宽；双击回默认宽；聚焦后 ←/→ 每次 16px。只在用户亲手操作时发出新宽度（由外面写进本机记忆）。
import { ref } from 'vue'
import { KEY_STEP } from './side-widths'

const props = defineProps<{ side: 'left' | 'right'; value: number; min: number; max: number; def: number; label: string }>()
const emit = defineEmits<{ resize: [width: number] }>()
const dragging = ref(false)
let startX = 0
let startW = 0

const clamp = (v: number): number => Math.round(Math.min(props.max, Math.max(props.min, v)))
/** 往画布方向拖 = 变宽：左栏向右、右栏向左。 */
const sign = (): number => (props.side === 'left' ? 1 : -1)

function down(e: PointerEvent): void {
  if (e.button !== 0) return
  e.preventDefault()
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  dragging.value = true
  startX = e.clientX
  startW = props.value
}
function move(e: PointerEvent): void {
  if (!dragging.value) return
  const next = clamp(startW + sign() * (e.clientX - startX))
  if (next !== props.value) emit('resize', next)
}
function up(e: PointerEvent): void {
  if (!dragging.value) return
  dragging.value = false
  const el = e.currentTarget as HTMLElement
  if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
}
function key(e: KeyboardEvent): void {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!d) return
  e.preventDefault()
  emit('resize', clamp(props.value + sign() * d * KEY_STEP))
}
</script>

<template>
  <div
    class="map-sash" :class="`map-sash--${side}`" role="separator" aria-orientation="vertical" tabindex="0"
    :aria-label="label" :aria-valuenow="value" :aria-valuemin="min" :aria-valuemax="max" :data-dragging="dragging ? 'true' : undefined"
    title="拖动调宽 · 双击恢复默认宽度" :data-testid="`map-sash-${side}`"
    @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @lostpointercapture="dragging = false"
    @dblclick="emit('resize', clamp(def))" @keydown="key"
  />
</template>
