<script setup lang="ts">
// 地图详情页标题栏右侧：[导入到地图…]。不能导入时灰禁并写原因（设计 D16-C 规则 5，不隐藏）。
import { computed } from 'vue'
import { importBlocker } from './map-actions'
import { openMapImport } from './map-import-entry'
import type { MapDetailTarget } from './open'

const props = defineProps<MapDetailTarget>()
const blocker = computed(() => importBlocker())
</script>

<template>
  <span class="lib-headsw">
    <button class="trpg-btn trpg-btn--primary" type="button" data-testid="map-import" :disabled="!!blocker" :title="blocker ?? '导入到地图'" @click="openMapImport({ ...props })">导入到地图…</button>
    <small v-if="blocker" class="lib-muted" data-testid="map-import-why">{{ blocker }}</small>
  </span>
</template>
