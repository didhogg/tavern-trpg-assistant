<script setup lang="ts">
// 右栏棋子【控制】页的“光与视野”（6C-2 §7）：随身光、给不给视野、感官（改过才出现“用回…”）。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import Switch from '../../kit/Switch.vue'
import CarriedLight from './CarriedLight.vue'
import { useLightTool } from '../light-tool'
import { useMapStore } from '../../../stores/map'
import { useMapSightStore } from '../../../stores/map-sight'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { tokenFlags } from '../../../core/map/token-data'

const props = defineProps<{ scene: string; id: string }>()
const map = useMapStore(), tokens = useMapTokensStore(), sight = useMapSightStore(), lamp = useLightTool()
const token = computed(() => tokens.spot(props.scene, props.id)?.token ?? null)
const flags = computed(() => tokenFlags(token.value))
const light = computed(() => lamp.find(`token:${props.id}`))
const lightName = computed(() => (light.value && lamp.lit(light.value) ? lamp.presets.find((p) => p.id === lamp.presetIdFor(light.value!))?.label ?? '自定' : '无'))
const lightRange = computed(() => (light.value && lamp.lit(light.value) ? lamp.rangeFacts(light.value) : null))
const unit = computed(() => (/^(m|meters?|米)$/i.test(sight.units.trim()) ? '米' : '尺'))
const given = computed(() => !!token.value && sight.gives(token.value))
/** 给不给视野这个开关对谁有用：队伍成员和友善棋子。 */
const canGive = computed(() => !!token.value && (sight.isParty(token.value) || Number(token.value.disposition) === 1) && !flags.value.secret && token.value.hidden !== true)
const now = computed(() => (token.value ? sight.sensesOfToken(token.value) : { senses: [], from: 'none' as const }))
const nameOf = (id: string): string => sight.definitions.find((d) => d.id === id)?.name ?? id
const lines = computed(() => now.value.senses.map((s) => `${nameOf(s.id)}${s.range === undefined ? '' : ` ${s.range} 尺`}`).join('、') || '普通视觉')
const source = computed(() => ({ user: '改过', sheet: '来自人物卡', entry: '来自资料', none: '' })[now.value.from])
const editing = ref(false), lightOpen = ref(false)
const set = (patch: Parameters<typeof tokens.setFlags>[3], label: string): void => { void tokens.setFlags(props.scene, props.id, label, patch) }
function toggle(id: string, on: boolean): void {
  const d = sight.definitions.find((x) => x.id === id)
  const rest = now.value.senses.filter((s) => s.id !== id)
  set({ senses: on ? [...rest, { id, ...(d?.range === 'required' ? { range: d.defaultRange ?? 60 } : {}) }] : rest }, '已改感官')
}
function reach(id: string, e: Event): void {
  const v = Number((e.target as HTMLInputElement).value)
  if (Number.isFinite(v) && v > 0) set({ senses: now.value.senses.map((s) => (s.id === id ? { ...s, range: v } : s)) }, '已改感官')
}
</script>

<template>
  <div class="mn-vision" data-testid="token-vision">
    <h4 class="mn-vision__head">光与视野</h4>
    <button class="mn-vision__row mn-vision__row--btn" type="button" :aria-expanded="lightOpen" data-testid="token-vision-light" @click="lightOpen = !lightOpen"><b>随身光</b><span>{{ lightName }}</span><span v-if="lightRange" class="mn-vision__sub">亮光 {{ lightRange.bright }} {{ unit }} 微光 {{ lightRange.dim }} {{ unit }}</span><Icon :name="lightOpen ? 'caret-up' : 'caret-down'" :size="12" /></button>
    <CarriedLight v-if="lightOpen" :ids="[id]" />
    <div v-if="canGive" class="mn-vision__row"><b>视野</b><Switch :model-value="given" :disabled="map.readOnly" label="提供视野" data-testid="token-vision-sight" @update:model-value="set({ sight: $event }, $event ? '已打开视野' : '已关掉视野')" /></div>
    <div class="mn-vision__row">
      <b>感官</b><span data-testid="token-vision-senses">{{ lines }}</span><span v-if="source" class="mn-vision__sub">{{ source }}</span>
      <button v-if="!map.readOnly" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-expanded="editing" data-testid="token-vision-edit" @click="editing = !editing">{{ editing ? '好了' : '改' }}</button>
    </div>
    <template v-if="editing">
      <div v-for="d in sight.definitions" :key="d.id" class="mn-vision__row">
        <label class="mn-bench__chk" :title="d.description"><input type="checkbox" :checked="now.senses.some((s) => s.id === d.id)" :disabled="map.readOnly" :data-testid="`token-sense-${d.id}`" @change="toggle(d.id, ($event.target as HTMLInputElement).checked)"> {{ d.name }}</label>
        <label v-if="d.range === 'required' && now.senses.some((s) => s.id === d.id)" class="mn-gf"><input class="trpg-input mn-bench__num" type="number" min="1" :value="now.senses.find((s) => s.id === d.id)?.range" :disabled="map.readOnly" :data-testid="`token-sense-range-${d.id}`" @change="reach(d.id, $event)" @keydown.stop @keyup.stop><span>尺</span></label>
      </div>
      <button v-if="flags.senses" class="mn-pod mn-pod--tool" type="button" data-testid="token-sense-reset" @click="set({ senses: undefined }, '已用回原来的感官')"><Icon name="arrow-counter-clockwise" :size="13" />{{ flags.personId ? '用回人物卡' : '用回资料' }}</button>
    </template>
  </div>
</template>
