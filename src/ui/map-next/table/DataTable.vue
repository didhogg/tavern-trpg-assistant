<script setup lang="ts">
// 资料表本身（稿 §10.2、§10.6）：笔记窗口、右栏、手机、数据表页共用这一个。行按需取、滚到哪取到哪，只画看得见的行。
//   查看时的排、筛、搜只在这里，关窗就没了；编辑时的排、筛、显示的列交回去存进笔记那一块。表的 ↶ ↷ 只退这张表在这个窗口里改的格子。
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { cellLocked, cellStart, isPlainCell } from '../../../core/map/cell-edit'
import type { LinkOut } from '../../../core/map/content/table-query'
import type { DrawStep } from '../../../core/map/draw-history'
import { plainCell } from '../../../core/map/sources/same-cell'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import Pop from '../notes/Pop.vue'
import FilterPop from './FilterPop.vue'
import { exportTable } from './export'
import { openTableDelete, tableOnly } from './open-delete'
import { idsIn, writeIds, type Column, type ColumnRef, type Meta, type Row, type RowFilter, type RowRef, type RowSort, type TableModel } from './model'
import RefColumnDialog from './RefColumnDialog.vue'
import RefPick from './RefPick.vue'
import { useWindow } from './use-window'

export interface Settings { cols?: string[]; filter?: RowFilter[]; sort?: RowSort[] }
const props = withDefaults(defineProps<{
  model: TableModel
  editing?: boolean
  saved?: Settings
  /** 在笔记里：⋯ 里有「从这篇笔记移出」。 */
  removable?: boolean
  /** 占满给它的地方（数据表页）；不给 = 最高半个窗口。 */
  fill?: boolean
  /** 右栏里放不下的宽表：多一个 [放大]。 */
  zoomable?: boolean
  /** 打开时停在这一行（从卡片「来自 …」回来）。 */
  focus?: string
  /** 行尾 ⋯ 里的几样（数据表页的详情、定位、删除）。 */
  rowMenu?: (row: Row) => MenuItem[]
}>(), { editing: false, saved: () => ({}), removable: false, fill: false })
const emit = defineEmits<{ save: [settings: Settings]; open: [ref: RowRef, name: string]; remove: []; rowSelect: [key: string, row: Row]; zoom: [] }>()
const map = useMapStore(), modal = useModalStore(), toast = useToastStore()
const why = (e: unknown): string => (e instanceof Error ? e.message : String(e))
const num = (n: number): string => n.toLocaleString('en-US')

// ───── 表是什么、哪几列指着别人 ─────
const meta = shallowRef<Meta | null>(null), failure = ref(''), refs = shallowRef<ColumnRef[]>([])
const refCols = computed(() => new Map(refs.value.map((r) => [r.col, r])))
async function loadMeta(): Promise<void> {
  try {
    const m = await props.model.meta()
    meta.value = m; failure.value = ''
    refs.value = m.table ? await map.tableRefs(m.table) : []
  } catch (e) { failure.value = why(e) }
}

// ───── 查看时的临时排筛、编辑时存进去的 ─────
const temp = ref<Settings | null>(null), search = ref('')
watch(() => props.editing, (on) => { if (on) temp.value = null })
const eff = computed<Settings>(() => (props.editing ? props.saved : temp.value ?? props.saved))
function change(patch: Settings): void {
  const next: Settings = { ...eff.value, ...patch }
  if (!next.cols) delete next.cols
  if (!next.filter?.length) delete next.filter
  if (!next.sort?.length) delete next.sort
  if (props.editing) emit('save', next); else temp.value = next
}

// ───── 列 ─────
const nameColumn = computed(() => meta.value?.nameColumn ?? null)
const others = computed<Column[]>(() => (meta.value?.columns ?? []).filter((c) => c.key !== nameColumn.value))
const shown = computed<Column[]>(() => (eff.value.cols ? eff.value.cols.flatMap((k) => others.value.find((c) => c.key === k) ?? []) : others.value))
const nameHead = computed(() => meta.value?.columns.find((c) => c.key === nameColumn.value)?.name ?? '名字')
/** 名字是几列拼的：按名字排就是照拼的次序排这几列。 */
const nameParts = computed(() => (nameColumn.value ? [] : meta.value?.nameParts ?? []))
function sortByName(desc: boolean): void { change({ sort: nameParts.value.map((col) => ({ col, ...(desc ? { desc: true as const } : {}) })) }) }
const nameArrow = computed(() => { const s = eff.value.sort, p = nameParts.value; return p.length && s?.length === p.length && s.every((x, i) => x.col === p[i]) ? (s[0]!.desc ? '↓' : '↑') : '' })
const searchHint = computed(() => `搜${[nameHead.value, ...shown.value.slice(0, 1).map((c) => c.name)].join('、')}…`)

