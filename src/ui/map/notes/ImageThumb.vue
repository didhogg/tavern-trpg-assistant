<script setup lang="ts">
// 一张参考图的缩略图（存档图片编号 / 网址都认）。
import Icon from '../../kit/Icon.vue'
import { useImageSrc } from '../../kit/use-image'

const props = defineProps<{ src: string; title?: string }>()
const url = useImageSrc(() => props.src)
</script>

<template>
  <span class="map-refthumb">
    <img v-if="url" :src="url" :alt="title ?? '参考图'" referrerpolicy="no-referrer">
    <Icon v-else name="image" :size="22" />
    <small v-if="title">{{ title }}</small>
  </span>
</template>
