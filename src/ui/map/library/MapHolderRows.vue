<script setup lang="ts">
// 「谁在用这张图」的行（设计稿 §8.4.4 / §8.4.5，存档引用、移除确认、已隐藏的地图共用）：卡 › 战役 › 存档名 + 浅灰来源标签 + 引用哪个版本。
import type { MapHolder } from '../../../core/map/library/service'
import { useMapLibraryStore } from '../../../stores/map-library'

defineProps<{ holders: MapHolder[]; showVersion?: boolean }>()
const lib = useMapLibraryStore()
const tag = (h: MapHolder) => (h.kind === 'workspace' ? '工作副本' : h.deleted ? '最近删除' : h.auto ? '自动存档' : '手动存档')
const name = (h: MapHolder) => (h.kind === 'workspace' ? '当前工作副本' : h.name)
const vers = (h: MapHolder) => h.versions.map((v) => `v${lib.versionOf(v)?.seq ?? '?'}`).join('、')
</script>

<template>
  <ul class="map-holders" data-testid="map-holders">
    <li v-for="h in holders" :key="h.kind === 'save' ? h.id : `ws:${h.ownerKey}`" class="map-holders__row" data-testid="map-holder-row">
      <span class="map-holders__who">{{ h.ownerLabel || '（没有名字的卡）' }} › {{ h.campaignName || '战役名未知' }} › {{ name(h) }}</span>
      <span class="map-holders__tag">{{ tag(h) }}</span>
      <span v-if="showVersion" class="map-holders__ver">({{ vers(h) }})</span>
    </li>
  </ul>
</template>
