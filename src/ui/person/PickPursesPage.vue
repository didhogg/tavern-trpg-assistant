<script lang="ts">
import { computed, ref, type Ref } from 'vue'
import { purseKey, type Purse, type PurseRow } from '../../rules/kernel/frame/coins'
import type { RosterRow } from '../../rules/kernel/people'
import { CATEGORIES, isPinned, isTrashed } from '../../stores/roster'
import type { Picked } from '../../stores/pick'
import { freshFolds, useFolds } from '../kit/tree/folds'
import { plainRows } from '../kit/tree/plain'
import { hitRanges } from '../../core/map/journal'

type Actor = Pick<RosterRow, 'id' | 'name' | 'category' | 'adjustments' | 'img'>
type Node = { key: string; parent: string | null; name: string; purse?: Purse; actor?: Actor }
const groups = [...CATEGORIES, { id: 'containers', label: '我的容器' }]
export const pickPurse = (purse: Purse, name: string): Picked => ({ key: purseKey(purse), name, to: { kind: 'actor', actor: purse.actorId } })

export function usePurseRows(actors: Ref<Actor[]>, containers: Ref<PurseRow[]>, source: Ref<Purse>) {
  const query = ref(''), order = ref<'manual' | 'name'>('manual')
  const nodes = computed(() => groups.flatMap(({ id, label }): Node[] => {
    const allowed = actors.value.filter(a => a.category === id && !isTrashed(a as RosterRow))
    const manual = [...allowed.filter(a => isPinned(a as RosterRow)), ...allowed.filter(a => !isPinned(a as RosterRow))]
    const kids = id === 'containers' ? containers.value.map(w => ({ purse: w.purse, name: w.path.join(' › '), actor: undefined })) : manual.map(a => ({ purse: { actorId: a.id }, name: a.name, actor: a }))
    const children = kids.filter(w => purseKey(w.purse) !== purseKey(source.value)).map(w => ({ ...w, key: purseKey(w.purse), parent: id }))
    if (order.value === 'name') children.sort((a, b) => a.name.localeCompare(b.name, 'zh'))
    return children.length ? [{ key: id, parent: null, name: label }, ...children] : []
  }))
  const matches = computed(() => nodes.value.filter(n => n.parent && (!query.value.trim() || hitRanges(n.name, query.value.trim()).length)))
  const members = (key: string) => matches.value.filter(n => n.parent === key)
  const folds = useFolds(ref(freshFolds()), { query, first: k => k === 'party', all: () => nodes.value.filter(n => !n.parent && members(n.key).length).map(n => n.key), stay: () => [] })
  const rows = computed(() => plainRows(nodes.value.filter(n => n.parent ? matches.value.includes(n) : members(n.key).length), {
    id: n => n.key, parent: n => n.parent, name: n => n.name, kind: n => n.parent ? 'wallet' : 'group',
    query: query.value, open: (id, fallback) => folds.isOpen(id, fallback),
  }))
  return { query, order, nodes, rows, members, folds }
}
export function flipPurseGroup(pick: { toggle: (p: Picked) => void; drop: (key: string) => void; why: (key: string) => string }, rows: Node[], on: boolean) {
  for (const row of rows) if (row.purse) {
    if (!on) pick.drop(row.key)
    else if (!pick.why(row.key)) pick.toggle(pickPurse(row.purse, row.name))
  }
}
</script>

<script setup lang="ts">
import { usePickStore } from '../../stores/pick'
import { usePersonStore } from '../../stores/person'
import { coinName } from './view'
import Icon from '../kit/Icon.vue'
import GroupCheck from '../kit/GroupCheck.vue'
import PickBox from '../kit/PickBox.vue'
import PickBar from '../kit/PickBar.vue'
import PersonLine from '../roster/PersonLine.vue'
import TreeTop from '../kit/tree/TreeTop.vue'
import TreeView from '../kit/tree/TreeView.vue'

const props = defineProps<{ actors: () => Actor[]; containers: () => PurseRow[]; source: Purse; wallet: (key: string) => PurseRow | undefined; loaded: () => boolean; coinKeys: () => string[] }>()
const pick = usePickStore(), person = usePersonStore()
const { query, order, rows, folds, members, nodes } = usePurseRows(computed(props.actors), computed(props.containers), computed(() => props.source))
const count = (key: string) => members(key).filter(w => pick.keys.has(w.key)).length
const openRow = (node: Node) => node.purse ? pick.toggle(pickPurse(node.purse, node.name)) : toggle(node.key)
const toggle = (key: string) => folds.setOpen(key, !folds.isOpen(key))
const currency = (key: string) => props.wallet(key)?.currency
const summary = (key: string) => {
  const balance = currency(key)
  if (!balance) return props.loaded() ? '没有钱包' : '正在算…'
  const coin = props.coinKeys().find(k => balance[k] > 0)
  return coin ? `${balance[coin]} ${coinName(person.glossary, coin)}` : '0'
}
const title = (key: string) => {
  const balance = currency(key)
  return balance ? props.coinKeys().map(k => `${balance[k]} ${coinName(person.glossary, k)}`).join(' · ') : summary(key)
}
function esc(e: KeyboardEvent) { e.preventDefault(); e.stopPropagation(); pick.cancel() }
</script>

<template>
  <div class="pf coin-pick" data-testid="pick-purses" @keydown.esc.capture="esc">
    <TreeTop v-model:query="query" placeholder="搜名字…" :sort="order" :all-open="folds.allOpen.value" testid="pick-purses" @sort="order = $event" @all="folds.toggleAll" />
    <div class="coin-pick-scroll">
      <p v-if="!nodes.length || (loaded() && !nodes.some(n => n.purse && currency(n.key)))" class="coin-status">战役里还没有别的人物，也没有容器</p>
      <p v-else-if="query.trim() && !rows.length" class="coin-status">没有找到「{{ query.trim() }}」</p>
      <TreeView v-if="rows.length" :rows="rows" label="收款钱包" testid="pick-purses-tree" :keys="(event, row) => { if (event.key !== ' ' || (event.target as Element).closest('button,input')) return false; openRow(row.node); return true }" @open="row => openRow(row.node)" @toggle="row => toggle(row.key)">
        <template #before="{ row }">
          <PickBox v-if="row.node.purse" :pick="pickPurse(row.node.purse, row.name)" />
          <GroupCheck v-else :selected="count(row.key)" :total="members(row.key).filter(n => !pick.why(n.key)).length" :label="row.name" @change="on => flipPurseGroup(pick, members(row.key), on)" />
        </template>
        <template #icon="{ row }">
          <PersonLine v-if="row.node.actor" part="avatar" :row="row.node.actor as RosterRow" :size="16" class="tv-icon" />
          <span v-else-if="row.node.purse" class="tv-icon coin-pick-bag"><Icon name="backpack" :size="16" /></span>
        </template>
        <template #after="{ row }">
          <small v-if="row.node.purse" class="coin-pick-count" :title="title(row.key)">{{ summary(row.key) }}</small>
          <small v-else class="coin-pick-count">{{ count(row.key) }}/{{ members(row.key).length }}</small>
        </template>
      </TreeView>
    </div>
    <PickBar @finish="pick.finish()" />
  </div>
</template>
