<script setup lang="ts">
// 要素行首标记（P8-5A 设计 §4B）：左栏、附近、搜索三处同一个——点 = 统一有效图标（14px），没有图标或图层还没读出来 = 圆点（图层色）。
//   颜色和左栏同一份：自己的 → 所在文件夹的 → 图层的。同一个点在各处永远显示同一个图标；图读不到时 PointIconImg 什么都不画，这里的圆点垫在下面兜底。
import { computed } from 'vue'
import { folderOf } from '../../core/map/folders'
import { effectiveIcon } from '../../core/map/icon-resolve'
import { readFeatureStyle, FEATURE_STYLE_KEY } from '../../core/map/layers'
import { useMapStore } from '../../stores/map'
import PointIconImg from '../assets/PointIconImg.vue'
import { colorMap } from './vector'

const props = defineProps<{ featureKey: string; layerId?: string }>()
const map = useMapStore()
const hit = computed(() => map.featureAt(props.featureKey))
const icon = computed(() => (hit.value ? effectiveIcon(hit.value.layer, hit.value.feature)?.icon ?? null : null))
const color = computed(() => {
  const own = hit.value ? readFeatureStyle(hit.value.feature.properties[FEATURE_STYLE_KEY])?.color : undefined
  return own ?? (hit.value ? folderOf(hit.value.layer, hit.value.feature)?.color : undefined) ?? colorMap(map.sceneLayers).get(props.layerId ?? hit.value?.layer.id ?? '') ?? ''
})
</script>

<template>
  <PointIconImg v-if="icon" :icon="icon" :color="color" :size="14" class="mn-feat__ico" data-testid="feature-mark-icon" />
  <i v-else class="mn-feat__dot" :style="color ? { background: color } : undefined" aria-hidden="true" data-testid="feature-mark-dot" />
</template>
