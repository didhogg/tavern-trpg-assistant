<script setup lang="ts">
// 人物的分组表（照搬 Tidy5e components/table-quadrone + shared/*Tables.svelte）：
//   组头（点了折叠 · 组名 · 条数 · 组头插槽（法术位）· 列名 · 最右上角 ＋ 下拉：从库添加 / 新建）→ 行（左边拖动竖线 · 首字 · 名字 · 小字 · 列格 · 行按钮 · ⋯）→ 点名字展开说明与活动。
// 列 / 行按钮 / ⋯ 菜单都按登记（spec.ts、item-menu.ts）；列放不下时整张表左右滑（名字列固定在左、行按钮固定在右，表头和每一行用同一份列模板所以对得齐；驾驶员 12-07）。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePersonStore } from '../../../stores/person'
import EntryPage from '../../libview/EntryPage.vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import Cell from './Cell.vue'
import { openEntry } from '../../libview/open'
import { coinName, named, signed } from '../view'
import { useRowDrag } from './use-row-drag'
import { COLUMNS, DETAIL_ACTIVITIES, GROW_COL, ROW_ACTIONS, columnsFor, gridOf, nameRemFor, tableRuler, type ColKey, type Domain, type RowAction } from './spec'
import { flatRows, floatPinned, pinsOf, reorderEdits, type DocGroup, type DocRow } from './rows'
import { useItemMenu } from './item-menu'
import { hasCard, kindPhrase } from '../item-card-spec'

const props = withDefaults(defineProps<{
  domain: Domain
  groups: DocGroup[]
  /** 全部展开 / 收起（工具条给）：true = 组都展开且行说明也展开，false = 组都收起，null = 各自记。 */
  expand?: boolean | null
  /** 组头最右上角的「＋」：点开下拉「从库添加 / 新建…」（给了才显示）；createLabel = 第二项的字（新建物品 / 新建法术 / 新建特性）；addable = 哪些组有它（不给 = 都有）。 */
  creatable?: boolean
  createLabel?: string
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
}>(), { expand: null, creatable: false, tab: undefined, testid: 'ps-table', manual: false, showSubHeaders: false, foldZeroDice: false, canUse: undefined, createLabel: undefined, addable: undefined, libAdd: undefined, rowMenu: undefined, empty: undefined, selecting: false, selected: () => new Set<string>() })
const emit = defineEmits<{ rowMenu: [row: DocRow, key: string]; add: [group: DocGroup, how: 'lib' | 'new']; section: [row: DocRow]; pick: [id: string]; pickGroup: [group: DocGroup]; renameSection: [name: string]; removeSection: [name: string]; quickRoll: [row: DocRow, kind: 'hit' | 'save' | 'damage']; use: [row: DocRow, activityId?: string] }>()
const person = usePersonStore()
const menu = useItemMenu()
const ro = computed(() => person.readOnly)

/** 左右滑：边上有没有被藏起来的列（给固定列加一道阴影当提示）。 */
const scroller = ref<HTMLElement | null>(null)
const edge = ref({ left: false, right: false })
const measure = (): void => { const el = scroller.value; if (el) edge.value = { left: el.scrollLeft > 1, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 } }
let obs: ResizeObserver | null = null
onMounted(() => { if (!scroller.value) return; obs = new ResizeObserver(measure); obs.observe(scroller.value); if (scroller.value.firstElementChild) obs.observe(scroller.value.firstElementChild); measure() })
onBeforeUnmount(() => obs?.disconnect())

