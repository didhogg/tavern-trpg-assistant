<script setup lang="ts">
// 右栏 / 紧凑屏下栏的「◎ 我的位置」（P8-1 修订 §8-4，照 tavern-map renderPositionCard；UNIT 0 登记在右栏默认态）。
// 入口：这里 [在地图上放置] / [移动] 后点画布；画布上点图钉选中后可拖（驾驶员 12-12）；P8-2 起看详情时 [移动到这里]。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import { levelsOf } from '../../core/map/data'
import Icon from '../kit/Icon.vue'
import { reportError } from './actions'

const map = useMapStore()
const where = computed(() => {
  const s = map.partyScene
  if (!s) return '未设置'
  const lv = map.partyLevel && levelsOf(s).length > 1 ? ` · ${map.partyLevel.name}` : ''
  // 战役有两个以上地图集时带上集名（UNIT 2a 补）：切去别的集备团时也看得出队伍在哪个集
  const at = map.atlasList.length > 1 && map.partyAtlas ? `${map.partyAtlas.name} · ` : ''
  return `${at}${s.name}${lv}`
})
const hasPoint = computed(() => !!map.party?.point && !!map.partyScene)
const picking = computed(() => !!map.ui?.picking)
const canPlace = computed(() => !map.placeBlocker && !map.readOnly)
const pinSelected = computed(() => map.selected?.kind === 'party')
function clear(): void { try { map.clearParty(); map.clearSelection() } catch (e) { reportError(e, '清除位置没成功') } }
</script>

<template>
  <div class="map-pos" :data-selected="pinSelected ? 'true' : undefined" data-testid="map-position">
    <div class="map-pos__head">
      <Icon name="crosshair-simple" :size="16" />
      <strong>我的位置</strong>
      <span class="map-pos__value" data-testid="map-position-where">{{ where }}</span>
    </div>
    <div v-if="map.partyScene && !hasPoint" class="map-pos__hint">在「{{ map.partyScene.name }}」，还没放具体点</div>
    <div v-if="hasPoint" class="map-pos__actions">
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-position-center" @click="map.locateParty()">居中</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="!canPlace || picking" :title="map.placeBlocker ?? undefined" data-testid="map-position-move" @click="map.startPicking()">移动</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly" data-testid="map-position-clear" @click="clear">清除</button>
    </div>
    <button v-else class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="!canPlace || picking" data-testid="map-position-place" @click="map.startPicking()">在地图上放置</button>
    <div v-if="map.placeBlocker" class="map-pos__hint" data-testid="map-position-blocker">{{ map.placeBlocker }}</div>
    <div v-else-if="hasPoint && pinSelected" class="map-pos__hint" data-testid="map-position-drag-hint">图钉已选中：拖到别处就是移动</div>
  </div>
</template>
