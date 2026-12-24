<script setup lang="ts">
// 图片那一行前面的小图；还没读到、读不到时画图片图标。
import Icon from '../../kit/Icon.vue'
import { useImageSrc } from '../../kit/use-image'

const props = defineProps<{ src: string }>()
const url = useImageSrc(() => props.src)
</script>

<template><span class="rl-thumb"><img v-if="url" :src="url" alt="" loading="lazy" /><Icon v-else name="image" :size="16" /></span></template>
