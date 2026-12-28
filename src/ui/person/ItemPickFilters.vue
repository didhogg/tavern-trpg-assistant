<script setup lang="ts">
// 加物品窗口顶部的筛选条（第 2 批 §5.1～5.5）：搜索、来源、大类、细分类、稀有度、魔法 / 需同调三态、排序、升降和清空筛选。
// 只在 kind === 'items' 时由 ItemPickPage 挂出来；宽屏三行、窄屏第一行搜索 + [筛选 N]，点开在原地展开，不另弹窗。
import { computed, ref } from 'vue'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { PICK_SORTS, activeFilterCount, type PickFilters, type PickOption, type TriState } from './item-pick-filter'

const query = defineModel<string>('query', { required: true })
const source = defineModel<string>('source', { required: true })
const filters = defineModel<PickFilters>('filters', { required: true })
const props = defineProps<{
  sources: Array<{ value: string; label: string }>
  kindOptions: PickOption[]
  subtypeOptions: PickOption[]
  rarityOptions: PickOption[]
  kindsReady: boolean
  kindsWorking?: boolean
  kindsError?: string | null
  searchPlaceholder: string
  searchLabel: string
  autofocus?: boolean
}>()
const emit = defineEmits<{ clear: [] }>()
const ui = useUiStore()
const narrow = computed(() => ui.layout === 'narrow')
const open = ref(false)
const filterCount = computed(() => activeFilterCount(filters.value))
const hasAny = computed(() => query.value.trim() !== '' || source.value !== 'all' || filterCount.value > 0)
// reka-ui 的 SelectItem 不接受空字符串值，界面里用 __all__ 代替“全部”，对外仍是空字符串。
const ALL = '__all__'
const uiValue = (v: string): string => (v === '' ? ALL : v)
const fromUi = (v: unknown): string => { const s = String(v ?? ''); return s === ALL ? '' : s }
const subtypeDisplay = computed(() => [{ value: ALL, label: '全部' }, ...props.subtypeOptions.map((o) => ({ value: o.value, label: o.count === undefined ? o.label : `${o.label}（${o.count}）` }))])
const rarityDisplay = computed(() => [{ value: ALL, label: '全部' }, ...props.rarityOptions.map((o) => ({ value: o.value, label: o.label }))])
/** 大类还不能用时写什么：在算 / 没算出来。 */
const waiting = computed(() => (props.kindsError ? '没算出来' : '整理中…'))
const kindDisplay = computed(() => (props.kindsReady ? props.kindOptions.map((o) => ({ value: uiValue(o.value), label: o.label })) : [{ value: uiValue(filters.value.kind), label: waiting.value }]))
// 当前选中文字自己算出来交给 SelectField：reka 的 SelectValue 在选项/选中值异步变化时不会重算文字，会一直停在“请选择”或旧文字。
const kindSelected = computed(() => (props.kindsReady ? (props.kindOptions.find((o) => o.value === filters.value.kind)?.label ?? '全部') : waiting.value))
const subtypeSelected = computed(() => {
  if (!filters.value.subtype) return '全部'
  const hit = props.subtypeOptions.find((o) => o.value === filters.value.subtype)
  return hit ? (hit.count === undefined ? hit.label : `${hit.label}（${hit.count}）`) : filters.value.subtype
})
const raritySelected = computed(() => (filters.value.rarity ? (props.rarityOptions.find((o) => o.value === filters.value.rarity)?.label ?? filters.value.rarity) : '全部'))
const sourceSelected = computed(() => props.sources.find((o) => o.value === source.value)?.label ?? source.value)
const sortSelected = computed(() => PICK_SORTS.find((o) => o.value === filters.value.sort)?.label ?? '按名称排')
function patch(p: Partial<PickFilters>): void { filters.value = { ...filters.value, ...p } }
function cycle(key: 'magic' | 'attune'): void {
  const now = filters.value[key]
  const next: TriState = now === 'any' ? 'include' : now === 'include' ? 'exclude' : 'any'
  patch({ [key]: next })
}
const triState = (key: 'magic' | 'attune'): TriState => filters.value[key]
const triTitle = (key: 'magic' | 'attune'): string => {
  const st = filters.value[key]
  const what = key === 'magic' ? '魔法' : '需同调'
  return st === 'any' ? `按${what}筛选：不限（点一下只看）` : st === 'include' ? `只看${what}（再点改为排除）` : `排除${what}（再点取消）`
}
</script>

