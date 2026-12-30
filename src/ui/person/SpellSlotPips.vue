<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SpellSlot } from '../../rules/kernel/frame/shell-rows'
import type { Displayed } from '../../rules/kernel/shown'
import { usePersonStore } from '../../stores/person'
import PoolPips from './PoolPips.vue'
import Icon from '../kit/Icon.vue'
import NumIn from './table/NumIn.vue'
import { slotMaxEdits, slotResetEdits, slotValueEdits, type SlotView } from './spell-slot-actions'
import { slotValueChange } from '../../rules/kernel/frame/spell-limits'

const props = defineProps<{ pool: Displayed<SpellSlot>; compact?: boolean; setup?: SlotView | null }>()
const person = usePersonStore()
const busy = ref(false)
const slot = computed<SlotView>(() => props.setup ?? {
  key: props.pool.key, label: String(props.pool.label), level: props.pool.level, pact: props.pool.pact,
  max: props.pool.max, value: props.pool.value, defaultMax: props.pool.max, override: null,
})
const name = computed(() => props.pool.pact && props.pool.level ? `${props.pool.label} · ${props.pool.level} 环` : props.pool.label)
const running = computed(() => busy.value || person.readOnly)
async function edit(label: string, edits: ReturnType<typeof slotValueEdits>): Promise<boolean> {
  if (running.value || !edits?.length) return false
  busy.value = true
  try { return await person.edit(label, edits) } finally { busy.value = false }
}
async function setSlot(next: number): Promise<void> {
  if (running.value) return
  await edit(`${name.value}法术位剩 ${next}`, slotValueEdits(slot.value, next))
}
async function setValue(next: number): Promise<void> {
  if (running.value) return
  const edits = slotValueEdits(slot.value, next)
  if (edits) await edit(`${name.value}法术位剩 ${slotValueChange(slot.value.max, next)}`, edits)
}
async function setMax(next: number): Promise<void> {
  if (running.value || !props.setup) return
  const edits = slotMaxEdits(slot.value, next)
  if (edits) await edit(`${name.value}法术位上限 ${next}`, edits)
}
async function resetMax(): Promise<void> {
  if (running.value) return
  const edits = slotResetEdits(slot.value)
  if (edits) await edit(`${name.value}法术位用回默认`, edits)
}
defineExpose({ setSlot, setValue, setMax, resetMax, name, busy, slot })
</script>

<template>
  <PoolPips
    v-if="compact"
    :value="slot.value" :max="slot.max" :name="name" :limit="10"
    :readonly="person.readOnly" :busy="busy" :compact="compact" :testid="`ps-slot-${props.pool.key}`"
    hint-mode="slot" @set="setSlot" />
  <span
    v-else class="ps-pips ps-slot-pips ps-slot-edit" :title="`${name}：还剩 / 上限`" :data-testid="`ps-slot-${props.pool.key}`"
    :aria-label="`${name}：剩 ${slot.value} / ${slot.max}`"
  >
    <PoolPips
      :value="slot.value" :max="slot.max" :name="name" :limit="10"
      :readonly="person.readOnly" :busy="busy" :show-text="false"
      hint-mode="slot" @set="setSlot" />
    <span class="ps-slot-nums">
      <NumIn :value="slot.value" :max="slot.max" :label="`${name}还剩`" :disabled="running" @set="setValue" />
      <span aria-hidden="true">/</span>
      <NumIn :value="slot.max" strict resettable :label="`${name}上限`" :disabled="running || !setup" @set="setMax" @reset="resetMax" />
    </span>
    <button
      v-if="slot.override !== null" class="ps-slot-reset" type="button" :disabled="running"
      :aria-label="`${name}用回默认 ${slot.defaultMax}`" :title="`用回默认 ${slot.defaultMax}`" @click="resetMax"
    >默认 {{ slot.defaultMax }}<Icon name="arrow-counter-clockwise" :size="12" /></button>
  </span>
</template>
