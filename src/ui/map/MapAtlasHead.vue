<script setup lang="ts">
// 左栏 [地图] 标签的头部（骨架 §7.3.1）：当前地图集名 + [＋]（在本集新建或导入）。搜索框由外壳画（panels.ts）。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { openImport } from './actions'

const map = useMapStore()
const title = computed(() => map.atlas?.name ?? (map.loose.length ? '未归类' : '还没有地图集'))
</script>

<template>
  <div class="map-section-head map-atlas-head">
    <span class="map-atlas-head__name" data-testid="map-atlas-name">{{ title }}</span>
    <button class="trpg-icon-btn" type="button" aria-label="在本集新建或导入地图" data-testid="map-new-top" :disabled="map.readOnly" @click="openImport({ atlas: map.atlasId, title: '新建地图' })"><Icon name="plus" :size="16" /></button>
  </div>
</template>
