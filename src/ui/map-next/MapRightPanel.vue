<script setup lang="ts">
// 右栏 / 极窄下栏里的内容（设计 D01、D20、§4.5）：平时 = 队伍卡 + 附近区；点了画布上的对象 = 对象详情（点空白 / [×] 回来）。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import NearbyPanel from './NearbyPanel.vue'
import ObjectDetail from './ObjectDetail.vue'
import PartyCard from './PartyCard.vue'

defineProps<{ mode: 'none' | 'blank' | 'base' }>()
const map = useMapStore()
/** 选中的是图上的要素（编号形如「图层/要素」）且还在这一层里，才切到详情。 */
const detailKey = computed(() => { const s = map.selected; return s && s.kind !== 'party' && s.id.includes('/') && map.featureAt(s.id) ? s.id : null })
</script>

<template>
  <div class="mn-right" data-testid="map-right">
    <ObjectDetail v-if="detailKey" :key="detailKey" :feature-key="detailKey" />
    <template v-else>
      <PartyCard :mode="mode" />
      <NearbyPanel :mode="mode" />
    </template>
  </div>
</template>
