<script setup lang="ts">
// 灯光的下栏（6C-1 §4）：放之前挑预设；选中后开关、换预设、删除。细的数值在右栏改。
import Switch from '../kit/Switch.vue'
import LightRangeRow from './LightRangeRow.vue'
import { useMapStore } from '../../stores/map'
import { useLightTool } from './light-tool'
import { useMapTools } from './tools'

const map = useMapStore(), tools = useMapTools(), tool = useLightTool()
</script>

<template>
  <div class="mn-bench__row" data-testid="map-bench-light">
    <b>{{ tools.dMode === 'light' ? '放什么' : '换成' }}</b>
    <span v-if="tool.presets.length" class="mn-seg mn-seg--wrap" role="group" aria-label="光源预设"><button v-for="p in tool.presets" :key="p.id" class="mn-seg__b" :class="{ 'is-on': (tools.dMode === 'light' ? tool.pen?.id : tool.presetOfSelected) === p.id }" type="button" :disabled="map.readOnly" :data-testid="`map-light-preset-${p.id}`" @click="tools.dMode === 'light' ? (tool.penId = p.id) : tool.usePreset(p)">{{ p.label }}</button></span>
    <span v-else class="mn-bench__hint">这个战役的规则没有登记常用光源；放下以后在右栏填数</span>
  </div>
  <LightRangeRow :id="tools.dMode === 'light' ? null : tool.selectedId" />
  <div class="mn-bench__row">
    <span v-if="tools.dMode === 'light'" class="mn-bench__hint">点一下放一盏；按住往外拖 = 自定半径</span>
    <template v-else>
      <span class="mn-gf"><span>开着</span><Switch :model-value="tool.selected?.hidden !== true" :disabled="map.readOnly" label="开灯" data-testid="map-light-on" @update:model-value="tool.change((l) => ({ ...l, hidden: !$event }))" /></span>
      <span class="mn-bench__hint">圆圈上的小白点能拖；颜色、高度、动画在右栏</span>
    </template>
  </div>
</template>
