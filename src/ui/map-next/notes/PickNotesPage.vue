<script setup lang="ts">
// 挑笔记（稿 §5.5.7）：左边是左栏【笔记】那一棵树，少了菜单和拖动，每篇前面多一个框；右边是笔记“查看”的样子。从正文来的，右边每个标题前面也能勾。
import { computed, ref, watch } from 'vue'
import { noteKey } from '../../../core/map/note-index'
import { MINE, folds, flatRows, noteModel, type NoteTreeRow, type Unit } from '../../../core/map/note-rows'
import { unitKey } from '../../../core/map/note-places'
import { parseKey } from '../../../core/map/refs'
import type { SortMode } from '../../../core/map/tree'
import { usePickStore, type Picked } from '../../../stores/pick'
import { useToastStore } from '../../../stores/toast'
import { useUiStore } from '../../../stores/ui'
import Icon from '../../kit/Icon.vue'
import PickBar from '../../kit/PickBar.vue'
import PickBox from '../../kit/PickBox.vue'
import TreeTop from '../../kit/tree/TreeTop.vue'
import TreeView from '../../kit/tree/TreeView.vue'
import { freshFolds, useFolds } from '../../kit/tree/folds'
import type { TreeRow } from '../../kit/tree/types'
import FeatureMark from '../FeatureMark.vue'
import NoteRead from './NoteRead.vue'
import { useNotePlaces, watchAreas } from './use-places'

type Row = NoteTreeRow & TreeRow
const props = defineProps<{ pageKey: string; heads?: boolean }>()
const { ui, map, books, groups, placed, byScene } = useNotePlaces()
const pick = usePickStore(), shell = useUiStore(), toast = useToastStore(), wide = computed(() => shell.layout === 'wide')
// 展开、排序、看着哪一行都是这一页自己的，左栏那棵不跟着变
const query = ref(''), order = ref<SortMode>('manual'), at = ref(''), viewing = ref(false)
const model = computed(() => noteModel({ groups: groups.value, notes: map.visibleNotes, folders: map.noteFolders, books: books.value, placed: placed.value, order: order.value, limited: !ui.full.value, exists: (id) => map.noteById.has(id) }))
const state = useFolds(ref(freshFolds()), { query, first: (k) => k === MINE, all: () => folds(model.value.roots).map((n) => n.key), stay: () => [] })
const { searching, allOpen, toggleAll } = state
const rows = computed((): Row[] => flatRows(model.value.roots, { open: (n) => state.isOpen(n.key), query: query.value, selected: at.value, unit: null, notes: map.visibleById }))
watchAreas(map, byScene, () => (searching.value ? byScene.value.keys() : rows.value.flatMap((r) => (r.kind === 'scene' && r.open ? [String((parseKey(r.node.at!) as { scene: string }).scene)] : []))))
/** 好几页的日志里的一篇按那一页算；同一篇排在几处，勾一处就都勾上。 */
const pickOf = (r: NoteTreeRow): Picked | null => (r.node.unit ? { key: noteKey(r.node.unit.note, r.node.unit.page ?? undefined), name: r.node.name, to: { kind: 'note', note: r.node.unit.note, page: r.node.unit.page } } : null)

const seen = ref<{ unit: Unit; name: string } | null>(null)
const live = computed(() => { const s = seen.value, n = s && map.visibleById.get(s.unit.note); return s && n ? { ...s, pages: s.unit.page ? [s.unit.page] : n.pages.map((p) => p.id) } : null })
function look(r: Row): void { if (!r.node.unit) { state.setOpen(r.key, !state.isOpen(r.key)); return } at.value = r.key; seen.value = { unit: r.node.unit, name: r.node.name }; viewing.value = true }
const finish = (): void => { void pick.finish() }
function twice(e: MouseEvent): void { const el = e.target as HTMLElement, r = el.closest('.pk-box, .tv-tog') ? undefined : rows.value.find((x) => x.key === el.closest<HTMLElement>('[data-tv]')?.dataset.tv), p = r && pickOf(r); if (p && pick.only(p)) finish() }
/** 空格勾，→ 看，回车收尾（稿 §5.5.9）；上下走归树自己。 */
function keys(e: KeyboardEvent): void {
  if (e.isComposing || (e.target as HTMLElement).closest('input, button')) return
  const tree = (e.target as HTMLElement).closest<HTMLElement>('[role="tree"]'), id = tree?.getAttribute('aria-activedescendant'), key = id ? tree!.querySelector<HTMLElement>(`#${CSS.escape(id)}`)?.dataset.tv : undefined
  const r = rows.value.find((x) => x.key === key), p = r ? pickOf(r) : null, done = (): void => { e.preventDefault(); e.stopPropagation() }
  if (e.key === 'Enter') { done(); finish() } else if (p && e.key === ' ') { done(); pick.toggle(p) } else if (p && e.key === 'ArrowRight' && !r!.node.kids.length) { done(); look(r!) }
}
function esc(e: KeyboardEvent): void { if (e.key === 'Escape' && !wide.value && viewing.value) { e.preventDefault(); e.stopPropagation(); viewing.value = false } }

