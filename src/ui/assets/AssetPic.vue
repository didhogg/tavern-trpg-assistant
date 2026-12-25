<script setup lang="ts">
// 一张素材图画在方框里：形状（圆 / 方 / 竖 3:4 / 原比例）、取景（显示哪一块）、跟随配色（单色 SVG 染成指定颜色）。
//   取景只是摆放：scale 1 = 整张放进（不裁切）；放大 / 挪动用图片原始大小算位置，不重新生成图片。
import { computed, ref, watch } from 'vue'
import type { IconView } from '../../core/map/point-icon'
import { ASPECT, viewBox, type FrameShape } from './crop'
import { maybeSvg, svgColored } from './svg-color'

const props = defineProps<{ url: string | null; shape?: FrameShape; view?: IconView | undefined; tint?: boolean; color?: string; alt?: string; round?: boolean; /** 原来的地址（看得出是不是 SVG；本机文件取出来的地址看不出）。 */ src?: string }>()
/** 没写颜色的 SVG 用给的颜色；别的照原图。 */
const painted = ref<string | null>(null)
watch(() => [props.url, props.color, props.tint, props.src] as const, async ([url, color, tint, src]) => {
  painted.value = null
  if (!url || !color || tint || !maybeSvg(url, src)) return
  const next = await svgColored(url, color)
  if (props.url === url && props.color === color) painted.value = next
}, { immediate: true })
const size = ref<{ w: number; h: number } | null>(null)
watch(() => props.url, (u) => {
  size.value = null
  if (!u || !props.view || (props.view.scale === 1 && props.view.x === 0 && props.view.y === 0)) return
  const img = new Image()
  img.onload = () => { if (props.url === u) size.value = { w: img.naturalWidth || 1, h: img.naturalHeight || 1 } }
  img.src = u
}, { immediate: true })
const aspect = computed(() => ASPECT[props.shape ?? 'square'])
/** 有取景（放大或挪动）且图片大小已读到：按百分比摆；否则整张放进（contain）。 */
const placed = computed(() => (props.view && size.value ? viewBox(props.view, size.value, aspect.value) : null))
const imgStyle = computed(() => (placed.value ? { position: 'absolute' as const, width: `${placed.value.width}%`, height: `${placed.value.height}%`, left: `${placed.value.left}%`, top: `${placed.value.top}%`, objectFit: 'fill' as const } : undefined))
const tinted = computed(() => !!props.tint && !!props.url)
const maskStyle = computed(() => {
  if (!props.url) return undefined
  const m = `url("${props.url}")`
  return { maskImage: m, WebkitMaskImage: m, backgroundColor: props.color || 'currentColor', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskPosition: 'center', WebkitMaskPosition: 'center', maskSize: placed.value ? '100% 100%' : 'contain', WebkitMaskSize: placed.value ? '100% 100%' : 'contain', ...(imgStyle.value ?? {}) }
})
</script>

<template>
  <span class="as-pic" :class="[`as-pic--${shape ?? 'square'}`, { 'as-pic--round': round }]">
    <span v-if="tinted" class="as-pic__mask" :style="maskStyle" role="img" :aria-label="alt ?? '素材'" />
    <img v-else-if="url" :src="painted ?? url" :alt="alt ?? '素材'" draggable="false" :style="imgStyle">
  </span>
</template>
