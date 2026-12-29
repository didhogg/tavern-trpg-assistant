<script setup lang="ts">
// 选中墙以后的下栏（墙门并进画图 §3.8、§3.9）：换成、挡住、方向、门的状态。写入只经 map-movement，一次一步撤销。
import { computed } from 'vue'
import SelectField from '../kit/SelectField.vue'
import Switch from '../kit/Switch.vue'
import ToolSnap from './ToolSnap.vue'
import WallHeightRow from './WallHeightRow.vue'
import { useMapStore } from '../../stores/map'
import { useMapMovementStore } from '../../stores/map-movement'
import { presetOf, WALL_PRESETS } from '../../core/map/wall-edits'
import { asSeen, wallProps } from '../../core/map/wall-props'
import { useWallSelect } from './wall-select'

const map = useMapStore(), movement = useMapMovementStore(), pick = useWallSelect()
const limited = computed(() => map.local?.sight === 'limited')
/** 限知下没公开的暗门在这里也只是实墙。 */
const seen = computed(() => pick.walls.map((w) => asSeen(w, limited.value)))
const props = computed(() => seen.value.map((w) => wallProps(w)))
const same = <T,>(list: T[]): T | undefined => (list.every((x) => x === list[0]) ? list[0] : undefined)
const preset = computed(() => same(seen.value.map((w) => presetOf(w as never))))
const custom = computed(() => pick.ids.length === 1 && preset.value === null)
const moveOn = computed(() => same(props.value.map((p) => p.move !== 0)))
const SENSES = [{ key: 'sight', label: '视线' }, { key: 'light', label: '光' }, { key: 'sound', label: '声音' }] as const
const LEVELS = [{ value: '0', label: '不挡' }, { value: '10', label: '有限' }, { value: '20', label: '挡' }, { value: '30', label: '近距' }, { value: '40', label: '远距' }]
const sense = (k: 'sight' | 'light' | 'sound'): string | undefined => { const v = same(props.value.map((p) => p[k])); return v === undefined ? undefined : String(v) }
const directed = computed(() => props.value.some((p) => p.dir))
const doors = computed(() => props.value.filter((p) => p.door))
const state = computed(() => same(doors.value.map((p) => p.ds)))
const STATES = [{ v: 0, label: '关着' }, { v: 1, label: '开着' }, { v: 2, label: '锁着' }] as const
const ro = computed(() => map.readOnly)
/** 选中几段的墙高：一样就显示它，不一样 = 多个值。 */
const height = computed(() => { const all = pick.walls.map((w) => movement.heightOf(w as never)); return all.every((h) => JSON.stringify(h) === JSON.stringify(all[0])) ? all[0] ?? null : undefined })
</script>

<template>
  <div class="mn-bench__row" data-testid="map-bench-wall-kind">
    <b>换成</b>
    <span v-if="custom" class="mn-bench__hint" data-testid="map-bench-wall-custom">自定义组合</span>
    <span class="mn-seg mn-seg--wrap" role="group" aria-label="换成"><button v-for="p in WALL_PRESETS" :key="p.id" class="mn-seg__b" :class="{ 'is-on': preset === p.id }" type="button" :disabled="ro" :aria-pressed="preset === p.id" :data-testid="`map-wall-kind-${p.id}`" @click="movement.setPreset(pick.ids, p.id)">{{ p.label }}</button></span>
    <ToolSnap />
  </div>
  <div class="mn-bench__row" data-testid="map-bench-wall-blocks">
    <b>挡住</b>
    <span class="mn-gf"><span>移动</span><Switch :model-value="moveOn !== false" :disabled="ro" label="挡移动" data-testid="map-wall-block-move" @update:model-value="movement.setSense(pick.ids, 'move', $event ? 20 : 0)" /></span>
    <span v-for="s in SENSES" :key="s.key" class="mn-gf"><span>{{ s.label }}</span><SelectField :model-value="sense(s.key)" :options="LEVELS" :disabled="ro" :label="`挡${s.label}`" placeholder="多个值" class="mn-bench__set" :data-testid="`map-wall-block-${s.key}`" @update:model-value="$event !== undefined && movement.setSense(pick.ids, s.key, Number($event))" /></span>
    <template v-if="doors.length">
      <b>状态</b>
      <span class="mn-seg" role="group" aria-label="门的状态"><button v-for="o in STATES" :key="o.v" class="mn-seg__b" :class="{ 'is-on': state === o.v }" type="button" :disabled="ro" :aria-pressed="state === o.v" :data-testid="`map-wall-state-${o.v}`" @click="movement.setDoors(pick.ids, o.v)">{{ o.label }}</button></span>
    </template>
    <button v-if="directed" class="mn-pod mn-pod--tool" type="button" :disabled="ro" data-testid="map-wall-flip" @click="movement.flipWalls(pick.ids)">⇄ {{ pick.ids.length > 1 ? '各自换一边' : '换一边挡' }}</button>
  </div>
  <WallHeightRow :value="height" :disabled="ro" @set="movement.setHeight(pick.ids, $event)" />
</template>
