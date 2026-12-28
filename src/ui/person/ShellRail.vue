<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/** wheel = 直接滚滚轮就能横向滑（状态栏）；否则要按住 Shift（不抢页面滚动）。 */
const props = defineProps<{ label: string; wheel?: boolean }>()
const track = ref<HTMLElement | null>(null)
const content = ref<HTMLElement | null>(null)
const left = ref(false)
const right = ref(false)
let observer: ResizeObserver | undefined

function sync(): void {
  const el = track.value
  if (!el) return
  left.value = el.scrollLeft > 1
  right.value = el.scrollWidth - el.clientWidth - el.scrollLeft > 1
}
onMounted(() => {
  observer = new ResizeObserver(sync)
  if (track.value) observer.observe(track.value)
  if (content.value) observer.observe(content.value)
  sync()
})
onBeforeUnmount(() => observer?.disconnect())

function onWheel(event: WheelEvent): void {
  const el = track.value
  if (!el || !(props.wheel || event.shiftKey) || event.deltaX || !(event.deltaY > 0 ? right.value : left.value)) return
  event.preventDefault()
  el.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientWidth : 1)
}
/** 状态栏：左右键自己滑（WebKit 窄屏不一定替滚动区滑）。 */
function onKey(event: KeyboardEvent): void {
  const el = track.value
  const step = event.key === 'ArrowRight' ? 80 : event.key === 'ArrowLeft' ? -80 : 0
  if (!el || !props.wheel || !step) return
  event.preventDefault()
  el.scrollLeft += step
}
</script>

<template>
  <div class="ps-shell-rail">
    <b>{{ label }}</b>
    <div class="ps-shell-overflow" :data-left="left || undefined" :data-right="right || undefined">
      <div ref="track" class="ps-shell-track" role="group" :aria-label="label" tabindex="0" @scroll="sync" @wheel="onWheel" @keydown="onKey">
        <div ref="content" class="ps-shell-track-content"><slot /></div>
      </div>
    </div>
    <slot name="end" />
  </div>
</template>
