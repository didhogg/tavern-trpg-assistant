<script setup lang="ts">
// 特征勾选子页的一张类别卡：整类勾选、子项勾选 / 已被整类覆盖 / 已取下补回；来源常显，不靠悬停。
// 只发事件，不改数据；选中状态和写入都由 TraitPage + person store。
import type { Displayed } from '../../rules/kernel/shown'
import type { TraitChoiceGroup, TraitChoiceRow } from '../../rules/kernel/person-views'
import Checkbox from '../kit/Checkbox.vue'

const props = defineProps<{
  trait: string
  group: Displayed<TraitChoiceGroup>
  readOnly: boolean
  query: string
}>()
const emit = defineEmits<{
  toggleGroup: [group: Displayed<TraitChoiceGroup>, on: boolean]
  toggleRow: [row: Displayed<TraitChoiceRow>, on: boolean]
  restore: [row: Displayed<TraitChoiceRow>]
  toggleMerged: [group: Displayed<TraitChoiceGroup>, row: Displayed<TraitChoiceRow>, on: boolean]
}>()
const label = (row: Displayed<TraitChoiceRow>): string => String(row.label)
const merged = (): Displayed<TraitChoiceRow> | null => {
  if (!props.group.selectable || props.group.rows.length !== 1) return null
  const row = props.group.rows[0]
  return String(row.label) === String(props.group.label) ? row : null
}
const gone = (): Displayed<TraitChoiceRow> | null => props.group.row?.takenDown ? props.group.row : merged()?.takenDown ? merged() : null
const rows = (): Displayed<TraitChoiceRow>[] => {
  const q = props.query.trim().toLowerCase()
  if (!q || String(props.group.label).toLowerCase().includes(q)) return props.group.rows
  return props.group.rows.filter((row) => label(row).toLowerCase().includes(q))
}
</script>

<template>
  <div v-if="group.flat || rows().length" class="pf-card pf-group" :data-testid="group.flat ? (group.key.endsWith(':ALL') ? 'trait-group-all' : `trait-group-${trait}`) : `trait-group-${group.key}`">
    <div class="pf-group-head">
      <span v-if="gone()" class="pf-gone"><s>{{ group.label }}</s><button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :disabled="readOnly" @click="emit('restore', gone()!)">↺ 补回</button></span>
      <Checkbox v-else-if="group.flat && group.selectable" :model-value="group.chosen || (group.rows.length === 1 && group.rows[0].chosen)" :disabled="readOnly || group.covered" :label="`整类${group.label}`" @update:model-value="(on: boolean) => emit('toggleMerged', group, group.rows[0] ?? group.row!, on)">
        <span>{{ group.label }}</span>
      </Checkbox>
      <Checkbox v-else-if="merged()" :model-value="group.chosen || merged()!.chosen" :disabled="readOnly || group.covered" :label="`整类${group.label}`" @update:model-value="(on: boolean) => emit('toggleMerged', group, merged()!, on)">
        <span>{{ group.label }}</span>
      </Checkbox>
      <Checkbox v-else-if="group.selectable" :model-value="group.chosen" :disabled="readOnly || group.covered" :label="`整类${group.label}`" @update:model-value="(on: boolean) => emit('toggleGroup', group, on)">
        <span>{{ group.label }}</span>
      </Checkbox>
      <span v-else>{{ group.label }}</span>
      <small v-if="group.covered" class="pf-quiet">已含在上一类</small>
      <small v-if="(group.row?.automatic || merged()?.automatic) && (group.row?.source || merged()?.source)" class="pf-src">● {{ group.row?.source || merged()?.source }}</small>
    </div>
    <ul v-if="(!group.flat || group.rows.length > 1) && !merged()" class="pf-tree">
      <li v-for="row in rows()" :key="row.key" :data-depth="row.depth" :data-covered="row.covered || undefined">
        <span v-if="row.takenDown" class="pf-gone">
          <s>{{ row.label }}</s>
          <small v-if="row.source" class="pf-quiet">{{ row.source }}</small>
          <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :disabled="readOnly" @click="emit('restore', row)">↺ 补回</button>
        </span>
        <Checkbox v-else :model-value="row.chosen || row.covered" :disabled="readOnly || row.covered" :label="label(row)" @update:model-value="(on: boolean) => emit('toggleRow', row, on)">
          <span>{{ row.label }}</span>
          <small v-if="row.automatic && row.source" class="pf-src">● {{ row.source }}</small>
          <small v-else-if="row.chosen" class="pf-src">手动</small>
        </Checkbox>
      </li>
    </ul>
    <slot name="after" />
  </div>
</template>
