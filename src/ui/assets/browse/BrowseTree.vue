<script setup lang="ts">
// 素材左栏（设计 §R3–§R5、稿 §5.8）：上面几行固定的看法，下面是分类树。画、点、键盘、右键、拖、原地打字都在 kit/tree/TreeView.vue。
//   管理页多出 分类 [＋][⋯]、行尾菜单、拖动整理、改名和新建；选择器只有看。
import { computed, nextTick, ref } from 'vue'
import type { CatalogNode, ViewId } from '../../../core/assets/catalog'
import { activeUses } from '../../../core/assets/registry/uses'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import TreeTop from '../../kit/tree/TreeTop.vue'
import TreeView from '../../kit/tree/TreeView.vue'
import type { Drop, TreeApi, TreeRow, Zone } from '../../kit/tree/types'
import type { DragSrc } from '../../kit/tree/use-drag'
import { holdsCards, planCards, planCategory } from './drop-plan'
import type { Browse, NodeRow } from './use-browse'

const props = defineProps<{
  b: Browse
  /** 管理页：能改能拖。 */
  manage?: boolean
  /** 「本战役在用」这一行要不要有（调用方给了战役在用才有）。 */
  campaign?: boolean
  /** 「本图自带」这一行要不要有（调用方给了本图自带、并且有图标才有）。 */
  own?: boolean
  readOnly?: boolean
  menuOf?: (n: CatalogNode) => MenuItem[]
  headMenu?: MenuItem[]
}>()
const emit = defineEmits<{
  menu: [key: string, node: CatalogNode]; headMenu: [key: string]
  /** 改名；新建（under = 放在哪个用途、哪个分类下面）。 */
  rename: [node: CatalogNode, name: string]; create: [under: string, name: string]
  dropCategory: [src: string, target: string, zone: Zone]; dropCards: [keys: string[], target: string]
  picked: []
}>()
type Row = NodeRow & TreeRow
const b = props.b, tree = ref<TreeApi | null>(null), writes = computed(() => !!props.manage && !props.readOnly)

// ───── 上面几行 ─────
const views = computed(() => [
  { id: 'all' as ViewId, label: '全部', icon: '', count: b.quick.value.all, show: true },
  { id: 'recent' as ViewId, label: '最近用过', icon: 'timer', count: b.quick.value.recent, show: true },
  { id: 'campaign' as ViewId, label: '本战役在用', icon: 'bookmark', count: b.quick.value.campaign, show: !!props.campaign },
  { id: 'own' as ViewId, label: '本图自带', icon: 'map-trifold', count: b.quick.value.own, show: !!props.own && b.quick.value.own > 0 },
  { id: 'unreachable' as ViewId, label: '读不到的在线素材', icon: 'warning', count: b.quick.value.unreachable, show: b.quick.value.unreachable > 0 },
].filter((v) => v.show))
const viewRows = computed((): TreeRow[] => views.value.map((v) => ({ key: v.id, kind: 'view', depth: 0, name: v.label, path: v.label, icon: v.icon, count: v.count, countTip: `${v.count} 个素材`, ...(b.sel.value.kind === 'view' && b.sel.value.view === v.id ? { current: true } : {}) })))
function pickView(v: string): void { b.selectView(v as ViewId); emit('picked') }

// ───── 分类 ─────
const rows = computed((): Row[] => b.rows.value.map((r) => {
  const n = r.node, cat = n.kind === 'category', menu = props.manage && props.menuOf ? props.menuOf : null
  return { ...r, ...(n.kind === 'use' ? { icon: 'folder-simple' } : {}), ...(n.count !== null ? { count: n.count, countTip: `${n.count} 个素材` } : {}), ...(b.sel.value.kind === 'node' && b.sel.value.id === n.id ? { current: true } : {}), ...(writes.value && cat ? { drag: true, rename: true } : {}), ...(menu && (cat || n.kind === 'use') ? { menu: () => menu(n) } : {}) }
}))
function pick(r: Row): void { b.selectNode(r.node.id); emit('picked') }
const searching = computed(() => !!b.treeFilter.value.trim()), keep = { save: () => tree.value?.scroll.get() ?? 0, back: (v: unknown) => void nextTick(() => tree.value?.scroll.set(v as number)) }
const first = (): void => { const r = rows.value.find((x) => x.hits); if (r) pick(r) }

// ───── 拖：一个分类，或右边的几张素材 ─────
const cardsOf = (s: DragSrc): string[] | null => (s.data as { cards?: string[] } | undefined)?.cards ?? null
const takes = (s: DragSrc, over: Row): boolean => (cardsOf(s) ? holdsCards(over.node) : over.node.kind === 'category' || over.node.kind === 'use')
const drop = computed(() => (writes.value ? (s: DragSrc, over: TreeRow, zone: Zone): Drop => {
  const to = (over as Row).node, cards = cardsOf(s), from = (s.row as Row | undefined)?.node
  const p = cards ? planCards(to) : planCategory({ byName: b.treeSort.value === 'name', searching: searching.value, byId: b.byId.value }, from!, to, zone)
  return p.ok ? { ...p, run: () => (cards ? emit('dropCards', cards, to.id) : emit('dropCategory', from!.id, to.id, p.into ? 'into' : zone)) } : p
} : undefined))

