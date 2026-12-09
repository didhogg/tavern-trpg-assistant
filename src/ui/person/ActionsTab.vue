<script setup lang="ts">
// 行动页（P7-4 第一批）：三视图切换（按类别含来源 / 按来源 / 按动作经济）· 队伍/NPC/敌人三分类独立持久记忆 · 列上直点呼出骰盘。
import { computed, markRaw, ref, watch } from 'vue'
import type { ActionViewKind, ShownActionItemMeta } from '../../rules/kernel/action-meta'
import { useActionsPrefsStore } from '../../stores/actions-prefs'
import { useModalStore } from '../../stores/modal'
import { usePersonStore } from '../../stores/person'
import { categoryOf } from '../../stores/roster'
import { openActivityAttack, openActivityDamage, openSaveDcGroup } from '../dice/entry'
import ActionWorkflowDialog from '../workflow/ActionWorkflowDialog.vue'
import { buildActionGroups, filterZeroDiceDamages } from './actions-groups'
import DocTable from './table/DocTable.vue'
import { docGroups, listControls, refine, withSections, type DocGroup, type DocRow } from './table/rows'
import TableBar from './table/TableBar.vue'

const person = usePersonStore()
const prefsStore = useActionsPrefsStore()
const modal = useModalStore()

const query = ref('')
const sort = ref('')
const expand = ref<boolean | null>(null)
const filters = ref<string[]>([])
const passing = ref<Set<string> | null>(null)

watch([filters, () => person.sheet], async ([f]) => {
  passing.value = f.length ? await person.filterIds(f) : null
}, { deep: true })

const actorCat = computed(() => (person.row ? categoryOf(person.row) : 'party'))
const prefs = computed(() => prefsStore.prefsFor(actorCat.value))
const controls = computed(() => (person.sheet ? listControls(person.sheet, 'actions') : null))
const sortKey = computed(() => sort.value || controls.value?.sorting[0]?.key || 'm')

const metaMap = computed(() => (person.sheet?.view?.parts?.actions?.meta ?? {}) as Record<string, ShownActionItemMeta | undefined>)
const candidateRows = computed<DocRow[]>(() => {
  if (!person.sheet) return []
  return docGroups(person.sheet, 'actions').flatMap((g) => g.rows)
})

const groups = computed<DocGroup[]>(() => {
  const base = withSections(buildActionGroups(candidateRows.value, metaMap.value, prefs.value))
  return refine(base, query.value, sortKey.value, passing.value)
})

function onGroupingChange(next: string): void {
  if (next === 'category' || next === 'origin' || next === 'economy') {
    prefsStore.setView(actorCat.value, next as ActionViewKind)
  }
}

function onQuickRoll(row: DocRow, kind: 'hit' | 'save' | 'damage'): void {
  const actorId = person.id
  const actorName = person.sheet?.name ?? ''
  if (!actorId) return
  const meta = metaMap.value[row.id]
  const rawDamages = (Array.isArray(row.labels?.damages) ? row.labels.damages : []).map((d: { label?: unknown; formula?: unknown }) => String(d.label ?? d.formula ?? '')).filter(Boolean)
  const formulaHint = filterZeroDiceDamages(rawDamages, prefs.value.foldZeroDice).shown.join(' · ')
  if (kind === 'hit') {
    openActivityAttack({
      actorId,
      actorName,
      itemId: row.id,
      itemName: row.name,
      activityId: meta?.primaryAttackId ?? null,
      hasDamage: !!meta?.primaryDamageId,
      damageActivityId: meta?.primaryDamageId ?? null,
      isHealing: !!meta?.isHealing,
      formulaHint,
    })
    return
  }
  if (kind === 'damage') {
    openActivityDamage({
      actorId,
      actorName,
      itemId: row.id,
      itemName: row.name,
      activityId: meta?.primaryDamageId ?? null,
      hasDamage: !!meta?.primaryDamageId,
      damageActivityId: meta?.primaryDamageId ?? null,
      isHealing: !!meta?.isHealing,
      formulaHint,
    })
    return
  }
  if (meta?.primarySave?.ability && meta.primarySave.dc > 0) {
    void openSaveDcGroup({ actorId, ability: meta.primarySave.ability, dc: meta.primarySave.dc })
  }
}

function canUseRow(row: DocRow): boolean {
  const meta = metaMap.value[row.id]
  if (meta?.isPassive) return false
  const ctxActs = Array.isArray(row.ctx?.activities) ? row.ctx.activities : []
  if (ctxActs.length > 0) return true
  const sysActs = row.item?.system?.activities
  return !!sysActs && typeof sysActs === 'object' && Object.keys(sysActs).length > 0
}

function onUseRow(row: DocRow): void {
  const actorId = person.id
  if (!actorId) return
  modal.open({
    key: 'action-workflow',
    title: `${row.type === 'spell' ? '施放' : '使用'} · ${row.name}`,
    component: markRaw(ActionWorkflowDialog),
    props: { actorId, itemId: row.id, itemDisplayName: row.name },
    variant: 'dialog',
    width: 640,
    height: 680,
  })
}
</script>

<template>
  <div class="ps-actions" data-testid="ps-actions">
    <TableBar
      v-model:query="query"
      v-model:sort="sort"
      :grouping="prefs.view"
      v-model:expand="expand"
      v-model:filters="filters"
      :controls="controls"
      placeholder="搜行动"
      testid="ps-actions"
      @update:grouping="onGroupingChange"
    />
    <p v-if="!groups.length" class="ps-drawer-note">{{ query || filters.length ? '没有符合的行动。' : '还没有可显示的行动。点「行动」旁小齿轮可调整收录范围，或在背包 / 法术的 ⋯ 菜单手动显示。' }}</p>
    <DocTable
      domain="action"
      tab="action"
      :groups="groups"
      :expand="expand"
      :manual="sortKey === 'm'"
      :show-sub-headers="prefs.view === 'category' && prefs.showSubOrigins"
      :fold-zero-dice="prefs.foldZeroDice"
      :can-use="canUseRow"
      testid="ps-act"
      @quick-roll="onQuickRoll"
      @use="onUseRow"
    />
  </div>
</template>
