<script setup lang="ts">
// 右栏 / 极窄下栏里的内容（设计 D01、D20、§4.5）：队伍卡永远在最上面；它下面平时 = 附近区，点了画布上的对象 = 对象详情顶替附近区（点空白 / [×] 回来）。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import { usePickStore } from '../../stores/pick'
import BatchPage from './BatchPage.vue'
import CopyToMapPage from './CopyToMapPage.vue'
import NearbyPanel from './NearbyPanel.vue'
import FeaturePane from './object/FeaturePane.vue'
import PartyCard from './PartyCard.vue'
import PickSubject from './PickSubject.vue'
import PinDetail from './PinDetail.vue'
import SceneTileDetail from './SceneTileDetail.vue'
import SvgEntityDetail from './SvgEntityDetail.vue'

defineProps<{ mode: 'none' | 'blank' | 'base' }>()
const map = useMapStore(), pick = usePickStore()
/** 选中的是图上的要素（编号形如「图层/要素」）且还在这一层里，才切到详情。 */
const detailKey = computed(() => { const s = map.selected; return s && s.kind !== 'party' && s.id.includes('/') && map.featureAt(s.id) ? s.id : null })
/** 选中的是场景图块（官方 Tile）且还在这一层里。 */
const tileId = computed(() => { const s = map.selected; return s && s.kind === 'tile' && map.sceneTiles.some((t) => t.id === s.id) ? s.id : null })
/** 选中的是笔记图钉且还在这张图上（限知看不到的不算）。 */
const pinId = computed(() => { const s = map.selected; return s && s.kind === 'pin' && map.current && map.pinsOf(map.current._id).some((p) => p.id === s.id) ? s.id : null })
/** 选中的是 SVG 底图里的实体且索引还在。 */
const svgId = computed(() => { const s = map.selected; return s && s.kind === 'svg' && map.svgIndex?.entities.some((x) => x.id === s.id) ? s.id : null })
</script>

<template>
  <div class="mn-right" data-testid="map-right" :inert="pick.onMap">
    <PartyCard :mode="mode" />
    <PickSubject v-if="pick.onMap && pick.job?.who" :holder="pick.job.who.holder" :name="pick.job.who.name" />
    <CopyToMapPage v-else-if="map.copyFlow" />
    <BatchPage v-else-if="map.multi.length >= 2" />
    <SvgEntityDetail v-else-if="svgId" :key="svgId" :entity-id="svgId" />
    <PinDetail v-else-if="pinId" :key="pinId" :pin-id="pinId" />
    <SceneTileDetail v-else-if="tileId" :key="tileId" :tile-id="tileId" />
    <FeaturePane v-else-if="detailKey" :key="detailKey" :feature-key="detailKey" />
    <NearbyPanel v-else :mode="mode" />
  </div>
</template>
