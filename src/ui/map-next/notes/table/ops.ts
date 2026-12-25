// 表格的操作（稿 §5.4.7）：加删行列、换位置、排序、列宽、对齐、秘密、随机表的号。每个都是「给一个状态，交回改好的一步」，不碰界面。
//   行列的增删挪用 prosemirror-tables 自己的；列宽和对齐记成作者的写法 col-3-5 text-center（十二分之几，能到十分之一）。
import type { Mark, Node as PMNode } from '@tiptap/pm/model'
import { TextSelection, type EditorState, type Transaction } from '@tiptap/pm/state'
import { CellSelection, TableMap, addColumn, addRow, removeColumn, removeRow } from '@tiptap/pm/tables'
import { docToEntries } from '../../../../core/map/note-doc'
import { evenNumbers, headFormula, rollTableOf, type RollTable } from '../../../../core/rolltable'

type Row = Record<string, unknown>
export interface Spot { /** 表格在正文里的位置。 */ pos: number; row: number; col: number }
const tableAt = (doc: PMNode, pos: number): PMNode | null => { const n = doc.nodeAt(pos); return n?.type.name === 'table' ? n : null }
const rectOf = (doc: PMNode, pos: number) => { const table = tableAt(doc, pos)!, map = TableMap.get(table); return { map, table, tableStart: pos + 1, left: 0, top: 0, right: map.width, bottom: map.height } }
export const cellPos = (doc: PMNode, s: Spot): number => { const t = tableAt(doc, s.pos)!, m = TableMap.get(t); return s.pos + 1 + m.map[s.row * m.width + s.col]! }
export const hasHead = (t: PMNode): boolean => { const r = t.firstChild; if (!r?.childCount) return false; let all = true; r.forEach((c) => { if (c.type.name !== 'tableHeader') all = false }); return all }
export const sizeOf = (t: PMNode): { rows: number; cols: number } => ({ rows: t.childCount, cols: t.firstChild?.childCount ?? 0 })

// ───── 列宽、对齐：作者的写法 ─────
const COL = /\bcol-(\d{1,2})(?:-(\d{1,2}))?\b/, ALIGN = /\btext-(center|right|left)\b/
export type Align = 'left' | 'center' | 'right'
/** 十二分之几；没写 = null。 */
export const widthOf = (style: unknown): number | null => { const m = typeof style === 'string' ? COL.exec(style) : null; return m ? Number(m[1]) + (m[2] ? Number(`0.${m[2]}`) : 0) : null }
export const alignOf = (style: unknown): Align => ((typeof style === 'string' ? ALIGN.exec(style)?.[1] : undefined) as Align | undefined) ?? 'left'
export function styleWith(style: unknown, change: { width?: number | null; align?: Align }): string | null {
  const rest = (typeof style === 'string' ? style : '').replace(COL, '').replace(ALIGN, '').split(/\s+/).filter(Boolean)
  const w = change.width === undefined ? widthOf(style) : change.width, a = change.align ?? alignOf(style)
  const tenths = w === null ? 0 : Math.max(1, Math.round(w * 10)), out = [...(tenths ? [`col-${Math.floor(tenths / 10)}${tenths % 10 ? `-${tenths % 10}` : ''}`] : []), ...(a === 'left' ? [] : [`text-${a}`]), ...rest]
  return out.join(' ') || null
}
/** 几列加起来正好十二分，每列是十分之一的整数倍（最小 0.5）。 */
export function fitWidths(raw: readonly number[]): number[] {
  const sum = raw.reduce((a, b) => a + b, 0) || 1, min = 5, t = raw.map((w) => Math.max(min, (w / sum) * 120)), out = t.map(Math.floor)
  let left = 120 - out.reduce((a, b) => a + b, 0)
  const order = t.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]).map((x) => x[1])
  for (let i = 0; left > 0; i++, left--) out[order[i % order.length]!]!++
  while (left < 0) { const i = out.indexOf(Math.max(...out)); if (out[i]! <= min) break; out[i]!--; left++ }
  return out.map((v) => v / 10)
}
export const stylesOf = (t: PMNode): Array<string | null> => { const l: Array<string | null> = []; t.firstChild?.forEach((c) => l.push((c.attrs.colStyle as string | null) ?? null)); return l }
function putStyles(tr: Transaction, pos: number, styles: readonly (string | null)[]): Transaction {
  tableAt(tr.doc, pos)!.forEach((r, ro) => r.forEach((c, co, i) => { const s = styles[i] ?? null; if ((c.attrs.colStyle ?? null) !== s) tr.setNodeAttribute(pos + 2 + ro + co, 'colStyle', s) }))
  return tr
}
export const setWidths = (s: EditorState, pos: number, widths: readonly number[] | null): Transaction => putStyles(s.tr, pos, stylesOf(tableAt(s.doc, pos)!).map((x, i) => styleWith(x, { width: widths ? widths[i]! : null })))
export const setAlign = (s: EditorState, at: Spot, align: Align): Transaction => putStyles(s.tr, at.pos, stylesOf(tableAt(s.doc, at.pos)!).map((x, i) => (i === at.col ? styleWith(x, { align }) : x)))

