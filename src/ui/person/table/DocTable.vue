<script setup lang="ts">
// 人物的分组表（照搬 Tidy5e components/table-quadrone + shared/*Tables.svelte）：
//   组头（点了折叠 · 组名 · 条数 · 组头插槽（法术位）· 列名 · 最右上角 ＋ 下拉：从库添加 / 新建）→ 行（左边拖动竖线 · 首字 · 名字 · 小字 · 列格 · 行按钮 · ⋯）→ 点名字展开说明与活动。
// 列 / 行按钮 / ⋯ 菜单都按登记（spec.ts、item-menu.ts）；列放不下时整张表左右滑（名字列固定在左、行按钮固定在右，表头和每一行用同一份列模板所以对得齐；驾驶员 12-07）。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePersonStore } from '../../../stores/person'
import EntryPage from '../../libview/EntryPage.vue'
import Icon from '../../kit/Icon.vue'
import Checkbox from '../../kit/Checkbox.vue'
import GroupCheck from '../../kit/GroupCheck.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import Cell from './Cell.vue'
import { openEntry } from '../../libview/open'
import { coinName, named, signed } from '../view'
import { useRowDrag, type DragItem, type DropMark } from './use-row-drag'
import { checkContainerMove } from './bag-container'
import { COLUMNS, DETAIL_ACTIVITIES, GROW_COL, ROW_ACTIONS, columnsFor, gridOf, nameRemFor, tableRuler, type ColKey, type Domain, type RowAction } from './spec'
import { flatRows, floatPinned, pinsOf, reorderEdits, type DocGroup, type DocRow, type DocSubGroup } from './rows'
import { foldAll, isGroupFolded, isSubFolded, revealMatches as revealFoldMatches, subFoldKey, toggleFold, type FoldState } from './bag-fold'
import { canOpenLibrary, isContainer, isUnidentified } from './bag-rules'
import { bagIcon, bagIconTitle, subtitleDedup } from './bag-display'
import { containerCoinRows } from './bag-container'
import { useItemMenu } from './item-menu'
import { hasCard, kindPhrase } from '../item-card-spec'
import UseButton from '../UseButton.vue'
import PoolPips from '../PoolPips.vue'
import SourceName from '../SourceName.vue'
import ActivityRows from '../ActivityRows.vue'
import DetailBlock from '../DetailBlock.vue'
import { useItemWrites } from '../bag-actions'
import { itemRowUseState, useButtonParts } from '../use-button-text'

const props = withDefaults(defineProps<{
  domain: Domain
  groups: DocGroup[]
  /** 全部展开 / 收起（工具条给）：true = 组都展开且行说明也展开，false = 组都收起，null = 各自记。 */
  expand?: boolean | null
  /** 组头最右上角的「＋」：点开下拉「从库添加 / 新建…」（给了才显示）；createLabel = 第二项的字（新建物品 / 新建法术 / 新建特性）；addable = 哪些组有它（不给 = 都有）。 */
  creatable?: boolean
  createLabel?: string
  /** 组头 ＋ 下拉里插在「从库添加」和「新建…」中间的项（法术页的「自定义法术」）；不给 = 和原来一样两项。 */
  middleAdd?: string
  addable?: (group: DocGroup) => boolean
  /** 「从库添加」这一项出现在哪些组（不给 = 都有；效果表只有「临时」组有，库里没有单独的效果条目）。 */
  libAdd?: (group: DocGroup) => boolean
  /** 这一页的编号（置顶用，Tidy5e 按页置顶）。 */
  tab?: string
  testid?: string
  /** 选择模式：行前出现勾选框，组头有「全选本组」。 */
  selecting?: boolean
  selected?: Set<string>
  /** 不是物品的表（效果）：自己的行菜单（选了哪项交 rowMenu 事件）；某一组空着时写什么提示。 */
  rowMenu?: (row: DocRow) => Array<{ key: string; label: string; danger?: boolean; disabled?: boolean }>
  empty?: (group: DocGroup) => string
  /** 排序方式是「手动排序」：每行左边有拖动竖线（同组内换位；写官方 sort 字段）。 */
  manual?: boolean
  showSubHeaders?: boolean
  foldZeroDice?: boolean
  canUse?: (row: DocRow) => boolean
  /** 背包搜索 / 筛选有命中：自动展开命中的大类、细分类和容器外壳。 */
  revealMatches?: boolean
}>(), { expand: null, creatable: false, tab: undefined, testid: 'ps-table', manual: false, showSubHeaders: false, foldZeroDice: false, canUse: undefined, createLabel: undefined, middleAdd: undefined, addable: undefined, libAdd: undefined, rowMenu: undefined, empty: undefined, selecting: false, selected: () => new Set<string>(), revealMatches: false })
const emit = defineEmits<{ rowMenu: [row: DocRow, key: string]; add: [group: DocGroup, how: 'lib' | 'new']; middle: [group: DocGroup]; section: [row: DocRow]; pick: [id: string]; pickGroup: [group: DocGroup]; pickIds: [ids: string[]]; renameSection: [name: string]; removeSection: [name: string]; quickRoll: [row: DocRow, kind: 'hit' | 'save' | 'damage']; use: [row: DocRow, activityId?: string]; put: [row: DocRow]; deposit: [row: DocRow]; withdraw: [row: DocRow] }>()
const person = usePersonStore()
const menu = useItemMenu()
const writes = useItemWrites()
const ro = computed(() => person.readOnly)

/** 左右滑：边上有没有被藏起来的列（给固定列加一道阴影当提示）。 */
const scroller = ref<HTMLElement | null>(null)
const edge = ref({ left: false, right: false })
const measure = (): void => {
  const el = scroller.value
  if (!el) return
  edge.value = { left: el.scrollLeft > 1, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 }
}
let obs: ResizeObserver | null = null
onMounted(() => { if (!scroller.value) return; obs = new ResizeObserver(measure); obs.observe(scroller.value); if (scroller.value.firstElementChild) obs.observe(scroller.value.firstElementChild); measure() })
onBeforeUnmount(() => obs?.disconnect())

