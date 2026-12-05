<script setup lang="ts">
// 统一特征行的只读两用：页头摘要（variant=head，只有有值的行）和属性页特质卡（variant=card，固定 14 行、空项写 —）。
// 行、值、来源、例外句都由后端 sheet.traits.rows 给；这里只决定怎么排，不算规则。
import { computed, ref } from 'vue'
import type { Displayed } from '../../rules/kernel/shown'
import type { SheetTraitLine, SheetTraitValue } from '../../rules/kernel/frame/sheet-traits'
import { openEntry } from '../libview/open'
import Icon from '../kit/Icon.vue'
import Term from '../kit/Term.vue'

const props = defineProps<{
  rows: Displayed<SheetTraitLine>[]
  variant: 'head' | 'card'
  editable?: boolean
  /** 行里没有作者编号的（感官等），按 value.id 配资料引用。 */
  refs?: Record<string, unknown>
}>()
const emit = defineEmits<{ edit: [row: Displayed<SheetTraitLine>] }>()
const info = ref<string | null>(null)
type Value = Displayed<SheetTraitValue> & { ref?: unknown }
// 已停用的效果项只在抽屉里露出（方便再打开），页头和属性页不当成有这一项
const live = (row: Displayed<SheetTraitLine>): Value[] => row.values.filter((value) => !value.effect?.disabled) as Value[]
const active = (row: Displayed<SheetTraitLine>): Value[] => live(row).filter((value) => !value.takenDown)
const all = (row: Displayed<SheetTraitLine>): Value[] => live(row)
const shown = (row: Displayed<SheetTraitLine>): Value[] => (props.variant === 'head' ? active(row).slice(0, 4) : all(row).slice(0, 99))
const more = (row: Displayed<SheetTraitLine>): number => Math.max(0, active(row).length - 4)
const textOf = (value: Value): string => [value.label, value.text].filter(Boolean).join(' ')
const details = (row: Displayed<SheetTraitLine>): Value[] => all(row).filter((value) => !!value.detail)
const refOf = (value: Value): unknown => value.ref ?? props.refs?.[value.id]
const openTerm = (value: Value): void => { if (refOf(value)) openEntry(refOf(value) as never, String(value.label)) }
const headRows = computed(() => props.rows.filter((row) => active(row).length))
</script>

<template>
  <div v-if="variant === 'head'" class="ps-trait-rows" data-testid="ps-trait-rows">
    <div v-for="row in headRows" :key="row.key" class="ps-trait-row" :data-testid="row.key === 'senses' ? 'ps-unit-senses' : `ps-trait-${row.key}`" :data-key="row.key">
      <span class="ps-trait-title">{{ row.title }}</span>
      <span class="ps-trait-values">
        <span v-for="value in shown(row)" :key="value.id" class="ps-trait-value">
          <Term v-if="refOf(value)" :label="`查看${value.label}`" @open="openTerm(value)">{{ value.label }}</Term>
          <span v-else>{{ value.label }}</span><template v-if="value.text"> {{ value.text }}</template>
          <button v-if="value.detail" type="button" class="ps-trait-info" :aria-label="`${value.label}的例外条件`" :aria-expanded="info === value.id" @click.stop="info = info === value.id ? null : value.id">ⓘ</button>
        </span>
        <span v-if="more(row)" class="ps-trait-more">共 {{ active(row).length }} 项</span>
      </span>
      <small v-for="value in details(row).filter((x) => info === x.id)" :key="`d-${value.id}`" class="ps-trait-detail">{{ value.detail }}</small>
    </div>
  </div>
  <dl v-else class="ps-traits" data-testid="ps-trait-card">
    <template v-for="row in rows" :key="row.key">
      <dt>{{ row.title }}</dt>
      <dd>
        <span v-if="!all(row).length" class="ps-trait-empty">—</span>
        <span v-else-if="!active(row).length && all(row).every((value) => value.takenDown)" class="ps-trait-gone"><s>{{ all(row).map(textOf).join('、') }}</s></span>
        <span v-else class="ps-trait-values">
          <span v-for="value in shown(row)" :key="value.id" class="ps-trait-value" :class="{ 'ps-trait-value--off': value.takenDown }">
            <s v-if="value.takenDown"><Term v-if="refOf(value)" :label="`查看${value.label}`" @open="openTerm(value)">{{ value.label }}</Term><span v-else>{{ value.label }}</span></s>
            <template v-else>
              <Term v-if="refOf(value)" :label="`查看${value.label}`" @open="openTerm(value)">{{ value.label }}</Term>
              <span v-else>{{ value.label }}</span><template v-if="value.text"> {{ value.text }}</template>
            </template>
            <small v-if="value.detail" class="ps-trait-detail">{{ value.detail }}</small>
          </span>
        </span>
        <button v-if="editable" class="ps-skill-icon" type="button" :aria-label="`改${row.title}`" @click="emit('edit', row)"><Icon name="gear" :size="12" /></button>
      </dd>
    </template>
    <slot name="tail" />
  </dl>
</template>
