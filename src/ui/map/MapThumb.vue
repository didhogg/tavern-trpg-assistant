<script setup lang="ts">
// 地图缩略图（地图集管理弹窗的图行，照 tavern-map 地图包管理的缩略图）：第一层底图；空白图显示图标。
import { computed } from 'vue'
import { backgroundOf, initialLevelOf, type SceneData } from '../../core/map/data'
import { useImageSrc } from '../kit/use-image'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ scene: SceneData }>()
const raw = computed(() => { const l = initialLevelOf(props.scene); return l ? backgroundOf(l) : null })
const src = useImageSrc(() => raw.value)
</script>

<template>
  <span class="map-thumb" aria-hidden="true"><img v-if="src" :src="src" alt="" loading="lazy"><Icon v-else name="map-trifold" :size="18" /></span>
</template>