// ───── 行：按页取 ─────
const PAGE = 100
const total = ref(0), base = ref<number | null>(null), rows = shallowRef(new Map<number, Row>())
const links = shallowRef(new Map<string, LinkOut[]>()), edits = shallowRef(new Map<string, string[]>()), originals = ref(new Map<string, string>())
let gen = 0, asked = new Set<number>(), fresh = new Map<number, Row>()
const query = computed(() => ({ text: search.value.trim(), filter: eff.value.filter ?? [], sort: eff.value.sort ?? [] }))
const narrow = ref(false), coarse = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
const rowH = computed(() => (narrow.value ? 46 + 24 * shown.value.length : coarse ? 40 : 32))
const win = useWindow(total, rowH)
async function fetchPage(n: number): Promise<void> {
  if (asked.has(n)) return
  asked.add(n)
  const mine = gen
  try {
    const got = await props.model.rows({ ...query.value, offset: n * PAGE, limit: PAGE })
    if (mine !== gen) return
    total.value = got.total
    got.rows.forEach((r, i) => fresh.set(n * PAGE + i, r))
    rows.value = new Map(fresh)
    const next = new Map(edits.value)
    for (const r of got.rows) if (r.edited) next.set(r.id, props.model.editedCells(r)); else next.delete(r.id)
    edits.value = next
  } catch (e) { if (mine === gen) failure.value = why(e) }
}
const need = (): number[] => [...new Set((win.indexes.value.length ? win.indexes.value : [0]).map((i) => Math.floor(i / PAGE)))]
const scroller = ref<HTMLElement | null>(null)
async function reload(top = false): Promise<void> {
  gen++; asked = new Set(); fresh = new Map(); links.value = new Map(); originals.value = new Map()
  if (top) { if (scroller.value) scroller.value.scrollTop = 0; win.measure(scroller.value) }
  await Promise.all(need().map(fetchPage))
  if (!win.indexes.value.length || rows.value.size === 0) { rows.value = new Map(fresh); await fetchPage(0) }
  try { base.value = (await props.model.rows({ text: '', filter: [], sort: [], offset: 0, limit: 0 })).total } catch { base.value = null }
}
watch(() => win.indexes.value, () => { for (const n of need()) void fetchPage(n) })
const row = (i: number): Row | undefined => rows.value.get(i)
/** 指着别人的格子：看得见的行才去问对方叫什么。 */
watch([rows, () => win.indexes.value, refCols], () => {
  if (!refCols.value.size) return
  const mine = gen
  for (const i of win.indexes.value) {
    const r = row(i)
    if (!r || links.value.has(r.id)) continue
    links.value.set(r.id, [])
    void map.linksOut(r.ref).then((l) => { if (mine === gen) { links.value.set(r.id, l); links.value = new Map(links.value) } }).catch((e: unknown) => console.warn('[trpg-assistant] 这一行指着谁没查成', e))
  }
})
let debounce = 0
watch(search, () => { clearTimeout(debounce); debounce = window.setTimeout(() => void reload(true), 150) })
watch(() => JSON.stringify([eff.value.filter ?? [], eff.value.sort ?? []]), () => void reload(true))
// 数据变了（这里、右栏、别处改了格子，切了限知）：原地重新读看得见的
watch([() => map.mapSources, () => map.allLayers, () => map.local?.sight], () => { void loadMeta().then(() => reload()) })
watch(() => props.model, () => { void loadMeta().then(() => reload(true)) })

