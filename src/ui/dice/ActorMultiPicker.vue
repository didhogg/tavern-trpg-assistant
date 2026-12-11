<script setup lang="ts">
import { computed, ref } from 'vue'
import { ROSTER_CATEGORY_LABELS } from '../../rules/kernel/people-roster'
import { isTrashed, useRosterStore } from '../../stores/roster'
import type { ActorFilter } from '../../stores/check-tray'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'

type RosterRow = ReturnType<typeof useRosterStore>['rows'][number]

const props = withDefaults(defineProps<{
  selectedIds: string[]
  title?: string
  showCombatPreset?: boolean
  testidPrefix?: string
}>(), { title: '选择人物', showCombatPreset: true, testidPrefix: 'multi' })

const emit = defineEmits<{
  toggle: [id: string]
  quick: [preset: 'all' | 'party' | 'enemy' | 'npc' | 'combat' | 'clear', filterCat: string]
}>()

const roster = useRosterStore()
const filterCat = ref<ActorFilter>('all')
const query = ref('')
const listOpen = ref(false)

const CAT_OPTIONS: Array<{ value: ActorFilter; label: string }> = [
  { value: 'all', label: '全部' }, { value: 'party', label: '队伍' }, { value: 'npc', label: 'NPC' }, { value: 'enemy', label: '敌人' },
]
const CAT_LABEL: Readonly<Record<string, string>> = ROSTER_CATEGORY_LABELS

const allAlive = computed(() => roster.rows.filter((r) => !isTrashed(r)))
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return allAlive.value.filter((r) => {
    if (filterCat.value !== 'all' && r.category !== filterCat.value) return false
    if (!q) return true
    return r.name.toLowerCase().includes(q) || String(r.adjustments?.englishName ?? '').toLowerCase().includes(q)
  })
})
const selectedRows = computed(() => props.selectedIds.map((id) => allAlive.value.find((r) => r.id === id)).filter((r): r is RosterRow => !!r))
const badgeOf = (r: RosterRow) => (r.cr !== null ? `CR ${r.cr}` : r.level ? `${r.level}级` : '')
</script>

<template>
  <section class="trpg-dmulti__picker" :data-testid="`${testidPrefix}-picker`">
    <div class="trpg-dmulti__quick">
      <button type="button" class="trpg-btn trpg-btn--small" :data-testid="`${testidPrefix}-sel-cat`" @click="emit('quick', 'all', filterCat)">全选本类</button>
      <button type="button" class="trpg-btn trpg-btn--small" :data-testid="`${testidPrefix}-sel-party`" @click="emit('quick', 'party', filterCat)">全选队伍</button>
      <button type="button" class="trpg-btn trpg-btn--small" :data-testid="`${testidPrefix}-sel-enemy`" @click="emit('quick', 'enemy', filterCat)">全选敌人</button>
      <button v-if="showCombatPreset" type="button" class="trpg-btn trpg-btn--small" :data-testid="`${testidPrefix}-sel-combat`" @click="emit('quick', 'combat', filterCat)">队伍+敌人</button>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :disabled="!selectedIds.length" :data-testid="`${testidPrefix}-sel-clear`" @click="emit('quick', 'clear', filterCat)">清空</button>
    </div>

    <div class="trpg-dmulti__chips-row">
      <span class="trpg-dice__small">{{ title }}（已选 {{ selectedRows.length }}）</span>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :aria-expanded="listOpen" :data-testid="`${testidPrefix}-toggle-list`" @click="listOpen = !listOpen">
        {{ listOpen ? '收起清单' : '勾选人物' }} <Icon :name="listOpen ? 'caret-up' : 'caret-down'" :size="12" />
      </button>
    </div>

    <div v-if="selectedRows.length" class="trpg-dmulti__selected">
      <span v-for="r in selectedRows" :key="r.id" class="trpg-dmulti__chip">
        <span>{{ r.name }}</span>
        <small>{{ CAT_LABEL[r.category] }}</small>
        <button type="button" :aria-label="`移除 ${r.name}`" @click="emit('toggle', r.id)"><Icon name="x" :size="11" /></button>
      </span>
    </div>
    <p v-else class="trpg-dice__small">暂未选中人物，可点上方快捷按钮或展开勾选清单。</p>

    <div v-if="listOpen" class="trpg-dmulti__list-box">
      <Segmented v-model="filterCat" label="筛选对象类别" :options="CAT_OPTIONS" />
      <input v-model="query" type="search" class="trpg-input" placeholder="搜索人物名称…" aria-label="搜索多选人物" @keydown.stop />
      <ul class="trpg-dmulti__list">
        <li v-for="r in filtered" :key="r.id">
          <label class="trpg-dmulti__item">
            <input type="checkbox" :checked="selectedIds.includes(r.id)" @change="emit('toggle', r.id)" />
            <span class="trpg-dmulti__item-name">{{ r.name }}</span>
            <span class="trpg-badge">{{ CAT_LABEL[r.category] }}</span>
            <small v-if="badgeOf(r)" class="trpg-dice__small">{{ badgeOf(r) }}</small>
          </label>
        </li>
      </ul>
      <p v-if="!filtered.length" class="trpg-dice__small">当前分类下没有符合条件的人物。</p>
    </div>
  </section>
</template>
