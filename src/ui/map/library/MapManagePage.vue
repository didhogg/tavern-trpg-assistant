<script setup lang="ts">
// 地图管理中心（设计稿 §8.2）：全地图页唯一入口 [地图管理] 打开的单栏抽屉。顶部 Segmented 切 [本战役地图 | 地图库书架]（没开战役时不显示切换，直接是书架）。
//   绝不左右分栏；行在原地手风琴展开；要专注确认的子流程在同一弹窗里换页（左上角「< 地图管理」返回）。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import Segmented from '../../kit/Segmented.vue'
import MapManageCampaign from './MapManageCampaign.vue'
import MapManageShelf from './MapManageShelf.vue'
import { manageView } from './manage-state'

const map = useMapStore()
const VIEWS = [{ value: 'campaign', label: '本战役地图' }, { value: 'shelf', label: '地图库书架' }]
const view = computed({ get: () => (map.inCampaign ? manageView.value : 'shelf'), set: (v: string) => { manageView.value = v === 'shelf' ? 'shelf' : 'campaign' } })
</script>

<template>
  <div class="map-manage" data-testid="map-manage">
    <div v-if="map.inCampaign" class="map-manage__switch" data-testid="map-manage-switch"><Segmented v-model="view" :options="VIEWS" label="地图管理视角" /></div>
    <MapManageCampaign v-if="view === 'campaign'" />
    <MapManageShelf v-else />
  </div>
</template>
