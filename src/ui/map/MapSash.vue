<script setup lang="ts">
// 侧栏拖宽分隔线（P8-3 A1，设计 v5 §4.1，12-16 修订）：透明热区骑在侧栏边线上、不占宽；悬停稍后淡亮 2px 细线，拖动时实色。
// 拖动改宽；双击回默认宽；聚焦后 ←/→ 每次 16px。只在用户亲手操作时发出新宽度（由外面写进本机记忆）。
import { ref } from 'vue'
import { KEY_STEP } from './side-widths'

const props = defineProps<{ side: 'left' | 'right'; value: number; min: number; max: number; def: number; label: string }>()
/** dragging：按住拖动开始 / 结束（外面据此让两侧耳标暂时让位）。 */
const emit = defineEmits<{ resize: [width: number]; dragging: [on: boolean] }>()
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
  emit('dragging', true)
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
  emit('dragging', false)
  const el = e.currentTarget as HTMLElement
  if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
  // 鼠标拖完不留焦点（有的内核会给鼠标点中的可聚焦元素套焦点框）；键盘 Tab 进来照常亮线
  el.blur()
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
    @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @lostpointercapture="dragging && (dragging = false, emit('dragging', false))"
    @dblclick="emit('resize', clamp(def))" @keydown="key"
  />
</template>
