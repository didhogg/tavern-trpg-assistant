<script setup lang="ts">
// 极窄（<440px）下栏 = 原右栏下移，三态（设计 §4.5）：40px 摘要条 / 默认 36% 半展（顶部拉杠可拖高）/ 最高 65%。
import { centreOf } from '../../core/map/scene-view'
import { computed, nextTick, ref, watch } from 'vue'
import { gridOf } from '../../core/map/grid'
import { featureName } from '../../core/map/layers'
import { centerOf } from '../../core/map/tile-edit'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MapRightPanel from './MapRightPanel.vue'
import { calibratedGrid, distanceOnly, nearbyGroups } from './nearby-view'
import { NOT_PLACED, PARTY_PAUSED, RO_MOVE_HERE } from './texts'
import { useTileTools } from './tile-tools'
import { toolDef } from './tool-sets'
import { useMapTools } from './tools'
import { SHEET_MAX_RATIO, SHEET_MIN_RATIO, type SheetState } from './layout'

const props = defineProps<{ state: SheetState; height: number; total: number; mode: 'none' | 'blank' | 'base' }>()
const emit = defineEmits<{ state: [s: SheetState]; ratio: [r: number] }>()
const map = useMapStore()
const tools = useMapTools()
// 折起的 40px 摘要条（设计 §4.5 态①）：工具激活 = 队伍已锁定；选中对象 = 名称 · 到队伍的距离；平时 = 队伍 · 最里面两级 · 附近 N
const grid = computed(() => { const g = gridOf(map.current); return calibratedGrid(g) ? g : null })
const width = computed(() => map.current?.width ?? 0)
const tt = useTileTools()
const picked = computed(() => {
  const s = map.selected
  if (!s || s.kind === 'party') return null
  const what = map.paneOf(s), h = what?.kind === 'feature' ? map.featureAt(what.id) : null, tile = what?.kind === 'tile' ? map.sceneTiles.find((t) => t.id === what.id) : null, svg = what?.kind === 'svg' ? map.svgIndex?.entities.find((x) => x.id === what.id) : null
  const item = what?.kind === 'pin' ? map.sceneObjects.items.find((i) => i.key === `notes:${what.id}`) : what?.kind === 'object' ? map.sceneObjects.items.find((i) => i.key === what.id) : null
  const pinned = what?.pin ? map.sceneObjects.items.find((i) => i.key === `notes:${what.pin}`)?.name : undefined
  const name = pinned ?? (h ? featureName(h.layer, h.feature) || '未命名' : tile ? tt.labelOf(tile) : item ? item.name : svg?.label)
  if (!what || name === undefined) return null
  const mid = tile ? centerOf(tile) : null, at = h ? map.featurePoint(what.id) : mid ? { x: mid[0], y: mid[1] } : item ? centreOf(item) : svg ? { x: svg.box.x + svg.box.w / 2, y: svg.box.y + svg.box.h / 2 } : null, p = map.partyMarker
  const dist = at && p && width.value > 0 ? distanceOnly({ kind: 'place', distancePercent: (Math.hypot(at.x - p.x, at.y - p.y) / width.value) * 100 }, { width: width.value, grid: grid.value }) : ''
  return { key: s.id, name, dist, move: () => { if (h) map.moveToFeature(what.id); else if (at) map.placeParty(at) }, at }
})
/** 选中东西、拉开抽屉：第一眼是名字，往下拉才是队伍那一行。 */
const body = ref<HTMLElement | null>(null)
watch(() => [picked.value?.key, props.state === 'collapsed'] as const, () => void nextTick(() => { const el = body.value, ob = el?.querySelector<HTMLElement>('.ob'); if (el && ob) el.scrollTop += ob.getBoundingClientRect().top - el.getBoundingClientRect().top }), { immediate: true })
const nearN = computed(() => nearbyGroups(map.nearbyVisible, map.sceneLayers.map((l) => ({ id: l.id, name: l.name })), { width: width.value, grid: grid.value }, { off: new Set(map.ui?.nearby[map.current?._id ?? '']?.off ?? []), query: '' }).total)
/** 只有一行：写最里面的两级；拉开抽屉里写全。 */
const where = computed(() => map.liveChain.slice(0, 2).reverse().join(' › '))
const locked = computed(() => (tools.active ? PARTY_PAUSED(toolDef(tools.active).label) : ''))
const canMove = computed(() => !map.readOnly && !tools.active && !map.placeBlocker && !!picked.value?.at)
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
      <span v-if="locked" class="mn-sheet__sum" data-testid="map-sheet-sum"><Icon name="map-pin" :size="16" /><span class="mn-sheet__name">{{ locked }}</span></span>
      <template v-else-if="picked">
        <span class="mn-sheet__sum" data-testid="map-sheet-sum"><Icon name="map-pin" :size="16" /><span class="mn-sheet__name">{{ picked.name }}{{ picked.dist ? ` · ${picked.dist}` : '' }}</span></span>
        <button class="mn-ghost mn-small" type="button" :disabled="!canMove" :title="map.readOnly ? RO_MOVE_HERE : '把队伍移到这里'" data-testid="map-sheet-move" @click="picked.move()">移到这里</button>
        <button class="mn-iconbtn" type="button" aria-label="取消选中" data-testid="map-sheet-unselect" @click="map.clearSelection()"><Icon name="x" :size="14" /></button>
      </template>
      <template v-else>
        <span class="mn-sheet__sum" data-testid="map-sheet-sum"><Icon name="map-pin" :size="16" /><span class="mn-sheet__at">队伍 · {{ map.partyMarker ? where || '已放置' : NOT_PLACED }}{{ mode === 'none' ? ' · 暂无地图' : mode === 'blank' ? ' · 空白地图' : '' }}</span><span v-if="map.partyMarker" class="mn-sheet__near">· 附近 {{ nearN }}</span></span>
        <button class="mn-ghost mn-small" type="button" :disabled="!map.partyMarker" title="居中到队伍" data-testid="map-sheet-center" @click="map.locateParty()">居中</button>
      </template>
    </div>
    <template v-else>
      <div class="mn-sheet__grip" role="separator" aria-orientation="horizontal" aria-label="拖动调整下栏高度" tabindex="0" data-testid="map-sheet-grip" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"><i /></div>
      <button class="mn-iconbtn mn-sheet__fold" type="button" aria-label="收起为摘要条" data-testid="map-sheet-fold" @click="emit('state', 'collapsed')"><Icon name="caret-down" :size="16" /></button>
      <div ref="body" class="mn-sheet__body"><MapRightPanel :mode="mode" sheet /></div>
    </template>
  </section>
</template>
