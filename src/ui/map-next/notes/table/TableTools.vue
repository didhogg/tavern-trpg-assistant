<script setup lang="ts">
// 鼠标停在表格上才出来的一层（稿 §5.4.7）：上面的 ⠿ 管这一列、左边的 ⠿ 管这一行（按住拖换位置，点一下出菜单），右边、底边的 ＋ 加列加行（按住往外拖几格加几个），两列中间的线拖着改宽窄，右键出行和列合在一起的菜单。
//   画在正文左边、右边和表格上下留的空里，出来时正文不动。拖动的算法在 drag.ts（搬自 Milkdown），改表在 ops.ts。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import type { Transaction } from '@tiptap/pm/state'
import type { Node as PMNode } from '@tiptap/pm/model'
import Icon from '../../../kit/Icon.vue'
import Pop from '../Pop.vue'
import { entriesText } from '../../../../core/map/journal'
import { docToEntries } from '../../../../core/map/note-doc'
import { dragOver, renderPreview, type Axis, type Box } from './drag'
import { addCols, addRows, alignOf, caretIn, clearCells, copyCol, copyRow, dropCol, dropRow, emptyTail, fitWidths, hasHead, moveCol, moveRow, nodeOn, resize, secretCells, setAlign, setWidths, sizeOf, sortRows, stylesOf, widthOf, type Align, type Spot } from './ops'
import { posOfTable } from './view'

const props = defineProps<{ editor: Editor; root: HTMLElement }>()
interface Hover { el: HTMLElement; table: HTMLTableElement; pos: number; row: number; col: number; /** 指着哪两列中间的线（左边那列）。 */ edge: number | null }
const hover = shallowRef<Hover | null>(null)
const menu = shallowRef<{ kind: 'col' | 'row' | 'both'; at: () => DOMRect | null } | null>(null)
const busy = ref(false)
const nodeAt = (pos: number): PMNode | null => { const n = nodeOn(props.editor.state.doc, pos); return n?.type.name === 'table' ? n : null }

// ───── 鼠标在哪张表的哪一格 ─────
const PAD = { left: 24, top: 22, right: 20, bottom: 20 }
let last: PointerEvent | null = null, frame = 0
function find(x: number, y: number): Hover | null {
  for (const el of props.root.querySelectorAll<HTMLElement>('.nw-pm > .nw-table, .nw-in > .nw-table')) {
    const table = el.querySelector('table')!, t = table.getBoundingClientRect(), s = table.parentElement!.getBoundingClientRect()
    if (x < s.left - PAD.left || x > Math.min(s.right, t.right) + PAD.right || y < t.top - PAD.top || y > t.bottom + PAD.bottom) continue
    const pos = posOfTable(el), cells = [...table.rows[0]!.cells]
    if (pos === null || !nodeAt(pos)) return null
    const at = (l: Array<{ a: number; b: number }>, v: number): number => { const i = l.findIndex((r) => v <= r.b); return i < 0 ? l.length - 1 : i }
    const xs = cells.map((c) => { const r = c.getBoundingClientRect(); return { a: r.left, b: r.right } }), ys = [...table.rows].map((c) => { const r = c.getBoundingClientRect(); return { a: r.top, b: r.bottom } })
    const edge = y >= t.top && y <= t.bottom ? xs.slice(0, -1).findIndex((r) => Math.abs(r.b - x) <= 4) : -1
    return { el, table, pos, row: at(ys, y), col: at(xs, x), edge: edge < 0 ? null : edge }
  }
  return null
}
function move(e: PointerEvent): void {
  if (e.pointerType === 'touch' || busy.value || menu.value || e.buttons) return
  last = e
  if (!frame) frame = requestAnimationFrame(() => { frame = 0; if (last && !busy.value && !menu.value) { hover.value = find(last.clientX, last.clientY); layout() } })
}
const leave = (): void => { if (!busy.value && !menu.value) hover.value = null }