/** 这个位置上是什么；正文变短、位置已经不在了 = null。 */
export const nodeOn = (doc: PMNode, pos: number): PMNode | null => (pos >= 0 && pos <= doc.content.size ? doc.nodeAt(pos) : null)

// ───── 光标 ─────
/** 光标停在这一格的字后面（不把整格选中，接着打字不会盖掉原来的）。 */
export function caretIn(tr: Transaction, at: Spot): Transaction { const p = cellPos(tr.doc, at), c = tr.doc.nodeAt(p)!; return tr.setSelection(TextSelection.near(tr.doc.resolve(p + c.nodeSize - 2), -1)).scrollIntoView() }

// ───── 加、删、挪 ─────
/** 几个动作一个接一个做，合成一步（表格命令自己会换算位置，不能几次挤在同一步里）。 */
function chain(s: EditorState, ...fs: Array<(st: EditorState) => Transaction | null>): Transaction {
  const all = s.tr
  let st = s
  for (const f of fs) { const tr = f(st); if (!tr) continue; tr.steps.forEach((x) => all.step(x)); st = st.apply(tr) }
  return all
}
const times = <A,>(n: number, f: (i: number) => A): A[] => Array.from({ length: n }, (_, i) => f(i))
export function addCols(s: EditorState, pos: number, at: number, count = 1): Transaction {
  const old = stylesOf(tableAt(s.doc, pos)!), tr = chain(s, ...times(count, () => (st: EditorState) => addColumn(st.tr, rectOf(st.doc, pos), at)))
  const next: Array<string | null> = [...old.slice(0, at), ...Array.from({ length: count }, () => null), ...old.slice(at)]
  if (old.some((x) => widthOf(x) !== null)) {
    // 新的一列占平均的一份，原来几列按比例让出来
    const each = 12 / old.length, w = fitWidths(next.map((x) => widthOf(x) ?? each))
    return putStyles(tr, pos, next.map((x, i) => styleWith(x, { width: w[i]! })))
  }
  return putStyles(tr, pos, next)
}
export function addRows(s: EditorState, pos: number, at: number, count = 1): Transaction {
  const styles = stylesOf(tableAt(s.doc, pos)!)
  return putStyles(chain(s, ...times(count, () => (st: EditorState) => addRow(st.tr, rectOf(st.doc, pos), at))), pos, styles)
}
/** 删到一行一列都不剩 = 整张表没了，留一行空的好接着写。 */
const dropTable = (s: EditorState, pos: number): Transaction => { const t = tableAt(s.doc, pos)!, tr = s.tr.replaceWith(pos, pos + t.nodeSize, s.schema.nodes.paragraph!.create()); return tr.setSelection(TextSelection.create(tr.doc, pos + 1)) }
export function dropCol(s: EditorState, pos: number, col: number): Transaction {
  const t = tableAt(s.doc, pos)!, styles = stylesOf(t).filter((_, i) => i !== col), tr = s.tr
  if (!styles.length) return dropTable(s, pos)
  removeColumn(tr, rectOf(tr.doc, pos), col)
  if (!styles.some((x) => widthOf(x) !== null)) return tr
  const w = fitWidths(styles.map((x) => widthOf(x) ?? 1))
  return putStyles(tr, pos, styles.map((x, i) => styleWith(x, { width: w[i]! })))
}
export function dropRow(s: EditorState, pos: number, row: number): Transaction {
  if (tableAt(s.doc, pos)!.childCount === 1) return dropTable(s, pos)
  const tr = s.tr
  removeRow(tr, rectOf(tr.doc, pos), row)
  return tr
}
/** 挪完交给画面闪一下：挪到了哪张表的第几行（列）。 */
export const MOVED = 'trpgMoved'
export interface Moved { pos: number; axis: 'row' | 'col'; index: number }
/** 按位置直接重排节点（不看光标在哪）：列宽、对齐记在格子上，跟着走。光标原来在这张表里就跟着它那一格走。 */
function reorder(s: EditorState, pos: number, axis: 'row' | 'col', from: number, to: number): Transaction | null {
  const t = tableAt(s.doc, pos), n = t ? sizeOf(t)[axis === 'row' ? 'rows' : 'cols'] : 0
  if (!t || from === to || from < 0 || to < 0 || from >= n || to >= n) return null
  const order = times(n, (i) => i)
  order.splice(to, 0, ...order.splice(from, 1))
  const rows = t.content.content, next = axis === 'row' ? order.map((i) => rows[i]!) : rows.map((r) => r.type.create(r.attrs, order.map((i) => r.child(i))))
  const tr = s.tr.replaceWith(pos + 1, pos + t.nodeSize - 1, next), { $from } = s.selection
  if ($from.pos > pos && s.selection.to < pos + t.nodeSize) for (let d = $from.depth; d > 0; d--) {
    if (!/^table(Cell|Header)$/.test($from.node(d).type.name)) continue
    const map = TableMap.get(t), rect = map.findCell($from.before(d) - pos - 1), at = { pos, row: rect.top, col: rect.left }
    at[axis] = order.indexOf(at[axis])
    tr.setSelection(TextSelection.near(tr.doc.resolve(cellPos(tr.doc, at) + ($from.pos - $from.before(d)))))
    break
  }
  return tr.setMeta(MOVED, { pos, axis, index: to } satisfies Moved)
}
export const moveCol = (s: EditorState, pos: number, from: number, to: number): Transaction | null => reorder(s, pos, 'col', from, to)
/** 表头那一行不动，别的行也挪不到它上面。 */
export function moveRow(s: EditorState, pos: number, from: number, to: number): Transaction | null {
  const t = tableAt(s.doc, pos)!, top = hasHead(t) ? 1 : 0, at = Math.min(Math.max(to, top), t.childCount - 1)
  return from < top ? null : reorder(s, pos, 'row', from, at)
}
/** 最后几行（列）是空的才收得掉：能收几个。 */
export function emptyTail(t: PMNode, axis: 'row' | 'col'): number {
  const { rows, cols } = sizeOf(t), blank = (r: number, c: number): boolean => !t.child(r).child(c).textContent && t.child(r).child(c).firstChild!.childCount === 0
  let n = 0
  if (axis === 'row') { while (n < rows - 1 && Array.from({ length: cols }, (_, c) => blank(rows - 1 - n, c)).every(Boolean)) n++; return Math.min(n, rows - (hasHead(t) ? 2 : 1)) }
  while (n < cols - 1 && Array.from({ length: rows }, (_, r) => blank(r, cols - 1 - n)).every(Boolean)) n++
  return n
}
/** 往外拖几格加几个，往回拖收几个空的。 */
export function resize(s: EditorState, pos: number, axis: 'row' | 'col', by: number): Transaction | null {
  const t = tableAt(s.doc, pos)!, { rows, cols } = sizeOf(t)
  if (by > 0) return axis === 'row' ? addRows(s, pos, rows, by) : addCols(s, pos, cols, by)
  const n = Math.min(-by, emptyTail(t, axis))
  return n <= 0 ? null : chain(s, ...times(n, (i) => (st: EditorState) => (axis === 'row' ? dropRow(st, pos, rows - 1 - i) : dropCol(st, pos, cols - 1 - i))))
}