// ───── 改格子、撤销 ─────
const done = shallowRef<DrawStep[]>([]), undone = shallowRef<DrawStep[]>([])
function tracked<T>(fn: () => T): T {
  const mark = map.undoMark(), out = fn(), step = map.drawHistory.past.at(-1)
  if (step && step !== mark) { done.value = [...done.value, step]; undone.value = [] }
  return out
}
async function step(back: boolean): Promise<void> {
  const from = back ? done : undone, to = back ? undone : done
  while (from.value.length) {
    const s = from.value.at(-1)!
    try {
      const r = await map.undoCell(s, !back)
      if (r === 'later') { toast.push('error', '这一格后来又改过，这里不能单独退'); return }
      from.value = from.value.slice(0, -1)
      if (r === 'done') { to.value = [...to.value, s]; return }
    } catch (e) { toast.push('error', `${back ? '撤销' : '重做'}没成功：${why(e)}`); return }
  }
}
const editingCell = ref<{ id: string; col: string } | null>(null), draft = ref(''), note = ref('')
const root = ref<HTMLElement | null>(null)
function begin(r: Row, col: string): void {
  if (!props.editing) return
  const lock = cellLocked(col)
  if (lock) { note.value = lock; return }
  const v = r.values[col]
  if (!isPlainCell(v) && v !== undefined) { note.value = '这一格里是一组内容，不能在表里直接改，请在详情里改'; return }
  note.value = ''
  editingCell.value = { id: r.id, col }; draft.value = cellStart(v)
  void nextTick(() => { const el = root.value?.querySelector('[data-cell-input]') as HTMLInputElement | null; el?.focus(); el?.select() })
}
function commit(r: Row, col: string): void {
  const e = editingCell.value
  if (!e || e.id !== r.id || e.col !== col) return
  editingCell.value = null
  try { const bad = tracked(() => props.model.set(r, col, draft.value)); if (bad) note.value = bad } catch (x) { toast.push('error', `没有改成功：${why(x)}`) }
}
function tab(r: Row, col: string, e: KeyboardEvent): void {
  e.preventDefault(); commit(r, col)
  const all = [...(nameColumn.value ? [nameColumn.value] : []), ...shown.value.map((c) => c.key)], next = all[all.indexOf(col) + 1]
  if (next && !refCols.value.has(next)) begin(r, next)
}
function onKey(e: KeyboardEvent): void {
  const t = e.target as HTMLElement
  if (t.closest('input, textarea')) return
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase()
  if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); void step(true) }
  else if (mod && ((e.shiftKey && k === 'z') || k === 'y')) { e.preventDefault(); e.stopPropagation(); void step(false) }
}

// ───── 指着别人的格子 ─────
const linksOf = (r: Row, col: string): LinkOut[] => (links.value.get(r.id) ?? []).filter((l) => l.col === col)
const picking = shallowRef<{ row: Row; col: string; at: () => DOMRect | null; ref: ColumnRef; current: string[]; many: boolean } | null>(null)
function pickRef(r: Row, col: string, e: MouseEvent): void {
  const c = refCols.value.get(col)
  if (!c) return
  const el = e.currentTarget as HTMLElement, v = r.values[col], current = linksOf(r, col).flatMap((l) => (l.to ? [l.to.ref.feature] : []))
  picking.value = { row: r, col, at: () => el.getBoundingClientRect(), ref: c, current, many: Array.isArray(v) || idsIn(v).length > 1 }
}
async function picked(ids: string[]): Promise<void> {
  const p = picking.value, table = meta.value?.table
  picking.value = null
  if (!p || !table) return
  // 原来写着、对方没有的那几个单子里勾不到，多选时原样留着
  const lost = p.many && ids.length ? linksOf(p.row, p.col).flatMap((l) => (l.to ? [] : [l.missing!])) : []
  try { const values = [...(await map.refValues(table, p.col, ids)), ...lost]; tracked(() => props.model.put(p.row, p.col, writeIds(p.row.values[p.col], values))) } catch (e) { toast.push('error', `没有改成功：${why(e)}`) }
}

// ───── 改过的小点 ─────
const changed = (r: Row, col: string): boolean => (edits.value.get(r.id) ?? []).includes(col)
async function loadOriginal(r: Row, col: string): Promise<void> {
  const k = `${r.id}\n${col}`
  if (originals.value.has(k)) return
  try { originals.value.set(k, plainCell(await props.model.original(r, col))); originals.value = new Map(originals.value) } catch (e) { console.warn('[trpg-assistant] 原值没读到', e) }
}
const dotTitle = (r: Row, col: string): string => { const v = originals.value.get(`${r.id}\n${col}`); return v === undefined ? '已修改' : `已修改（导入原值：${v || '空着'}）` }
const restore = shallowRef<{ row: Row; col: string; at: () => DOMRect | null } | null>(null)
function dot(r: Row, col: string, e: MouseEvent): void {
  if (!props.editing) return
  const el = e.currentTarget as HTMLElement
  restore.value = { row: r, col, at: () => el.getBoundingClientRect() }
}
function doRestore(): void {
  const x = restore.value
  restore.value = null
  if (x) try { tracked(() => props.model.reset(x.row, x.col)) } catch (e) { toast.push('error', `没有恢复成功：${why(e)}`) }
}

