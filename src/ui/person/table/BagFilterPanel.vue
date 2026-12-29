<script setup lang="ts">
// 背包筛选条（第 4 批 §3）：和「加物品」同一套控件和写法——大类 / 细分类 / 稀有度下拉（只列背包里真有的），
// 魔法 / 需同调 / 已装备 / 未鉴定三态，动作 / 附赠动作 / 反应沿用官方筛选；按钮写「筛选 N」，有条件时露出 [清空筛选]。
import { computed, ref, watch } from 'vue'
import { useUiStore } from '../../../stores/ui'
import Icon from '../../kit/Icon.vue'
import SelectField from '../../kit/SelectField.vue'
import type { TriState } from '../item-pick-filter'
import { bagFilterActiveCount, cycleFilterKey, cycleTriState, type BagFilterOptions, type BagFilters } from './bag-filter'
import type { ListControls } from './rows'

const state = defineModel<BagFilters>('state', { required: true })
const filters = defineModel<string[]>('filters', { required: true })
const props = defineProps<{ options: BagFilterOptions; controls: ListControls | null }>()
const emit = defineEmits<{ clear: [] }>()
const ui = useUiStore()
const narrow = computed(() => ui.layout === 'narrow')
const open = ref(!narrow.value)
watch(narrow, (n) => { if (n) open.value = false })
const count = computed(() => bagFilterActiveCount(state.value) + filters.value.length)
const ALL = '__all__'
const uiValue = (v: string): string => (v === '' ? ALL : v)
const fromUi = (v: unknown): string => { const s = String(v ?? ''); return s === ALL ? '' : s }
const kindDisplay = computed(() => [{ value: ALL, label: '全部' }, ...props.options.kinds.map((o) => ({ value: o.value, label: o.label }))])
const subtypeDisplay = computed(() => [{ value: ALL, label: '全部' }, ...props.options.subtypes.map((o) => ({ value: o.value, label: o.count === undefined ? o.label : `${o.label}（${o.count}）` }))])
const rarityDisplay = computed(() => [{ value: ALL, label: '全部' }, ...props.options.rarities.map((o) => ({ value: o.value, label: o.label }))])
const kindSelected = computed(() => props.options.kinds.find((o) => o.value === state.value.kind)?.label ?? '全部')
const subtypeSelected = computed(() => {
  if (!state.value.subtype) return '全部'
  const hit = props.options.subtypes.find((o) => o.value === state.value.subtype)
  return hit ? (hit.count === undefined ? hit.label : `${hit.label}（${hit.count}）`) : state.value.subtype
})
const raritySelected = computed(() => (state.value.rarity ? (props.options.rarities.find((o) => o.value === state.value.rarity)?.label ?? state.value.rarity) : '全部'))
function patch(p: Partial<BagFilters>): void { state.value = { ...state.value, ...p } }
const TRI: Array<{ key: 'magic' | 'attune' | 'equipped' | 'unidentified'; label: string }> = [
  { key: 'magic', label: '魔法' }, { key: 'attune', label: '需同调' }, { key: 'equipped', label: '已装备' }, { key: 'unidentified', label: '未鉴定' },
]
function cycle(key: 'magic' | 'attune' | 'equipped' | 'unidentified'): void {
  patch({ [key]: cycleTriState(state.value[key]) as TriState })
}
function triTitle(what: string, st: TriState): string {
  return st === 'any' ? `按${what}筛选：不限（点一下只看）` : st === 'include' ? `只看${what}（再点改为排除）` : `排除${what}（再点取消）`
}
const stateOf = (key: string): 'on' | 'off' | null => filters.value.includes(key) ? 'on' : filters.value.includes(`!${key}`) ? 'off' : null
const officialFilters = computed(() => (props.controls?.filters ?? []).filter((f) => ['action', 'bonus', 'reaction'].includes(f.key)))
</script>

<template>
  <div class="bf" data-testid="ps-bag-filter-panel">
    <div class="bf-bar">
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-expanded="open" :data-on="count || undefined" data-testid="ps-bag-filters" @click="open = !open">
        <Icon name="funnel" :size="14" />筛选<b v-if="count" class="dt-filter-count">{{ count }}</b>
      </button>
      <button v-if="count" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ps-bag-filter-clear" @click="emit('clear')">清空筛选</button>
    </div>
    <div v-if="open" class="bf-body" data-testid="ps-bag-filter-body">
      <SelectField :model-value="uiValue(state.kind)" :options="kindDisplay" :selected-label="kindSelected" label="大类" prefix="大类：" data-testid="ps-bag-filter-kind" @update:model-value="(v) => patch({ kind: fromUi(v) })" />
      <SelectField :model-value="uiValue(state.subtype)" :options="subtypeDisplay" :selected-label="subtypeSelected" label="细分类" prefix="细分类：" data-testid="ps-bag-filter-subtype" @update:model-value="(v) => patch({ subtype: fromUi(v) })" />
      <SelectField :model-value="uiValue(state.rarity)" :options="rarityDisplay" :selected-label="raritySelected" label="稀有度" prefix="稀有度：" data-testid="ps-bag-filter-rarity" @update:model-value="(v) => patch({ rarity: fromUi(v) })" />
      <div class="bf-tris">
        <button v-for="t in TRI" :key="t.key" class="tp-tri" type="button" :data-state="state[t.key]" :aria-pressed="state[t.key] !== 'any'" :title="triTitle(t.label, state[t.key])" :data-testid="`ps-bag-filter-${t.key}`" @click="cycle(t.key)">
          <Icon v-if="state[t.key] === 'include'" name="check" :size="12" /><Icon v-else-if="state[t.key] === 'exclude'" name="minus" :size="12" />{{ t.label }}
        </button>
      </div>
      <div v-if="officialFilters.length" class="bf-official" role="group" aria-label="动作筛选">
        <button v-for="f in officialFilters" :key="f.key" class="dt-filter" type="button" :data-state="stateOf(f.key) ?? undefined" :aria-pressed="stateOf(f.key) === 'on'" :title="stateOf(f.key) === 'off' ? `已排除${f.label}（再点取消）` : stateOf(f.key) === 'on' ? `只看${f.label}（再点改为排除）` : `只看${f.label}`" :data-testid="`ps-bag-filter-${f.key}`" @click="filters = cycleFilterKey(filters, f.key)">
          <Icon v-if="stateOf(f.key) === 'off'" name="x" :size="11" />{{ f.label }}
        </button>
      </div>
    </div>
  </div>
</template>
