<script setup lang="ts">
// 楼层条（设计 D01 / D28，a5fe6510 M1-3）：仅当前图有 ≥2 层才渲染；画布右下 [◎] 上方；竖排圆角胶囊，当前层主色浅底 + 粗字；
// 超过 5 层内部滚动、切层自动滚到可见；切层不重建画布（由画布宿主保持中心与缩放）。
import { nextTick, ref, watch } from 'vue'

const props = defineProps<{ levels: ReadonlyArray<{ _id: string; name: string }>; current: string }>()
defineEmits<{ pick: [id: string] }>()
const box = ref<HTMLElement | null>(null)
watch(() => props.current, async () => { await nextTick(); box.value?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' }) }, { immediate: true, flush: 'post' })
</script>

<template>
  <div ref="box" class="mn-floors" role="group" aria-label="楼层" data-testid="map-floors">
    <button v-for="l in levels" :key="l._id" class="mn-floors__item" type="button" :title="l.name" :aria-current="l._id === current ? 'true' : undefined" :data-testid="`map-floor-${l._id}`" @click="$emit('pick', l._id)">{{ l.name }}</button>
  </div>
</template>