const collapsed = ref(new Set<string>())
const opened = ref(new Set<string>())
const openBoxes = ref(new Set<string>())
// 全部展开 / 收起：连容器里面（包括套娃的容器）一起，不只顶层这一排
watch(() => props.expand, (v) => {
  const every = props.groups.flatMap((g) => flatRows(g.rows))
  if (v === true) { collapsed.value = new Set(); opened.value = new Set(every.map((r) => r.id)); openBoxes.value = new Set(every.filter((r) => r.children.length).map((r) => r.id)) }
  if (v === false) { collapsed.value = new Set(props.groups.map((g) => g.key)); opened.value = new Set(); openBoxes.value = new Set() }
})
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
  if (a === 'attune') return !!s.attunement && s.identified !== false
  if (a === 'prepare') return !!r.ctx?.preparation?.applicable
  return false
}
/** 置顶：置顶的行在本组里排最前（驾驶员 12-08：置顶 = 这个分类下的第一个，不在页头另摆一排标签）。 */
const pins = computed(() => new Set(props.tab && person.sheet ? pinsOf(person.sheet, props.tab) : []))
const view = computed(() => floatPinned(props.groups, pins.value))
/** 手动排序：本组里能拖的行 = 顶层、没置顶的（置顶的永远在最前）。拖 / 键盘移 = 和相邻行换位（整组按 reorderEdits 的规则取号，一次写完一条撤销）。 */
const draggable = (g: DocGroup): DocRow[] => g.rows.filter((r) => !pins.value.has(r.id))
const canDrag = (r: DocRow, depth: number): boolean => props.manual && !depth && !props.selecting && !pins.value.has(r.id)
function reorder(g: DocGroup, from: number, to: number): void {
  const rows = draggable(g)
  const edits = reorderEdits(rows.map((x) => ({ id: x.id, sort: Number(x.item?.sort ?? 0) })), from, to)
  if (edits.length) void person.edit(`调整了${rows[from]!.name}的位置`, edits.map((e) => ({ kind: 'item' as const, itemId: e.id, path: 'sort', value: e.sort })))
}
const dragger = useRowDrag((gk, from, to) => { const g = view.value.find((x) => x.key === gk); if (g && !ro.value) reorder(g, from, to) })
const dragIndex = (g: DocGroup, r: DocRow): number => draggable(g).findIndex((x) => x.id === r.id)
/** 拖动时这一行的状态：被拖的 / 落点前 / 落点后（落点 = 挪完后它会在的位置，其他行补位）。 */
function dragMark(g: DocGroup, r: DocRow): 'moving' | 'before' | 'after' | undefined {
  const d = dragger.drag.value
  if (!d || d.group !== g.key) return undefined
  const i = dragIndex(g, r)
  if (i === d.from) return 'moving'
  const rest = draggable(g).filter((_, k) => k !== d.from)
  const at = rest.findIndex((x) => x.id === r.id)
  return at === d.to ? 'before' : d.to === rest.length && at === rest.length - 1 ? 'after' : undefined
}
/** 键盘：竖线上按 ↑ ↓ 挪一位（和拖动同一个写法）。 */
function gripKey(e: KeyboardEvent, g: DocGroup, r: DocRow): void {
  const dir = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
  if (!dir || ro.value) return
  const i = dragIndex(g, r)
  if (i + dir < 0 || i + dir >= draggable(g).length) return
  e.preventDefault(); reorder(g, i, i + dir)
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
/** 行按钮一栏的宽度（rem）：表头那一格和每一行的按钮同一个数；行动行有 [用]/[施] 时留多 1rem。 */
const actsRem = (g: DocGroup): number => {
  const list = actsFor(g)
  return (list.length - 1) * 1.9 + 2.5 + (list.includes('use') ? 1.1 : 0)
}
/** 组头里的法术位圆点（Tidy5e 组头 SpellSlotTracker）占的宽度，加给名字列。 */
const extraRem = (g: DocGroup): number => (g.usesSlots ? g.pips.length * 1.15 + 6 : 0) + (props.manual ? 1.5 : 0)
/** 这一组（depth 0 是组头和普通行，1 是容器里的东西）的列模板：表头和行共用，名字列宽度在整张表的尺子上（sheetStyle）。 */
const grid = (g: DocGroup, depth = 0) => gridOf(cols(g, depth), actsRem(g), depth ? undefined : GROW_COL[props.domain])
const gridStyle = (g: DocGroup, depth = 0): Record<string, string> => ({ gridTemplateColumns: grid(g, depth).template })
/** 整张表一把尺子：所有组、所有层的名字列一样宽，一起左右滑（驾驶员 12-07：各分类名字列不能一个宽一个窄）。 */
const sheetStyle = computed(() => tableRuler(props.groups.flatMap((g) => [
  { fixedRem: grid(g).fixedRem, extraRem: extraRem(g) },
  ...(g.rows.some((r) => r.children.length) ? [{ fixedRem: grid(g, 1).fixedRem, extraRem: 0 }] : []),
]), GROW_COL[props.domain] ? nameRemFor(Math.max(0, ...props.groups.flatMap((g) => flatRows(g.rows)).map((r) => nameUnits(r.name)))) : undefined))
/** 名字的宽度（按汉字算：汉字 1，其余字符约半个）；名字列宽按本表最长的一个定。 */
const nameUnits = (name: string): number => [...name].reduce((n, c) => n + (/[\u2e80-\u9fff\uff00-\uffef]/.test(c) ? 1 : 0.55), 0)
const rowsOf = (g: DocGroup): Array<DocRow & { depth: number; head: boolean; subStart: boolean }> => {
  const out: Array<DocRow & { depth: number; head: boolean; subStart: boolean }> = []
  let lastSub = ''
  const walk = (rs: DocRow[], depth: number): void => {
    rs.forEach((r, i) => {
      const sub = !depth && props.showSubHeaders && r.subHeader ? r.subHeader : ''
      const subStart = !!sub && sub !== lastSub
      if (!depth) lastSub = sub
      out.push({ ...r, depth, head: depth > 0 && i === 0, subStart })
      if (r.children.length && openBoxes.value.has(r.id)) walk(r.children, depth + 1)
    })
  }
  walk(g.rows, 0)
  return out
}
function onMenu(r: DocRow, key: string): void {
  if (props.rowMenu) { emit('rowMenu', r, key); return }
  if (key === 'lib') { if (r.ref) openEntry(r.ref as never, r.name); return }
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
/** 展开最上面的「这一件」：人物手里这一件现在的数值（取这件物品自己的字段，改过就跟着变；库原文在下面）。 */
function facts(r: DocRow): string[] {
  const s = r.item?.system ?? {}
  if (!('quantity' in s)) return []
  const out = [`数量 ${s.quantity ?? 1}`]
  const w = Number(r.ctx?.totalWeight)
  if (Number.isFinite(w) && w) out.push(`重量 ${Math.round(w * 100) / 100} ${named(person.glossary, 'weightUnits', s.weight?.units)}`.trim())
  if (s.price && Number(s.price.value)) out.push(`价格 ${s.price.value} ${coinName(person.glossary, s.price.denomination)}`)
  if (Number(s.magicalBonus)) out.push(`魔法加值 ${signed(Number(s.magicalBonus))}`)
  if (s.equipped) out.push('已装备')
  if (s.attuned) out.push('已同调')
  else if (s.attunement && s.identified !== false) out.push('需要同调')
  return out
}
</script>

<template>
  <div class="dt dt-tbl" :data-testid="testid">
    <div ref="scroller" class="dt-frame" role="region" aria-label="表格，列多放不下时可以左右滑动" tabindex="0" :data-more-left="edge.left || undefined" :data-more-right="edge.right || undefined" @scroll.passive="measure">
    <div class="dt-sheet" :style="sheetStyle">
    <section v-for="grp in view" :key="grp.key" class="dt-grp" :data-collapsed="collapsed.has(grp.key) || undefined" :data-testid="`${testid}-${grp.key}`">
      <header class="dt-head" :style="gridStyle(grp)">
        <div class="dt-who dt-who--head">
        <button class="dt-fold" type="button" :aria-expanded="!collapsed.has(grp.key)" :aria-label="`${collapsed.has(grp.key) ? '展开' : '收起'}${grp.label}`" @click="collapsed = toggle(collapsed, grp.key)">
          <Icon name="caret-right" :size="12" /><b>{{ grp.label }}</b><small>{{ grp.rows.length }}</small>
        </button>
        <label v-if="selecting" class="dt-pick dt-pick--group" :title="`全选${grp.label}`"><input type="checkbox" :checked="grp.rows.length > 0 && grp.rows.every((r) => selected.has(r.id))" :disabled="!grp.rows.length" :aria-label="`全选${grp.label}`" data-testid="ps-group-pick" @change="emit('pickGroup', grp)"></label>
        <MoreMenu v-if="grp.custom" :label="`分组「${grp.label}」`" :items="[{ key: 'rename', label: '改名', disabled: ro }, { key: 'remove', label: '删除分组（里面的东西放回默认分组）', danger: true, disabled: ro }]" @select="(k: string) => (k === 'rename' ? emit('renameSection', grp.label) : emit('removeSection', grp.label))" />
        <slot name="group" :group="grp" />
        </div>
        <span class="dt-cols">
          <span v-for="k in cols(grp)" :key="k" aria-hidden="true">{{ COLUMNS[k].label }}</span>
          <span class="dt-acts-col">
            <MoreMenu v-if="creatable && (!addable || addable(grp))" icon="plus" :label="`在「${grp.label}」里添加`" testid="ps-group-add" :items="[...(!libAdd || libAdd(grp) ? [{ key: 'lib', label: '从库添加', disabled: ro }] : []), { key: 'new', label: createLabel ?? '新建', disabled: ro }]" @select="(k: string) => emit('add', grp, k === 'lib' ? 'lib' : 'new')" />
          </span>
        </span>
      </header>
      <p v-if="!collapsed.has(grp.key) && grp.custom && !grp.rows.length" class="ps-drawer-note dt-empty" data-testid="ps-group-empty">这个分组还是空的。点「选择」勾上东西，再点「移到分组…」放进来。</p>
      <p v-if="!collapsed.has(grp.key) && !grp.rows.length && empty && empty(grp)" class="ps-drawer-note dt-empty" data-testid="ps-group-hint">{{ empty(grp) }}</p>
      <ul v-if="!collapsed.has(grp.key)" class="dt-rows">
        <template v-for="r in rowsOf(grp)" :key="r.id">
        <li v-if="r.subStart" class="dt-subgrp" data-testid="ps-subgrp"><span class="dt-subgrp__label">{{ r.subHeader }}</span></li>
        <li v-if="r.head" class="dt-subhead" aria-hidden="true" :style="gridStyle(grp, r.depth)">
          <span class="dt-subhead-name dt-who" :style="{ paddingLeft: `${r.depth * 1.25}rem` }">里面的东西</span>
          <span class="dt-cols"><span v-for="k in cols(grp, r.depth)" :key="k">{{ COLUMNS[k].label }}</span><span class="dt-acts-col" /></span>
        </li>
        <li class="dt-row" :data-open="opened.has(r.id) || undefined" :data-depth="r.depth || undefined" :data-unprepared="unprepared(r) || undefined" :data-pinned="(!r.depth && pins.has(r.id)) || undefined" :data-drag-row="canDrag(r, r.depth) || undefined" :data-drag="dragMark(grp, r)" data-testid="ps-row" :data-id="r.id">
          <div class="dt-main" :style="gridStyle(grp, r.depth)">
            <div class="dt-who">
            <span v-if="canDrag(r, r.depth)" class="dt-grip" role="button" tabindex="0" :aria-label="`拖动调整「${r.name}」的位置（也可以按上下键）`" title="按住上下拖，换位置" data-testid="ps-row-grip" @pointerdown="!ro && dragger.start($event, grp.key, dragIndex(grp, r))" @pointermove="dragger.move" @pointerup="dragger.end($event, true)" @pointercancel="dragger.end($event, false)" @keydown="dragger.drag.value ? ($event.key === 'Escape' && dragger.cancel()) : gripKey($event, grp, r)"><i /></span>
            <span v-else-if="manual && !r.depth" class="dt-grip dt-grip--none" aria-hidden="true" />
            <label v-if="selecting" class="dt-pick"><input type="checkbox" :checked="selected.has(r.id)" :aria-label="`选中${r.name}`" data-testid="ps-row-pick" @change="emit('pick', r.id)"></label>
            <span v-if="r.depth" class="dt-indent" :style="{ width: `${r.depth * 1.25}rem` }" aria-hidden="true"><Icon name="arrow-elbow-down-right" :size="12" /></span>
            <button v-if="r.children.length" class="dt-box" type="button" :aria-expanded="openBoxes.has(r.id)" :aria-label="`${openBoxes.has(r.id) ? '收起' : '展开'}${r.name}里的东西`" @click="openBoxes = toggle(openBoxes, r.id)"><Icon name="caret-right" :size="12" /></button>
            <span v-else class="dt-initial" aria-hidden="true">{{ r.name.slice(0, 1) }}</span>
            <Icon v-if="!r.depth && pins.has(r.id)" name="push-pin-fill" :size="12" class="dt-pin" data-testid="ps-row-pinned" aria-label="已置顶" />
            <div class="dt-name">
              <button v-if="r.ref" class="dt-title dt-title--link" type="button" :title="`查看「${r.name}」的库资料`" data-testid="ps-open-lib" @click="onMenu(r, 'lib')">{{ r.name }}<small v-if="Number(r.item?.system?.quantity) > 1" class="dt-qty">×{{ r.item.system.quantity }}</small></button>
              <span v-else class="dt-title dt-title--text" :title="r.name">{{ r.name }}<small v-if="Number(r.item?.system?.quantity) > 1" class="dt-qty">×{{ r.item.system.quantity }}</small></span>
              <small v-if="r.subtitle">{{ r.subtitle }}</small>
              <span v-if="nameCapacity(r, grp)" class="dt-name-cap" data-testid="ps-name-cap"><Cell col="capacity" :row="r" :domain="domain" @quick-roll="emit('quickRoll', r, $event)" /></span>
            </div>
            </div>
            <span v-for="k in cols(grp, r.depth)" :key="k" class="dt-cell" :data-col="k"><Cell :col="k" :row="r" :domain="domain" :fold-zero-dice="foldZeroDice" :blank-empty="mixedBlank(grp)" @quick-roll="emit('quickRoll', r, $event)" /></span>
            <span class="dt-acts">
              <template v-for="a in actsFor(grp)" :key="a">
                <template v-if="a !== 'menu' && shown(r, a)">
                  <button v-if="a === 'use'" class="dt-act dt-act--use" type="button" :aria-label="`${r.type === 'spell' ? '施放' : '使用'}${r.name}`" :title="r.type === 'spell' ? '进入自动化施放流程' : '进入自动化使用流程'" :disabled="ro" data-testid="ps-row-use" @click.stop="emit('use', r)">{{ r.type === 'spell' ? '施' : '用' }}</button>
                  <button v-else-if="a === 'favorite'" class="dt-act" type="button" :data-on="menu.isFav(r) || undefined" :aria-pressed="menu.isFav(r)" :aria-label="menu.isFav(r) ? `取消收藏${r.name}` : `收藏${r.name}`" :title="menu.isFav(r) ? '已收藏到侧栏（点了取消）' : '收藏到侧栏'" :disabled="ro" data-testid="ps-row-fav" @click="menu.run(r, 'fav')"><Icon :name="menu.isFav(r) ? 'star-fill' : 'star'" :size="15" /></button>
                  <button v-else-if="a === 'expand'" class="dt-act" type="button" :data-on="opened.has(r.id) || undefined" :aria-expanded="opened.has(r.id)" :aria-label="`${opened.has(r.id) ? '收起' : '展开'}${r.name}的资料`" :title="opened.has(r.id) ? '收起资料' : '展开资料'" data-testid="ps-row-expand" @click="opened = toggle(opened, r.id)"><Icon name="book-open" :size="15" /></button>
                  <button v-else-if="a === 'equip'" class="dt-act" type="button" :data-on="r.item.system.equipped || undefined" :aria-pressed="!!r.item.system.equipped" :aria-label="r.item.system.equipped ? `卸下${r.name}` : `装备${r.name}`" :title="r.item.system.equipped ? '已装备（点了卸下）' : '未装备（点了装备）'" :disabled="ro" @click="menu.run(r, 'equip')"><Icon name="hand-fist" :size="15" /></button>
                  <button v-else-if="a === 'attune'" class="dt-act" type="button" :data-on="r.item.system.attuned || undefined" :aria-pressed="!!r.item.system.attuned" :aria-label="r.item.system.attuned ? `取消同调${r.name}` : `同调${r.name}`" :title="r.item.system.attuned ? '已同调（点了取消）' : '需要同调（点了同调）'" :disabled="ro" @click="menu.run(r, 'attune')"><Icon name="sun" :size="15" /></button>
                  <button v-else-if="a === 'prepare'" class="dt-act" type="button" :data-on="r.ctx.preparation.cls === 'active' || undefined" :aria-pressed="r.ctx.preparation.cls === 'active'" :aria-label="`${r.ctx.preparation.title}：${r.name}`" :title="r.ctx.preparation.title" :disabled="ro || r.ctx.preparation.disabled" @click="menu.run(r, 'prepare')"><Icon name="check-circle" :size="15" /></button>
                  <slot v-else-if="a === 'toggle'" name="toggle" :row="r" />
                </template>
                <span v-else-if="a !== 'menu'" class="dt-act-gap" aria-hidden="true" />
              </template>
              <MoreMenu :label="r.name" :items="rowMenu ? rowMenu(r) : menu.entries(r, { tab })" @select="onMenu(r, $event)" />
            </span>
          </div>
          <div v-if="opened.has(r.id)" class="dt-detail">
            <p v-if="facts(r).length" class="dt-facts" data-testid="ps-facts"><b>这一件</b>{{ facts(r).join(' · ') }}</p>
            <EntryPage v-if="r.ref" :entry-ref="r.ref as never" body-only />
            <p v-else-if="r.description" class="dt-desc" data-testid="ps-shown-desc">{{ r.description }}</p>
            <p v-else-if="plain(r.item?.system?.description?.value)" class="dt-desc">{{ plain(r.item.system.description.value) }}</p>
            <p v-else class="ps-drawer-note">这一项没有说明文字。</p>
            <ul v-if="DETAIL_ACTIVITIES[domain] && detailActivities(r).length" class="dt-activities" aria-label="活动">
              <li v-for="(a, i) in detailActivities(r)" :key="a.id ?? i">
                <b>{{ a.name }}</b><span v-if="a.labels?.activation">{{ a.labels.activation }}</span><span v-if="a.labels?.toHit">命中 {{ a.labels.toHit }}</span><span v-if="a.labels?.save">{{ a.labels.save }}</span><span v-if="a.labels?.range">{{ a.labels.range }}</span><span v-if="a.labels?.target">{{ a.labels.target }}</span>
                <button v-if="canUse?.(r) && a.id && a.canUse !== false" class="dt-act dt-act--use dt-act--use-sub" type="button" :aria-label="`${r.type === 'spell' ? '施放' : '使用'}${r.name}：${a.name}`" :disabled="ro" data-testid="ps-act-detail-use" @click.stop="emit('use', r, a.id)">{{ r.type === 'spell' ? '施' : '用' }}</button>
              </li>
            </ul>
            <div class="dt-detail-foot">
              <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-adjust" @click="onMenu(r, 'edit')">{{ hasCard(r.type) ? `调整${kindPhrase(r.type)}` : '编辑' }}</button>
              <button v-if="hasCard(r.type)" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-adjust-acts" @click="onMenu(r, 'acts')">调整动作</button>
            </div>
          </div>
        </li>
        </template>
      </ul>
    </section>
    </div>
    </div>
  </div>
</template>
