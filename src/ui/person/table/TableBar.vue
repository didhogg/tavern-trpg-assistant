<script setup lang="ts">
// 表格工具条（照 Tidy5e shared/ItemsActionBar.svelte）：搜索（× 清除）· 排序（官方 listControls.sorting）· 分组方式（官方 listControls.grouping）
// · 全部展开 / 收起（ExpandCollapseButton）· 右边插槽放这一页的新建 / 从库里加 · 第二行 官方筛选开关（listControls.filters，判断在小窗官方 _filterChildren）。
// 第 2 批 §6：actions 插槽紧跟在搜索框后面，只有背包页用它放两个添加按钮；别的页不传，外观不变。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import type { ListControls } from './rows'

const props = withDefaults(defineProps<{ controls: ListControls | null; placeholder: string; testid: string; /** 给了才有「选择」按钮（背包的批量操作）。 */ selectable?: boolean; /** 背包用自己的筛选条（BagFilterPanel）时，这里不再画官方筛选按钮和面板；别的页默认照旧。 */ filtersUi?: boolean; /** 分组菜单底下另加的开关项（背包的「显示细分类」）；别的页不传。 */ groupingExtra?: MenuItem[]; /** 法术页额外的一组来源单选；别的页不传。 */ originOptions?: Array<{ key: string; label: string }> }>(), { filtersUi: true, groupingExtra: () => [], originOptions: () => [] })
const emit = defineEmits<{ groupingExtra: [key: string] }>()
const pickGrouping = (key: string): void => { if (props.groupingExtra.some((x) => x.key === key)) emit('groupingExtra', key); else grouping.value = key }
const query = defineModel<string>('query', { default: '' })
const sort = defineModel<string>('sort', { default: '' })
const grouping = defineModel<string>('grouping', { default: '' })
const expand = defineModel<boolean | null>('expand', { default: null })
const filters = defineModel<string[]>('filters', { default: () => [] })
const origin = defineModel<string>('origin', { default: '' })
const hasFilterUi = computed(() => props.filtersUi && (!!props.controls?.filters.length || props.originOptions.length > 0))
const activeFilterCount = computed(() => filters.value.length + (origin.value ? 1 : 0))
const selecting = defineModel<boolean>('selecting', { default: false })
/** 筛选选项收在一个按钮里（Tidy5e FilterButtonMenuQuadrone），点开才展开。 */
const showFilters = ref(false)
/** 筛选开关三态（照 dnd5e FilterMenu / Tidy5e FilterToggle）：没选 → 只看这类 → 排除这类 → 没选。 */
const stateOf = (key: string): 'on' | 'off' | null => filters.value.includes(key) ? 'on' : filters.value.includes(`!${key}`) ? 'off' : null
function cycle(key: string): void {
  const rest = filters.value.filter((f) => f !== key && f !== `!${key}`)
  const st = stateOf(key)
  filters.value = st === null ? [...rest, key] : st === 'on' ? [...rest, `!${key}`] : rest
}
/** 官方排序名有的没过语言包（Foundry 自己的 SIDEBAR 键）：按键给中文。 */
const SORT_NAMES: Record<string, string> = { m: '手动排序', a: '按名字排序', p: '按准备优先' }
const sorts = computed(() => (props.controls?.sorting ?? []).map((o) => ({ key: o.key, label: SORT_NAMES[o.key] ?? o.label })))
const groupings = computed(() => (props.controls?.grouping ?? []).map((o, i) => ({ key: o.key, label: GROUP_NAMES[o.key] ?? (i ? `${o.label}（二）` : o.label) })))
const GROUP_NAMES: Record<string, string> = {
  custom: '自定义分组', type: '按类型分组', container: '按容器', contents: '不分组', origin: '按来源分组', activation: '按主动 / 被动分组',
  category: '按类别（含来源）', economy: '按动作经济',
}
const sortLabel = computed(() => sorts.value.find((o) => o.key === sort.value)?.label ?? sorts.value[0]?.label ?? '')
const groupLabel = computed(() => groupings.value.find((o) => o.key === grouping.value)?.label ?? groupings.value[0]?.label ?? '')
</script>

<template>
  <div class="dt-bar" :data-testid="`${testid}-bar`">
    <span class="dt-search">
      <Icon name="magnifying-glass" :size="14" />
      <input v-model="query" class="trpg-input" type="search" :placeholder="placeholder" :aria-label="placeholder" :data-testid="`${testid}-search`">
      <button v-if="query" class="trpg-icon-btn" type="button" aria-label="清除搜索" @click="query = ''"><Icon name="x" :size="12" /></button>
    </span>
    <slot name="actions" />
    <MoreMenu v-if="sorts.length > 1" :label="'排序方式'" :text="sortLabel" :items="sorts" @select="sort = $event" />
    <MoreMenu v-if="groupings.length > 1" :label="'分组方式'" :text="groupLabel" :items="[...groupings, ...groupingExtra]" @select="pickGrouping" />
    <button v-if="selectable" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-pressed="selecting" :data-on="selecting || undefined" :data-testid="`${testid}-select`" @click="selecting = !selecting"><Icon name="check-circle" :size="14" />选择</button>
    <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-label="expand ? '全部收起' : '全部展开'" :data-testid="`${testid}-expand`" @click="expand = !expand">
      <Icon :name="expand ? 'arrows-in-line-vertical' : 'arrows-out-line-vertical'" :size="14" />{{ expand ? '全部收起' : '全部展开' }}
    </button>
    <button v-if="hasFilterUi" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-expanded="showFilters" :data-on="activeFilterCount || undefined" :data-testid="`${testid}-filters`" @click="showFilters = !showFilters">
      <Icon name="funnel" :size="14" />筛选<b v-if="activeFilterCount" class="dt-filter-count">{{ activeFilterCount }}</b>
    </button>
    <slot name="filter" />
    <span class="dt-bar-gap" />
    <slot />
    <div v-if="hasFilterUi && (showFilters || activeFilterCount)" class="dt-filters" role="group" aria-label="筛选">
      <button v-for="f in controls?.filters ?? []" :key="f.key" class="dt-filter" type="button" :data-state="stateOf(f.key) ?? undefined" :aria-pressed="stateOf(f.key) === 'on'" :title="stateOf(f.key) === 'off' ? `已排除${f.label}（再点取消）` : stateOf(f.key) === 'on' ? `只看${f.label}（再点改为排除）` : `只看${f.label}`" :data-testid="`${testid}-filter-${f.key}`" @click="cycle(f.key)">
        <Icon v-if="stateOf(f.key) === 'off'" name="x" :size="11" />{{ f.label }}
      </button>
      <span v-if="originOptions.length" class="dt-filter-origin" role="group" aria-label="来源">
        <b class="dt-filter-label">来源</b>
        <button v-for="o in originOptions" :key="o.key || 'all'" class="dt-filter" type="button" :data-state="origin === o.key ? 'on' : undefined" :aria-pressed="origin === o.key" :data-testid="`${testid}-origin-${o.key || 'all'}`" @click="origin = o.key">{{ o.label }}</button>
      </span>
      <button v-if="filters.length || origin" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="filters = []; origin = ''">清除筛选</button>
    </div>
  </div>
</template>
