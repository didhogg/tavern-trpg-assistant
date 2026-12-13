<script setup lang="ts">
// 地图树里缺原始版本的图（设计稿 §8.4.3）：原图找不到，图本身合成不出来，这里按引用列一行，行前感叹号；点了 = 先只读打开。
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import { missingView, viewMissing } from './missing'

const map = useMapStore()
</script>

<template>
  <div v-for="m in map.missingBases" :key="m.ref.map" class="map-row" role="treeitem" :data-current="missingView === m.ref.map" data-testid="map-missing-tree-row">
    <span class="map-row__twist" aria-hidden="true" />
    <span class="map-row__bad" role="img" aria-label="缺少地图原始版本：本分支数据原样保留" title="缺少地图原始版本：本分支数据原样保留"><Icon name="warning" :size="14" /></span>
    <button class="map-row__name" type="button" @click="viewMissing(m.ref.map)"><span class="map-row__label">{{ m.ref.name || m.ref.map }}</span></button>
  </div>
</template>