// ───── 列名 ▾、显示的列、筛选 ─────
const columnMenu = (isName: boolean): MenuItem[] => [
  { key: 'asc', label: '从小到大' }, { key: 'desc', label: '从大到小' }, { key: 'filter', label: '筛选这一列…' },
  ...(props.editing && !isName ? [...(meta.value?.table ? [{ key: 'ref', label: '这一列指着谁…', sep: true }, ...(map.readOnly ? [] : [{ key: 'name', label: '用这一列当名字' }])] : []), { key: 'hide', label: '隐藏这一列' }] : []),
]
const filtering = shallowRef<{ col: string; name: string; at: () => DOMRect | null } | null>(null)
const headEl = new Map<string, HTMLElement>()
const keepHead = (key: string) => (el: unknown): void => { if (el instanceof HTMLElement) headEl.set(key, el) }
function column(c: Column, key: string): void {
  if (key === 'asc' || key === 'desc') change({ sort: [{ col: c.key, ...(key === 'desc' ? { desc: true as const } : {}) }] })
  else if (key === 'filter') {
    // 手机上没有表头，筛选单子贴着「列」按钮
    const at = narrow.value ? colsAt.value : null
    colsAt.value = null
    filtering.value = { col: c.key, name: c.name, at: at ?? (() => headEl.get(c.key)?.getBoundingClientRect() ?? null) }
  }
  else if (key === 'hide') change({ cols: shown.value.filter((x) => x.key !== c.key).map((x) => x.key) })
  else if (key === 'name' && meta.value?.table) { const table = meta.value.table; try { tracked(() => map.setTableName(table, c.key)) } catch (e) { toast.push('error', `没有改成功：${why(e)}`) } }
  else if (key === 'ref' && meta.value?.table) modal.open({ key: 'table-ref', title: `「${c.name}」指着哪里的东西？`, component: markRaw(RefColumnDialog), props: { table: meta.value.table, col: c.key }, variant: 'dialog', width: 460, height: 440 })
}
/** 手机上「列」单子里的行：名字列排在最前，它只能排和筛，不能藏。 */
const sheetCols = computed(() => [...(nameColumn.value ? [{ key: nameColumn.value, name: nameHead.value, fixed: true }] : []), ...others.value.map((c) => ({ key: c.key, name: c.name, fixed: false }))])
const canPick = computed(() => props.editing || props.fill)
const arrow = (col: string): string => { const s = eff.value.sort?.find((x) => x.col === col); return s ? (s.desc ? '↓' : '↑') : '' }
const colsAt = shallowRef<(() => DOMRect | null) | null>(null)
function openCols(e: MouseEvent): void { const el = e.currentTarget as HTMLElement; colsAt.value = colsAt.value ? null : () => el.getBoundingClientRect() }
function toggleCol(key: string): void {
  const on = shown.value.map((c) => c.key), next = on.includes(key) ? on.filter((k) => k !== key) : others.value.map((c) => c.key).filter((k) => on.includes(k) || k === key)
  change({ cols: next.length === others.value.length ? undefined : next })
}
const filterOf = (col: string): { has: string; picked: string[] } => ({ has: eff.value.filter?.find((f) => f.col === col && f.has)?.has ?? '', picked: (eff.value.filter ?? []).flatMap((f) => (f.col === col && f.is !== undefined ? [f.is] : [])) })
function setHas(col: string, text: string): void { change({ filter: [...(eff.value.filter ?? []).filter((f) => !(f.col === col && f.has !== undefined)), ...(text ? [{ col, has: text }] : [])] }) }
function setPicked(col: string, values: string[]): void { change({ filter: [...(eff.value.filter ?? []).filter((f) => !(f.col === col && f.is !== undefined)), ...values.map((is) => ({ col, is }))] }) }
const nameOfCol = (col: string | undefined): string => meta.value?.columns.find((c) => c.key === col)?.name ?? col ?? '每一列'
/** 指着别人的列筛过以后，标签上写对方的名字（和筛选单子里写的一样）。 */
const valueNames = shallowRef(new Map<string, Map<string, string>>())
watch([() => JSON.stringify((eff.value.filter ?? []).filter((f) => f.is !== undefined)), refCols, () => map.mapSources], async () => {
  const cols = [...new Set((eff.value.filter ?? []).flatMap((f) => (f.col && f.is !== undefined && refCols.value.has(f.col) ? [f.col] : [])))]
  try { valueNames.value = new Map(await Promise.all(cols.map(async (col) => [col, new Map((await props.model.values(col)).map((v) => [v.value, v.label]))] as const))) } catch (e) { console.warn('[trpg-assistant] 筛选标签的名字没读到', e) }
}, { immediate: true })
const tags = computed(() => {
  const by = new Map<string, { col: string | undefined; values: string[] }>()
  for (const f of eff.value.filter ?? []) { const k = `${f.col ?? ''}\n${f.has !== undefined ? 'has' : 'is'}`, t = by.get(k) ?? { col: f.col, values: [] }; t.values.push(f.has !== undefined ? `含 ${f.has}` : (f.col && valueNames.value.get(f.col)?.get(f.is!)) || f.is || '（空着）'); by.set(k, t) }
  return [...by].map(([k, t]) => ({ key: k, text: `${nameOfCol(t.col)}：${t.values.join('、')}` }))
})
function dropTag(key: string): void { const [col, kind] = key.split('\n'); change({ filter: (eff.value.filter ?? []).filter((f) => !((f.col ?? '') === col && (f.has !== undefined ? 'has' : 'is') === kind)) }) }
function clearAll(): void { search.value = ''; change({ filter: [] }) }
const countText = computed(() => (search.value.trim() || eff.value.filter?.length ? `${num(total.value)} / ${num(base.value ?? meta.value?.count ?? total.value)} 行` : `${num(total.value)} 行`))

