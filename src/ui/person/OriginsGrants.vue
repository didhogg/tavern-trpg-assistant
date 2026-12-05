<script setup lang="ts">
import { computed, ref } from 'vue'
import type { EntryRef } from '../../library/scopes'
import { sameGrantTarget, type OffRow } from '../../rules/kernel/frame/off'
import type { GrantGroup, OriginGrant } from '../../rules/kernel/frame/origin-grants'
import type { Displayed } from '../../rules/kernel/shown'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'

type ShownGrant = Displayed<OriginGrant> & { ref?: EntryRef }
const props = defineProps<{ itemId: string; source: string; originRef: EntryRef | null }>()
const person = usePersonStore()
const busy = ref(false)
const groups: Array<{ id: GrantGroup; label: string }> = [
  { id: 'abilities', label: '属性' },
  { id: 'proficiencies', label: '技能与语言' },
  { id: 'equipment', label: '装备' },
  { id: 'features', label: '特性' },
  { id: 'spells', label: '法术' },
  { id: 'other', label: '其他' },
]
const shownGroups = computed(() => {
  const rows = (person.sheet?.originGrants?.[props.itemId] ?? []) as ShownGrant[]
  return groups.map(group => ({ ...group, rows: rows.filter(row => row.group === group.id) })).filter(group => group.rows.length)
})
const entryOf = (row: ShownGrant): EntryRef | null => row.ref ?? (row.linkToOrigin ? props.originRef : null)
const open = (row: ShownGrant): void => {
  const entry = entryOf(row)
  if (entry) openEntry(entry, row.ref ? row.label : props.source)
}
const from = (row: ShownGrant): string => `来源：${props.source}${row.level ? ` · ${row.level} 级` : ''}`
async function toggle(row: ShownGrant): Promise<void> {
  if (!row.target || busy.value || person.readOnly) return
  const target = row.target
  const off = (person.sheet?.off ?? []) as OffRow[]
  const next = row.takenDown
    ? off.filter(entry => !sameGrantTarget(entry, target))
    : [...off, { ...target, label: row.label }]
  busy.value = true
  try {
    await person.setOff(`${row.takenDown ? '补回' : '取下'}${row.label}`, next)
    await person.loadLevels()
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="grants" data-testid="origins-grants" :aria-busy="busy || undefined">
    <p v-if="person.levelsError" class="lp-none" role="alert">
      {{ person.levelsError }}
      <button type="button" class="trpg-btn trpg-btn--small" @click="person.loadLevels()">重试</button>
    </p>
    <p v-else-if="person.sheet?.originGrants === undefined" class="lp-none" role="status">正在读取出身授予…</p>
    <p v-else-if="!shownGroups.length" class="lp-none">没有记录到已获得的项目。</p>
    <details v-for="group in shownGroups" :key="group.id" class="grant-group" :data-testid="`origin-grant-${group.id}`" open>
      <summary>{{ group.label }}<small>{{ group.rows.length }} 项</small></summary>
      <ul>
        <li v-for="row in group.rows" :key="row.id" class="grant-row" :class="{ 'grant-row--off': row.takenDown }"
            :data-grant-id="row.id" :data-grant-type="row.type" :title="from(row)">
          <div class="grant-copy">
            <template v-if="row.title"><strong data-testid="origin-grant-title">{{ row.title }}</strong>{{ ' ' }}</template>
            <Term v-if="entryOf(row)" :label="`查看${row.label}的资料`" @open="open(row)">{{ row.label }}</Term>
            <span v-else>{{ row.label }}</span>
            <p v-if="row.summary" class="grant-summary" data-testid="origin-grant-summary">{{ row.summary }}</p>
          </div>
          <button v-if="row.target" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet"
                  :disabled="person.readOnly || busy" :aria-label="`${row.takenDown ? '补回' : '取下'}${row.label}`"
                  :data-testid="row.takenDown ? 'origin-grant-restore' : 'origin-grant-take'" @click="toggle(row)">
            <Icon v-if="row.takenDown" name="arrow-counter-clockwise" :size="12" />{{ row.takenDown ? '补回' : '取下' }}
          </button>
        </li>
      </ul>
    </details>
  </div>
</template>
