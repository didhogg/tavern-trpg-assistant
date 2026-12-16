<script setup lang="ts">
// 地图页入口（P8-3 1A，设计 baa5acbd）：没打开酒馆聊天 / 没开战役 → 居中卡片；已开战役 → 永远是完整 D01 主壳
// （没有地图时只在画布正中放起手卡，整壳在场）。
import { computed } from 'vue'
import { useCampaignStore } from '../../stores/campaign'
import { useMapStore } from '../../stores/map'
import MapShell from './MapShell.vue'
import MapStart from './MapStart.vue'

const map = useMapStore()
const campaign = useCampaignStore()
const state = computed<'no-chat' | 'no-campaign' | 'shell'>(() => (!campaign.owner ? 'no-chat' : !map.inCampaign ? 'no-campaign' : 'shell'))
</script>

<template>
  <div class="mn-page" data-testid="map-page" :data-state="state">
    <MapStart v-if="state !== 'shell'" :kind="state" />
    <MapShell v-else />
  </div>
</template>
