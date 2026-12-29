<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SpellSlot } from '../../rules/kernel/frame/shell-rows'
import type { Displayed } from '../../rules/kernel/shown'
import { usePersonStore } from '../../stores/person'
import PoolPips from './PoolPips.vue'

const props = defineProps<{ pool: Displayed<SpellSlot>; compact?: boolean }>()
const person = usePersonStore()
const busy = ref(false)
const name = computed(() => props.pool.pact && props.pool.level
  ? `${props.pool.label} · ${props.pool.level} 环` : props.pool.label)
async function setSlot(next: number): Promise<void> {
  if (busy.value || person.readOnly) return
  busy.value = true
  try {
    await person.edit(`${name.value}法术位剩 ${next}`, [{ kind: 'set', path: `system.spells.${props.pool.key}.value`, value: next }])
  } finally { busy.value = false }
}
defineExpose({ setSlot, name, busy })
</script>

<template>
  <PoolPips
    :value="pool.value" :max="pool.max" :name="name" :limit="Number.POSITIVE_INFINITY"
    :readonly="person.readOnly" :busy="busy" :compact="compact" :testid="`ps-slot-${props.pool.key}`"
    hint-mode="slot" @set="setSlot" />
</template>