// ───── 新建：树上多出一行空格子；不知道放在哪个用途，先让人点一个 ─────
const making = ref<string | null>(null)
const draft = computed(() => {
  const u = making.value
  if (u === null) return null
  const l = rows.value, i = l.findIndex((r) => r.key === u), depth = i < 0 ? 0 : l[i]!.depth + 1
  let k = i
  // 它会在的地方：这一层最后一个分类后面，「未分类」前面
  for (let j = i + 1; j < l.length && l[j]!.depth >= depth; j++) { if (l[j]!.depth === depth && l[j]!.node.kind !== 'category') break; k = j }
  return { after: k < 0 ? '' : l[k]!.key, depth, icon: 'folder-simple', hint: '新分类的名字…' }
})
function startNew(under: string): void { b.treeFilter.value = ''; b.reveal(under); b.openNode(under); void nextTick(() => { making.value = under }) }
/** 放在哪：选中的分类下面、选中的用途下面；在一个用途的页签里没选中 = 它的最外层。 */
function add(x: number, y: number): void {
  const n = b.selNode.value, tab = b.tab.value
  if (n && (n.kind === 'category' || n.kind === 'use')) startNew(n.id); else if (tab !== 'all') startNew(`u:${tab}`)
  else { const uses = b.nodes.value.filter((x) => x.kind === 'use'); tree.value?.openMenu(x, y, [{ key: 'ask', label: '建在哪个用途里', plain: true }, ...activeUses().filter((u) => uses.some((x) => x.id === `u:${u.id}`)).map((u) => ({ key: `in:u:${u.id}`, label: u.label }))]) }
}
function plus(e: MouseEvent): void { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); add(r.left, r.bottom + 2) }
function menu(k: string, r: Row | null): void { if (r) { if (k === 'newcat' || k === 'newsub') startNew(r.node.id); else emit('menu', k, r.node) } else if (k === 'new') add(at.x, at.y); else if (k.startsWith('in:')) startNew(k.slice(3)) }
let at = { x: 0, y: 0 }
function blank(x: number, y: number): void { if (!props.manage) return; at = { x, y }; tree.value?.openMenu(x, y, [{ key: 'new', label: '新建分类', ...(props.readOnly ? { disabled: true, reason: '只读窗口不能改' } : {}) }]) }
function create(name: string | null): void { const u = making.value; making.value = null; if (name && u !== null) emit('create', u, name) }
/** 同一层不能重名。 */
function named(r: Row | null, name: string): string | null {
  const up = r ? r.node.parent : b.byId.value.has(making.value ?? '') ? making.value : null, s = name.trim().toLowerCase()
  return b.nodes.value.some((n) => n.kind === 'category' && n.id !== r?.node.id && (n.parent ?? null) === up && n.label.trim().toLowerCase() === s) ? `这一层已经有「${name.trim()}」了` : null
}
defineExpose({ grab: (e: PointerEvent, s: DragSrc, box: DOMRect): void => { if (writes.value) tree.value?.grab(e, s, box) }, wasDrag: (): boolean => tree.value?.wasDrag() ?? false, reveal: (id: string): void => { b.reveal(id); tree.value?.reveal(id) } })
</script>

<template>
  <div class="as-rail" data-testid="asset-rail">
    <div class="as-rail__quick" data-testid="asset-quick"><TreeView :rows="viewRows" label="看全与快捷" testid="asset-views" @open="(r) => pickView(r.key)"><template #icon="{ row }"><Icon v-if="row.icon" :name="row.icon" :size="15" class="tv-icon" /><span v-else class="as-rail__ico" aria-hidden="true" /></template></TreeView></div>
    <div class="as-rail__head">
      <strong>分类</strong>
      <span v-if="manage" class="as-rail__acts">
        <button class="trpg-icon-btn" type="button" aria-label="新建分类" title="新建分类" :disabled="readOnly" data-testid="asset-cat-new" @click="plus"><Icon name="plus" :size="15" /></button>
        <MoreMenu v-if="headMenu" label="素材库管理" :items="headMenu" testid="asset-head-menu" @select="(k: string) => emit('headMenu', k)" />
      </span>
    </div>
    <TreeTop v-model:query="b.treeFilter.value" placeholder="搜分类名…" :sort="b.treeSort.value" :all-open="b.allOpen.value" testid="asset-tree" :keep="keep" @sort="b.treeSort.value = $event" @all="b.toggleAll()" @down="tree?.focus(true)" @enter="first" />
    <div class="as-rail__tree">
      <p v-if="b.treeLoading.value && !rows.length" class="as-rail__note" role="status">读取中…</p>
      <div v-else-if="b.treeError.value" class="as-rail__note" role="alert">分类没读出来：{{ b.treeError.value }} <button class="trpg-btn trpg-btn--small" type="button" @click="b.refresh()">重试</button></div>
      <div v-else-if="searching && !rows.length" class="tv-none" data-testid="asset-tree-none"><p>没有找到「{{ b.treeFilter.value.trim() }}」</p><button class="trpg-btn trpg-btn--small" type="button" @click="b.treeFilter.value = ''">清空搜索</button></div>
      <TreeView v-else ref="tree" :rows="rows" label="分类" testid="asset-tree" :named="named" :drop="drop" :takes="takes" :draft="draft" @open="pick" @toggle="(r) => b.toggle(r.node.id, !r.open)" @menu="menu" @rename="(r, name) => emit('rename', r.node, name)" @create="create" @blank="blank">
        <template #mark="{ row }"><em v-if="row.node.legacy" class="mn-left__tag" title="以前版本的默认分类，可以改名、移动或删除">旧版分类</em></template>
      </TreeView>
    </div>
  </div>
</template>