<template>
  <div class="tp-filters" data-testid="ip-filters" :data-narrow="narrow || undefined">
    <template v-if="!narrow">
      <div class="tp-filter-row tp-filter-row--search">
        <span class="tp-search-wrap"><Icon name="magnifying-glass" :size="14" /><input v-model="query" class="trpg-input" type="search" :placeholder="searchPlaceholder" :aria-label="searchLabel" :data-autofocus="autofocus || undefined" data-testid="ip-search" /></span>
        <SelectField v-if="sources.length > 2" v-model="source" :options="sources" :selected-label="sourceSelected" label="按来源筛选" data-testid="ip-source" />
      </div>
      <div class="tp-filter-row">
        <SelectField :model-value="uiValue(filters.kind)" :options="kindDisplay" :selected-label="kindSelected" label="大类" prefix="大类：" :disabled="!kindsReady" data-testid="ip-kind" @update:model-value="(v) => patch({ kind: fromUi(v) })" />
        <SelectField :model-value="uiValue(filters.subtype)" :options="subtypeDisplay" :selected-label="subtypeSelected" label="细分类" prefix="细分类：" data-testid="ip-subtype" @update:model-value="(v) => patch({ subtype: fromUi(v) })" />
        <SelectField :model-value="uiValue(filters.rarity)" :options="rarityDisplay" :selected-label="raritySelected" label="稀有度" prefix="稀有度：" data-testid="ip-rarity" @update:model-value="(v) => patch({ rarity: fromUi(v) })" />
      </div>
      <div class="tp-filter-row">
        <button class="tp-tri" type="button" :data-state="triState('magic')" :aria-pressed="triState('magic') !== 'any'" :title="triTitle('magic')" data-testid="ip-magic" @click="cycle('magic')"><Icon v-if="triState('magic') === 'include'" name="check" :size="12" /><Icon v-else-if="triState('magic') === 'exclude'" name="minus" :size="12" />魔法</button>
        <button class="tp-tri" type="button" :data-state="triState('attune')" :aria-pressed="triState('attune') !== 'any'" :title="triTitle('attune')" data-testid="ip-attune" @click="cycle('attune')"><Icon v-if="triState('attune') === 'include'" name="check" :size="12" /><Icon v-else-if="triState('attune') === 'exclude'" name="minus" :size="12" />需同调</button>
        <SelectField class="tp-sort" :model-value="filters.sort" :options="PICK_SORTS" :selected-label="sortSelected" label="排序方式" data-testid="ip-sort" @update:model-value="(v) => patch({ sort: String(v ?? 'name') as PickFilters['sort'] })" />
        <button class="trpg-icon-btn tp-dir" type="button" :aria-label="filters.desc ? '改为升序' : '改为降序'" :title="filters.desc ? '降序（点了改升序）' : '升序（点了改降序）'" data-testid="ip-sort-dir" @click="patch({ desc: !filters.desc })"><Icon :name="filters.desc ? 'sort-descending' : 'sort-ascending'" :size="16" /></button>
        <span class="tp-gap" />
        <button v-if="hasAny" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ip-clear" @click="emit('clear')">清空筛选</button>
      </div>
    </template>
    <template v-else>
      <div class="tp-filter-row tp-filter-row--narrow">
        <span class="tp-search-wrap"><Icon name="magnifying-glass" :size="14" /><input v-model="query" class="trpg-input" type="search" :placeholder="searchPlaceholder" :aria-label="searchLabel" :data-autofocus="autofocus || undefined" data-testid="ip-search" /></span>
        <button class="trpg-btn trpg-btn--small" type="button" :aria-expanded="open" data-testid="ip-filter-toggle" @click="open = !open"><Icon name="funnel" :size="14" />筛选 {{ filterCount }}</button>
      </div>
      <div v-if="open" class="tp-filter-grid" data-testid="ip-filter-panel">
        <SelectField v-if="sources.length > 2" v-model="source" :options="sources" :selected-label="sourceSelected" label="按来源筛选" data-testid="ip-source" />
        <SelectField :model-value="uiValue(filters.kind)" :options="kindDisplay" :selected-label="kindSelected" label="大类" prefix="大类：" :disabled="!kindsReady" data-testid="ip-kind" @update:model-value="(v) => patch({ kind: fromUi(v) })" />
        <SelectField :model-value="uiValue(filters.subtype)" :options="subtypeDisplay" :selected-label="subtypeSelected" label="细分类" prefix="细分类：" data-testid="ip-subtype" @update:model-value="(v) => patch({ subtype: fromUi(v) })" />
        <SelectField :model-value="uiValue(filters.rarity)" :options="rarityDisplay" :selected-label="raritySelected" label="稀有度" prefix="稀有度：" data-testid="ip-rarity" @update:model-value="(v) => patch({ rarity: fromUi(v) })" />
        <div class="tp-tri-group">
          <button class="tp-tri" type="button" :data-state="triState('magic')" :aria-pressed="triState('magic') !== 'any'" :title="triTitle('magic')" data-testid="ip-magic" @click="cycle('magic')"><Icon v-if="triState('magic') === 'include'" name="check" :size="12" /><Icon v-else-if="triState('magic') === 'exclude'" name="minus" :size="12" />魔法</button>
          <button class="tp-tri" type="button" :data-state="triState('attune')" :aria-pressed="triState('attune') !== 'any'" :title="triTitle('attune')" data-testid="ip-attune" @click="cycle('attune')"><Icon v-if="triState('attune') === 'include'" name="check" :size="12" /><Icon v-else-if="triState('attune') === 'exclude'" name="minus" :size="12" />需同调</button>
        </div>
        <div class="tp-sort-cell"><SelectField :model-value="filters.sort" :options="PICK_SORTS" :selected-label="sortSelected" label="排序方式" data-testid="ip-sort" @update:model-value="(v) => patch({ sort: String(v ?? 'name') as PickFilters['sort'] })" /><button class="trpg-icon-btn tp-dir" type="button" :aria-label="filters.desc ? '改为升序' : '改为降序'" :title="filters.desc ? '降序（点了改升序）' : '升序（点了改降序）'" data-testid="ip-sort-dir" @click="patch({ desc: !filters.desc })"><Icon :name="filters.desc ? 'sort-descending' : 'sort-ascending'" :size="16" /></button></div>
        <button v-if="hasAny" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ip-clear" @click="emit('clear')">清空筛选</button>
      </div>
    </template>
    <p v-if="kindsError" class="tp-filter-err" role="alert" data-testid="ip-kind-error">物品大类没算出来（{{ kindsError }}），其他筛选照常用；关掉再打开会重算。</p>
    <p v-else-if="kindsWorking" class="tp-filter-note" role="status" data-testid="ip-kinds-working">正在按大类整理…</p>
  </div>
</template>
