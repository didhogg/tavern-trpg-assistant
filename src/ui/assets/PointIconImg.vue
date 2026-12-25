<script setup lang="ts">
// 点图标的小图（要素列表行首等处，14px）：图读不到就什么都不画（调用方有圆点兜底）。
import type { PointIcon } from '../../core/map/point-icon'
import AssetPic from './AssetPic.vue'
import { useAssetDisplay } from './display'

const props = defineProps<{ icon: PointIcon; color?: string; size?: number }>()
const display = useAssetDisplay(() => ({ src: props.icon.src, ...(props.icon.copy ? { copy: props.icon.copy } : {}) }))
</script>

<template>
  <span class="as-pi" :style="{ width: `${size ?? 14}px`, height: `${size ?? 14}px` }" aria-hidden="true">
    <AssetPic v-if="display.url.value" :url="display.url.value" shape="square" :view="icon.view" :tint="icon.tint" :color="color" :src="icon.src" />
  </span>
</template>