// ───── 几样东西摆在哪（相对正文这一块） ─────
const spots = shallowRef<{ col: Box; row: Box; addCol: Box; addRow: Box; edge: Box | null } | null>(null)
function layout(): void {
  const h = hover.value
  if (!h || !h.table.isConnected || !h.table.rows[h.row] || !h.table.rows[0]!.cells[h.col]) { hover.value = null; spots.value = null; return } // 停着的那行、那列被撤销掉了
  const o = props.root.getBoundingClientRect(), t = h.table.getBoundingClientRect(), s = h.table.parentElement!.getBoundingClientRect(), left = Math.max(t.left, s.left), right = Math.min(t.right, s.right)
  const c = h.table.rows[0]!.cells[h.col]!.getBoundingClientRect(), r = h.table.rows[h.row]!.getBoundingClientRect(), mid = Math.min(Math.max((c.left + c.right) / 2, left + 14), right - 14)
  const e = h.edge === null ? null : h.table.rows[0]!.cells[h.edge]?.getBoundingClientRect().right ?? null
  spots.value = {
    col: { left: mid - 14 - o.left, top: t.top - 19 - o.top, width: 28, height: 18 }, row: { left: left - 21 - o.left, top: r.top + r.height / 2 - 14 - o.top, width: 18, height: 28 },
    addCol: { left: right + 3 - o.left, top: t.top - o.top, width: 14, height: t.height }, addRow: { left: left - o.left, top: t.bottom + 3 - o.top, width: right - left, height: 14 },
    edge: e === null || e < left || e > right ? null : { left: e - 4 - o.left, top: t.top - o.top, width: 9, height: t.height },
  }
}
const css = (b: Box): Record<string, string> => ({ left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` })
/** 每一下单独算一步撤销，挨得再近也不并在一起。 */
const go = (tr: Transaction | null): void => { if (tr) props.editor.view.dispatch(tr.docChanged ? closeHistory(tr) : tr) }
const after = (): void => { void nextTick(() => { props.editor.view.focus(); requestAnimationFrame(() => { if (last) { hover.value = find(last.clientX, last.clientY); layout() } }) }) }

/** 按住一样东西拖到松手；拖的时候按 Esc 不算。 */
function press(e: PointerEvent, o: { move: (e: PointerEvent, far: boolean) => void; done: (far: boolean) => void; stop: () => void }): void {
  if (e.button) return
  e.preventDefault(); e.stopPropagation()
  const x = e.clientX, y = e.clientY
  let far = false
  busy.value = true
  const mv = (m: PointerEvent): void => { last = m; if (!far && Math.hypot(m.clientX - x, m.clientY - y) > 4) far = true; o.move(m, far) }
  const end = (ok: boolean): void => { window.removeEventListener('pointermove', mv, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', no, true); window.removeEventListener('keydown', key, true); busy.value = false; o.stop(); if (ok) o.done(far); else after() }
  const up = (): void => end(true), no = (): void => end(false)
  const key = (k: KeyboardEvent): void => { if (k.key === 'Escape') { k.preventDefault(); k.stopImmediatePropagation(); end(false) } }
  window.addEventListener('pointermove', mv, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', no, true); window.addEventListener('keydown', key, true)
}

// ───── 拖行、拖列换位置；点一下出菜单 ─────
const ghost = ref<HTMLTableElement | null>(null), drag = shallowRef<{ ghost: { left: number; top: number }; line: Box } | null>(null)
function grab(axis: Axis, e: PointerEvent): void {
  const h = hover.value, t = h && nodeAt(h.pos)
  if (!h || !t) return
  const from = axis === 'row' ? h.row : h.col, first = axis === 'row' && hasHead(t) ? 1 : 0, still = from < first, btn = e.currentTarget as HTMLElement
  let to = from
  if (menu.value) { menu.value = null; e.preventDefault(); return }
  press(e, {
    move(m, far) {
      if (!far || still) return
      if (!drag.value && ghost.value) renderPreview(ghost.value, h.table, axis, from)
      const r = dragOver({ table: h.table, axis, from, x: m.clientX, y: m.clientY, origin: props.root.getBoundingClientRect(), first })
      to = r.to; drag.value = { ghost: r.ghost, line: r.line }
    },
    done(far) {
      if (!far) { menu.value = { kind: axis, at: () => btn.getBoundingClientRect() }; return }
      if (!still) go(axis === 'row' ? moveRow(props.editor.state, h.pos, from, to) : moveCol(props.editor.state, h.pos, from, to))
      after()
    },
    stop() { drag.value = null; ghost.value?.replaceChildren() },
  })
}

// ───── 右边、底边的 ＋ ─────
const adding = ref('')
function grow(axis: Axis, e: PointerEvent): void {
  const h = hover.value, t = h && nodeAt(h.pos)
  if (!h || !t) return
  const { rows, cols } = sizeOf(t), box = h.table.getBoundingClientRect(), unit = axis === 'col' ? Math.max(48, box.width / cols) : h.table.rows[rows - 1]!.getBoundingClientRect().height, x = e.clientX, y = e.clientY, can = emptyTail(t, axis), what = axis === 'col' ? '列' : '行'
  let by = 0
  press(e, {
    move(m, far) { if (!far) return; by = Math.round((axis === 'col' ? m.clientX - x : m.clientY - y) / unit); if (by < 0) by = Math.max(by, -can); adding.value = by > 0 ? `加 ${by} ${what}` : by < 0 ? `收 ${-by} ${what}` : '' },
    done(far) {
      const n = far ? by : 1
      if (n) go(resize(props.editor.state, h.pos, axis, n))
      if (n > 0) go(caretIn(props.editor.state.tr, axis === 'col' ? { pos: h.pos, row: 0, col: cols } : { pos: h.pos, row: rows, col: 0 }))
      after()
    },
    stop() { adding.value = '' },
  })
}

// ───── 拖两列中间的线 ─────
function widen(e: PointerEvent): void {
  const h = hover.value, t = h && nodeAt(h.pos)
  if (!h || !t || h.edge === null) return
  const i = h.edge, px = [...h.table.rows[0]!.cells].map((c) => c.getBoundingClientRect().width), own = stylesOf(t).map(widthOf), base = own.every((w) => w !== null) ? own as number[] : fitWidths(px), pair = base[i]! + base[i + 1]!, x = e.clientX, cols = h.table.querySelectorAll<HTMLElement>('col')
  let now = base
  press(e, {
    move(m) {
      const a = Math.min(Math.max(Math.round(((px[i]! + m.clientX - x) / (px[i]! + px[i + 1]!)) * pair * 10) / 10, 0.5), Math.round((pair - 0.5) * 10) / 10)
      now = base.map((w, k) => (k === i ? a : k === i + 1 ? Math.round((pair - a) * 10) / 10 : w))
      now.forEach((w, k) => { cols[k]!.style.width = `${(w / 12) * 100}%` })
      layout()
    },
    done(far) { if (far) go(setWidths(props.editor.state, h.pos, now)); after() },
    stop() { cols.forEach((c, k) => { c.style.width = own[k] === null || own[k] === undefined ? '' : `${(own[k]! / 12) * 100}%` }) },
  })
}

// ───── 菜单 ─────
const spot = computed((): Spot => ({ pos: hover.value?.pos ?? 0, row: hover.value?.row ?? 0, col: hover.value?.col ?? 0 }))
const live = computed(() => { void menu.value; const t = hover.value && nodeAt(hover.value.pos); return t ? { ...sizeOf(t), head: hasHead(t), align: alignOf(stylesOf(t)[hover.value!.col]) } : null })
function act(f: (s: typeof props.editor.state, at: Spot) => Transaction | null, caret?: (at: Spot) => Spot): void {
  const at = spot.value
  menu.value = null
  go(f(props.editor.state, at))
  if (caret && nodeAt(at.pos)) go(caretIn(props.editor.state.tr, caret(at)))
  after()
}
const textOf = (c: PMNode): string => entriesText(docToEntries({ type: 'doc', content: [c.firstChild!.toJSON()] } as never))
const ALIGNS: ReadonlyArray<{ id: Align; label: string }> = [{ id: 'left', label: '靠左' }, { id: 'center', label: '居中' }, { id: 'right', label: '靠右' }]
function context(e: MouseEvent): void {
  if (!(e.target as HTMLElement).closest?.('.nw-table__scroll td, .nw-table__scroll th')) return
  const h = find(e.clientX, e.clientY)
  if (!h) return
  e.preventDefault()
  hover.value = h; layout()
  const x = e.clientX, y = e.clientY
  menu.value = { kind: 'both', at: () => new DOMRect(x, y, 1, 1) }
}
/** 停着的这张表自己变高变矮了（掷出结果、别处加了行）：几样东西跟着挪。 */
const ro = new ResizeObserver(() => requestAnimationFrame(() => { if (hover.value && !busy.value) layout() }))
watch(() => hover.value?.el, (el) => { ro.disconnect(); if (el) ro.observe(el) })
const scrolled = (): void => { if (hover.value) layout() }
onMounted(() => { props.root.addEventListener('pointermove', move); props.root.addEventListener('pointerleave', leave); props.root.addEventListener('contextmenu', context); props.root.addEventListener('scroll', scrolled, true) })
onBeforeUnmount(() => { props.root.removeEventListener('pointermove', move); props.root.removeEventListener('pointerleave', leave); props.root.removeEventListener('contextmenu', context); props.root.removeEventListener('scroll', scrolled, true); ro.disconnect(); if (frame) cancelAnimationFrame(frame) })
</script>

<template>
  <template v-if="hover && spots && live">
    <button v-show="!busy || menu" class="nw-grip nw-grip--col" type="button" tabindex="-1" data-pop-owner title="按住拖换位置，点一下出菜单" aria-label="这一列" aria-haspopup="menu" :aria-expanded="menu?.kind === 'col'" :style="css(spots.col)" data-testid="note-table-col" @pointerdown="grab('col', $event)"><Icon name="dots-six" :size="14" /></button>
    <button v-show="!busy || menu" class="nw-grip nw-grip--row" type="button" tabindex="-1" data-pop-owner title="按住拖换位置，点一下出菜单" aria-label="这一行" aria-haspopup="menu" :aria-expanded="menu?.kind === 'row'" :style="css(spots.row)" data-testid="note-table-row" @pointerdown="grab('row', $event)"><Icon name="dots-six-vertical" :size="14" /></button>
    <button v-show="hover.col === live.cols - 1 || adding" class="nw-grow" type="button" tabindex="-1" title="加一列；按住往外拖，拖几格加几列" aria-label="加一列" :style="css(spots.addCol)" data-testid="note-table-add-col" @pointerdown="grow('col', $event)"><Icon name="plus" :size="12" /></button>
    <button v-show="hover.row === live.rows - 1 || adding" class="nw-grow" type="button" tabindex="-1" title="加一行；按住往外拖，拖几格加几行" aria-label="加一行" :style="css(spots.addRow)" data-testid="note-table-add-row" @pointerdown="grow('row', $event)"><Icon name="plus" :size="12" /></button>
    <i v-if="spots.edge" class="nw-edge" :style="css(spots.edge)" data-testid="note-table-edge" @pointerdown="widen" />
    <span v-if="adding" class="nw-adding" role="status" :style="{ left: `${spots.addRow.left + spots.addRow.width}px`, top: `${spots.addRow.top}px` }">{{ adding }}</span>
  </template>
  <table v-show="drag" ref="ghost" class="nw-ghost" aria-hidden="true" :style="drag ? { left: `${drag.ghost.left}px`, top: `${drag.ghost.top}px` } : {}" />
  <i v-if="drag" class="nw-dropline" aria-hidden="true" :style="css(drag.line)" />
  <Pop v-if="menu && live" :label="menu.kind === 'row' ? '这一行' : menu.kind === 'col' ? '这一列' : '这一格'" :at="menu.at" @close="menu = null; after()">
    <div class="nw-menu nw-tmenu" :data-both="menu.kind === 'both'" data-testid="note-table-menu">
      <div v-if="menu.kind !== 'row'" class="nw-tmenu__part">
        <h5 v-if="menu.kind === 'both'" class="nw-menu__head">这一列</h5>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => addCols(s, a.pos, a.col), (a) => a)">左边加一列</button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => addCols(s, a.pos, a.col + 1), (a) => ({ ...a, col: a.col + 1 }))">右边加一列</button>
        <button class="nw-menu__item" type="button" role="menuitem" :disabled="spot.col === 0" @click="act((s, a) => moveCol(s, a.pos, a.col, a.col - 1))">往左挪</button>
        <button class="nw-menu__item" type="button" role="menuitem" :disabled="spot.col === live.cols - 1" @click="act((s, a) => moveCol(s, a.pos, a.col, a.col + 1))">往右挪</button>
        <div class="nw-tmenu__align"><div class="nw-mode" role="group" aria-label="对齐"><button v-for="x in ALIGNS" :key="x.id" type="button" :aria-pressed="live.align === x.id" @click="act((s, a) => setAlign(s, a, x.id))">{{ x.label }}</button></div></div>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => sortRows(s, a.pos, a.col, false, textOf))">从小到大排</button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => sortRows(s, a.pos, a.col, true, textOf))">从大到小排</button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => secretCells(s, { pos: a.pos, col: a.col }))">秘密</button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => copyCol(s, a.pos, a.col))">复制这一列</button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => clearCells(s, { pos: a.pos, col: a.col }))">清空这一列</button>
        <button class="nw-menu__item nw-menu__item--danger nw-menu__item--sep" type="button" role="menuitem" @click="act((s, a) => dropCol(s, a.pos, a.col))">删除这一列</button>
      </div>
      <div v-if="menu.kind !== 'col'" class="nw-tmenu__part">
        <h5 v-if="menu.kind === 'both'" class="nw-menu__head">这一行</h5>
        <button class="nw-menu__item" type="button" role="menuitem" :disabled="live.head && spot.row === 0" title="" @click="act((s, a) => addRows(s, a.pos, a.row), (a) => a)">上面加一行</button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => addRows(s, a.pos, a.row + 1), (a) => ({ ...a, row: a.row + 1 }))">下面加一行</button>
        <button class="nw-menu__item" type="button" role="menuitem" :disabled="spot.row <= (live.head ? 1 : 0)" @click="act((s, a) => moveRow(s, a.pos, a.row, a.row - 1))">往上挪</button>
        <button class="nw-menu__item" type="button" role="menuitem" :disabled="spot.row === live.rows - 1 || (live.head && spot.row === 0)" @click="act((s, a) => moveRow(s, a.pos, a.row, a.row + 1))">往下挪</button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => secretCells(s, { pos: a.pos, row: a.row }))">秘密</button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => copyRow(s, a.pos, a.row))">复制这一行</button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => clearCells(s, { pos: a.pos, row: a.row }))">清空这一行</button>
        <button class="nw-menu__item nw-menu__item--danger nw-menu__item--sep" type="button" role="menuitem" @click="act((s, a) => dropRow(s, a.pos, a.row))">删除这一行</button>
      </div>
    </div>
  </Pop>
</template>
