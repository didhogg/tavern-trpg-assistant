<script setup lang="ts">
// 整页是一张图或一段视频的那种笔记页（视频带播放按钮，不自动放）：地址和正文里的图一样，走 noteImageSrc 换成能显示的。
import { ref, watch } from 'vue'
import { useAppStore } from '../../../stores/app'
import { useLibViewStore } from '../../../stores/libview'
import { noteImageSrc } from './image-src'

const props = defineProps<{ src: string; video?: boolean }>()
const app = useAppStore(), lib = useLibViewStore()
/** undefined = 还在取；null = 读不出来。 */
const url = ref<string | null | undefined>(undefined)
watch(() => props.src, async (src, _was, stale) => {
  let old = false
  stale(() => { old = true })
  url.value = undefined
  const got = await noteImageSrc(app, lib, src)
  if (!old) url.value = got
}, { immediate: true })
</script>

<template>
  <video v-if="url && video" class="nw-pic" :src="url" controls playsinline preload="metadata" data-testid="note-video" @error="url = null" />
  <img v-else-if="url" class="nw-pic" :src="url" alt="" @error="url = null">
  <p v-else-if="url === null" class="nw-gone">{{ video ? '这段视频读不出来' : '这张图读不出来' }}</p>
</template>
