<script setup lang="ts">
// 勾人的那份清单：分类、搜索、一行一个人。掷骰的群体检定、对抗，和挑东西时的【人物】共用。
//   faces = 行里带头像、级别照人物列表写；why = 这个人勾不了的原因（已经在这里）。掷骰不给这两样，和原来一样。
import { computed, ref } from 'vue'
import { ROSTER_CATEGORY_LABELS } from '../../rules/kernel/people-roster'
import { isTrashed, useRosterStore } from '../../stores/roster'
import type { ActorFilter } from '../../stores/check-tray'
import Segmented from '../kit/Segmented.vue'
import PersonLine from '../roster/PersonLine.vue'

type RosterRow = ReturnType<typeof useRosterStore>['rows'][number]
const props = defineProps<{ selectedIds: readonly string[]; faces?: boolean; why?: (id: string) => string }>()
const emit = defineEmits<{ toggle: [id: string]; only: [id: string]; finish: [] }>()
const filterCat = defineModel<ActorFilter>('category', { default: 'all' })
const roster = useRosterStore(), query = ref('')
const CAT_OPTIONS: Array<{ value: ActorFilter; label: string }> = [
  { value: 'all', label: '全部' }, { value: 'party', label: '队伍' }, { value: 'npc', label: 'NPC' }, { value: 'enemy', label: '敌人' },
]
const CAT_LABEL: Readonly<Record<string, string>> = ROSTER_CATEGORY_LABELS
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return roster.rows.filter((r) => {
    if (isTrashed(r) || (filterCat.value !== 'all' && r.category !== filterCat.value)) return false
    return !q || r.name.toLowerCase().includes(q) || String(r.adjustments?.englishName ?? '').toLowerCase().includes(q)
  })
})
const badgeOf = (r: RosterRow): string => (r.cr !== null ? `CR ${r.cr}` : r.level ? `${r.level}级` : '')
const whyOf = (id: string): string => props.why?.(id) ?? ''
/** 挑的时候：↑ ↓ 走，回车收尾（空格勾是框自己的）。只在搜索框、勾选框上算：那排分类按钮上的回车是切分类。选字时的回车归输入法。 */
function keys(e: KeyboardEvent): void {
  if (!props.faces || e.isComposing || e.keyCode === 229 || !(e.target instanceof HTMLInputElement)) return
  if (e.key === 'Enter') { e.preventDefault(); emit('finish'); return }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
  const all = [...((e.currentTarget as HTMLElement).querySelectorAll<HTMLInputElement>('input[type="checkbox"]:not(:disabled)'))], i = all.indexOf(e.target as HTMLInputElement)
  e.preventDefault(); all[i < 0 ? 0 : i + (e.key === 'ArrowDown' ? 1 : -1)]?.focus()
}
</script>

<template>
  <div class="trpg-dmulti__list-box" :class="{ 'is-pick': faces }" @keydown="keys">
    <Segmented v-model="filterCat" label="筛选对象类别" :options="CAT_OPTIONS" />
    <input v-model="query" type="search" class="trpg-input" placeholder="搜索人物名称…" aria-label="搜索多选人物" :data-autofocus="faces || undefined" @keydown="faces || $event.stopPropagation()" />
    <ul class="trpg-dmulti__list">
      <li v-for="r in filtered" :key="r.id">
        <label class="trpg-dmulti__item" :data-off="!!whyOf(r.id) || undefined" @dblclick.prevent="faces && emit('only', r.id)">
          <input type="checkbox" :checked="selectedIds.includes(r.id)" :disabled="!!whyOf(r.id)" @change="emit('toggle', r.id)" />
          <PersonLine v-if="faces" part="avatar" :row="r" />
          <span class="trpg-dmulti__item-name">{{ r.name }}</span>
          <template v-if="faces"><PersonLine part="tags" :row="r" :states="false" /><small v-if="whyOf(r.id)" class="pk-why">{{ whyOf(r.id) }}</small></template>
          <template v-else><span class="trpg-badge">{{ CAT_LABEL[r.category] }}</span><small v-if="badgeOf(r)" class="trpg-dice__small">{{ badgeOf(r) }}</small></template>
        </label>
      </li>
    </ul>
    <p v-if="!filtered.length" class="trpg-dice__small">当前分类下没有符合条件的人物。</p>
  </div>
</template>
