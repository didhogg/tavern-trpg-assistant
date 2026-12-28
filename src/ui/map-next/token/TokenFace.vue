<script setup lang="ts">
// 小圆头像：样子只听 token-look.ts（地图、右栏、队伍栏、左栏、换皮窗口同一套）。没图 / 读不出来 = 首字；还在读只画框和底。
import { computed, ref, watch } from 'vue'
import { BARE_BACK, coverRect, type TokenLook } from '../../../core/map/token-look'
import { bareRect } from '../../../core/map/token-view'
import { useAssetDisplay } from '../../assets/display'

const props = defineProps<{ look: TokenLook; copy?: string | undefined; big?: boolean }>()
const shown = useAssetDisplay(() => (props.look.src ? { src: props.look.src, ...(props.copy ? { copy: props.copy } : {}) } : null))
const size = ref<{ w: number; h: number } | null>(null), broken = ref(false)
watch(() => props.look.src, () => { size.value = null; broken.value = false })
const loaded = (e: Event): void => { const img = e.target as HTMLImageElement; size.value = { w: img.naturalWidth, h: img.naturalHeight } }
// 读不到的图 useAssetDisplay 直接交回空地址、<img> 根本不出现，看它的状态
const letter = computed(() => !props.look.src || broken.value || shown.state.value === 'unreadable' || shown.state.value === 'file-missing')
const video = computed(() => /\.(webm|mp4|m4v|ogv|mov)(\?|#|$)|^data:video\//i.test(props.look.src))
const box = computed(() => ({
  borderColor: props.look.ring ?? 'transparent',
  background: props.look.back ?? (props.look.framed && (letter.value || !size.value) ? BARE_BACK : 'transparent'),
  borderRadius: props.look.shape === 'round' ? '50%' : '0',
  color: letter.value && props.look.framed ? '#fff' : undefined,
}))
const art = computed(() => {
  const transform = props.look.scale ? `scale(${props.look.scale[0]}, ${props.look.scale[1]})` : undefined
  if (!props.look.framed) {
    if (!props.look.view) return { objectFit: 'contain' as const, transform }
    if (!size.value) return { visibility: 'hidden' as const }
    const fit = Math.min(100 / size.value.w, 100 / size.value.h), at = bareRect(size.value.w * fit, size.value.h * fit, 100, 100, props.look.view)
    return { position: 'absolute' as const, left: `${50 + at.x}%`, top: `${50 + at.y}%`, width: `${at.width}%`, height: `${at.height}%`, maxWidth: 'none', transform }
  }
  if (!size.value) return { visibility: 'hidden' as const }
  const at = coverRect(size.value.w, size.value.h, 100, 100, props.look.view)
  return { position: 'absolute' as const, left: `${50 + at.x}%`, top: `${50 + at.y}%`, width: `${at.width}%`, height: `${at.height}%`, maxWidth: 'none', transform }
})
</script>

<template>
  <span class="mn-tk__face" :class="{ 'mn-tk__face--small': !big, 'mn-tk__face--framed': look.framed }" :style="box" :data-shape="look.shape" :data-view="look.view ? '' : undefined" aria-hidden="true">
    <template v-if="letter">{{ look.letter }}</template>
    <video v-else-if="video && shown.url.value" :src="shown.url.value" :style="look.framed ? { objectFit: 'cover', width: '100%', height: '100%' } : art" autoplay muted loop playsinline @error="broken = true" />
    <img v-else-if="shown.url.value" :src="shown.url.value" :style="art" alt="" draggable="false" @load="loaded" @error="broken = true">
  </span>
</template>