const fold = ref<FoldState>({ groups: new Set(), subs: new Set(), boxes: new Set() })
const opened = ref(new Set<string>())
/** 背包：能不能展开只看是不是容器（空的也能打开）；别的页照旧只看有没有子行。 */
const hasBox = (r: DocRow): boolean => props.domain === 'inventory' ? isContainer(r.item) : r.children.length > 0
/** 容器钱币条：按官方币种顺序列出容器里真有的钱（只读字段，不换算）。 */
const coinKeys = computed(() => Object.keys(((person.sheet?.view?.parts?.inventory?.currency ?? person.sheet?.system?.currency ?? {}) as Record<string, unknown>)))
const boxCoins = (r: DocRow): Array<{ key: string; value: number }> => containerCoinRows(r.item, coinKeys.value)
// 全部展开 / 收起：连容器里面（包括套娃的容器）和细分类一起，不只顶层这一排
watch(() => props.expand, (v) => {
  const every = props.groups.flatMap((g) => flatRows(g.rows))
  if (v === true) {
    const base = foldAll(props.groups, true)
    fold.value = { ...base, boxes: new Set(every.filter(hasBox).map((r) => r.id)) }
    opened.value = new Set(every.map((r) => r.id))
  }
  if (v === false) { fold.value = foldAll(props.groups, false); opened.value = new Set() }
})
// 筛选 / 搜索命中：所在的大类、细分类和容器自动展开（留外壳）
watch([() => props.revealMatches, () => props.groups], ([reveal, gs]) => {
  if (reveal) fold.value = revealFoldMatches(gs, fold.value)
})
// 按容器分组：最外层容器一开始就打开（组头已经是它了，不用再点一次）；用户自己收起的不再动
const shownBoxes = new Set<string>()
watch(() => props.groups.filter((g) => g.columnsFromTree).map((g) => g.rows[0]!.id), (ids) => {
  const fresh = ids.filter((id) => !shownBoxes.has(id))
  if (!fresh.length) return
  fresh.forEach((id) => shownBoxes.add(id))
  fold.value = { ...fold.value, boxes: new Set([...fold.value.boxes, ...fresh]) }
}, { immediate: true })
const toggleGroup = (key: string): void => { fold.value = toggleFold(fold.value, 'groups', key) }
/** 法术页组头圆点：写来源物品的.system.uses.spent（一条撤销，提示“火焰法杖 剩余次数 2”）。 */
function setSourceUses(grp: DocGroup, next: number): void {
  const src = grp.source
  if (!src?.uses) return
  void writes.uses(src.name, src.itemId, next, src.uses.max)
}
const toggleBox = (key: string): void => { fold.value = toggleFold(fold.value, 'boxes', key) }
const toggleSub = (key: string): void => { fold.value = toggleFold(fold.value, 'subs', key) }
const toggle = (set: Set<string>, key: string): Set<string> => { const n = new Set(set); if (n.has(key)) n.delete(key); else n.add(key); return n }

/** 行按钮（每行 ⋯ 前面的小按钮）：照 row-actions 登记，只放这件物品适用的。 */
const acts = computed(() => ROW_ACTIONS[props.domain])
const npc = computed(() => person.sheet?.view?.base?.isNPC === true)
const shown = (r: DocRow, a: string): boolean => {
  const s = r.item?.system ?? {}
  if (a === 'use') return !!props.canUse?.(r)
  if (a === 'favorite') return !npc.value
  if (a === 'expand' || a === 'toggle') return true
  if (a === 'equip') return 'equipped' in s
  if (a === 'attune') return !!s.attunement && !isUnidentified(r.item)
  if (a === 'prepare') return !!r.ctx?.preparation?.applicable
  return false
}
/** 置顶：置顶的行在本组里排最前（驾驶员 12-08：置顶 = 这个分类下的第一个，不在页头另摆一排标签）。 */
const pins = computed(() => new Set(props.tab && person.sheet ? pinsOf(person.sheet, props.tab) : []))
const view = computed(() => floatPinned(props.groups, pins.value))
/** 手动排序：本组（或细分类这一小组）里能拖的行 = 顶层、没置顶的（置顶的永远在最前、只在小组内靠前）。
 *  拖 / 键盘移 = 和相邻行换位（按 reorderEdits 的规则取号，一次写完一条撤销）。 */
function scopeRows(scope: string): DocRow[] {
  const cut = scope.indexOf('::')
  if (cut < 0) return view.value.find((g) => g.key === scope)?.rows ?? []
  const g = view.value.find((x) => x.key === scope.slice(0, cut))
  return g?.subgroups?.find((s) => s.key === scope.slice(cut + 2))?.rows ?? []
}
const draggable = (scope: string): DocRow[] => scopeRows(scope).filter((r) => !pins.value.has(r.id))
/** 背包：拖动竖线在任意排序下都在（换容器）；选择模式不能拖。别的页照旧只在手动排序的顶层行。 */
const canDrag = (r: DocRow, depth: number, scope: string): boolean => props.domain === 'inventory'
  ? !props.selecting
  : props.manual && !depth && !props.selecting && !pins.value.has(r.id) && scopeRows(scope).some((x) => x.id === r.id)