/** 右边的标题：连到那一篇里的那个标题。 */
const headOf = (name: string): Picked | null => {
  const l = live.value, page = l?.pages[0]
  return l && page ? { key: JSON.stringify(['heading', l.unit.note, page, name]), name: `${l.name} › ${name}`, to: { kind: 'note', note: l.unit.note, page, heading: name } } : null
}
const heads = computed(() => (props.heads ? { n: pick.keys, on: (name: string): boolean => { const h = headOf(name); return !!h && pick.keys.has(h.key) }, flip: (name: string): void => { const h = headOf(name); if (h) pick.toggle(h) } } : undefined))

const fresh = computed(() => (pick.job?.fresh && searching.value && !rows.value.length ? query.value.trim() : '')), making = ref(false)
async function make(): Promise<void> {
  const j = pick.job, name = fresh.value
  if (!j?.fresh || !name || making.value) return
  making.value = true
  try { await j.fresh(name); if (pick.job === j) pick.cancel() } catch (e) { toast.push('error', `没能新建：${e instanceof Error ? e.message : String(e)}`, { ms: 8000 }) } finally { making.value = false }
}
watch(() => map.visibleNotes, () => { if (seen.value && !map.visibleById.has(seen.value.unit.note)) { seen.value = null; viewing.value = false } })
const markOf = (r: Row): string | null => { const i = (r.kind === 'area' || r.kind === 'spot') && r.node.at ? parseKey(r.node.at) : null; return i?.kind === 'feature' ? `${i.layer}/${i.feature}` : null }
</script>

<template>
  <div class="tp pk" :data-viewing="viewing || undefined" data-testid="pick-notes" @keydown="esc">
    <div v-show="wide || !viewing" class="tp-list pk-notes" @keydown.capture="keys" @dblclick="twice">
      <TreeTop v-model:query="query" placeholder="搜标题和正文…" :sort="order" :all-open="allOpen" testid="pick-notes" @sort="order = $event" @all="toggleAll" />
      <button v-if="fresh" type="button" class="pk-fresh" :disabled="making" data-testid="pick-notes-fresh" @click="make"><Icon name="plus" :size="14" />新建笔记《{{ fresh }}》</button>
      <p v-if="!map.visibleNotes.length && !searching" class="lib-muted pk-hint">还没有笔记。{{ pick.job?.fresh ? '在上面打一个名字，就能新建一篇。' : '' }}</p>
      <p v-else-if="searching && !rows.length" class="lib-muted pk-hint">没有找到「{{ query.trim() }}」</p>
      <div v-else class="mn-left__scroll"><TreeView :rows="rows" label="笔记" testid="pick-notes-tree" @open="look" @toggle="(r) => state.setOpen(r.key, !state.isOpen(r.key))">
        <template #before="{ row }"><PickBox v-if="row.node.unit" :pick="pickOf(row)" /></template>
        <template #icon="{ row }"><FeatureMark v-if="markOf(row)" :feature-key="markOf(row)!" class="tv-icon" /><Icon v-else-if="row.icon" :name="row.icon" :size="16" class="tv-icon" /></template>
        <template #after="{ row }"><small v-if="row.node.unit && pick.why(pickOf(row)!.key)" class="pk-why">{{ pick.why(pickOf(row)!.key) }}</small></template>
      </TreeView></div>
    </div>
    <div v-if="wide || viewing" class="tp-card pk-card">
      <button v-if="!wide" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet pk-back" data-testid="pick-back" @click="viewing = false"><Icon name="caret-left" :size="14" />笔记</button>
      <p v-if="!live" class="lib-muted pk-hint">点前面的框是勾；点名字，右边就是那一篇。</p>
      <div v-else :key="unitKey(live.unit)" class="pk-note-view"><h3>{{ live.name }}</h3><NoteRead v-for="p in live.pages" :key="p" :note="live.unit.note" :page="p" readonly :heads="heads" /></div>
    </div>
    <PickBar @finish="finish" />
  </div>
</template>
