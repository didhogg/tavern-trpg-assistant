<script setup lang="ts">
// 特征勾选子页的一张组卡片（经典三态复选框，2026-12-05 驾驶员定）：
//   组左上角一个复选框：全勾 ☑ / 部分 ▣ / 空 ☐。点一下：全勾 →（下面逐项改，变成部分）→ 清空 → 恢复到打开时的选择 → 全勾……
//   下面每一项自由点，组复选框跟着变。显示全部读页面传进来的「现在选中了什么」，不再读打开时的静态值。
// 只发事件，不写数据；保存和后端核对在 TraitPage。
import { ref } from 'vue'
import type { Displayed } from '../../rules/kernel/shown'
import type { TraitChoiceGroup, TraitChoiceRow } from '../../rules/kernel/person-views'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import { applyStep, countOn, isOn, nextStep, setOn, triState, type SelIndex } from './trait-select'

const props = defineProps<{
  trait: string
  group: Displayed<TraitChoiceGroup>
  idx: SelIndex
  chosen: ReadonlySet<string>
  original: ReadonlySet<string>
  readOnly: boolean
  query: string
}>()
const emit = defineEmits<{ 'update:chosen': [next: Set<string>] }>()

const isAll = (): boolean => props.group.flat && props.group.key.endsWith(':ALL')
/** 「所有伤害 / 所有语言」选着时，别的组每一项都已含在里面，不能再单独改。 */
const covered = (): boolean => !!props.idx.allKey && !isAll() && props.chosen.has(props.idx.allKey)
/** 这一组最上层的键：类别卡 = 类别自己；没有类别的列表 = 它的各项。 */
const roots = (): string[] => (props.group.flat && !isAll() ? props.group.rows.filter((row) => !row.parent).map((row) => row.key) : [props.group.key])
const state = (): 'all' | 'some' | 'none' => triState(props.idx, props.chosen, roots())
const labelOf = (row: Displayed<TraitChoiceRow>): string => String(row.label)
/** 只有一项、名字和类别一样（盾牌 → 盾牌）：折成一行，不再套一层。 */
const single = (): boolean => !props.group.flat && props.group.selectable && props.group.rows.length === 1 && labelOf(props.group.rows[0]) === String(props.group.label)
const expandable = (): boolean => !props.group.flat && !single() && props.group.rows.length > 1
// 折叠：有选中项（或有已取下项）的默认展开，其余收起；搜索时一律展开。状态只在这个窗口里，不写进存档。
const open = ref(triState(props.idx, props.chosen, roots()) !== 'none' || props.group.rows.some((row) => row.takenDown))
const isOpen = (): boolean => !expandable() || open.value || !!props.query.trim()
const count = (): { on: number; total: number } => countOn(props.idx, props.chosen, roots())
const rows = (): Displayed<TraitChoiceRow>[] => {
  const q = props.query.trim().toLowerCase()
  if (!q || String(props.group.label).toLowerCase().includes(q)) return props.group.rows
  return props.group.rows.filter((row) => labelOf(row).toLowerCase().includes(q))
}
const stepText = { all: '全选这一组', none: '清空这一组', restore: '恢复到打开时的选择' } as const
const step = (): 'all' | 'none' | 'restore' => nextStep(props.idx, props.chosen, props.original, roots())
const tip = (): string => `点一下：${stepText[step()]}`
const clickGroup = (): void => { if (!props.readOnly && !covered()) emit('update:chosen', applyStep(props.idx, props.chosen, props.original, roots(), step())) }
const clickAll = (on: boolean): void => { if (!props.readOnly) emit('update:chosen', setOn(props.idx, props.chosen, props.group.key, on)) }
const clickRow = (row: Displayed<TraitChoiceRow>, on: boolean): void => { if (!props.readOnly && !covered()) emit('update:chosen', setOn(props.idx, props.chosen, row.key, on)) }
const sourceOf = (row?: Displayed<TraitChoiceRow>): string => (row?.automatic && row.source ? String(row.source) : '')
const head = (): Displayed<TraitChoiceRow> | undefined => (single() ? props.group.rows[0] : props.group.row)
</script>

<template>
  <div v-if="group.flat || rows().length" class="pf-card pf-group" :data-testid="isAll() ? 'trait-group-all' : group.flat ? `trait-group-${trait}` : `trait-group-${group.key}`">
    <div class="pf-group-head">
      <Checkbox v-if="isAll()" :model-value="chosen.has(group.key)" :disabled="readOnly" :label="`整类${group.label}`" @update:model-value="clickAll">
        <span>{{ group.label }}</span>
      </Checkbox>
      <Checkbox v-else-if="roots().length" :model-value="state() === 'all'" :indeterminate="state() === 'some'" :disabled="readOnly || covered()" :label="`整类${group.label}`" :title="tip()" :data-state="state()" @update:model-value="clickGroup">
        <span>{{ group.label }}</span>
      </Checkbox>
      <span v-else>{{ group.label }}</span>
      <small v-if="covered()" class="pf-quiet">已含在「所有」里</small>
      <small v-else-if="sourceOf(head())" class="pf-src">{{ state() === 'none' ? '已取下 · ' : '● ' }}{{ sourceOf(head()) }}</small>
      <button v-if="expandable()" type="button" class="pf-group-toggle" :aria-expanded="isOpen()" :aria-label="`${isOpen() ? '收起' : '展开'}${group.label}`" :data-testid="`trait-toggle-${group.key}`" @click="open = !open">{{ count().on ? `已选 ${count().on}/${count().total}` : `共 ${count().total} 项` }}<Icon name="caret-right" :size="12" /></button>
    </div>
    <ul v-if="(!group.flat || group.rows.length > 1) && !single() && isOpen()" class="pf-tree">
      <li v-for="row in rows()" :key="row.key" :data-depth="row.depth" :data-cat="!row.selectable || undefined">
        <span v-if="!row.selectable" class="pf-tree-label">{{ row.label }}</span>
        <Checkbox v-else :model-value="isOn(idx, chosen, row.key)" :disabled="readOnly || covered()" :label="labelOf(row)" :data-testid="`trait-row-${row.key}`" @update:model-value="(on: boolean) => clickRow(row, on)">
          <span>{{ row.label }}</span>
          <small v-if="sourceOf(row)" class="pf-src">{{ isOn(idx, chosen, row.key) ? '● ' : '已取下 · ' }}{{ sourceOf(row) }}</small>
        </Checkbox>
      </li>
    </ul>
    <slot name="after" />
  </div>
</template>
