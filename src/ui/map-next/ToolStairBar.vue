<script setup lang="ts">
// 楼梯的下栏（6C-1b §3.3，补 M4）：通到哪几层、本图另一处 / 别的地图、高度范围。old = 旧插件画的，只说明。
import { computed, ref } from 'vue'
import { gridOf } from '../../core/map/grid'
import { isFeet } from '../../core/map/movement'
import { useStairTool } from './stair-tool'
import { useLightTool } from './light-tool'
import { useMapStore } from '../../stores/map'

defineProps<{ old?: boolean }>()
const map = useMapStore(), tool = useStairTool(), light = useLightTool()
const unit = computed(() => { const u = map.current ? gridOf(map.current)?.units ?? '' : ''; return isFeet(u) ? '尺' : u })
const badElev = ref(false)
async function setElev(end: 'bottom' | 'top', e: Event): Promise<void> {
  const el = e.target as HTMLInputElement, raw = el.value.trim()
  const cur = tool.elevation, val = raw === '' ? null : Number(raw)
  if (val !== null && !Number.isFinite(val)) { el.value = String(cur[end] ?? ''); return }
  const next = { ...cur, [end]: val }
  badElev.value = next.bottom !== null && next.top !== null && next.top < next.bottom
  if (badElev.value) return
  await tool.setElevation(next)
  el.value = String(tool.elevation[end] ?? '')
}
</script>

<template>
  <p v-if="old" class="mn-bench__hint" data-testid="map-bench-stair-old">旧插件画的楼梯，能走，不能在这里改</p>
  <template v-else>
    <div class="mn-bench__row" data-testid="map-bench-stair">
      <b>通到</b>
      <span v-if="tool.floors.length" class="mn-seg mn-seg--wrap" role="group" aria-label="通到哪几层"><button v-for="f in tool.floors" :key="f.id" class="mn-seg__b" :class="{ 'is-on': tool.ticked.includes(f.id) }" type="button" :aria-pressed="tool.ticked.includes(f.id)" :disabled="map.readOnly" :data-testid="`map-stair-floor-${f.name}`" @click="tool.toggleFloor(f.id)">{{ f.name }}</button></span>
      <span v-for="l in tool.links" :key="l.key" class="mn-seg" role="group">
        <button class="mn-seg__b" type="button" :disabled="!l.found || map.readOnly" data-testid="map-stair-link" @click="tool.open(l.to)">{{ l.label }}</button>
        <button class="mn-seg__b" type="button" aria-label="断开这一条" title="断开这一条" :disabled="map.readOnly" data-testid="map-stair-unlink" @click="tool.unlink(l.to)">×</button>
      </span>
      <button class="mn-pod mn-pod--tool" type="button" :disabled="map.readOnly" data-testid="map-stair-connect-here" @click="tool.connectHere()">＋ 本图另一处</button>
      <button class="mn-pod mn-pod--tool" type="button" :disabled="map.readOnly" data-testid="map-stair-connect" @click="tool.connect()">＋ 别的地图…</button>
    </div>
    <div class="mn-bench__row" data-testid="map-bench-stair-height">
      <b>高度</b>
      <span class="mn-gf">
        <span>底</span><input class="trpg-input mn-bench__num" type="number" placeholder="不限" :value="tool.elevation.bottom ?? ''" :disabled="map.readOnly" aria-label="楼梯底高" data-testid="map-stair-elev-bottom" @change="setElev('bottom', $event)" @keydown.stop @keyup.stop>
        <span>~ 顶</span><input class="trpg-input mn-bench__num" type="number" placeholder="不限" :value="tool.elevation.top ?? ''" :disabled="map.readOnly" aria-label="楼梯顶高" data-testid="map-stair-elev-top" @change="setElev('top', $event)" @keydown.stop @keyup.stop>
        <span v-if="unit">{{ unit }}</span>
      </span>
      <span v-if="badElev" class="trpg-field__err" role="alert">顶不能低于底</span>
      <span v-else-if="tool.elevation.bottom === null && tool.elevation.top === null" class="mn-bench__hint">留空 = 不限高度</span>
    </div>
    <p v-if="!tool.linked" class="mn-bench__hint" data-testid="map-stair-none">还没选通到哪，选好才能用</p>
    <p v-if="!map.readOnly" class="mn-bench__hint">{{ light.shapeRing ? '拖角改形状，拖中间的十字整块搬' : '这块不是单个多边形，只能改通向或删掉' }}</p>
  </template>
</template>