// ───── 一行、一列、整张 ─────
const cellsOf = (doc: PMNode, at: { pos: number; row?: number; col?: number }): Array<{ pos: number; node: PMNode }> => {
  const t = tableAt(doc, at.pos)!, out: Array<{ pos: number; node: PMNode }> = []
  t.forEach((r, ro, ri) => r.forEach((c, co, ci) => { if ((at.row === undefined || at.row === ri) && (at.col === undefined || at.col === ci)) out.push({ pos: at.pos + 2 + ro + co, node: c }) }))
  return out
}
/** 清空一列时表头留着，只清下面的。 */
export function clearCells(s: EditorState, at: { pos: number; row?: number; col?: number }): Transaction { const tr = s.tr, keep = at.row === undefined && hasHead(tableAt(s.doc, at.pos)!) ? 1 : 0, l = cellsOf(s.doc, at); for (const c of l.slice(at.col === undefined ? 0 : keep).reverse()) if (c.node.firstChild!.content.size) tr.delete(c.pos + 2, c.pos + c.node.nodeSize - 2); return tr }
/** 整行（列）的字都是秘密了就去掉，不然都盖上。 */
export function secretCells(s: EditorState, at: { pos: number; row?: number; col?: number }): Transaction {
  const mark = s.schema.marks.secret!, cells = cellsOf(s.doc, at).filter((c) => c.node.firstChild!.content.size), tr = s.tr
  let all = cells.length > 0
  for (const c of cells) c.node.firstChild!.forEach((n) => { if (!mark.isInSet(n.marks)) all = false })
  for (const c of cells) { const a = c.pos + 2, b = c.pos + c.node.nodeSize - 2; if (all) tr.removeMark(a, b, mark); else tr.addMark(a, b, mark.create()) }
  return tr
}
export const copyRow = (s: EditorState, pos: number, row: number): Transaction => { const t = tableAt(s.doc, pos)!; let at = pos + 1; for (let i = 0; i <= row; i++) at += t.child(i).nodeSize; const src = t.child(row), kinds = s.schema.nodes, body = src.type.create(src.attrs, src.content.content.map((c) => kinds.tableCell!.create(c.attrs, c.content))); return s.tr.insert(at, body) }
export function copyCol(s: EditorState, pos: number, col: number): Transaction {
  const src: PMNode[] = []; tableAt(s.doc, pos)!.forEach((r) => src.push(r.child(col)))
  const tr = addCols(s, pos, col + 1)
  for (let r = src.length - 1; r >= 0; r--) { const p = cellPos(tr.doc, { pos, row: r, col: col + 1 }), n = tr.doc.nodeAt(p)!; tr.replaceWith(p + 1, p + n.nodeSize - 1, src[r]!.content) }
  return tr
}
export function setHead(s: EditorState, pos: number, on: boolean): Transaction { const tr = s.tr, kind = s.schema.nodes[on ? 'tableHeader' : 'tableCell']!; for (const c of cellsOf(s.doc, { pos, row: 0 })) tr.setNodeMarkup(c.pos, kind, c.node.attrs); return tr }

