<script setup lang="ts">
// 右栏「队伍」卡（设计 D20-B + M4 第 3 条）：[map-pin] 队伍（N人） · 移动：自由落点（1B 只有这 1 项，静态）· 在：位置链 · [居中][放置][清除]。
//   [放置] = 进入「点地图放置」工具态（顶左药丸换成放置条）；[清除] 直接清除不弹窗，Ctrl+Z 撤销；只读态灰禁并写原因。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { NOT_PLACED, NOT_PLACED_BLANK, NO_MAPS_WHERE, RO_CLEAR, RO_PLACE, LOCATE_TIP } from './texts'
import { useMapTools } from './tools'

const props = defineProps<{ mode: 'none' | 'blank' | 'base' }>()
const map = useMapStore()
const tools = useMapTools()
const count = computed(() => map.members.length)
const placed = computed(() => !!map.party?.point)
const where = computed(() => {
  if (props.mode === 'none') return NO_MAPS_WHERE
  if ((map.party && placed.value) || map.dragPreview) { const c = map.liveChain; if (c.length) return [...c].reverse().join(' › ') }
  return props.mode === 'blank' ? NOT_PLACED_BLANK : NOT_PLACED
})
const placeTip = computed(() => (map.readOnly ? RO_PLACE : map.placeBlocker ?? '点地图放置队伍位置'))
/** 工具使用时，这一块整体置灰（画布上也不显示队伍位置）；退出工具后回来。 */
const paused = computed(() => !!tools.active)
const canPlace = computed(() => props.mode === 'base' && !map.readOnly && !map.placeBlocker && !paused.value)
const clearTip = computed(() => (map.readOnly ? RO_CLEAR : '清除队伍位置'))
const canClear = computed(() => placed.value && !map.readOnly && !paused.value)
function place(): void { if (canPlace.value) map.startPicking() }
function clear(): void { if (!canClear.value) return; try { map.clearParty() } catch { /* 工具锁定等拒绝已由按钮灰禁说明 */ } }
</script>

<template>
  <section class="mn-party" data-testid="map-party">
    <div class="mn-party__body" :class="{ 'is-paused': paused }" :aria-disabled="paused">
      <div class="mn-right__head">
        <span class="mn-right__title"><Icon name="map-pin" :size="16" />队伍（{{ count }}人）</span>
        <span class="mn-chip" data-testid="map-move-mode">移动：自由落点</span>
      </div>
      <p class="mn-right__where" :class="{ 'is-live': !!map.dragPreview?.at }" data-testid="map-where">在：{{ where }}</p>
      <div class="mn-right__acts">
        <button class="trpg-btn mn-small" type="button" :disabled="!placed || mode !== 'base' || paused" :title="placed ? '居中到队伍' : LOCATE_TIP" data-testid="map-party-center" @click="map.locateParty()">居中</button>
        <button class="trpg-btn mn-small" :class="{ 'trpg-btn--primary': canPlace && !placed }" type="button" :disabled="!canPlace" :title="placeTip" data-testid="map-party-place" @click="place">放置</button>
        <button class="trpg-btn mn-small" type="button" :disabled="!canClear" :title="clearTip" data-testid="map-party-clear" @click="clear">清除</button>
      </div>
    </div>
  </section>
</template>
