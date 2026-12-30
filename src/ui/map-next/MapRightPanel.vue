<script setup lang="ts">
// 右栏 / 极窄下栏里的内容（设计 D01、D20、§4.5）：队伍卡永远在最上面，选没选东西都是完整的一张；它下面平时 = 附近区，点了画布上的对象 = 对象详情顶替附近区（点空白 / [×] 回来）。
import { computed, provide } from 'vue'
import { useMapStore } from '../../stores/map'
import { usePickStore } from '../../stores/pick'
import BatchPage from './BatchPage.vue'
import CopyToMapPage from './CopyToMapPage.vue'
import MapIntroNotes from './MapIntroNotes.vue'
import NearbyPanel from './NearbyPanel.vue'
import AnyPane from './object/AnyPane.vue'
import PartyCard from './PartyCard.vue'
import PickSubject from './PickSubject.vue'
import TokenBench from './token/TokenBench.vue'
import { useMapTokensStore } from '../../stores/map-tokens'
import { MAP_PANE } from './token/place-source'

const props = defineProps<{ mode: 'none' | 'blank' | 'base'; /** 放在极窄下栏里。 */ sheet?: boolean }>()
// 右栏里的【关联】【笔记】能把东西拖上图（P8-6A §5.9）；别的页面没有这个记号
provide(MAP_PANE, { sheet: !!props.sheet })
const map = useMapStore(), tokens = useMapTokensStore(), pick = usePickStore()
/** 选中的是哪一种，由 store 一处定。 */
const what = computed(() => map.paneOf(map.selected))
</script>

<template>
  <div class="mn-right" data-testid="map-right" :inert="pick.onMap">
    <PartyCard :mode="mode" />
    <PickSubject v-if="pick.onMap && pick.job?.who" :holder="pick.job.who.holder" :name="pick.job.who.name" />
    <CopyToMapPage v-else-if="map.copyFlow" />
    <BatchPage v-else-if="map.multi.length >= 2" />
    <TokenBench v-else-if="tokens.members.length >= 2" pane />
    <AnyPane v-else-if="what" :key="`${what.kind}:${what.id}`" :kind="what.kind" :id="what.id" :pin="what.pin" />
    <template v-else><MapIntroNotes v-if="map.current" :key="map.current._id" :sheet="sheet" /><NearbyPanel :mode="mode" /></template>
  </div>
</template>