/** 一格里的字当数看：1,200、3/4、12 只 都认得出前面的数。 */
export function numberIn(s: string): number | null { const m = /^\s*([+-]?\d[\d,]*(?:\.\d+)?)(?:\s*\/\s*(\d+))?/.exec(s); if (!m) return null; const a = Number(m[1]!.replace(/,/g, '')); return m[2] ? a / Number(m[2]) : a }
export function sortRows(s: EditorState, pos: number, col: number, down: boolean, textOf: (cell: PMNode) => string): Transaction | null {
  const t = tableAt(s.doc, pos)!, rows = t.content.content, top = hasHead(t) ? 1 : 0, body = rows.slice(top)
  const keyed = body.map((r, i) => { const text = textOf(r.child(col)).trim(); return { r, i, text, n: numberIn(text) } })
  const cmp = (a: typeof keyed[number], b: typeof keyed[number]): number => { if (!a.text || !b.text) return a.text ? -1 : b.text ? 1 : 0; const d = a.n !== null && b.n !== null ? a.n - b.n : a.n !== null ? -1 : b.n !== null ? 1 : a.text.localeCompare(b.text, 'zh', { numeric: true }); return down ? -d : d }
  const next = [...keyed].sort((a, b) => cmp(a, b) || a.i - b.i)
  if (next.every((x, i) => x.i === i)) return null
  return s.tr.replaceWith(pos + 1, pos + t.nodeSize - 1, [...rows.slice(0, top), ...next.map((x) => x.r)])
}

// ───── 随机表 ─────
const seen = new WeakMap<PMNode, { table: Row; roll: RollTable | null }>()
/** 这张表存成什么样、能不能掷（按节点记着，没改过不重算）。 */
export function tableInfo(t: PMNode): { table: Row; roll: RollTable | null } {
  const hit = seen.get(t)
  if (hit) return hit
  const table = (docToEntries({ type: 'doc', content: [t.toJSON()] } as never)[0] ?? {}) as Row, out = { table, roll: rollTableOf(table) }
  seen.set(t, out)
  return out
}
const formulaOf = (t: PMNode): string | null => (hasHead(t) && sizeOf(t).cols > 1 ? headFormula((tableInfo(t).table.colLabels as unknown[] | undefined)?.[0]) : null)
const firstCells = (t: PMNode): string[] => { const out: string[] = []; t.forEach((r, _o, i) => { if (i || !hasHead(t)) out.push(r.firstChild!.textContent || (r.firstChild!.firstChild!.childCount ? '\uFFFC' : '')) }); return out }
const restOf = (t: PMNode): string => { const l: unknown[] = []; t.forEach((r, _o, i) => { if (i) l.push(r.content.content.slice(1).map((c) => c.toJSON() as unknown)) }); return JSON.stringify(l) }
const same = (a: readonly string[], b: readonly string[] | null): boolean => !!b && a.length === b.length && a.every((x, i) => x === b[i])
/** 号那一列只写几个数字，收成 col-3，剩下的平分；自己拖过列宽的、超过四列的不动。 */
const rollStyles = (t: PMNode): Array<string | null> | null => { const l = stylesOf(t); return l.length < 2 || l.length > 4 || l.some((x) => widthOf(x) !== null) ? null : l.map((x, i) => styleWith(x, { width: i ? 9 / (l.length - 1) : 3 })) }
/**
 * 第一次变成随机表，号那一列收窄。
 * 左上角是骰式、第一列空着，就按行数平均分号；号还是自动分的那一套时，加行删行、换次序、换骰子跟着重分。自己改过号以后不再动。
 * 交回要补的一步；不用补 = null。
 */
