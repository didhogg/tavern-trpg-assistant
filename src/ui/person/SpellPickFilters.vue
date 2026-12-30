<script setup lang="ts">
// 加法术窗口顶部的筛选条（第 4 批 §3）：搜索、来源、只看可学、环阶、学派、施法时间、专注 / 仪式三态、归属。
// 样子和窄屏折叠照 ItemPickFilters；选项全部由 ItemPickPage 从库里的法术算好交进来，这里只画和改条件。
import { computed, ref } from 'vue'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import Checkbox from '../kit/Checkbox.vue'
import { activeSpellFilterCount, type SpellPickFilters } from './spell-pick-filter'
import type { PickOption, TriState } from './item-pick-filter'

const query = defineModel<string>('query', { required: true })
const source = defineModel<string>('source', { required: true })
const filters = defineModel<SpellPickFilters>('filters', { required: true })
const props = defineProps<{
  sources: Array<{ value: string; label: string }>
  levelOptions: PickOption[]
  schoolOptions: PickOption[]
  timeOptions: PickOption[]
  /** 环阶固定（从戏法卡进来）：下拉只有这一项且不可改。 */
  levelLocked?: boolean
  /** 只看可学：没有施法职业时整个不出现；算不出来 / 正在算交回状态给界面写清楚。 */
  learn?: { label: string; checked: boolean; disabled: boolean; note: string | null } | null
  owners: Array<{ value: string; label: string }>
  ownerLocked?: boolean
  searchPlaceholder: string
  searchLabel: string
  autofocus?: boolean
}>()
const emit = defineEmits<{ clear: [] }>()
const ui = useUiStore()
const narrow = computed(() => ui.layout === 'narrow')
const open = ref(false)
const ALL = '__all__'
const uiValue = (v: string): string => (v === '' ? ALL : v)
const fromUi = (v: unknown): string => { const s = String(v ?? ''); return s === ALL ? '' : s }
function patch(p: Partial<SpellPickFilters>): void { filters.value = { ...filters.value, ...p } }

const filterCount = computed(() => activeSpellFilterCount(filters.value, props.levelLocked) + (props.learn && props.learn.checked ? 1 : 0))
const hasAny = computed(() => query.value.trim() !== '' || source.value !== 'all' || activeSpellFilterCount(filters.value, props.levelLocked) > 0)

const levelDisplay = computed(() => {
  const opts = props.levelOptions.map((o) => ({ value: uiValue(o.value), label: o.label }))
  return props.levelLocked ? opts : [{ value: ALL, label: '全部' }, ...opts]
})
const levelSelected = computed(() => props.levelOptions.find((o) => o.value === filters.value.level)?.label ?? (filters.value.level === '' ? '全部' : filters.value.level))
const schoolDisplay = computed(() => [{ value: ALL, label: '全部' }, ...props.schoolOptions.map((o) => ({ value: uiValue(o.value), label: o.label }))])
const schoolSelected = computed(() => (filters.value.school ? (props.schoolOptions.find((o) => o.value === filters.value.school)?.label ?? filters.value.school) : '全部'))
const timeDisplay = computed(() => [{ value: ALL, label: '全部' }, ...props.timeOptions.map((o) => ({ value: uiValue(o.value), label: o.label }))])
const timeSelected = computed(() => (filters.value.time ? (props.timeOptions.find((o) => o.value === filters.value.time)?.label ?? filters.value.time) : '全部'))
const sourceSelected = computed(() => props.sources.find((o) => o.value === source.value)?.label ?? source.value)
const ownerSelected = computed(() => props.owners.find((o) => o.value === filters.value.ownerId)?.label ?? filters.value.ownerId)
const ownerDisplay = computed(() => props.owners.map((o) => ({ value: o.value, label: o.label })))
const showOwner = computed(() => props.owners.length > 1 && !props.ownerLocked)

function cycle(key: 'concentration' | 'ritual'): void {
  const now = filters.value[key]
  const next: TriState = now === 'any' ? 'include' : now === 'include' ? 'exclude' : 'any'
  patch({ [key]: next })
}
const triTitle = (key: 'concentration' | 'ritual'): string => {
  const st = filters.value[key]
  const what = key === 'concentration' ? '专注' : '仪式'
  return st === 'any' ? `按${what}筛选：不限（点一下只看）` : st === 'include' ? `只看${what}（再点改为排除）` : `排除${what}（再点取消）`
}
</script>

