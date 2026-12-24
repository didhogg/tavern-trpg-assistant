<script setup lang="ts" generic="T extends string">
// 页签那一行（稿 §5.1.4、§5.2）：地图右栏、人物页侧栏、物品卡、资料卡、地图设置共用。放不下时页签左右滑，右边的 ＋ 或 ⋯ 固定不动。
import { nextTick, ref, watch } from 'vue'

const props = defineProps<{ tabs: ReadonlyArray<{ id: T; label: string; count?: number }>; label: string }>()
const model = defineModel<T>({ required: true })
const strip = ref<HTMLElement | null>(null)
function onKey(e: KeyboardEvent): void {
  const at = props.tabs.findIndex((t) => t.id === model.value), n = props.tabs.length
  const to = { ArrowRight: at + 1, ArrowLeft: at - 1 + n, Home: 0, End: n - 1 }[e.key]
  if (to === undefined) return
  e.preventDefault(); e.stopPropagation()
  model.value = props.tabs[to % n]!.id
  void nextTick(() => strip.value?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true }))
}
/** 选中的那一个露全：只挪这一排自己，不带着整页滚。 */
function show(): void {
  const box = strip.value, on = box?.querySelector<HTMLElement>('[aria-selected="true"]')
  if (!box || !on) return
  const a = box.getBoundingClientRect(), b = on.getBoundingClientRect()
  if (b.left < a.left) box.scrollLeft -= a.left - b.left; else if (b.right > a.right) box.scrollLeft += b.right - a.right
}
watch(() => [model.value, props.tabs.length], () => void nextTick(show), { immediate: true })
</script>

<template>
  <div class="tabr" data-testid="tab-row">
    <div ref="strip" class="tabr-tabs" role="tablist" :aria-label="label" @keydown="onKey">
      <button v-for="t in tabs" :key="t.id" class="tabr-tab" type="button" role="tab" :aria-selected="model === t.id" :tabindex="model === t.id ? 0 : -1" :data-testid="`tab-${t.id}`" @click="model = t.id">{{ t.label }}<em v-if="t.count">{{ t.count }}</em></button>
    </div>
    <span class="tabr-end"><slot name="end" /></span>
  </div>
</template>
