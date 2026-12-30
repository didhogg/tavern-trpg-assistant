<script setup lang="ts">
// 灯的范围一行（6C-1b §3b）：两个数，下面写这一种的默认值；改过才出现“用回默认”。id 空 = 画笔下一盏。
import { computed } from 'vue'
import Icon from '../kit/Icon.vue'
import { useMapStore } from '../../stores/map'
import { useLightTool } from './light-tool'

const props = defineProps<{ id: string | null }>()
const map = useMapStore(), tool = useLightTool()
const facts = computed(() => tool.rangeFacts(props.id ? (tool.preview?._id === props.id ? tool.preview : tool.find(props.id)) : null))
const unit = computed(() => (/^(m|meters?|metres?|米)$/i.test(tool.units.trim()) ? '米' : '尺'))
function typed(key: 'bright' | 'dim', e: Event): void {
  const el = e.target as HTMLInputElement, v = Number(el.value)
  if (el.value.trim() && Number.isFinite(v) && v >= 0) void tool.setRange(props.id, { [key]: v })
  else el.value = String(facts.value[key])
}
</script>

<template>
  <div class="mn-bench__row" data-testid="map-bench-light-range">
    <b>范围</b>
    <label class="mn-gf"><span>亮光</span><input class="trpg-input mn-bench__num" type="number" min="0" :value="facts.bright" :disabled="map.readOnly" data-testid="map-light-bright" @change="typed('bright', $event)" @keydown.stop @keyup.stop><span>{{ unit }}</span></label>
    <label class="mn-gf"><span>微光</span><input class="trpg-input mn-bench__num" type="number" min="0" :value="facts.dim" :disabled="map.readOnly" data-testid="map-light-dim" @change="typed('dim', $event)" @keydown.stop @keyup.stop><span>{{ unit }}</span></label>
  </div>
  <!-- 默认值写在范围下面，和上面的数左边对齐 -->
  <div v-if="facts.fallback" class="mn-bench__row" data-testid="map-bench-light-fallback">
    <b aria-hidden="true" />
    <span class="mn-bench__hint" data-testid="map-light-default">默认 {{ facts.fallback.bright }} / {{ facts.fallback.dim }}</span>
    <button v-if="facts.changed && !map.readOnly" class="mn-pod mn-pod--tool" type="button" data-testid="map-light-reset" @click="tool.resetRange(id)"><Icon name="arrow-counter-clockwise" :size="13" />用回默认</button>
  </div>
</template>
