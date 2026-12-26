<script setup lang="ts">
// 右栏 / 极窄下栏里的内容（设计 D01、D20、§4.5）：队伍卡永远在最上面，选没选东西都是完整的一张；它下面平时 = 附近区，点了画布上的对象 = 对象详情顶替附近区（点空白 / [×] 回来）。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import { usePickStore } from '../../stores/pick'
import BatchPage from './BatchPage.vue'
import CopyToMapPage from './CopyToMapPage.vue'
import MapNotesLine from './MapNotesLine.vue'
import NearbyPanel from './NearbyPanel.vue'
import AnyPane from './object/AnyPane.vue'
import PartyCard from './PartyCard.vue'
import PickSubject from './PickSubject.vue'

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
/** 选中的是场景物件（墙、灯、棋子…）且现在看得见。 */
const objectId = computed(() => { const s = map.selected; return s && s.kind === 'object' && map.sceneObjects.items.some((i) => i.key === s.id) ? s.id : null })
/** 选中的是哪一种；最多一种有值。 */
const what = computed(() => { const one = (kind: 'feature' | 'tile' | 'pin' | 'svg' | 'object', id: string | null) => (id ? { kind, id } : null); return one('svg', svgId.value) ?? one('pin', pinId.value) ?? one('tile', tileId.value) ?? one('object', objectId.value) ?? one('feature', detailKey.value) })
</script>

<template>
  <div class="mn-right" data-testid="map-right" :inert="pick.onMap">
    <PartyCard :mode="mode" />
    <PickSubject v-if="pick.onMap && pick.job?.who" :holder="pick.job.who.holder" :name="pick.job.who.name" />
    <CopyToMapPage v-else-if="map.copyFlow" />
    <BatchPage v-else-if="map.multi.length >= 2" />
    <AnyPane v-else-if="what" :key="`${what.kind}:${what.id}`" :kind="what.kind" :id="what.id" />
    <template v-else><MapNotesLine /><NearbyPanel :mode="mode" /></template>
  </div>
</template>
