<script setup lang="ts">
// 随身光（6C-2 §5 / §7）：几种灯一排，下面是和场景灯同一行的范围（默认值、用回默认）。几枚一起选时只换种类。
import { computed } from 'vue'
import { useLightTool } from '../light-tool'
import { useMapStore } from '../../../stores/map'
import LightRangeRow from '../LightRangeRow.vue'

const props = defineProps<{ ids: readonly string[] }>()
const map = useMapStore(), tool = useLightTool()
// 编号是棋子；party:队伍 = 收拢着的队伍标记
const key = (id: string): string => (id.startsWith('party:') ? id : `token:${id}`)
const one = computed(() => (props.ids.length === 1 ? tool.find(key(props.ids[0]!)) : null))
const current = computed(() => (one.value && tool.lit(one.value) ? tool.presetIdFor(one.value) ?? 'custom' : props.ids.every((id) => !tool.lit(tool.find(key(id)))) ? 'none' : ''))
</script>

<template>
  <div class="mn-carried" data-testid="map-carried-light">
    <span class="mn-seg mn-seg--wrap" role="group" aria-label="随身光">
      <button class="mn-seg__b" :class="{ 'is-on': current === 'none' }" type="button" :disabled="map.readOnly" data-testid="map-carried-none" @click="tool.carry(ids, null)">无</button>
      <button v-for="p in tool.presets" :key="p.id" class="mn-seg__b" :class="{ 'is-on': current === p.id }" type="button" :disabled="map.readOnly" :data-testid="`map-carried-${p.id}`" @click="tool.carry(ids, p)">{{ p.label }}</button>
    </span>
    <LightRangeRow v-if="one && tool.lit(one)" :id="one._id" />
  </div>
</template>
