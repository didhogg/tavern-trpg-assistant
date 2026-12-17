<script setup lang="ts">
// 极窄（<440px）下栏 = 原右栏下移，三态（设计 §4.5）：40px 摘要条 / 默认 36% 半展（顶部拉杠可拖高）/ 最高 65%。
import { computed } from 'vue'
import { gridOf } from '../../core/map/grid'
import { featureName } from '../../core/map/layers'
import { radiusToDisplay } from '../../core/map/nearby-radius'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MapRightPanel from './MapRightPanel.vue'
import { calibratedGrid, distanceOnly, nearbyGroups, radiusUnit, unitValueText } from './nearby-view'
import { NOT_PLACED, PARTY_PAUSED, RO_MOVE_HERE } from './texts'
import { toolDef } from './tool-sets'
import { useMapTools } from './tools'
import { SHEET_MAX_RATIO, SHEET_MIN_RATIO, type SheetState } from './layout'

const props = defineProps<{ state: SheetState; height: number; total: number; mode: 'none' | 'blank' | 'base' }>()
const emit = defineEmits<{ state: [s: SheetState]; ratio: [r: number] }>()
const map = useMapStore()
const tools = useMapTools()
// 折起的 40px 摘要条（设计 §4.5 态①）：工具激活 = 队伍已锁定；选中对象 = 名称 · 到队伍的距离；平时 = 队伍 · 所在 · 附近 N · 半径
const grid = computed(() => { const g = gridOf(map.current); return calibratedGrid(g) ? g : null })
const width = computed(() => map.current?.width ?? 0)
const picked = computed(() => {
  const s = map.selected
  const h = s && s.kind !== 'party' && s.id.includes('/') ? map.featureAt(s.id) : null
  if (!s || !h) return null
  const at = map.featurePoint(s.id), p = map.partyMarker
  const dist = at && p && width.value > 0 ? distanceOnly({ kind: 'place', distancePercent: (Math.hypot(at.x - p.x, at.y - p.y) / width.value) * 100 }, { width: width.value, grid: grid.value }) : ''
  return { key: s.id, name: featureName(h.layer, h.feature) || '未命名', dist }
})
const nearN = computed(() => nearbyGroups(map.nearbyVisible, map.sceneLayers.map((l) => ({ id: l.id, name: l.name })), { width: width.value, grid: grid.value }, { off: new Set(map.ui?.nearby[map.current?._id ?? '']?.off ?? []), query: '' }).total)
const radiusText = computed(() => { const u = radiusUnit(grid.value); return `${unitValueText(radiusToDisplay(map.radiusSaved, width.value, map.cellPx, map.current?.height ?? undefined), u.per)}${u.label === '% 图宽' ? '%' : u.label}` })
const where = computed(() => map.liveChain[0] ?? '')
const locked = computed(() => (tools.active ? PARTY_PAUSED(toolDef(tools.active).label) : ''))
const canMove = computed(() => !map.readOnly && !tools.active && !map.placeBlocker && !!picked.value)
let startY = 0
let startH = 0
let dragging = false
function down(e: PointerEvent): void { dragging = true; startY = e.clientY; startH = props.height; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
function move(e: PointerEvent): void {
  if (!dragging) return
  const r = Math.min(SHEET_MAX_RATIO, Math.max(SHEET_MIN_RATIO, (startH + (startY - e.clientY)) / props.total))
  emit('ratio', r)
}
function up(e: PointerEvent): void { dragging = false; const el = e.currentTarget as HTMLElement; if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId) }
</script>

<template>
  <section class="mn-sheet" :style="{ height: height + 'px' }" :data-state="state" data-testid="map-sheet">
    <div v-if="state === 'collapsed'" class="mn-sheet__bar" data-testid="map-sheet-bar">
      <button class="mn-iconbtn" type="button" aria-label="展开队伍与附近" data-testid="map-sheet-expand" @click="emit('state', 'half')"><Icon name="caret-up" :size="16" /></button>
      <span v-if="locked" class="mn-sheet__sum" data-testid="map-sheet-sum"><Icon name="map-pin" :size="16" />{{ locked }}</span>
      <template v-else-if="picked">
        <span class="mn-sheet__sum" data-testid="map-sheet-sum"><Icon name="map-pin" :size="16" />{{ picked.name }}{{ picked.dist ? ` · ${picked.dist}` : '' }}</span>
        <button class="mn-ghost mn-small" type="button" :disabled="!canMove" :title="map.readOnly ? RO_MOVE_HERE : '把队伍移到这里'" data-testid="map-sheet-move" @click="map.moveToFeature(picked.key)">移到这里</button>
        <button class="mn-iconbtn" type="button" aria-label="取消选中" data-testid="map-sheet-unselect" @click="map.clearSelection()"><Icon name="x" :size="14" /></button>
      </template>
      <template v-else>
        <span class="mn-sheet__sum" data-testid="map-sheet-sum"><Icon name="map-pin" :size="16" />队伍 · {{ map.partyMarker ? `${where || '已放置'} · 附近 ${nearN} · ${radiusText}` : NOT_PLACED }}{{ mode === 'none' ? ' · 暂无地图' : mode === 'blank' ? ' · 空白地图' : '' }}</span>
        <button class="mn-ghost mn-small" type="button" :disabled="!map.partyMarker" title="居中到队伍" data-testid="map-sheet-center" @click="map.locateParty()">居中</button>
      </template>
    </div>
    <template v-else>
      <div class="mn-sheet__grip" role="separator" aria-orientation="horizontal" aria-label="拖动调整下栏高度" tabindex="0" data-testid="map-sheet-grip" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"><i /></div>
      <button class="mn-iconbtn mn-sheet__fold" type="button" aria-label="收起为摘要条" data-testid="map-sheet-fold" @click="emit('state', 'collapsed')"><Icon name="caret-down" :size="16" /></button>
      <div class="mn-sheet__body"><MapRightPanel :mode="mode" /></div>
    </template>
  </section>
</template>
