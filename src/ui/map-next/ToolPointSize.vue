<script setup lang="ts">
// T2 点的大小：小 5px / 中 7px / 大 10px（带 1.5px 白色护边，画布按档位画）。
import { POINT_SIZES, type FeatureStyle } from '../../core/map/layers'
import { POINT_PX } from './vector'
defineProps<{ value: (typeof POINT_SIZES)[number] }>()
const emit = defineEmits<{ pick: [patch: Pick<FeatureStyle, 'pointSize'>] }>()
const L = { sm: '小', md: '中', lg: '大' } as const
</script>

<template>
  <span class="mn-seg" role="group" aria-label="大小" data-testid="map-bench-size"><button v-for="v in POINT_SIZES" :key="v" class="mn-seg__b" :class="{ 'is-on': value === v }" type="button" :title="`${POINT_PX[v]}px`" :aria-pressed="value === v" :data-testid="`map-bench-size-${v}`" @click="emit('pick', { pointSize: v })">{{ L[v] }}</button></span>
</template>
