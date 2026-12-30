<script setup lang="ts">
// 页头快捷法术位里的物品充能（第 5 次返修）：来源物品自己的次数池（system.uses.spent），和法术页物品组头读同一个数。
// ≤5 格画圆点；>5 格画紧凑胶囊“火焰法杖 ⚡ 10 / 10”；悬停写附带哪几个法术。
import { computed, ref } from 'vue'
import type { ShellItemCharge } from '../../rules/kernel/frame/spell-charges'
import type { Displayed } from '../../rules/kernel/shown'
import { usePersonStore } from '../../stores/person'
import { useItemWrites } from './bag-actions'
import Icon from '../kit/Icon.vue'
import NumIn from './table/NumIn.vue'
import PoolPips from './PoolPips.vue'

const props = defineProps<{ pool: Displayed<ShellItemCharge> }>()
const person = usePersonStore()
const w = useItemWrites()
const busy = ref(false)
const running = computed(() => busy.value || person.readOnly)
const title = computed(() => {
  const spells = (props.pool.spells ?? []).map(String).filter(Boolean)
  return `${props.pool.name}：剩 ${props.pool.value} / ${props.pool.max}${spells.length ? ` · 附带法术：${spells.join('、')}` : ''}`
})
async function setValue(next: number): Promise<void> {
  if (running.value) return
  const v = Math.min(props.pool.max, Math.max(0, Math.trunc(Number(next) || 0)))
  if (v === props.pool.value) return
  busy.value = true
  try { await w.uses(String(props.pool.name), String(props.pool.itemId), v, props.pool.max) } finally { busy.value = false }
}
const testid = computed(() => `ps-item-charge-${props.pool.itemId}`)
</script>

<template>
  <span v-if="pool.max <= 5" class="ps-item-charge-dots" :data-testid="testid">
    <PoolPips :value="pool.value" :max="pool.max" :name="String(pool.name)" :limit="5" :readonly="person.readOnly" :busy="busy" compact :title="title" @set="setValue" />
  </span>
  <span v-else class="ps-item-charge-capsule" :title="title" :data-testid="testid" :aria-label="title">
    <span class="ps-item-charge-name">{{ pool.name }}</span>
    <Icon name="lightning" :size="12" />
    <NumIn :value="pool.value" :max="pool.max" :label="`${pool.name}剩余次数`" :disabled="running" @set="setValue" />
    <small>/ {{ pool.max }}</small>
  </span>
</template>