// ───── ⋯：导出、移出、彻底删除 ─────
const canDelete = computed(() => !!meta.value?.table && tableOnly(meta.value.table))
const tableMenu = computed<MenuItem[]>(() => [
  ...(props.editing && props.removable ? [{ key: 'remove', label: '从这篇笔记移出' }] : []),
  { key: 'export', label: '导出成 CSV…' },
  ...(props.editing && meta.value?.table && !map.readOnly ? [{ key: 'delete', label: '彻底删除这张表…', danger: true, sep: true, disabled: !canDelete.value, reason: canDelete.value ? undefined : '它和地图是同一份文件，要删去地图设置' }] : []),
])
function onTableMenu(key: string): void {
  if (key === 'export') void exportTable(props.model).catch((e: unknown) => toast.push('error', `导不出来：${why(e)}`))
  else if (key === 'remove') emit('remove')
  else if (key === 'delete' && meta.value?.table) openTableDelete(meta.value.table, meta.value.name)
}

// ───── 摆放 ─────
const widths = computed(() => {
  const long = (s: string): number => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 2 : 1), 0), some = [...rows.value].slice(0, 30).map((x) => x[1])
  const width = (head: string, key: string | null, ref: boolean): number => {
    const most = Math.max(long(head) + 3, ...some.map((r) => long(key ? plainCell(r.values[key]) : r.name)))
    return Math.min(260, Math.max(ref ? 180 : 96, most * 7.5 + 24))
  }
  return [width(nameHead.value, null, false) + 36, ...shown.value.map((c) => width(c.name, c.key, refCols.value.has(c.key)))]
})
const template = computed(() => ({ gridTemplateColumns: widths.value.map((w) => `${Math.round(w)}px`).join(' ') + (props.rowMenu ? ' 40px' : ''), minWidth: `${Math.round(widths.value.reduce((a, b) => a + b, 0) + (props.rowMenu ? 40 : 0))}px` }))
const maxH = ref(360)
let size: ResizeObserver | undefined
/** 停到这一行：找到它排第几，滚过去。 */
async function goFocus(): Promise<void> {
  if (!props.focus) return
  const all = await props.model.rows({ ...query.value, offset: 0, limit: Number.MAX_SAFE_INTEGER }), at = all.rows.findIndex((r) => r.id === props.focus)
  if (at < 0 || !scroller.value) return
  await nextTick(); scroller.value.scrollTop = Math.max(0, (at - 2) * rowH.value); win.measure(scroller.value)
}
onMounted(() => {
  void loadMeta().then(() => reload(true)).then(goFocus).catch((e: unknown) => console.warn('[trpg-assistant] 没停到那一行', e))
  if (typeof ResizeObserver === 'undefined' || !root.value) return
  // 右栏整个滚时 .ob-body 按内容高，拿它算上限会越量越高，要量真正滚动的那一层
  const box = root.value.closest<HTMLElement>('.nw-scroll, .mn-table') ?? root.value.closest<HTMLElement>('.mn-sheet__body') ?? root.value.closest<HTMLElement>('.mn-right') ?? root.value.closest<HTMLElement>('.ob-body')
  size = new ResizeObserver(() => {
    narrow.value = (root.value?.clientWidth ?? 999) < 520
    if (!props.fill && box?.clientHeight) maxH.value = Math.max(240, Math.round(box.clientHeight / 2))
    win.measure(scroller.value)
  })
  size.observe(root.value)
  if (box) size.observe(box)
})
onBeforeUnmount(() => { size?.disconnect(); clearTimeout(debounce) })
const open = (r: Row): void => emit('open', r.ref, r.name)
const cellOf = (r: Row, key: string): string => plainCell(r.values[key])
</script>

