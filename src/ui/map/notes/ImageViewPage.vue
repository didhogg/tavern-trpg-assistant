<script setup lang="ts">
// 看大图（正文图片块、参考图点开）。
import { useImageSrc } from '../../kit/use-image'

const props = defineProps<{ src: string; title?: string }>()
const url = useImageSrc(() => props.src)
</script>

<template>
  <figure class="map-image-view" data-testid="note-image-view">
    <img v-if="url" :src="url" :alt="title || '图片'" referrerpolicy="no-referrer">
    <p v-else class="map-empty">图片读不出来</p>
    <figcaption v-if="title">{{ title }}</figcaption>
  </figure>
</template>
