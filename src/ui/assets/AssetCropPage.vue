<script setup lang="ts">
// 取景框 A14（设计 §10.5）：头像 / 棋子 / 图标共用。只记「显示哪一块、多大」，不重新生成图片：
//   别的网站不让复制的图也能取景，动图取景时照样会动，原文件不变、随时可再调。
//   拖图片移位置；滚轮、双指、滑杆缩放（下限 = 整张放进，上限 400%）；方向键移位置，＋ / － 缩放；Enter 确认，Esc 取消（什么都不写）。
//   同一个弹窗里的下一页：[用这个] 回上一页并生效，[取消] / ← 回上一页、不改。
import { computed, onMounted, ref, watch } from 'vue'
import { useModalStore } from '../../stores/modal'
import type { IconView } from '../../core/map/point-icon'
import { ICON_SCALE } from '../../core/map/point-icon'
import { useAssetDisplay, type Displayable } from './display'
import { ASPECT, DEFAULT_VIEW, clampView, dragView, type FrameShape } from './crop'
import AssetPic from './AssetPic.vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ source: Displayable; shape: FrameShape; view?: IconView; /** 跟随配色时按这个颜色预览。 */ tint?: boolean; color?: string; /** 棋子：在框上画格子参考线。 */ grid?: boolean; onApply: (view: IconView) => void }>()
const modal = useModalStore()
const display = useAssetDisplay(() => props.source)
const aspect = computed(() => ASPECT[props.shape])
const view = ref<IconView>({ ...(props.view ?? DEFAULT_VIEW) })
const nat = ref<{ w: number; h: number } | null>(null)
const stage = ref<HTMLElement | null>(null)
const FRAME_H = 240
const frame = computed(() => ({ w: Math.round(FRAME_H * aspect.value), h: FRAME_H }))
onMounted(() => stage.value?.focus())
watch(() => display.url.value, (u) => {
  nat.value = null
  if (!u) return
  const img = new Image()
  img.onload = () => { nat.value = { w: img.naturalWidth || 1, h: img.naturalHeight || 1 }; view.value = clampView(view.value, nat.value, aspect.value) }
  img.src = u
}, { immediate: true })

const zoomPct = computed({
  get: () => Math.round(view.value.scale * 100),
  set: (p: number) => set({ ...view.value, scale: p / 100 }),
})
function set(v: IconView): void { if (nat.value) view.value = clampView(v, nat.value, aspect.value) }
let drag: { x: number; y: number; v: IconView } | null = null
function down(e: PointerEvent): void { if (!nat.value || e.button !== 0) return; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, v: { ...view.value } } }
function move(e: PointerEvent): void { if (drag && nat.value) view.value = dragView(drag.v, e.clientX - drag.x, e.clientY - drag.y, frame.value, nat.value, aspect.value) }
const up = (): void => { drag = null }
function wheel(e: WheelEvent): void { set({ ...view.value, scale: view.value.scale * Math.exp(-e.deltaY * 0.0015) }) }
function key(e: KeyboardEvent): void {
  const step = 0.08
  const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
  if (moves[e.key]) set({ ...view.value, x: view.value.x + moves[e.key]![0], y: view.value.y + moves[e.key]![1] })
  else if (e.key === '+' || e.key === '=') set({ ...view.value, scale: view.value.scale * 1.1 })
  else if (e.key === '-') set({ ...view.value, scale: view.value.scale / 1.1 })
  else if (e.key === 'Enter') apply()
  else return
  e.preventDefault()
}
const dirty = computed(() => view.value.x !== 0 || view.value.y !== 0 || view.value.scale !== 1)
function apply(): void { if (!nat.value) return; props.onApply({ ...view.value }); modal.done() }
</script>

<template>
  <div class="as-crop" data-testid="asset-crop">
    <div
ref="stage" class="as-crop__stage" :class="{ 'as-crop__stage--grid': grid, 'as-crop__stage--round': shape === 'round' }" :style="{ width: `${frame.w}px`, height: `${frame.h}px` }" tabindex="0" role="application" aria-label="取景框：拖动挪位置，滚轮或 + − 缩放，方向键微调，回车确认"
      @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @wheel.prevent="wheel" @keydown="key">
      <AssetPic v-if="display.url.value" :url="display.url.value" :shape="shape" :view="view" :tint="tint" :color="color" />
      <p v-else-if="display.state.value === 'loading'" class="as-crop__note">正在读取…</p>
      <p v-else class="as-crop__note" role="alert" data-testid="asset-crop-failed">这张图读不到，暂时不能调整</p>
    </div>
    <div v-if="display.url.value" class="as-crop__sides">
      <label class="as-crop__zoom"><span>大小</span>
        <button type="button" class="trpg-icon-btn" aria-label="缩小" @click="set({ ...view, scale: view.scale / 1.2 })"><Icon name="minus" :size="14" /></button>
        <input v-model.number="zoomPct" type="range" :min="ICON_SCALE.min * 100" :max="ICON_SCALE.max * 100" step="1" aria-label="大小" data-testid="asset-crop-zoom">
        <button type="button" class="trpg-icon-btn" aria-label="放大" @click="set({ ...view, scale: view.scale * 1.2 })"><Icon name="plus" :size="14" /></button>
        <output class="as-crop__pct">{{ zoomPct }}%</output>
      </label>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!dirty" data-testid="asset-crop-reset" @click="view = { ...DEFAULT_VIEW }"><Icon name="arrow-counter-clockwise" :size="14" />重置</button>
      <div v-if="shape === 'square' && tint" class="as-crop__pair" aria-label="浅色底和深色底上的样子">
        <span class="as-crop__bg as-crop__bg--light"><AssetPic :url="display.url.value" shape="square" :view="view" :tint="tint" :color="color" /></span>
        <span class="as-crop__bg as-crop__bg--dark"><AssetPic :url="display.url.value" shape="square" :view="view" :tint="tint" :color="color" /></span>
      </div>
    </div>
    <p class="as-crop__help">拖图片移位置，滚轮、双指或滑杆放大缩小，方向键微调。只记显示哪一块，原图不变。</p>
    <div class="ps-drawer-actions">
      <button class="trpg-btn" type="button" data-testid="asset-crop-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!nat" data-testid="asset-crop-apply" @click="apply">用这个</button>
    </div>
  </div>
</template>
