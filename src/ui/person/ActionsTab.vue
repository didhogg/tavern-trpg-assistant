<script setup lang="ts">
// 行动页（P7-4 第一批）：三视图切换（按类别含来源 / 按来源 / 按动作经济）· 队伍/NPC/敌人三分类独立持久记忆 · 列上直点呼出骰盘。
import { computed, ref, watch } from 'vue'
import { buildActionCatalog, normalizeActionView, resolveBucketCategory } from '../../rules/dnd5e/actions-catalog'
import type { ShownActionItemMeta } from '../../rules/kernel/action-meta'
import { useActionsPrefsStore } from '../../stores/actions-prefs'
import { usePersonStore } from '../../stores/person'
import { canUseDocRow, openActionWorkflow, quickRollDocRow } from '../workflow/entry'
import DocTable from './table/DocTable.vue'
import { docGroups, listControls, withSections, type DocGroup, type DocRow } from './table/rows'
import TableBar from './table/TableBar.vue'

const person = usePersonStore()
const prefsStore = useActionsPrefsStore()

const query = ref('')
const sort = ref('')
const expand = ref<boolean | null>(null)
const filters = ref<string[]>([])
const passing = ref<Set<string> | null>(null)

watch([filters, () => person.sheet], async ([f]) => {
  passing.value = f.length ? await person.filterIds(f) : null
}, { deep: true })

// 分类未就绪时不擅自回退成 'party'，等名单行加载完再按真实分类取偏好
const actorCat = computed(() => resolveBucketCategory(person.row))
const prefs = computed(() => (actorCat.value ? prefsStore.prefsFor(actorCat.value) : null))
const controls = computed(() => (person.sheet ? listControls(person.sheet, 'actions') : null))
const sortKey = computed(() => sort.value || controls.value?.sorting[0]?.key || 'm')

const metaMap = computed(() => (person.sheet?.view?.parts?.actions?.meta ?? {}) as Record<string, ShownActionItemMeta | undefined>)
const candidateRows = computed<DocRow[]>(() => {
  if (!person.sheet) return []
  return docGroups(person.sheet, 'actions').flatMap((g) => g.rows)
})

const groups = computed<DocGroup[]>(() => {
  if (!prefs.value) return []
  const catalog = buildActionCatalog({
    rows: candidateRows.value,
    metaMap: metaMap.value,
    prefs: prefs.value,
    query: query.value,
    sortKey: sortKey.value,
    filterIds: passing.value,
  })
  return withSections(catalog.groups)
})

function onGroupingChange(next: string): void {
  const view = normalizeActionView(next)
  if (view && actorCat.value) prefsStore.setView(actorCat.value, view)
}

function onQuickRoll(row: DocRow, kind: 'hit' | 'save' | 'damage'): void {
  if (!prefs.value) return
  quickRollDocRow({
    actorId: person.id ?? '',
    actorName: person.sheet?.name ?? '',
    row,
    kind,
    meta: metaMap.value[row.id],
    foldZeroDice: prefs.value.foldZeroDice,
  })
}

function onUseRow(row: DocRow, activityId?: string): void {
  if (!person.id) return
  openActionWorkflow({ actorId: person.id, itemId: row.id, itemType: row.type, itemDisplayName: row.name, activityId })
}
</script>

<template>
  <div class="ps-actions" data-testid="ps-actions">
    <TableBar
      v-model:query="query"
      v-model:sort="sort"
      :grouping="prefs?.view ?? 'category'"
      v-model:expand="expand"
      v-model:filters="filters"
      :controls="controls"
      placeholder="搜行动"
      testid="ps-actions"
      @update:grouping="onGroupingChange"
    />
    <p v-if="!actorCat" class="ps-drawer-note">正在读取人物分类…</p>
    <p v-else-if="!groups.length" class="ps-drawer-note">{{ query || filters.length ? '没有符合的行动。' : '还没有可显示的行动。点「行动」旁小齿轮可调整收录范围，或在背包 / 法术的 ⋯ 菜单手动显示。' }}</p>
    <DocTable
      v-if="prefs"
      domain="action"
      tab="action"
      :groups="groups"
      :expand="expand"
      :manual="sortKey === 'm'"
      :show-sub-headers="prefs.view === 'category' && prefs.showSubOrigins"
      :fold-zero-dice="prefs.foldZeroDice"
      :can-use="canUseDocRow"
      testid="ps-act"
      @quick-roll="onQuickRoll"
      @use="onUseRow"
    />
  </div>
</template>
