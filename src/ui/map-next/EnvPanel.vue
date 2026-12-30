<script setup lang="ts">
// 左下角的昼夜按钮和浮层（6C-1 §3）：光影开关、四档、暗度、环境光颜色、全局照明、画质。
//   昼夜、颜色、全局照明写在这张图上（一次一步撤销）；光影开关和画质只记在这台设备。
import { computed, inject, ref } from 'vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import { useMapStore } from '../../stores/map'
import { useMapSightStore } from '../../stores/map-sight'
import { MAP_FLAG } from '../../core/map/data'
import { envState } from '../../core/map/scene-environment'
import { ambientAt } from '../../core/map/scene-lighting'
import { TIMES_OF_DAY } from '../../core/map/vendor/atlas-lighting/app/lighting/timesOfDay'
import { envPreview } from './env-preview'
import { lightBlocked, lightKey, lightPrefs, type LightQuality } from './local-prefs'

const map = useMapStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const state = computed(() => envState((map.current ?? {}) as unknown as Record<string, unknown>, map.level?._id ?? null))
const darkness = computed(() => envPreview.darkness ?? state.value.darkness)
const NAMES = ['白昼', '黄昏', '夜晚', '漆黑']
const times = TIMES_OF_DAY.map((t, i) => ({ id: t.value, label: NAMES[i]!, darkness: Math.round((1 - t.ambient) * 100) / 100 }))
const current = computed(() => times.find((t) => Math.abs(t.darkness - darkness.value) < 0.005))
const label = computed(() => current.value?.label ?? `暗度 ${Math.round(darkness.value * 100)}%`)
const color = computed(() => envPreview.color ?? state.value.color ?? ambientAt(Math.min(darkness.value, 0.99), null).ambientColor)
const blocked = computed(() => lightBlocked(map.current?._id ?? ''))
const which = computed(() => lightKey(map.sceneObjects.lighting))
const ro = computed(() => map.readOnly)
const QUALITY: Array<{ id: LightQuality; label: string }> = [{ id: 'saver', label: '流畅' }, { id: 'balanced', label: '均衡' }, { id: 'high', label: '高画质' }]

