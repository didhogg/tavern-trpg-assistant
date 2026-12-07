<script setup lang="ts">
import { computed, markRaw, ref } from 'vue'
import type { ShellEffect, SpellSlot } from '../../rules/kernel/frame/shell-rows'
import type { Displayed } from '../../rules/kernel/shown'
import { usePersonStore } from '../../stores/person'
import { askChoice } from '../kit/choice'
import { askConfirm } from '../kit/confirm'
import Icon from '../kit/Icon.vue'
import AddConditionPage from './AddConditionPage.vue'
import { conditions } from './view-tabs'
import ShellRail from './ShellRail.vue'
import SpellSlotPips from './SpellSlotPips.vue'

type Effect = Displayed<ShellEffect>
const person = usePersonStore()
const effects = computed<Effect[]>(() => person.sheet?.shellRows?.effects ?? [])
const slots = computed<Displayed<SpellSlot>[]>(() => person.sheet?.shellRows?.slots ?? [])
const choosing = ref(false)
const recording = ref(false)
const keyOf = (effect: Effect): string => `${effect.itemId ?? ''}:${effect.id}`
const actions = {
  status: { title: '移除状态', verb: '移除' },
  effect: { title: '删除效果', verb: '删除' },
  concentration: { title: '打断专注', verb: '打断' },
}
const displayName = (effect: Effect): string => effect.kind === 'concentration' && effect.name !== '专注' ? `专注：${effect.name}` : effect.name

async function addCondition(): Promise<void> {
  const actorId = person.id
  if (choosing.value || recording.value || !actorId || !person.glossary || person.readOnly) return
  const active = new Set<string>(person.sheet?.statuses ?? [])
  // 名字用官方角色表给的（和效果页状态卡同一个叫法，例：倒地）；术语表的叫法（伏地）只在角色表没有时用
  const named = new Map(person.sheet ? conditions(person.sheet).map(c => [c.id, c.name] as const) : [])
  const options = person.glossary.statuses.filter(row => row.manualCondition)
    .map(row => ({ id: row.id, name: named.get(row.id) ?? row.name, applied: active.has(row.id) }))
  choosing.value = true
  try {
    const id = await askChoice<string | null>({
      key: 'person-add-condition', title: '添加状态', component: markRaw(AddConditionPage),
      props: (answer) => ({ options, answer }),
    }, null)
    if (!id || person.id !== actorId || person.sheet?.statuses?.includes(id)) return
    const name = options.find(option => option.id === id)?.name
    await person.edit(`加上状态「${name}」`, [{ kind: 'status', statusId: id, active: true }])
  } finally { choosing.value = false }
}

async function remove(effect: Effect): Promise<void> {
  const actorId = person.id
  if (recording.value || choosing.value || person.readOnly || !effect.removable) return
  const { title, verb } = actions[effect.kind]
  recording.value = true
  try {
    const yes = await askConfirm({
      title, message: effect.kind === 'concentration' && effect.name === '专注' ? '打断当前专注？' : `${verb}「${effect.name}」？`, details: effect.source ? [`来源：${effect.source}`, '可以撤销。'] : ['可以撤销。'],
      confirmLabel: verb, danger: effect.kind === 'effect',
    })
    if (!yes || person.id !== actorId) return
    const current = effects.value.find(row => keyOf(row) === keyOf(effect) && row.kind === effect.kind && row.statusId === effect.statusId)
    if (!current?.removable) return
    if (current.statusId) await person.edit(`${title}「${effect.name}」`, [{ kind: 'status', statusId: current.statusId, active: false }])
    else await person.edit(`${title}「${effect.name}」`, [{ kind: 'effectDelete', effectId: current.id, ...(current.itemId ? { itemId: current.itemId } : {}) }])
  } finally { recording.value = false }
}
</script>

<template>
  <div class="ps-shell-rows">
    <ShellRail label="状态" data-testid="ps-shell-status">
      <span v-if="!effects.length" class="ps-shell-empty">无</span>
      <span
        v-for="effect in effects" :key="keyOf(effect)" class="ps-shell-effect" :data-kind="effect.kind"
        :data-testid="`ps-shell-effect-${effect.kind}`">
        <Icon v-if="effect.kind === 'concentration'" name="sparkle" :size="13" />
        <span :title="effect.source || undefined">{{ displayName(effect) }}</span>
        <small v-if="effect.duration">{{ effect.duration }}</small>
        <small v-if="!effect.removable && effect.source">{{ effect.source }}</small>
        <button
          v-if="effect.removable && !person.readOnly" class="trpg-icon-btn" type="button"
          :aria-label="`${actions[effect.kind].title}：${effect.name}`" :aria-disabled="recording || choosing || undefined" @click="remove(effect)">
          <Icon name="x" :size="13" />
        </button>
      </span>
      <template #end>
        <button
          v-if="!person.readOnly" class="trpg-icon-btn ps-shell-add" type="button" aria-label="添加状态" title="添加状态"
          :disabled="!person.glossary" :aria-disabled="choosing || recording || undefined" data-testid="ps-shell-add-status" @click="addCondition">
          <Icon name="plus" :size="16" />
        </button>
      </template>
    </ShellRail>
    <ShellRail label="法术位" data-testid="ps-shell-slots">
      <span v-if="!slots.length" class="ps-shell-empty">无</span>
      <SpellSlotPips v-for="slot in slots" :key="slot.key" :pool="slot" compact />
    </ShellRail>
  </div>
</template>
