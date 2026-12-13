<script setup lang="ts">
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'

const props = defineProps<{ id: string }>()
const map = useMapStore()
const behaviors = computed(() => {
  const regions = map.current?.regions
  const region = Array.isArray(regions) && regions.find(r => r?._id === map.featureAt(props.id)?.feature.id)
  return Array.isArray(region?.behaviors) ? region.behaviors : []
})
</script>

<template>
  <div class="map-finfo">
    <strong>区域行为 · {{ behaviors.length }}</strong>
    <div v-for="b in behaviors" :key="b._id">{{ b.disabled ? '关闭' : '开启' }} · {{ b.name || b.type }}</div>
    <small v-if="!behaviors.length">未配置触发行为</small>
    <small>当前仅可查看，棋子进入和离开时还不会执行。</small>
  </div>
</template>