// 迷雾和探索距离（6C-3 §6）：改过的记在这张图上，没改过按默认算、不写进存档
const sight = useMapSightStore()
const fogFlags = computed(() => ((map.current as { flags?: Record<string, { fog?: boolean; reach?: number | 'any' }> } | null)?.flags?.[MAP_FLAG] ?? {}))
const fogOn = computed(() => fogFlags.value.fog ?? map.fogDefault)
const unit = computed(() => String(sight.units ?? '').trim())
const unitWord = computed(() => (!unit.value ? '% 图宽' : /^(mi|miles?|英里)$/i.test(unit.value) ? '英里' : /^(km|公里|kilometers?)$/i.test(unit.value) ? '公里' : /^(m|meters?|米)$/i.test(unit.value) ? '米' : '尺'))
const range = computed(() => (!unit.value ? { min: 1, max: 100, step: 1 } : unitWord.value === '英里' || unitWord.value === '公里' ? { min: 0.5, max: 30, step: 0.5 } : unitWord.value === '米' ? { min: 1.5, max: 150, step: 1.5 } : { min: 5, max: 500, step: 5 }))
/** 现在实际看多远（换回这张图的单位）；不限 = null。 */
const distance = computed(() => {
  const set = fogFlags.value.reach, facts = sight.facts, px = sight.reach?.px
  if (set !== undefined) return set === 'any' ? null : set
  if (!facts || px === undefined || !Number.isFinite(px)) return null
  return Math.round((unit.value ? (px / facts.cell) * facts.unit : (px / facts.width) * 100) * 10) / 10
})
const dragged = ref<number | null>(null)
function dragReach(e: Event): void {
  const v = Number((e.target as HTMLInputElement).value), facts = sight.facts
  dragged.value = v
  if (facts) envPreview.ring = unit.value ? (v / facts.unit) * facts.cell : (facts.width * v) / 100
}
async function setReach(v: number | 'any' | undefined): Promise<void> {
  try { await map.setFogFlags({ reach: v }) } finally { dragged.value = null; envPreview.ring = null }
}
const drag = (e: Event): void => { envPreview.darkness = Number((e.target as HTMLInputElement).value) / 100 }
async function commit(patch: { darkness?: number; color?: string | null; global?: boolean }): Promise<void> {
  try { await map.setEnvironment(patch) } finally { envPreview.darkness = null; envPreview.color = null }
}
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger as-child>
      <button class="mn-scale__grid mn-scale__env" type="button" aria-label="昼夜" title="昼夜与光影" data-testid="map-env-toggle"><span>{{ label }}</span><Icon name="caret-up" :size="10" /></button>
    </PopoverTrigger>
    <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
      <PopoverContent class="mn-env" side="top" align="start" :side-offset="8" :collision-padding="8" data-testid="map-env-panel">
        <div class="mn-env__row"><b>动态光影</b><Switch :model-value="!blocked && lightPrefs[which]" :disabled="!!blocked" label="动态光影" data-testid="map-env-light" @update:model-value="lightPrefs[which] = $event" /></div>
        <p v-if="blocked" class="mn-env__hint">{{ blocked }}；昼夜照样能调</p>
        <p v-else-if="which === 'baked'" class="mn-env__hint">这张图已经画好了光影，再开会叠一层</p>
        <div class="mn-env__row mn-env__times"><span class="mn-seg" role="group" aria-label="昼夜时段"><button v-for="t in times" :key="t.id" class="mn-seg__b" :class="{ 'is-on': current?.id === t.id }" type="button" :disabled="ro" :aria-pressed="current?.id === t.id" :data-testid="`map-env-time-${t.id}`" @click="commit({ darkness: t.darkness })">{{ t.label }}</button></span></div>
        <label class="mn-env__row"><b>暗度</b><input type="range" min="0" max="100" :value="Math.round(darkness * 100)" :disabled="ro" data-testid="map-env-darkness" @input="drag" @change="commit({ darkness: Number(($event.target as HTMLInputElement).value) / 100 })" /><span>{{ Math.round(darkness * 100) }}%</span></label>
        <div class="mn-env__row"><b>环境光</b><input type="color" :value="color" :disabled="ro" aria-label="环境光颜色" data-testid="map-env-color" @input="envPreview.color = ($event.target as HTMLInputElement).value" @change="commit({ color: ($event.target as HTMLInputElement).value })" /><button v-if="state.color" class="mn-link" type="button" :disabled="ro" data-testid="map-env-color-reset" @click="commit({ color: null })">跟着昼夜</button></div>
        <div class="mn-env__row"><b>全局照明</b><Switch :model-value="state.global" :disabled="ro" label="全局照明" data-testid="map-env-global" @update:model-value="commit({ global: $event })" /></div>
        <div class="mn-env__row"><b>迷雾</b><Switch :model-value="fogOn" :disabled="ro" label="迷雾" data-testid="map-env-fog" @update:model-value="map.setFogFlags({ fog: $event })" /></div>
        <div class="mn-env__row mn-env__reach">
          <b>探索距离</b><input type="range" :min="range.min" :max="range.max" :step="range.step" :value="dragged ?? distance ?? range.max" :disabled="ro || !fogOn" aria-label="探索距离" data-testid="map-env-reach" @input="dragReach" @change="setReach(Number(($event.target as HTMLInputElement).value))">
          <span data-testid="map-env-reach-read">{{ dragged ?? distance ?? '不限' }}<template v-if="(dragged ?? distance) !== null"> {{ unitWord }}</template></span>
          <button class="trpg-btn trpg-btn--small" :class="{ 'trpg-btn--primary': distance === null && dragged === null }" type="button" :disabled="ro || !fogOn" data-testid="map-env-reach-any" @click="setReach('any')">不限</button>
          <button v-if="fogFlags.fog !== undefined || fogFlags.reach !== undefined" class="mn-pod mn-pod--tool" type="button" :disabled="ro" data-testid="map-env-fog-default" @click="map.setFogFlags({ fog: undefined, reach: undefined })"><Icon name="arrow-counter-clockwise" :size="13" />用回默认</button>
        </div>
        <div class="mn-env__row"><b>画质</b><span class="mn-seg" role="group" aria-label="画质"><button v-for="q in QUALITY" :key="q.id" class="mn-seg__b" :class="{ 'is-on': lightPrefs.quality === q.id }" type="button" :aria-pressed="lightPrefs.quality === q.id" :data-testid="`map-env-quality-${q.id}`" @click="lightPrefs.quality = q.id">{{ q.label }}</button></span></div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