<template>
  <div class="tp-filters" data-testid="sp-pick-filters" :data-narrow="narrow || undefined">
    <template v-if="!narrow">
      <div class="tp-filter-row tp-filter-row--search">
        <span class="tp-search-wrap"><Icon name="magnifying-glass" :size="14" /><input v-model="query" class="trpg-input" type="search" :placeholder="searchPlaceholder" :aria-label="searchLabel" :data-autofocus="autofocus || undefined" data-testid="ip-search" /></span>
        <SelectField v-if="sources.length > 2" v-model="source" :options="sources" :selected-label="sourceSelected" label="按来源筛选" data-testid="ip-source" />
      </div>
      <div class="tp-filter-row">
        <Checkbox
          v-if="learn" class="sp-learn-check" :model-value="learn.disabled ? false : learn.checked" :disabled="learn.disabled"
          :label="learn.label" data-testid="sp-learn-only" @update:model-value="(on: boolean) => patch({ learnOnly: on })"
        >
          {{ learn.label }}
        </Checkbox>
        <SelectField :model-value="uiValue(filters.level)" :options="levelDisplay" :selected-label="levelSelected" label="环阶" prefix="环阶：" :disabled="levelLocked" data-testid="sp-level" @update:model-value="(v) => patch({ level: fromUi(v) })" />
        <SelectField :model-value="uiValue(filters.school)" :options="schoolDisplay" :selected-label="schoolSelected" label="学派" prefix="学派：" data-testid="sp-school" @update:model-value="(v) => patch({ school: fromUi(v) })" />
        <SelectField :model-value="uiValue(filters.time)" :options="timeDisplay" :selected-label="timeSelected" label="施法时间" prefix="施法时间：" data-testid="sp-time" @update:model-value="(v) => patch({ time: fromUi(v) })" />
        <button class="tp-tri" type="button" :data-state="filters.concentration" :aria-pressed="filters.concentration !== 'any'" :title="triTitle('concentration')" data-testid="sp-concentration" @click="cycle('concentration')"><Icon v-if="filters.concentration === 'include'" name="check" :size="12" /><Icon v-else-if="filters.concentration === 'exclude'" name="minus" :size="12" />专注</button>
        <button class="tp-tri" type="button" :data-state="filters.ritual" :aria-pressed="filters.ritual !== 'any'" :title="triTitle('ritual')" data-testid="sp-ritual" @click="cycle('ritual')"><Icon v-if="filters.ritual === 'include'" name="check" :size="12" /><Icon v-else-if="filters.ritual === 'exclude'" name="minus" :size="12" />仪式</button>
        <span class="tp-gap" />
        <button v-if="hasAny" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ip-clear" @click="emit('clear')">清空筛选</button>
      </div>
      <div v-if="showOwner" class="tp-filter-row sp-owner-row">
        <SelectField :model-value="filters.ownerId" :options="ownerDisplay" :selected-label="ownerSelected" label="归属职业" prefix="归属：" data-testid="sp-owner" @update:model-value="(v) => patch({ ownerId: String(v ?? '') })" />
      </div>
    </template>
    <template v-else>
      <div class="tp-filter-row tp-filter-row--narrow">
        <span class="tp-search-wrap"><Icon name="magnifying-glass" :size="14" /><input v-model="query" class="trpg-input" type="search" :placeholder="searchPlaceholder" :aria-label="searchLabel" :data-autofocus="autofocus || undefined" data-testid="ip-search" /></span>
        <button class="trpg-btn trpg-btn--small" type="button" :aria-expanded="open" data-testid="ip-filter-toggle" @click="open = !open"><Icon name="funnel" :size="14" />筛选 {{ filterCount }}</button>
      </div>
      <div v-if="open" class="tp-filter-grid" data-testid="ip-filter-panel">
        <SelectField v-if="sources.length > 2" v-model="source" :options="sources" :selected-label="sourceSelected" label="按来源筛选" data-testid="ip-source" />
        <Checkbox
          v-if="learn" class="sp-learn-check" :model-value="learn.disabled ? false : learn.checked" :disabled="learn.disabled"
          :label="learn.label" data-testid="sp-learn-only" @update:model-value="(on: boolean) => patch({ learnOnly: on })"
        >
          {{ learn.label }}
        </Checkbox>
        <SelectField :model-value="uiValue(filters.level)" :options="levelDisplay" :selected-label="levelSelected" label="环阶" prefix="环阶：" :disabled="levelLocked" data-testid="sp-level" @update:model-value="(v) => patch({ level: fromUi(v) })" />
        <SelectField :model-value="uiValue(filters.school)" :options="schoolDisplay" :selected-label="schoolSelected" label="学派" prefix="学派：" data-testid="sp-school" @update:model-value="(v) => patch({ school: fromUi(v) })" />
        <SelectField :model-value="uiValue(filters.time)" :options="timeDisplay" :selected-label="timeSelected" label="施法时间" prefix="施法时间：" data-testid="sp-time" @update:model-value="(v) => patch({ time: fromUi(v) })" />
        <div class="tp-tri-group">
          <button class="tp-tri" type="button" :data-state="filters.concentration" :aria-pressed="filters.concentration !== 'any'" :title="triTitle('concentration')" data-testid="sp-concentration" @click="cycle('concentration')"><Icon v-if="filters.concentration === 'include'" name="check" :size="12" /><Icon v-else-if="filters.concentration === 'exclude'" name="minus" :size="12" />专注</button>
          <button class="tp-tri" type="button" :data-state="filters.ritual" :aria-pressed="filters.ritual !== 'any'" :title="triTitle('ritual')" data-testid="sp-ritual" @click="cycle('ritual')"><Icon v-if="filters.ritual === 'include'" name="check" :size="12" /><Icon v-else-if="filters.ritual === 'exclude'" name="minus" :size="12" />仪式</button>
        </div>
        <SelectField v-if="showOwner" :model-value="filters.ownerId" :options="ownerDisplay" :selected-label="ownerSelected" label="归属职业" prefix="归属：" data-testid="sp-owner" @update:model-value="(v) => patch({ ownerId: String(v ?? '') })" />
        <button v-if="hasAny" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ip-clear" @click="emit('clear')">清空筛选</button>
      </div>
    </template>
    <p v-if="learn?.note" class="tp-filter-note" role="status" data-testid="sp-learn-working">{{ learn.note }}</p>
  </div>
</template>
