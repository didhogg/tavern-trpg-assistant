<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SpellSlot } from '../../rules/kernel/frame/shell-rows'
import type { Displayed } from '../../rules/kernel/shown'
import { usePersonStore } from '../../stores/person'

const props = defineProps<{ pool: Displayed<SpellSlot>; compact?: boolean }>()
const person = usePersonStore()
const busy = ref(false)
const count = computed(() => Math.max(props.pool.max, props.pool.value))
const name = computed(() => props.pool.pact && props.pool.level
  ? `${props.pool.label} · ${props.pool.level} 环` : props.pool.label)
const summary = computed(() => `${name.value}：剩 ${props.pool.value} / ${props.pool.max}`)
const nextValue = (n: number): number => props.pool.value === n ? n - 1 : n
function hint(n: number): string {
  return `${summary.value} · ${n > props.pool.max ? '临时法术位' : n <= props.pool.value ? '可用' : '已用'} · 点后剩 ${nextValue(n)}`
}
async function setSlot(n: number): Promise<void> {
  if (busy.value || person.readOnly) return
  const next = nextValue(n)
  busy.value = true
  try {
    await person.edit(`${name.value}法术位剩 ${next}`, [{ kind: 'set', path: `system.spells.${props.pool.key}.value`, value: next }])
  } finally { busy.value = false }
}
</script>

<template>
  <span
    class="ps-pips ps-slot-pips" role="group" :aria-label="summary" :title="summary" :aria-busy="busy || undefined"
    :data-compact="compact || undefined" :data-testid="`ps-slot-${pool.key}`">
    <span v-if="compact" class="ps-slot-label">{{ name }}</span>
    <button
      v-for="n in count" :key="n" type="button" class="ps-slot-dot"
      :data-on="n <= pool.value || undefined" :data-extra="n > pool.max || undefined"
      :aria-label="hint(n)" :title="hint(n)" :aria-disabled="busy || undefined" :disabled="person.readOnly"
      @click="setSlot(n)" />
    <small v-if="!compact">{{ pool.value }} / {{ pool.max }}</small>
  </span>
</template>
