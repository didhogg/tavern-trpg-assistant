<script setup lang="ts">
// 楼梯的下栏（6C-1b §3.3）：通到哪几层、哪几张图。old = 旧插件画的，只说明。
import { useStairTool } from './stair-tool'
import { useLightTool } from './light-tool'
import { useMapStore } from '../../stores/map'

defineProps<{ old?: boolean }>()
const map = useMapStore(), tool = useStairTool(), light = useLightTool()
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
      <button class="mn-pod mn-pod--tool" type="button" :disabled="map.readOnly" data-testid="map-stair-connect" @click="tool.connect()">＋ 别的地图…</button>
    </div>
    <p v-if="!tool.linked" class="mn-bench__hint" data-testid="map-stair-none">还没选通到哪，选好才能用</p>
    <p v-if="!map.readOnly" class="mn-bench__hint">{{ light.shapeRing ? '拖角改形状，拖中间的十字整块搬' : '这块不是单个多边形，只能改通向或删掉' }}</p>
  </template>
</template>