<template>
  <section ref="root" class="trt" :class="{ 'is-fill': fill }" :data-editing="editing" data-testid="data-table" @keydown="onKey">
    <p v-if="failure" class="trt-fail" role="alert" data-testid="table-failed">读不出这张表：{{ failure }}</p>
    <template v-else>
      <div class="trt-bar">
        <input v-model="search" class="trpg-input trt-search" type="search" autocomplete="off" :placeholder="searchHint" aria-label="搜这张表" data-testid="table-search" />
        <button v-if="narrow || canPick" class="trpg-btn trpg-btn--small" type="button" :aria-expanded="!!colsAt" data-pop-owner data-testid="table-cols" @click="openCols">{{ narrow ? '列' : '显示的列' }} <Icon name="caret-down" :size="12" /></button>
        <span class="trt-sp" />
        <template v-if="editing">
          <button class="trt-ic" type="button" :disabled="!done.length" title="撤销这张表里的改动" aria-label="撤销" data-testid="table-undo" @click="step(true)"><Icon name="arrow-counter-clockwise" :size="15" /></button>
          <button class="trt-ic" type="button" :disabled="!undone.length" title="重做" aria-label="重做" data-testid="table-redo" @click="step(false)"><Icon name="arrow-clockwise" :size="15" /></button>
        </template>
        <button v-if="zoomable" class="trpg-btn trpg-btn--small" type="button" data-testid="table-zoom" @click="emit('zoom')">放大</button>
        <MoreMenu label="这张表的更多操作" :items="tableMenu" testid="table-more" @select="onTableMenu" />
      </div>
      <div class="trt-tags">
        <button v-for="t in tags" :key="t.key" class="trt-tag" type="button" :title="`去掉：${t.text}`" data-testid="table-tag" @click="dropTag(t.key)"><span>{{ t.text }}</span><Icon name="x" :size="11" /></button>
        <button v-if="tags.length || search" class="trt-clear" type="button" data-testid="table-clear" @click="clearAll">清除</button>
        <span class="trt-count" data-testid="table-count">{{ meta ? countText : '' }}</span>
      </div>
      <p v-if="note" class="trt-note" role="status" data-testid="table-ident">{{ note }}</p>

      <div ref="scroller" class="trt-scroll" :style="fill ? {} : { maxHeight: `${maxH}px` }" data-testid="table-scroll" @scroll="win.onScroll">
        <template v-if="meta && !narrow">
          <div class="trt-head" :style="template" role="row">
            <div :ref="keepHead(nameColumn ?? '')" class="trt-th trt-fix" role="columnheader"><span class="trt-th__t">{{ nameHead }} {{ nameColumn ? arrow(nameColumn) : nameArrow }}</span><MoreMenu v-if="nameColumn" :label="`${nameHead}这一列`" icon="caret-down" :items="columnMenu(true)" testid="table-col-name" @select="(k: string) => column({ key: nameColumn!, name: nameHead }, k)" /><MoreMenu v-else-if="nameParts.length" :label="`${nameHead}这一列`" icon="caret-down" :items="[{ key: 'asc', label: '从小到大' }, { key: 'desc', label: '从大到小' }]" testid="table-col-name" @select="(k: string) => sortByName(k === 'desc')" /></div>
            <div v-for="c in shown" :key="c.key" :ref="keepHead(c.key)" class="trt-th" role="columnheader"><span class="trt-th__t" :title="c.name">{{ c.name }} {{ arrow(c.key) }}</span><MoreMenu :label="`${c.name}这一列`" icon="caret-down" :items="columnMenu(false)" :testid="`table-col-${c.key}`" @select="(k: string) => column(c, k)" /></div>
            <div v-if="rowMenu" class="trt-th" />
          </div>
          <div class="trt-body" :style="{ height: `${total * rowH}px`, minWidth: template.minWidth }">
            <template v-for="i in win.indexes.value" :key="i">
              <div v-if="row(i)" class="trt-row" :class="{ 'is-focus': row(i)!.id === focus }" role="row" :style="{ top: `${i * rowH}px`, height: `${rowH}px`, ...template }" :data-testid="`table-row-${row(i)!.id}`">
                <div class="trt-td trt-fix" role="cell" :class="{ 'is-edited': nameColumn && changed(row(i)!, nameColumn) }">
                  <input v-if="editingCell && editingCell.id === row(i)!.id && editingCell.col === nameColumn" v-model="draft" class="trt-input" data-cell-input @keydown.enter.prevent="commit(row(i)!, nameColumn!)" @keydown.esc.stop.prevent="editingCell = null" @keydown.tab="tab(row(i)!, nameColumn!, $event)" @blur="commit(row(i)!, nameColumn!)" />
                  <template v-else>
                    <button v-if="editing && nameColumn" type="button" class="trt-cell" :data-testid="`table-name-${row(i)!.id}`" @click="begin(row(i)!, nameColumn)">{{ row(i)!.name }}</button>
                    <button v-else type="button" class="trt-link" :data-testid="`table-name-${row(i)!.id}`" @click="open(row(i)!)">{{ row(i)!.name }}</button>
                    <button v-if="editing" type="button" class="trt-ic trt-go" title="打开这一行" aria-label="打开这一行" :data-testid="`table-open-${row(i)!.id}`" @click="open(row(i)!)">↗</button>
                  </template>
                  <button v-if="nameColumn && changed(row(i)!, nameColumn)" type="button" class="trt-dot" :title="dotTitle(row(i)!, nameColumn)" aria-label="已修改" @mouseenter="loadOriginal(row(i)!, nameColumn!)" @click="dot(row(i)!, nameColumn!, $event)" />
                </div>
                <div v-for="c in shown" :key="c.key" class="trt-td" role="cell" :class="{ 'is-edited': changed(row(i)!, c.key) }" :data-testid="`table-cell-${row(i)!.id}-${c.key}`">
                  <template v-if="refCols.has(c.key)">
                    <button v-if="editing" type="button" class="trt-cell trt-cell--ref" @click="pickRef(row(i)!, c.key, $event)">
                      <template v-for="(l, n) in linksOf(row(i)!, c.key)" :key="n">{{ n ? '、' : '' }}<span v-if="l.to">{{ l.to.name }}</span><span v-else class="trt-gone">找不到 {{ l.missing }}</span></template>
                    </button>
                    <span v-else class="trt-refs">
                      <template v-for="(l, n) in linksOf(row(i)!, c.key)" :key="n">{{ n ? '、' : '' }}<button v-if="l.to" type="button" class="trt-link" @click="emit('open', l.to.ref, l.to.name)">{{ l.to.name }}</button><span v-else class="trt-gone">找不到 {{ l.missing }}</span></template>
                    </span>
                  </template>
                  <template v-else>
                    <input v-if="editingCell && editingCell.id === row(i)!.id && editingCell.col === c.key" v-model="draft" class="trt-input" data-cell-input @keydown.enter.prevent="commit(row(i)!, c.key)" @keydown.esc.stop.prevent="editingCell = null" @keydown.tab="tab(row(i)!, c.key, $event)" @blur="commit(row(i)!, c.key)" />
                    <button v-else-if="editing" type="button" class="trt-cell" :title="cellOf(row(i)!, c.key)" @click="begin(row(i)!, c.key)">{{ cellOf(row(i)!, c.key) }}</button>
                    <span v-else class="trt-text" :title="cellOf(row(i)!, c.key)">{{ cellOf(row(i)!, c.key) }}</span>
                  </template>
                  <button v-if="changed(row(i)!, c.key)" type="button" class="trt-dot" :title="dotTitle(row(i)!, c.key)" aria-label="已修改" :data-testid="`table-dot-${row(i)!.id}-${c.key}`" @mouseenter="loadOriginal(row(i)!, c.key)" @click="dot(row(i)!, c.key, $event)" />
                </div>
                <div v-if="rowMenu" class="trt-td"><MoreMenu :label="`${row(i)!.name} 的更多操作`" :items="rowMenu(row(i)!)" :testid="`table-menu-${row(i)!.id}`" @select="(k: string) => emit('rowSelect', k, row(i)!)" /></div>
              </div>
            </template>
          </div>
        </template>
        <div v-else-if="meta" class="trt-cards" :style="{ height: `${total * rowH}px` }" data-testid="table-cards">
          <template v-for="i in win.indexes.value" :key="i">
            <div v-if="row(i)" class="trt-card" :style="{ top: `${i * rowH}px`, height: `${rowH - 6}px` }" :data-testid="`table-card-${row(i)!.id}`">
              <button type="button" class="trt-card__head" :data-testid="`table-name-${row(i)!.id}`" @click="open(row(i)!)"><span>{{ row(i)!.name }}</span><Icon name="caret-right" :size="13" /></button>
              <p v-for="c in shown" :key="c.key" class="trt-card__line"><b>{{ c.name }}</b><span v-if="refCols.has(c.key)">{{ linksOf(row(i)!, c.key).map((l) => (l.to ? l.to.name : `找不到 ${l.missing}`)).join('、') }}</span><span v-else>{{ cellOf(row(i)!, c.key) }}</span><i v-if="changed(row(i)!, c.key)" class="trt-dot" title="已修改" /></p>
            </div>
          </template>
        </div>
        <p v-if="meta && !total" class="trt-empty" data-testid="table-empty">没有符合的行</p>
      </div>

      <Pop v-if="colsAt" label="显示的列" :at="colsAt" role="dialog" @close="colsAt = null">
        <div class="trt-filter" data-testid="table-cols-pop">
          <template v-if="narrow">
            <div v-if="nameParts.length" class="trt-colrow" data-testid="table-sheet-name">
              <span class="trt-colpick"><span>{{ nameHead }} {{ nameArrow }}</span></span>
              <button type="button" class="trt-ic" aria-label="名字从小到大" title="从小到大" data-testid="table-sheet-asc" @click="sortByName(false)"><Icon name="sort-ascending" :size="15" /></button>
              <button type="button" class="trt-ic" aria-label="名字从大到小" title="从大到小" data-testid="table-sheet-desc" @click="sortByName(true)"><Icon name="sort-descending" :size="15" /></button>
            </div>
            <div v-for="c in sheetCols" :key="c.key" class="trt-colrow" :data-testid="`table-sheet-${c.key}`">
              <label class="trt-colpick"><input v-if="canPick" type="checkbox" :disabled="c.fixed" :checked="c.fixed || shown.some((x) => x.key === c.key)" @change="toggleCol(c.key)" /><span>{{ c.name }} {{ arrow(c.key) }}</span></label>
              <button type="button" class="trt-ic" :aria-label="`${c.name}从小到大`" title="从小到大" data-testid="table-sheet-asc" @click="column(c, 'asc')"><Icon name="sort-ascending" :size="15" /></button>
              <button type="button" class="trt-ic" :aria-label="`${c.name}从大到小`" title="从大到小" data-testid="table-sheet-desc" @click="column(c, 'desc')"><Icon name="sort-descending" :size="15" /></button>
              <button type="button" class="trt-ic" :aria-label="`筛选${c.name}`" title="筛选这一列" data-testid="table-sheet-filter" @click="column(c, 'filter')"><Icon name="funnel" :size="15" /></button>
            </div>
          </template>
          <template v-else><label v-for="c in others" :key="c.key" class="trt-colpick"><input type="checkbox" :checked="shown.some((x) => x.key === c.key)" @change="toggleCol(c.key)" />{{ c.name }}</label></template>
        </div>
      </Pop>
      <FilterPop v-if="filtering" :at="filtering.at" :col="filtering.name" :has="filterOf(filtering.col).has" :picked="filterOf(filtering.col).picked" :load="() => model.values(filtering!.col)" @has="(t) => setHas(filtering!.col, t)" @pick="(v) => setPicked(filtering!.col, v)" @close="filtering = null" />
      <RefPick v-if="picking" :at="picking.at" :to="picking.ref.to" :label="picking.ref.toName" :current="picking.current" :many="picking.many" @pick="picked" @close="picking = null" />
      <Pop v-if="restore" label="这一格" :at="restore.at" @close="restore = null"><button class="nw-menu__item" type="button" role="menuitem" data-testid="table-restore" @click="doRestore">恢复导入原值</button></Pop>
    </template>
  </section>
</template>