type LooseItem = { id?: unknown; name?: unknown; system?: { container?: unknown } }
const rawItems = (): LooseItem[] => (person.sheet?.items ?? []) as LooseItem[]
const findRowIn = (rows: DocRow[], id: string): DocRow | undefined => {
  for (const r of rows) {
    if (r.id === id) return r
    const hit = findRowIn(r.children, id)
    if (hit) return hit
  }
  return undefined
}
const layerOf = (scope: string, parent: string | null): string => `${scope}|${parent ?? ''}`
const parseLayer = (layer: string): { scope: string; parent: string | null } => {
  const cut = layer.lastIndexOf('|')
  return cut < 0 ? { scope: layer, parent: null } : { scope: layer.slice(0, cut), parent: layer.slice(cut + 1) || null }
}
/** 同一层（同一个组 / 细分类小组、同一个父容器）里能换顺序的行：不含置顶。 */
function draggableLayer(scope: string, parent: string | null): DocRow[] {
  const rows = parent ? (findRowIn(scopeRows(scope), parent)?.children ?? []) : scopeRows(scope)
  return rows.filter((r) => !pins.value.has(r.id))
}
function reorderRows(rows: DocRow[], from: number, to: number): void {
  const edits = reorderEdits(rows.map((x) => ({ id: x.id, sort: Number(x.item?.sort ?? 0) })), from, to)
  if (edits.length) void person.edit(`调整了${rows[from]!.name}的位置`, edits.map((e) => ({ kind: 'item' as const, itemId: e.id, path: 'sort', value: e.sort })))
}
function reorder(scope: string, from: number, to: number): void { reorderRows(draggable(scope), from, to) }
function reorderLayer(layer: string, from: number, to: number): void {
  const { scope, parent } = parseLayer(layer)
  reorderRows(draggableLayer(scope, parent), from, to)
}
const draggingName = ref('')
const dragger = useRowDrag(
  (scope, from, to) => { if (!ro.value) reorder(scope, from, to) },
  (drop, itemId) => { if (!ro.value && drop) onInventoryDrop(drop, itemId) },
)
function onInventoryDrop(drop: DropMark, itemId: string): void {
  if (ro.value || !drop) return
  if (drop.kind === 'reorder') { reorderLayer(drop.scope, drop.from, drop.to); return }
  const items = rawItems()
  const item = items.find((i) => String(i.id) === itemId)
  if (!item) return
  const name = draggingName.value || String(item.name ?? '')
  if (drop.kind === 'container') {
    if (drop.forbidden) return
    // 已在同一个容器里就不写；从里层拿出来放进外层容器是允许的
    if (String(item.system?.container ?? '') === drop.containerId) return
    const why = checkContainerMove(items, itemId, drop.containerId)
    if (why === 'self' || why === 'descendant' || why === 'missing' || why === 'not-container') return
    void person.edit(`把${name}放进「${drop.name}」`, [{ kind: 'item' as const, itemId, path: 'system.container', value: drop.containerId }])
    return
  }
  if (drop.kind === 'takeout') {
    if (!String(item.system?.container ?? '').trim()) return
    void person.edit(`把${name}从容器拿出`, [{ kind: 'item' as const, itemId, path: 'system.container', value: null }])
  }
}
const dragHint = computed<{ kind: 'ok' | 'forbidden' | 'out'; text: string } | null>(() => {
  const d = dragger.drag.value?.drop
  if (!d) return null
  if (d.kind === 'container') return { kind: d.forbidden ? 'forbidden' : 'ok', text: d.forbidden ? `不能放进「${d.name}」` : `放入「${d.name}」` }
  if (d.kind === 'takeout') return { kind: 'out', text: '从容器取出' }
  return null
})
const dragIndex = (scope: string, r: DocRow): number => draggable(scope).findIndex((x) => x.id === r.id)
/** 拖动时这一行的状态：被拖的 / 落点前 / 落点后（落点 = 挪完后它会在的位置，其他行补位）。 */
function dragMark(scope: string, r: DocRow): 'moving' | 'before' | 'after' | undefined {
  const d = dragger.drag.value
  if (!d || d.group !== scope) return undefined
  const i = dragIndex(scope, r)
  if (i === d.from) return 'moving'
  const rest = draggable(scope).filter((_, k) => k !== d.from)
  const at = rest.findIndex((x) => x.id === r.id)
  return at === d.to ? 'before' : d.to === rest.length && at === rest.length - 1 ? 'after' : undefined
}
function invDragMark(r: DocRow): 'moving' | 'before' | 'after' | undefined {
  const d = dragger.drag.value
  if (!d) return undefined
  if (d.itemId === r.id) return 'moving'
  const drop = d.drop
  if (drop?.kind === 'reorder' && drop.rowId === r.id) return drop.side
  return undefined
}
function dropMark(r: DocRow): 'ok' | 'forbidden' | undefined {
  const d = dragger.drag.value?.drop
  return d?.kind === 'container' && d.containerId === r.id ? (d.forbidden ? 'forbidden' : 'ok') : undefined
}
function startDrag(e: PointerEvent, r: DocRow & { scope: string; parent: string | null }): void {
  if (props.domain !== 'inventory') { dragger.start(e, r.scope, dragIndex(r.scope, r)); return }
  const layer = layerOf(r.scope, r.parent)
  const rows = draggableLayer(r.scope, r.parent)
  const from = rows.findIndex((x) => x.id === r.id)
  const pinned = pins.value.has(r.id)
  const items = rawItems()
  const spec: DragItem = {
    id: r.id, containerId: r.parent, pinned,
    reorder: props.manual && !pinned && from >= 0 ? { scope: layer, ids: rows.map((x) => x.id), from } : null,
    forbidden: (targetId) => checkContainerMove(items, r.id, targetId) === 'descendant',
  }
  draggingName.value = r.name
  dragger.start(e, layer, from < 0 ? 0 : from, spec)
}
/** 键盘：竖线上按 ↑ ↓ 挪一位（和拖动同一个写法）；置顶不能排，容器移动走 ⋯ 菜单 / 展开区按钮。 */
function gripKey(e: KeyboardEvent, scope: string, r: DocRow, parent: string | null): void {
  const dir = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
  if (!dir || ro.value) return
  if (props.domain === 'inventory') {
    if (pins.value.has(r.id)) return
    const rows = draggableLayer(scope, parent)
    const i = rows.findIndex((x) => x.id === r.id)
    if (i < 0 || i + dir < 0 || i + dir >= rows.length) return
    e.preventDefault(); reorderLayer(layerOf(scope, parent), i, i + dir); return
  }
  const i = dragIndex(scope, r)
  if (i + dir < 0 || i + dir >= draggable(scope).length) return
  e.preventDefault(); reorder(scope, i, i + dir)
}
/** 能准备的法术现在没准备（不能准备的天生施法等 applicable 是 false，不变淡）：这一行整体调浅。 */
const unprepared = (r: DocRow): boolean => !!r.ctx?.preparation?.applicable && !r.ctx.preparation.cls

