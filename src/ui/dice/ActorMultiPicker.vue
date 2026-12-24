<script setup lang="ts">
import { computed, ref } from 'vue'
import { ROSTER_CATEGORY_LABELS } from '../../rules/kernel/people-roster'
import { isTrashed, useRosterStore } from '../../stores/roster'
import type { ActorFilter } from '../../stores/check-tray'
import Icon from '../kit/Icon.vue'
import ActorList from './ActorList.vue'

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
const listOpen = ref(false)

const CAT_LABEL: Readonly<Record<string, string>> = ROSTER_CATEGORY_LABELS

const allAlive = computed(() => roster.rows.filter((r) => !isTrashed(r)))
const selectedRows = computed(() => props.selectedIds.map((id) => allAlive.value.find((r) => r.id === id)).filter((r): r is RosterRow => !!r))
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

    <ActorList v-if="listOpen" v-model:category="filterCat" :selected-ids="selectedIds" @toggle="emit('toggle', $event)" />
  </section>
</template>
