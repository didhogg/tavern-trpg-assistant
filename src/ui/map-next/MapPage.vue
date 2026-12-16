<script setup lang="ts">
// 地图页入口（P8-3 1A）：未开战役 → 过渡提示；开了战役但还没有地图 → 空战役起手页；有图 → D01 主壳。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import MapEmpty from './MapEmpty.vue'
import MapShell from './MapShell.vue'

const map = useMapStore()
const state = computed<'no-campaign' | 'empty' | 'shell'>(() => (!map.inCampaign ? 'no-campaign' : map.scenes.length ? 'shell' : 'empty'))
</script>

<template>
  <div class="mn-page" data-testid="map-page" :data-state="state">
    <MapEmpty v-if="state !== 'shell'" :kind="state" />
    <MapShell v-else />
  </div>
</template>