export function renumber(before: EditorState, after: EditorState): Transaction | null {
  const list = (d: PMNode): Array<{ pos: number; node: PMNode }> => { const l: Array<{ pos: number; node: PMNode }> = []; d.descendants((n, pos) => { if (n.type.name === 'table') { l.push({ pos, node: n }); return false } return n.isBlock && !n.isTextblock }); return l }
  const olds = list(before.doc), now = list(after.doc), tr = after.tr
  now.forEach((x, i) => {
    const f = formulaOf(x.node), old = olds.length === now.length ? olds[i]!.node : null
    if (!f || old === x.node) return
    const narrow = old && formulaOf(old) ? null : rollStyles(x.node)
    if (narrow) putStyles(tr, x.pos, narrow) // 只改格子上的记号，后面算的位置不变
    const cells = firstCells(x.node), want = evenNumbers(f, cells.length)
    if (!want || same(cells, want)) return
    const oldF = old && formulaOf(old), oldCells = old ? firstCells(old) : [], moved = !old || oldF !== f || oldCells.length !== cells.length || restOf(old) !== restOf(x.node)
    const auto = cells.every((c) => !c) || (!!old && !!oldF && oldCells.some(Boolean) && same(oldCells, evenNumbers(oldF, oldCells.length)))
    if (!moved || !auto) return
    // 只在某一格里打字（行数、次序都没变）不算挪动
    if (old && oldF === f && oldCells.length === cells.length && same(cells, oldCells)) return
    const top = hasHead(x.node) ? 1 : 0
    for (let r = cells.length - 1; r >= 0; r--) {
      const p = tr.mapping.map(cellPos(after.doc, { pos: x.pos, row: r + top, col: 0 })), c = tr.doc.nodeAt(p)!, marks: readonly Mark[] = c.firstChild!.firstChild?.marks ?? []
      if (cells[r] === want[r]) continue
      if (want[r]) tr.replaceWith(p + 2, p + c.nodeSize - 2, after.schema.text(want[r]!, marks)); else tr.delete(p + 2, p + c.nodeSize - 2)
    }
  })
  return tr.docChanged ? tr : null
}
/** 变成随机表：最左边加一列，表头写骰式，号自己编；没有表头的先把第一行上面加一行当表头。已经是骰式表头的只换骰式。 */
export function makeRoll(s: EditorState, pos: number, formula: string): Transaction {
  const already = formulaOf(tableAt(s.doc, pos)!) !== null, here = (st: EditorState): PMNode => tableAt(st.doc, pos)!
  return chain(s,
    (st) => (hasHead(here(st)) ? null : addRows(st, pos, 0)),
    (st) => (hasHead(here(st)) ? null : setHead(st, pos, true)),
    (st) => { const t = here(st); return already || (sizeOf(t).cols > 1 && !t.firstChild!.firstChild!.firstChild!.childCount && firstCells(t).every((c) => !c)) ? null : addCols(st, pos, 0) },
    (st) => { const l = already ? null : rollStyles(here(st)); return l && putStyles(st.tr, pos, l) },
    (st) => { const p = cellPos(st.doc, { pos, row: 0, col: 0 }), c = st.doc.nodeAt(p)!; return st.tr.replaceWith(p + 2, p + c.nodeSize - 2, st.schema.nodes.pill!.create({ raw: `{@dice ${formula}}`, text: null })) },
  )
}
/** 选中整行、整列、整张。 */
export const cellSelection = (doc: PMNode, at: { pos: number; row?: number; col?: number }): CellSelection => { const t = tableAt(doc, at.pos)!, { rows, cols } = sizeOf(t); return CellSelection.create(doc, cellPos(doc, { pos: at.pos, row: at.row ?? 0, col: at.col ?? 0 }), cellPos(doc, { pos: at.pos, row: at.row ?? rows - 1, col: at.col ?? cols - 1 })) }