/** 这一组实际占位的行按钮：菜单一定有，其他按钮至少一行用得上才占位（表头、每一行、收列的宽度账用同一份）。 */
const actsFor = (g: DocGroup): RowAction[] => acts.value.filter((a) => a === 'menu' || g.rows.some((r) => shown(r, a) || r.children.some((c) => shown(c, a))))
// 容器里的东西用自己的一组列（Tidy5e containerContents 分区：价格 · 数量 · 重量），不跟着「容器」组只有容量一列
// 背包：组里的栏按组里装的是哪几类东西算（useTable 在筛选前挂好），别的页仍按登记的大类。
const cols = (g: DocGroup, depth = 0): ColKey[] => (depth ? columnsFor(props.domain, 'contents') : (props.domain === 'inventory' && g.columns ? g.columns : columnsFor(props.domain, g.type)))
const mixedBlank = (g: DocGroup): boolean => props.domain === 'inventory' && !!g.mixed
const nameCapacity = (r: DocRow, g: DocGroup): boolean => props.domain === 'inventory' && String(r.type ?? '') === 'container' && !cols(g, 0).includes('capacity')
/** 行上的 [用]/[施] 按钮：取这件物品能用没隐藏的动作算花费、够不够、恢复说明（§5.2）。 */
const rowUse = (r: DocRow) => itemRowUseState(r.item, r.ctx)
/** 整张表里最宽的那颗 [用]/[施] 带几个价格：没有价格 1.1，一个约 2.7，两个约 4（§5.2 宽度）。 */
const useExtraRem = computed(() => {
  let max = 0
  for (const grp of props.groups) {
    for (const r of flatRows(grp.rows)) {
      const st = rowUse(r)
      const parts = useButtonParts({ verb: '施', costs: st.costs, hidePrice: !st.showPrice })
      const n = parts.named ? 1 : parts.prices.length
      if (n) max = Math.max(max, n)
    }
  }
  return max >= 2 ? 4 : max === 1 ? 2.7 : 1.1
})
/** 行按钮一栏的宽度（rem）：表头那一格和每一行的按钮同一个数；有 [用]/[施] 时按整张表最宽的按钮留（表头和行共用一个数）。 */
const actsRem = (g: DocGroup): number => {
  const list = actsFor(g)
  return (list.length - 1) * 1.9 + 2.5 + (list.includes('use') ? useExtraRem.value : 0)
}
/** 组头里的法术位圆点（Tidy5e 组头 SpellSlotTracker）占的宽度，加给名字列。 */
const extraRem = (g: DocGroup): number => (g.usesSlots ? g.pips.length * 1.15 + 6 : 0) + (props.manual || props.domain === 'inventory' ? 1.5 : 0)
/** 这一组（depth 0 是组头和普通行，1 是容器里的东西）的列模板：表头和行共用，名字列宽度在整张表的尺子上（sheetStyle）。 */
const grid = (g: DocGroup, depth = 0) => gridOf(cols(g, depth), actsRem(g), depth ? undefined : GROW_COL[props.domain])
const gridStyle = (g: DocGroup, depth = 0): Record<string, string> => ({ gridTemplateColumns: grid(g, depth).template })
/** 整张表一把尺子：所有组、所有层的名字列一样宽，一起左右滑（驾驶员 12-07：各分类名字列不能一个宽一个窄）。 */
const sheetStyle = computed(() => ({
  ...tableRuler(props.groups.flatMap((g) => [
    { fixedRem: grid(g).fixedRem, extraRem: extraRem(g) },
    ...(g.rows.some((r) => r.children.length) ? [{ fixedRem: grid(g, 1).fixedRem, extraRem: 0 }] : []),
  ]), GROW_COL[props.domain] ? nameRemFor(Math.max(0, ...props.groups.flatMap((g) => flatRows(g.rows)).map((r) => nameUnits(r.name)))) : undefined, props.domain === 'inventory' ? 2 : 0),
}))
/** 名字的宽度（按汉字算：汉字 1，其余字符约半个）；名字列宽按本表最长的一个定。 */
const nameUnits = (name: string): number => [...name].reduce((n, c) => n + (/[\u2e80-\u9fff\uff00-\uffef]/.test(c) ? 1 : 0.55), 0)
interface EntryRow { kind: 'row'; key: string; r: DocRow & { depth: number; indent: number; head: boolean; subStart: boolean; scope: string; parent: string | null } }
interface EntryBox { kind: 'box'; key: string; box: 'head' | 'empty' | 'foot'; row: DocRow; indent: number }
interface EntrySub { kind: 'sub'; key: string; sub: DocSubGroup; collapsed: boolean; ids: string[] }
type Entry = EntryRow | EntrySub | EntryBox
const boxInset = (indent: number): Record<string, string> => ({ paddingLeft: `calc(var(--sp-3) + ${(indent + 1) * 1.25}rem)` })
/** 名字下小字去重（§7 规则 4）：按行所在组、细分类 / 行动页小标题、以及本页有的时间 / 成分 / 恢复栏文字去掉重复。 */
function rowSubtitle(r: DocRow, g: DocGroup, depth: number, subLabel?: string): string {
  const colsHere = cols(g, depth)
  const labels = (r.labels ?? {}) as Record<string, unknown>
  const ctx = (r.ctx ?? {}) as Record<string, unknown>
  const origins: string[] = []
  if (g.source?.name) origins.push(g.source.name)
  if (r.subHeader) origins.push(...String(r.subHeader).split(/[•·]/).map((x) => x.trim()).filter(Boolean))
  const time = colsHere.includes('time') ? String(labels.activation ?? '') : ''
  const comp = labels.components as { vsm?: unknown; all?: Array<{ abbr?: unknown }> } | undefined
  const components = colsHere.includes('components')
    ? String(comp?.vsm ?? (Array.isArray(comp?.all) ? comp.all.map((x) => String(x?.abbr ?? '')).join('、') : ''))
    : ''
  const rec = ctx.recovery
  const recovery = colsHere.includes('recovery')
    ? (Array.isArray(rec) && rec.length ? rec.map(String).join('、') : String(labels.recovery ?? ''))
    : ''
  return subtitleDedup(r.subtitle, { group: g.label, ...(subLabel ? { sub: subLabel } : {}), origins, time, components, recovery })
}
const entriesOf = (g: DocGroup): Entry[] => {
  const out: Entry[] = []
  let lastSub = ''
  const walk = (rs: DocRow[], depth: number, indent: number, scope: string, parent: string | null): void => {
    rs.forEach((r, i) => {
      const sub = !depth && props.showSubHeaders && r.subHeader ? r.subHeader : ''
      const subStart = !!sub && sub !== lastSub
      if (!depth) lastSub = sub
      out.push({ kind: 'row', key: `${scope}:${r.id}:${depth}:${i}`, r: { ...r, depth, indent, head: depth > 0 && i === 0, subStart, scope, parent } })
      if (props.domain === 'inventory') {
        if (isContainer(r.item) && fold.value.boxes.has(r.id)) {
          out.push({ kind: 'box', key: `${scope}:box:${r.id}:${depth}:head`, box: 'head', row: r, indent })
          if (!r.children.length) out.push({ kind: 'box', key: `${scope}:box:${r.id}:${depth}:empty`, box: 'empty', row: r, indent })
          if (r.children.length) walk(r.children, depth + 1, indent + 1, scope, r.id)
          out.push({ kind: 'box', key: `${scope}:box:${r.id}:${depth}:foot`, box: 'foot', row: r, indent })
        }
      } else if (r.children.length && fold.value.boxes.has(r.id)) {
        walk(r.children, depth + 1, indent + 1, scope, r.id)
      }
    })
  }
  if (g.subgroups?.length) {
    for (const sub of g.subgroups) {
      const sk = subFoldKey(g.key, sub.key)
      const collapsed = isSubFolded(fold.value, sk)
      out.push({ kind: 'sub', key: `sub:${sk}`, sub, collapsed, ids: flatRows(sub.rows).map((r) => r.id) })
      if (!collapsed) {
        const scope = `${g.key}::${sub.key}`
        walk(sub.rows.map((r) => ({ ...r, subtitle: rowSubtitle(r, g, 0, sub.label) })), 0, 0, scope, null) // 不缩进：和「按类型」同一个位置
      }
    }
  } else {
    walk(g.rows.map((r) => ({ ...r, subtitle: rowSubtitle(r, g, 0) })), 0, 0, g.key, null)
  }
  return out
}
function onMenu(r: DocRow, key: string): void {
  if (props.rowMenu) { emit('rowMenu', r, key); return }
  if (key === 'lib') { if (canOpenLibrary(r.item, !!r.ref)) openEntry(r.ref as never, r.name); return }
  if (key === 'section') { emit('section', r); return }
  menu.run(r, key)
}
const plain = (html: unknown): string => String(html ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()
interface DetailActivityItem { id?: string; name: string; labels?: Record<string, string>; hidden?: boolean; canUse?: boolean }
const detailActivities = (r: DocRow): DetailActivityItem[] => {
  if (Array.isArray(r.ctx?.allActivities) && r.ctx.allActivities.length) {
    return (r.ctx.allActivities as DetailActivityItem[]).filter((a) => !a.hidden)
  }
  return Array.isArray(r.ctx?.activities) ? (r.ctx.activities as DetailActivityItem[]) : []
}
/** 展开区顺序（§7.5）：这一件 → 动作栏 → 资料原文 → 底部按钮；未鉴定的不显示动作。 */
const showActions = (r: DocRow): boolean => DETAIL_ACTIVITIES[props.domain] && !isUnidentified(r.item) && detailActivities(r).length > 0
/** 展开最上面的「这一件」：人物手里这一件现在的数值（取这件物品自己的字段，改过就跟着变；库原文在下面）。 */
function facts(r: DocRow): string[] {
  const s = r.item?.system ?? {}
  if (!('quantity' in s)) return []
  const concealed = isUnidentified(r.item)
  const out = [`数量 ${s.quantity ?? 1}`]
  const w = Number(r.ctx?.totalWeight)
  if (Number.isFinite(w) && w) out.push(`重量 ${Math.round(w * 100) / 100} ${named(person.glossary, 'weightUnits', s.weight?.units)}`.trim())
  if (!concealed && s.price && Number(s.price.value)) out.push(`价格 ${s.price.value} ${coinName(person.glossary, s.price.denomination)}`)
  if (!concealed && Number(s.magicalBonus)) out.push(`魔法加值 ${signed(Number(s.magicalBonus))}`)
  if (s.equipped) out.push('已装备')
  if (!concealed) {
    if (s.attuned) out.push('已同调')
    else if (s.attunement) out.push('需要同调')
  }
  return out
}
/** 未鉴定物品展开时只看它自己的未鉴定说明，不看原文。 */
function concealedDescription(r: DocRow): string {
  return plain(r.item?.system?.unidentified?.description?.value) || '鉴定后才能查看说明。'
}
</script>

<template>
  <div class="dt dt-tbl" :data-testid="testid">
    <p v-if="dragHint" class="dt-drag-hint" :data-kind="dragHint.kind" :style="{ left: `${dragger.at.value.x}px`, top: `${dragger.at.value.y}px` }" data-testid="ps-drag-hint" role="status">{{ dragHint.text }}</p>
    <div ref="scroller" class="dt-frame" role="region" aria-label="表格，列多放不下时可以左右滑动" tabindex="0" :data-more-left="edge.left || undefined" :data-more-right="edge.right || undefined" @scroll.passive="measure">
    <div class="dt-sheet" :style="sheetStyle">
    <section v-for="grp in view" :key="grp.key" class="dt-grp" :data-collapsed="isGroupFolded(fold, grp.key) || undefined" :data-testid="`${testid}-${grp.key}`">
      <header class="dt-head" :data-source="grp.source ? '1' : undefined" :style="gridStyle(grp)">
        <div class="dt-who dt-who--head">
        <GroupCheck v-if="selecting" class="dt-pick dt-pick--head" :selected="grp.rows.filter((r) => selected.has(r.id)).length" :total="grp.rows.length" :label="grp.label" data-testid="ps-group-pick" @change="emit('pickGroup', grp)" />
        <template v-if="grp.source">
          <button class="dt-fold dt-fold--count" type="button" :aria-expanded="!isGroupFolded(fold, grp.key)" :aria-label="`${isGroupFolded(fold, grp.key) ? '展开' : '收起'}${grp.label}`" @click="toggleGroup(grp.key)">
            <Icon name="caret-right" :size="12" /><small>{{ grp.rows.length }}</small>
          </button>
          <SourceName :source="grp.source" />
          <PoolPips
            v-if="grp.source.uses" class="dt-source-pips" :value="grp.source.uses.value" :max="grp.source.uses.max"
            :name="grp.source.name" :limit="10" :readonly="ro" @set="(v: number) => setSourceUses(grp, v)" />
        </template>
        <button v-else class="dt-fold" type="button" :aria-expanded="!isGroupFolded(fold, grp.key)" :aria-label="`${isGroupFolded(fold, grp.key) ? '展开' : '收起'}${grp.label}`" @click="toggleGroup(grp.key)">
          <Icon name="caret-right" :size="12" /><b>{{ grp.label }}</b><small>{{ grp.rows.length }}</small>
        </button>
        <MoreMenu v-if="grp.custom" :label="`分组「${grp.label}」`" :items="[{ key: 'rename', label: '改名', disabled: ro }, { key: 'remove', label: '删除分组（里面的东西放回默认分组）', danger: true, disabled: ro }]" @select="(k: string) => (k === 'rename' ? emit('renameSection', grp.label) : emit('removeSection', grp.label))" />
        <slot name="group" :group="grp" />
        </div>
        <span class="dt-cols">
          <span v-for="k in cols(grp)" :key="k" aria-hidden="true">{{ COLUMNS[k].label }}</span>
          <span class="dt-acts-col">
            <MoreMenu v-if="creatable && (!addable || addable(grp))" icon="plus" :label="`在「${grp.label}」里添加`" testid="ps-group-add" :items="[...(!libAdd || libAdd(grp) ? [{ key: 'lib', label: '从库添加', disabled: ro }] : []), ...(middleAdd ? [{ key: 'middle', label: middleAdd, disabled: ro }] : []), { key: 'new', label: createLabel ?? '新建', disabled: ro }]" @select="(k: string) => (k === 'middle' ? emit('middle', grp) : emit('add', grp, k === 'lib' ? 'lib' : 'new'))" />
          </span>
        </span>
      </header>
      <p v-if="!isGroupFolded(fold, grp.key) && grp.custom && !grp.rows.length" class="ps-drawer-note dt-empty" data-testid="ps-group-empty">这个分组还是空的。点「选择」勾上东西，再点「移到分组…」放进来。</p>
      <p v-if="!isGroupFolded(fold, grp.key) && !grp.rows.length && empty && empty(grp)" class="ps-drawer-note dt-empty" data-testid="ps-group-hint">{{ empty(grp) }}</p>
      <ul v-if="!isGroupFolded(fold, grp.key)" class="dt-rows">
        <template v-for="e in entriesOf(grp)" :key="e.key">
        <template v-if="e.kind === 'sub'">
        <li class="dt-subgroup-row" data-testid="ps-subgroup" :data-collapsed="e.collapsed || undefined">
          <div class="dt-subgroup-main">
            <GroupCheck v-if="selecting" class="dt-pick" :selected="e.ids.filter((x) => selected.has(x)).length" :total="e.ids.length" :label="e.sub.label" data-testid="ps-subgroup-pick" @change="emit('pickIds', e.ids)" />
            <button class="dt-subgroup-fold" type="button" :aria-expanded="!e.collapsed" :aria-label="`${e.collapsed ? '展开' : '收起'}${e.sub.label}`" data-testid="ps-subgroup-fold" @click="toggleSub(subFoldKey(grp.key, e.sub.key))"><Icon name="caret-right" :size="10" /><b>{{ e.sub.label }}</b><small>{{ e.sub.rows.length }}</small><i aria-hidden="true" /></button>
          </div>
        </li>
        </template>
        <template v-else-if="e.kind === 'box'">
        <li v-if="e.box === 'head'" class="dt-box-line dt-box-coins" :style="boxInset(e.indent)" :data-box-for="e.row.id" data-box-kind="coins" data-testid="ps-box-coins">
          <span class="dt-box-coin-label">钱币</span>
          <span v-if="boxCoins(e.row).length" class="dt-box-coin-list"><span v-for="c in boxCoins(e.row)" :key="c.key">{{ c.value }} {{ coinName(person.glossary, c.key) }}</span></span>
          <span v-else>0</span>
          <span class="dt-box-gap" />
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-box-deposit" @click.stop="emit('deposit', e.row)">存入</button>
          <button v-if="boxCoins(e.row).length" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-box-withdraw" @click.stop="emit('withdraw', e.row)">取出</button>
        </li>
        <li v-else-if="e.box === 'empty'" class="dt-box-line dt-box-empty" :style="boxInset(e.indent)" :data-box-for="e.row.id" data-box-kind="empty" data-testid="ps-box-empty"><span class="ps-drawer-note">里面还没有物品</span></li>
        <li v-else class="dt-box-line dt-box-foot" :style="boxInset(e.indent)" :data-box-for="e.row.id" data-box-kind="foot" data-testid="ps-box-foot">
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-box-put" @click.stop="emit('put', e.row)"><Icon name="plus" :size="13" />放入现有物品</button>
        </li>
        </template>
        <template v-else>
        <li v-if="e.r.subStart" class="dt-subgrp" data-testid="ps-subgrp"><span class="dt-subgrp__label">{{ e.r.subHeader }}</span></li>
        <li v-if="e.r.head" class="dt-subhead" aria-hidden="true" :style="gridStyle(grp, e.r.depth)">
          <span class="dt-subhead-name dt-who" :style="{ paddingLeft: `${e.r.indent * 1.25}rem` }">里面的东西</span>
          <span class="dt-cols"><span v-for="k in cols(grp, e.r.depth)" :key="k">{{ COLUMNS[k].label }}</span><span class="dt-acts-col" /></span>
        </li>
        <li class="dt-row" :data-open="opened.has(e.r.id) || undefined" :data-depth="e.r.indent || undefined" :data-level="e.r.depth" :data-unprepared="unprepared(e.r) || undefined" :data-pinned="(!e.r.depth && pins.has(e.r.id)) ? '1' : undefined" :data-drag-row="canDrag(e.r, e.r.depth, e.r.scope) || undefined" :data-drag="domain === 'inventory' ? invDragMark(e.r) : dragMark(e.r.scope, e.r)" :data-drop="dropMark(e.r)" :data-parent="e.r.parent || undefined" :data-layer="layerOf(e.r.scope, e.r.parent)" :data-container="domain === 'inventory' && isContainer(e.r.item) ? '1' : undefined" :data-name="e.r.name" data-testid="ps-row" :data-id="e.r.id">
          <div class="dt-main" :style="gridStyle(grp, e.r.depth)">
            <div class="dt-who">
            <span v-if="canDrag(e.r, e.r.depth, e.r.scope)" class="dt-grip" role="button" tabindex="0" :aria-label="domain === 'inventory' ? `拖动「${e.r.name}」换位置或放进容器（也可以按上下键）` : `拖动调整「${e.r.name}」的位置（也可以按上下键）`" :title="domain === 'inventory' ? '按住拖到别处或容器上；按上下键换位置' : '按住上下拖，换位置'" data-testid="ps-row-grip" @pointerdown="!ro && startDrag($event, e.r)" @pointermove="dragger.move" @pointerup="dragger.end($event, true)" @pointercancel="dragger.end($event, false)" @keydown="dragger.drag.value ? ($event.key === 'Escape' && dragger.cancel()) : gripKey($event, e.r.scope, e.r, e.r.parent)"><i /></span>
            <span v-else-if="selecting ? false : domain === 'inventory' ? !e.r.depth : (manual && !e.r.depth)" class="dt-grip dt-grip--none" aria-hidden="true" />
            <Checkbox v-if="selecting" class="dt-pick" :model-value="selected.has(e.r.id)" :label="`选中${e.r.name}`" data-testid="ps-row-pick" @update:model-value="emit('pick', e.r.id)" />
            <span v-if="e.r.indent" class="dt-indent" :style="{ width: `${e.r.indent * 1.25}rem` }" aria-hidden="true"><Icon name="arrow-elbow-down-right" :size="12" /></span>
            <button v-if="hasBox(e.r)" class="dt-box" type="button" :aria-expanded="fold.boxes.has(e.r.id)" :aria-label="`${fold.boxes.has(e.r.id) ? '收起' : '展开'}${e.r.name}里的东西`" :data-testid="domain === 'inventory' ? 'ps-box-toggle' : undefined" @click="toggleBox(e.r.id)"><Icon name="caret-right" :size="12" /></button>
            <span v-else-if="domain === 'inventory'" class="dt-initial" :title="bagIconTitle(e.r.item)" data-testid="ps-row-icon"><Icon :name="bagIcon(e.r.item)" :size="15" /></span>
            <span v-else class="dt-initial" aria-hidden="true">{{ e.r.name.slice(0, 1) }}</span>
            <Icon v-if="!e.r.depth && pins.has(e.r.id)" name="push-pin-fill" :size="12" class="dt-pin" data-testid="ps-row-pinned" aria-label="已置顶" />
            <div class="dt-name">
              <span class="dt-name-line">
                <button v-if="canOpenLibrary(e.r.item, !!e.r.ref)" class="dt-title dt-title--link" type="button" :title="`查看「${e.r.name}」的库资料`" data-testid="ps-open-lib" @click="onMenu(e.r, 'lib')">{{ e.r.name }}<small v-if="Number(e.r.item?.system?.quantity) > 1" class="dt-qty">×{{ e.r.item.system.quantity }}</small></button>
                <span v-else class="dt-title dt-title--text" :title="e.r.name">{{ e.r.name }}<small v-if="Number(e.r.item?.system?.quantity) > 1" class="dt-qty">×{{ e.r.item.system.quantity }}</small></span>
                <span v-if="e.r.origin && !grp.source" class="dt-origin-tag" :title="e.r.origin.label" data-testid="ps-spell-origin">{{ e.r.origin.label }}</span>
              </span>
              <small v-if="e.r.subtitle">{{ e.r.subtitle }}</small>
              <span v-if="nameCapacity(e.r, grp)" class="dt-name-cap" data-testid="ps-name-cap"><Cell col="capacity" :row="e.r" :domain="domain" @quick-roll="emit('quickRoll', e.r, $event)" /></span>
            </div>
            </div>
            <span v-for="k in cols(grp, e.r.depth)" :key="k" class="dt-cell" :data-col="k"><Cell :col="k" :row="e.r" :domain="domain" :fold-zero-dice="foldZeroDice" :blank-empty="mixedBlank(grp)" :has-recovery-col="cols(grp, e.r.depth).includes('recovery')" @quick-roll="emit('quickRoll', e.r, $event)" /></span>
            <span class="dt-acts">
              <template v-for="a in actsFor(grp)" :key="a">
                <template v-if="a !== 'menu' && shown(e.r, a)">
                  <UseButton v-if="a === 'use'" :verb="e.r.type === 'spell' ? '施' : '用'" :name="e.r.name" :costs="rowUse(e.r).costs" :hide-price="!rowUse(e.r).showPrice" :recovery="rowUse(e.r).recovery" :show-own-one="rowUse(e.r).showOwnOne" :disabled="ro" testid="ps-row-use" @click="emit('use', e.r)" />
                  <button v-else-if="a === 'favorite'" class="dt-act" type="button" :data-on="menu.isFav(e.r) || undefined" :aria-pressed="menu.isFav(e.r)" :aria-label="menu.isFav(e.r) ? `取消收藏${e.r.name}` : `收藏${e.r.name}`" :title="menu.isFav(e.r) ? '已收藏到侧栏（点了取消）' : '收藏到侧栏'" :disabled="ro" data-testid="ps-row-fav" @click="menu.run(e.r, 'fav')"><Icon :name="menu.isFav(e.r) ? 'star-fill' : 'star'" :size="15" /></button>
                  <button v-else-if="a === 'expand'" class="dt-act" type="button" :data-on="opened.has(e.r.id) || undefined" :aria-expanded="opened.has(e.r.id)" :aria-label="`${opened.has(e.r.id) ? '收起' : '展开'}${e.r.name}的资料`" :title="opened.has(e.r.id) ? '收起资料' : '展开资料'" data-testid="ps-row-expand" @click="opened = toggle(opened, e.r.id)"><Icon name="book-open" :size="15" /></button>
                  <button v-else-if="a === 'equip'" class="dt-act" type="button" :data-on="e.r.item.system.equipped || undefined" :aria-pressed="!!e.r.item.system.equipped" :aria-label="e.r.item.system.equipped ? `卸下${e.r.name}` : `装备${e.r.name}`" :title="e.r.item.system.equipped ? '已装备（点了卸下）' : '未装备（点了装备）'" :disabled="ro" @click="menu.run(e.r, 'equip')"><Icon name="hand-fist" :size="15" /></button>
                  <button v-else-if="a === 'attune'" class="dt-act" type="button" data-testid="ps-row-attune" :data-on="e.r.item.system.attuned || undefined" :aria-pressed="!!e.r.item.system.attuned" :aria-label="e.r.item.system.attuned ? `取消同调${e.r.name}` : `同调${e.r.name}`" :title="e.r.item.system.attuned ? '已同调（点了取消）' : '需要同调（点了同调）'" :disabled="ro" @click="menu.run(e.r, 'attune')"><Icon name="sun" :size="15" /></button>
                  <button v-else-if="a === 'prepare'" class="dt-act" type="button" :data-on="e.r.ctx.preparation.cls === 'active' || undefined" :aria-pressed="e.r.ctx.preparation.cls === 'active'" :aria-label="`${e.r.ctx.preparation.title}：${e.r.name}`" :title="e.r.ctx.preparation.title" :disabled="ro || e.r.ctx.preparation.disabled" @click="menu.run(e.r, 'prepare')"><Icon name="check-circle" :size="15" /></button>
                  <slot v-else-if="a === 'toggle'" name="toggle" :row="e.r" />
                </template>
              </template>
              <MoreMenu :label="e.r.name" :items="rowMenu ? rowMenu(e.r) : menu.entries(e.r, { tab })" @select="onMenu(e.r, $event)" />
            </span>
          </div>
          <div v-if="opened.has(e.r.id)" class="dt-detail">
            <p v-if="facts(e.r).length" class="dt-facts" data-testid="ps-facts"><b>这一件</b>{{ facts(e.r).join(' · ') }}</p>
            <ActivityRows
              v-if="showActions(e.r)" :item-id="e.r.id" :item-name="e.r.name" :item-type="e.r.type"
              :actions="detailActivities(e.r) as never" :can-use="canUse ? !!canUse(e.r) : true" :readonly="ro"
              :fold-zero-dice="foldZeroDice" prefix-name use-testid="ps-act-detail-use" @use="(a) => emit('use', e.r, a.id)">
              <template #head-actions>
                <button v-if="hasCard(e.r.type)" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-adjust-acts" @click="onMenu(e.r, 'acts')">调整动作</button>
              </template>
            </ActivityRows>
            <DetailBlock kind="desc" title="说明" class="dt-desc-block">
              <div class="dt-detail-text">
                <EntryPage v-if="canOpenLibrary(e.r.item, !!e.r.ref)" :entry-ref="e.r.ref as never" body-only />
                <p v-else-if="isUnidentified(e.r.item)" class="dt-desc" data-testid="ps-unidentified-desc">{{ concealedDescription(e.r) }}</p>
                <p v-else-if="e.r.description" class="dt-desc" data-testid="ps-shown-desc">{{ e.r.description }}</p>
                <p v-else-if="plain(e.r.item?.system?.description?.value)" class="dt-desc">{{ plain(e.r.item.system.description.value) }}</p>
                <p v-else class="ps-drawer-note">这一项没有说明文字。</p>
              </div>
            </DetailBlock>
            <div class="dt-detail-foot">
              <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-adjust" @click="onMenu(e.r, 'edit')">{{ hasCard(e.r.type) ? `调整${kindPhrase(e.r.type)}` : '编辑' }}</button>
              <button v-if="hasCard(e.r.type) && !showActions(e.r)" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-adjust-acts" @click="onMenu(e.r, 'acts')">调整动作</button>
            </div>
          </div>
        </li>
        </template>
        </template>
      </ul>
    </section>
    </div>
    </div>
  </div>
</template>
