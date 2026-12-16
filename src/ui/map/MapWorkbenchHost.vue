<script setup lang="ts">
// 底部工作台（骨架 §7.1.2 / 设计 v5 D03 第 2 条）：一次只开一个。
// 宽 / 中档：贴画布底；上沿可拖高（记在本机，双击回默认，聚焦后 ↑/↓ 每次 16px）；[⌄] 或药丸 [详情] 折成 30px 细条，工具照样有效。
// 窄档：浮在画布上的轻量小窗（标题 + [⌄] + [×]，收起只剩标题）；× = 退出工具（外面走半成品检查）。
// 工具开的工作台没有 [完成]（完成 / 退出在画布顶部药丸）；不经工具直接开的（例：批量清单）保留 [完成]。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapShell } from './shell'
import { useKeepScroll } from './keep-scroll'

const props = defineProps<{ float: boolean }>()
/** close：窄档 [×]（外面决定是退出工具还是只关工作台）。 */
const emit = defineEmits<{ close: [] }>()
const map = useMapStore()
const shell = useMapShell()
const body = ref<HTMLElement | null>(null)
const root = ref<HTMLElement | null>(null)
useKeepScroll(body, () => `bench:${map.ui?.workbench ?? ''}`)
const folded = () => !!map.ui?.folded
/** 是不是当前工具开的工作台。 */
const ofTool = computed(() => !!map.ui?.tool && shell.tool.value?.workbench === map.ui?.workbench)
// ── 拖高 ──
const MIN_H = 80
const STEP = 16
const maxH = (): number => Math.max(MIN_H, Math.round((root.value?.parentElement?.clientHeight ?? 600) * 0.7))
const clampH = (h: number): number => Math.round(Math.min(maxH(), Math.max(MIN_H, h)))
const height = computed(() => (props.float || folded() || !map.local?.benchHeight ? undefined : `${clampH(map.local.benchHeight)}px`))
const dragging = ref(false)
let startY = 0
let startH = 0
function down(e: PointerEvent): void {
  if (e.button !== 0 || !root.value) return
  e.preventDefault()
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  dragging.value = true
  startY = e.clientY
  startH = root.value.getBoundingClientRect().height
}
function move(e: PointerEvent): void {
  if (!dragging.value || !map.local) return
  map.local.benchHeight = clampH(startH - (e.clientY - startY))
}
function up(e: PointerEvent): void {
  if (!dragging.value) return
  dragging.value = false
  const el = e.currentTarget as HTMLElement
  if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
  el.blur()
}
function key(e: KeyboardEvent): void {
  const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0
  if (!d || !map.local || !root.value) return
  e.preventDefault()
  map.local.benchHeight = clampH(root.value.getBoundingClientRect().height + d * STEP)
}
function reset(): void { if (map.local) map.local.benchHeight = null }
</script>

<template>
  <section
    v-if="shell.workbench.value" ref="root" class="map-bench" :data-float="props.float ? 'true' : undefined" :data-folded="folded() ? 'true' : undefined"
    :style="height ? { height, maxHeight: 'none' } : undefined" :aria-label="shell.workbench.value.label" data-testid="map-workbench">
    <div
      v-if="!props.float && !folded()" class="map-bench__grip" role="separator" aria-orientation="horizontal" tabindex="0" aria-label="调整工作台高度"
      :data-dragging="dragging ? 'true' : undefined" title="拖动调高 · 双击恢复默认高度" data-testid="map-workbench-grip"
      @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @dblclick="reset" @keydown="key" />
    <header class="map-bench__head">
      <Icon :name="shell.workbench.value.icon" :size="16" />
      <strong class="map-bench__title">{{ shell.workbench.value.label }}</strong>
      <div class="map-bench__acts">
        <component :is="shell.workbench.value.actions" v-if="shell.workbench.value.actions && !folded()" />
        <button v-if="!props.float && !ofTool" class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-workbench-done" @click="shell.closeWorkbench()">完成</button>
        <button class="trpg-icon-btn" type="button" :aria-label="folded() ? '展开工作台' : '收起工作台'" :aria-expanded="!folded()" data-testid="map-workbench-fold" @click="shell.setFolded(!folded())"><Icon :name="folded() ? 'caret-up' : 'caret-down'" :size="16" /></button>
        <button v-if="props.float" class="trpg-icon-btn" type="button" :aria-label="ofTool ? '退出工具' : '关闭工作台'" data-testid="map-workbench-close" @click="emit('close')"><Icon name="x" :size="16" /></button>
      </div>
    </header>
    <div v-show="!folded()" ref="body" class="map-bench__body">
      <component :is="shell.workbench.value.component" />
    </div>
  </section>
</template>
