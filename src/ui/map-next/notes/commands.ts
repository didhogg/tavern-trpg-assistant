// 编辑动作（稿 §5.4.5、§5.4.6、§5.4.9）：换样子、设秘密、挪、复制、删、插、跳出块。工具条、浮条、单子、快捷键都调这里，不各写一份。
//   只算「这一步之后文档变成什么」，不碰界面；选区按「第几行、第几个字」记，换完样子光标还在原来那个字上。
import { NodeSelection, Selection, TextSelection, type EditorState, type Transaction } from '@tiptap/pm/state'
import { Fragment, type Node as PMNode, type ResolvedPos, type Schema } from '@tiptap/pm/model'
import { CellSelection } from '@tiptap/pm/tables'
import { LISTS, MAX_LIST_DEPTH, fitBox, type DocNode } from '../../../core/map/note-doc'

export type Kind = 'p' | 'h1' | 'h2' | 'ul' | 'ol' | 'task' | 'quote' | 'callout'
export type Dispatch = ((tr: Transaction) => void) | undefined
/** 能放好几块的地方。 */
const HOLDERS: ReadonlySet<string> = new Set(['doc', 'secretBlock', 'secretInner', 'quote', 'callout'])
const BOX: ReadonlySet<string> = new Set(['quote', 'callout'])
const SECRETS: ReadonlySet<string> = new Set(['secretBlock', 'secretInner'])
const LIST_OF: Partial<Record<Kind, string>> = { ul: 'bulletList', ol: 'orderedList', task: 'taskList' }
const KIND_OF: Record<string, Kind> = { bulletList: 'ul', orderedList: 'ol', taskList: 'task' }
const fromJSON = (schema: Schema, l: readonly DocNode[]): PMNode[] => l.map((n) => schema.nodeFromJSON(n))
const toJSON = (l: readonly PMNode[]): DocNode[] => l.map((n) => n.toJSON() as DocNode)

/** 光标往上数，最近的一层符合条件的；没有 = -1。 */
export function depthOf($p: ResolvedPos, test: (n: PMNode) => boolean): number { for (let d = $p.depth; d >= 0; d--) if (test($p.node(d))) return d; return -1 }
export const inCell = (s: EditorState): boolean => s.selection instanceof CellSelection || depthOf(s.selection.$from, (n) => n.type.name === 'tableCell' || n.type.name === 'tableHeader') >= 0

/** 选中的东西落在哪个容器的第几块到第几块（不含 to）。 */
export interface Span { holder: PMNode; depth: number; from: number; to: number; start: number; end: number }
export function spanOf(sel: Selection): Span {
  const { $from, $to } = sel
  let depth = $from.sharedDepth($to.pos)
  while (depth > 0 && !HOLDERS.has($from.node(depth).type.name)) depth--
  const holder = $from.node(depth), from = $from.index(depth), to = Math.max(from + 1, $to.indexAfter(depth))
  const start = $from.posAtIndex(from, depth)
  let end = start
  for (let i = from; i < Math.min(to, holder.childCount); i++) end += holder.child(i).nodeSize
  return { holder, depth, from, to: Math.min(to, holder.childCount), start, end }
}
const blocksOf = (s: Span): PMNode[] => Array.from({ length: s.to - s.from }, (_, i) => s.holder.child(s.from + i))

// ───── 一行一行地看：段落、标题、列表的一项都是一行 ─────
interface Row { kind: 'p' | 'h1' | 'h2' | 'ul' | 'ol' | 'task' | 'keep'; node: PMNode; depth: number; attrs: Record<string, unknown> | null; on: boolean }
function rowsOf(blocks: readonly PMNode[], start: number, sel: Selection): Row[] {
  const out: Row[] = []
  const hit = (a: number, b: number): boolean => (sel.empty ? sel.from >= a && sel.from <= b : sel.from < b && sel.to > a)
  const list = (n: PMNode, at: number, depth: number): void => n.forEach((li, off) => {
    const p = at + 1 + off + 1, line = li.child(0)
    out.push({ kind: KIND_OF[n.type.name] as Row['kind'], node: line, depth, attrs: { ...li.attrs, ...(n.attrs.start !== undefined ? { start: n.attrs.start } : {}) }, on: hit(p, p + line.nodeSize) })
    let q = p + line.nodeSize
    for (let i = 1; i < li.childCount; i++) { list(li.child(i), q, depth + 1); q += li.child(i).nodeSize }
  })
  let at = start
  for (const b of blocks) {
    if (LISTS.has(b.type.name)) list(b, at, 1)
    else if (b.type.name === 'paragraph' || b.type.name === 'heading') out.push({ kind: b.type.name === 'paragraph' ? 'p' : b.attrs.level === 1 ? 'h1' : 'h2', node: b, depth: 0, attrs: b.attrs, on: hit(at, at + b.nodeSize) })
    else out.push({ kind: 'keep', node: b, depth: 0, attrs: null, on: hit(at, at + b.nodeSize) })
    at += b.nodeSize
  }
  return out
}
/** 一行一行 → 块。列表按层数和种类重新搭；上面没有父项的往外提。 */
function build(schema: Schema, rows: readonly Row[]): PMNode[] {
  const N = schema.nodes, out: PMNode[] = []
  let i = 0
  const list = (depth: number): PMNode => {
    const kind = rows[i]!.kind as 'ul' | 'ol' | 'task', items: PMNode[] = [], first = rows[i]!
    while (i < rows.length && LIST_OF[rows[i]!.kind as Kind] && rows[i]!.depth >= depth && (rows[i]!.depth > depth || rows[i]!.kind === kind)) {
      const r = rows[i++]!, kids: PMNode[] = [N.paragraph!.create(null, r.node.content)]
      while (i < rows.length && LIST_OF[rows[i]!.kind as Kind] && rows[i]!.depth > depth) kids.push(list(depth + 1))
      items.push(kind === 'task' ? N.taskItem!.create({ checked: r.attrs?.checked === true }, kids) : N.listItem!.create(null, kids))
    }
    return N[LIST_OF[kind]!]!.create(kind === 'ol' && Number(first.attrs?.start ?? 1) !== 1 ? { start: first.attrs!.start } : null, items)
  }
  while (i < rows.length) {
    const r = rows[i]!
    if (r.kind === 'keep') { out.push(r.node); i++ }
    else if (r.kind === 'p') { out.push(N.paragraph!.create(null, r.node.content)); i++ }
    else if (r.kind === 'h1' || r.kind === 'h2') { const level = r.kind === 'h1' ? 1 : 2; out.push(N.heading!.create(r.node.type.name === 'heading' && r.attrs?.level === level ? r.attrs : { level }, r.node.content)); i++ }
    else out.push(list(1))
  }
  return out
}
/** 往里缩不能跳级：第一项在第 1 层，每一项最多比它的父项深一层；一起往外提的几项还是平级。 */
function level(rows: readonly Row[]): Row[] {
  let up: number[] = []
  return rows.map((r) => {
    if (!LIST_OF[r.kind as Kind]) { up = []; return { ...r, depth: 0 } }
    while (up.length && up.at(-1)! >= r.depth) up.pop()
    up.push(r.depth)
    return { ...r, depth: Math.min(up.length, MAX_LIST_DEPTH) }
  })
}

/** 换掉这几块；光标按「第几行、第几个字」放回去。shift = 新的前面多出来几行。 */
function swap(state: EditorState, start: number, end: number, next: readonly PMNode[], shift = 0): Transaction {
  const { selection } = state, tr = state.tr
  const line = (doc: PMNode, from: number, to: number, pos: number): { n: number; off: number } | null => {
    let n = -1, hit: { n: number; off: number } | null = null
    doc.nodesBetween(from, to, (x, p) => { if (!x.isTextblock) return true; n++; if (pos > p && pos <= p + x.nodeSize - 1) hit = { n, off: pos - p - 1 }; return false })
    return hit
  }
  const a = line(state.doc, start, end, selection.anchor), h = line(state.doc, start, end, selection.head)
  tr.replaceWith(start, end, next)
  const size = next.reduce((s, x) => s + x.nodeSize, 0)
  const back = (want: { n: number; off: number } | null): number | null => {
    if (!want) return null
    let n = -1, pos: number | null = null
    tr.doc.nodesBetween(start, start + size, (x, p) => { if (!x.isTextblock) return true; n++; if (n === want.n + shift) pos = p + 1 + Math.min(want.off, x.content.size); return false })
    return pos
  }
  const na = back(a), nh = back(h)
  if (na !== null && nh !== null) tr.setSelection(TextSelection.create(tr.doc, na, nh))
  else tr.setSelection(Selection.near(tr.doc.resolve(Math.min(start + 1, tr.doc.content.size))))
  return tr.scrollIntoView()
}

/** 光标这里现在是什么样子（【格式】前面打勾、按钮上写着的）。 */
export function kindAt(s: EditorState): Kind {
  const { $from } = s.selection, li = depthOf($from, (n) => LISTS.has(n.type.name))
  if (li >= 0) return KIND_OF[$from.node(li).type.name]!
  if ($from.parent.type.name === 'heading') return $from.parent.attrs.level === 1 ? 'h1' : 'h2'
  const box = depthOf($from, (n) => BOX.has(n.type.name))
  return box >= 0 ? $from.node(box).type.name as Kind : 'p'
}
/** 这里换不成这种样子的原因；能换 = null。 */
export function whyNotKind(s: EditorState, kind: Kind): string | null {
  if (inCell(s)) return kind === 'p' ? null : '格子里只能是一段字'
  const { $from } = s.selection, box = depthOf($from, (n) => BOX.has(n.type.name) || n.type.name === 'secretInner')
  if (box >= 0 && (kind === 'h1' || kind === 'h2')) return '引文和提示框里放不了标题'
  if (s.selection instanceof NodeSelection && !s.selection.node.isTextblock && kind !== 'quote' && kind !== 'callout') return '先选中字'
  return null
}

export function turnInto(state: EditorState, dispatch: Dispatch, kind: Kind): boolean {
  if (whyNotKind(state, kind)) return false
  if (inCell(state)) return true
  const { schema, selection } = state, { $from } = selection
  if (kind === 'quote' || kind === 'callout') {
    const d = depthOf($from, (n) => BOX.has(n.type.name))
    if (d >= 0) {
      const box = $from.node(d), at = $from.before(d)
      if (box.type.name === kind) { dispatch?.(unwrapBox(state, d)); return true }
      // 引文 ⇄ 提示框：换壳，原来壳上写的字（名字、谁说的）留在里面
      const kids = toJSON(childrenOf(box)), lead = kind === 'quote' && box.attrs.name ? [boldLine(String(box.attrs.name))] : [], tail = kind === 'callout' && box.attrs.by ? [plainLine(String(box.attrs.by))] : []
      dispatch?.(swap(state, at, at + box.nodeSize, [schema.nodes[kind]!.create(null, fromJSON(schema, [...lead, ...kids, ...tail]))], lead.length))
      return true
    }
    const s = spanOf(selection), kids = fitBox(toJSON(blocksOf(s))), was = blocksOf(s)
    const lead = was[0]?.type.name === 'callout' && was[0].attrs.name ? 1 : 0
    const box = schema.nodes[kind]!.create(null, fromJSON(schema, kids))
    if (!s.holder.canReplaceWith(s.from, s.to, box.type)) return false
    dispatch?.(swap(state, s.start, s.end, [box], lead))
    return true
  }
  const s = spanOf(selection), rows = rowsOf(blocksOf(s), s.start, selection), on = rows.filter((r) => r.on && r.kind !== 'keep')
  if (!on.length) return false
  // 已经全是这种列表：再点一次变回正文
  const want: Kind = LIST_OF[kind] && on.every((r) => r.kind === kind) ? 'p' : kind
  const next = level(rows.map((r) => (r.on && r.kind !== 'keep' ? { ...r, kind: want as Row['kind'], depth: LIST_OF[want] ? Math.max(1, r.depth) : 0, attrs: want === r.kind ? r.attrs : null } : r)))
  dispatch?.(swap(state, s.start, s.end, build(schema, next)))
  return true
}
const childrenOf = (n: PMNode): PMNode[] => Array.from({ length: n.childCount }, (_, i) => n.child(i))
const plainLine = (text: string): DocNode => ({ type: 'paragraph', content: [{ type: 'text', text }] })
const boldLine = (text: string): DocNode => ({ type: 'paragraph', content: [{ type: 'text', text, marks: [{ type: 'bold' }] }] })
/** 框没了，字留着（名字变成粗体的一行，"谁说的"变成最后一行）。 */
function unwrapBox(state: EditorState, depth: number): Transaction {
  const { schema } = state, { $from } = state.selection, box = $from.node(depth), at = $from.before(depth), outer = $from.node(depth - 1).type.name
  const kids = toJSON(childrenOf(box)).map((k) => (k.type === 'secretInner' && (outer === 'doc') ? { ...k, type: 'secretBlock' } : k))
  const lead = box.attrs.name ? [boldLine(String(box.attrs.name))] : [], tail = box.attrs.by ? [plainLine(String(box.attrs.by))] : []
  // 外面就是一整段秘密时，里面那层秘密并进去
  const flat = SECRETS.has(outer) ? kids.flatMap((k) => (k.type === 'secretInner' ? k.content ?? [] : [k])) : kids
  return swap(state, at, at + box.nodeSize, fromJSON(schema, [...lead, ...flat, ...tail]), lead.length)
}

/** 列表里往里、往外一层。 */
export function indent(state: EditorState, dispatch: Dispatch, by: 1 | -1): boolean {
  const { $from } = state.selection
  if (depthOf($from, (n) => LISTS.has(n.type.name)) < 0) return false
  const s = spanOf(state.selection), rows = rowsOf(blocksOf(s), s.start, state.selection)
  let base = 0
  const next = rows.map((r) => {
    if (!LIST_OF[r.kind as Kind]) { base = 0; return r }
    if (r.on) { base = r.depth; return { ...r, depth: r.depth + by } }
    if (base && r.depth > base) return { ...r, depth: r.depth + by } // 下面套着的跟着走
    base = 0
    return r
  }).map((r) => (LIST_OF[r.kind as Kind] && r.depth < 1 ? { ...r, kind: 'p' as const, depth: 0 } : r))
  const built = build(state.schema, level(next)), same = Fragment.fromArray(built).eq(Fragment.fromArray(blocksOf(s)))
  if (!same) dispatch?.(swap(state, s.start, s.end, built))
  return true
}

// ───── 秘密 ─────
/** 现在选中的（或光标在的）是不是秘密。 */
export function secretAt(s: EditorState): 'block' | 'text' | null {
  const { $from, $to, from, to, empty } = s.selection
  const d = depthOf($from, (n) => SECRETS.has(n.type.name)), span = spanOf(s.selection)
  if ((d >= 0 && d <= $from.sharedDepth($to.pos)) || blocksOf(span).every((b) => SECRETS.has(b.type.name))) return 'block'
  const mark = s.schema.marks.secret!
  if (empty) return (s.storedMarks ?? $from.marks()).some((m) => m.type === mark) ? 'text' : null
  let all = true, any = false
  s.doc.nodesBetween(from, to, (n) => { if (n.isInline && n.type.name !== 'hardBreak') { any = true; if (!mark.isInSet(n.marks)) all = false } })
  return any && all ? 'text' : null
}
export function toggleSecret(state: EditorState, dispatch: Dispatch): boolean {
  const { schema, selection } = state, mark = schema.marks.secret!, now = secretAt(state)
  if (now === 'block') {
    const { $from, $to } = selection, d = depthOf($from, (n) => SECRETS.has(n.type.name)), s = spanOf(selection)
    if (d >= 0 && d <= $from.sharedDepth($to.pos)) dispatch?.(swap(state, $from.before(d), $from.after(d), childrenOf($from.node(d))))
    else dispatch?.(swap(state, s.start, s.end, blocksOf(s).flatMap(childrenOf)))
    return true
  }
  if (selection.empty) {
    const { $from } = selection
    // 停在黄底中间：取消这一整片。停在末尾：写完了，接着打的是普通字，写好的不动（不然秘密就变成公开的了）
    if (now === 'text' && !state.storedMarks) { const r = markRange($from, (n) => !!mark.isInSet(n.marks)); if (r && r.to === $from.pos) { dispatch?.(state.tr.removeStoredMark(mark)); return true } if (r) { dispatch?.(state.tr.removeMark(r.from, r.to, mark).removeStoredMark(mark)); return true } }
    dispatch?.(now === 'text' ? state.tr.removeStoredMark(mark) : state.tr.addStoredMark(mark.create()))
    return true
  }
  const s = spanOf(selection), whole = !inCell(state) && !(selection instanceof CellSelection) && coversBlocks(state, s)
  if (whole) {
    const type = schema.nodes[s.holder.type.name === 'doc' ? 'secretBlock' : 'secretInner']!
    const kids = blocksOf(s).flatMap((b) => (SECRETS.has(b.type.name) ? childrenOf(b) : [b]))
    if (s.holder.canReplaceWith(s.from, s.to, type)) { dispatch?.(swap(state, s.start, s.end, [type.create(null, kids)])); return true }
  }
  // 几个字、列表里的几项、表格的几格：给字上底色
  const tr = state.tr
  for (const r of selection.ranges) {
    const a = r.$from.pos, b = r.$to.pos
    if (now === 'text') tr.removeMark(a, b, mark); else tr.addMark(a, b, mark.create())
  }
  dispatch?.(tr)
  return true
}
/** 选中的是不是整块：点中一块（图片、卡片、表格），或跨了好几段（不在同一个列表里）。 */
function coversBlocks(state: EditorState, s: Span): boolean {
  const { selection } = state
  if (selection instanceof NodeSelection) return !selection.node.isInline
  if (s.to - s.from > 1) return true
  const only = s.holder.child(s.from)
  return !only.isTextblock && !LISTS.has(only.type.name) && selection.from <= s.start + 1 && selection.to >= s.end - 1
}
/** 光标左右连着的、都带同一种样子的那一片。 */
function markRange($p: ResolvedPos, test: (n: PMNode) => boolean): { from: number; to: number } | null {
  const { parent } = $p, start = $p.start()
  let at = start, from: number | null = null, found: { from: number; to: number } | null = null
  parent.forEach((n) => {
    if (test(n)) from ??= at
    else { if (from !== null && $p.pos >= from && $p.pos <= at) found ??= { from, to: at }; from = null }
    at += n.nodeSize
  })
  if (from !== null && $p.pos >= from) found ??= { from, to: at }
  return found
}
/** 光标停在秘密的最后面：按一下 →，接着打的就是普通字。 */
export function leaveSecret(state: EditorState, dispatch: Dispatch): boolean {
  const { $from, empty } = state.selection, mark = state.schema.marks.secret!
  if (!empty || !mark.isInSet(state.storedMarks ?? $from.marks()) || ($from.nodeAfter && mark.isInSet($from.nodeAfter.marks))) return false
  dispatch?.(state.tr.setStoredMarks((state.storedMarks ?? $from.marks()).filter((m) => m.type !== mark)))
  return true
}
/** 清掉格式：只清样子，秘密不清（清掉就露给别人看了）。 */
export function clearLook(state: EditorState, dispatch: Dispatch): boolean {
  const tr = state.tr, { from, to, empty } = state.selection
  for (const k of ['bold', 'italic', 'underline', 'strike']) { const m = state.schema.marks[k]!; if (empty) tr.removeStoredMark(m); else tr.removeMark(from, to, m) }
  dispatch?.(tr)
  return true
}

// ───── 一整块：挪、复制、删、插 ─────
/** 一块 = 正文里的一块，或列表里的一项（连它下面套着的）。 */
export interface Unit { pos: number; node: PMNode }
/** 这个位置所在的那一块。 */
export function unitAt(doc: PMNode, pos: number): Unit | null {
  const $p = doc.resolve(Math.min(pos, doc.content.size))
  const li = depthOf($p, (n) => n.type.name === 'listItem' || n.type.name === 'taskItem'), cell = depthOf($p, (n) => n.type.name === 'table')
  if (li > 0 && cell < 0) return { pos: $p.before(li), node: $p.node(li) }
  if (!$p.depth) return $p.nodeAfter ? { pos: $p.pos, node: $p.nodeAfter } : $p.nodeBefore ? { pos: $p.pos - $p.nodeBefore.nodeSize, node: $p.nodeBefore } : null
  const d = Math.max(1, cell >= 0 ? cell : depthOf($p, (n) => !n.isInline && !HOLDERS.has(n.type.name)))
  const top = HOLDERS.has($p.node(d - 1).type.name) ? d : 1
  return { pos: $p.before(top), node: $p.node(top) }
}
const unitOf = (state: EditorState): Unit | null => (state.selection instanceof NodeSelection ? { pos: state.selection.from, node: state.selection.node } : unitAt(state.doc, state.selection.from))
export function moveUnit(state: EditorState, dispatch: Dispatch, by: 1 | -1, unit: Unit | null = null): boolean {
  let from: number, to: number
  const s = spanOf(state.selection)
  if (!unit && s.to - s.from > 1) { from = s.start; to = s.end } else { const u = unit ?? unitOf(state); if (!u) return false; from = u.pos; to = u.pos + u.node.nodeSize }
  const near = by === 1 ? state.doc.resolve(to).nodeAfter : state.doc.resolve(from).nodeBefore
  if (!near) return true
  const body = state.doc.slice(from, to).content, tr = state.tr, { anchor, head } = state.selection
  const move = by === 1 ? near.nodeSize : -near.nodeSize
  tr.delete(from, to).insert(from + move, body)
  try { tr.setSelection(state.selection instanceof NodeSelection ? NodeSelection.create(tr.doc, state.selection.from + move) : TextSelection.create(tr.doc, anchor + move, head + move)) } catch { tr.setSelection(Selection.near(tr.doc.resolve(from + move + 1))) }
  dispatch?.(tr.scrollIntoView())
  return true
}
export function copyUnit(state: EditorState, dispatch: Dispatch, unit: Unit | null = unitOf(state)): boolean {
  if (!unit) return false
  const at = unit.pos + unit.node.nodeSize, tr = state.tr.insert(at, unit.node)
  dispatch?.(tr.setSelection(Selection.near(tr.doc.resolve(at + 1))).scrollIntoView())
  return true
}
export function dropUnit(state: EditorState, dispatch: Dispatch, unit: Unit | null = unitOf(state)): boolean {
  if (!unit) return false
  const tr = state.tr.deleteRange(unit.pos, unit.pos + unit.node.nodeSize)
  dispatch?.(tr.setSelection(Selection.near(tr.doc.resolve(Math.min(unit.pos, tr.doc.content.size)), -1)).scrollIntoView())
  return true
}
/** 在这一块的下面（上面）空出一行，光标进去。列表里就是新的一项。交回空出来那一行的位置。 */
export function openLine(state: EditorState, dispatch: Dispatch, unit: Unit, above = false): number | null {
  const N = state.schema.nodes, item = unit.node.type.name === 'listItem' || unit.node.type.name === 'taskItem'
  const at = above ? unit.pos : unit.pos + unit.node.nodeSize, line = item ? unit.node.type.create(null, N.paragraph!.create()) : N.paragraph!.create()
  const tr = state.tr.insert(at, line), inside = at + (item ? 2 : 1)
  dispatch?.(tr.setSelection(TextSelection.create(tr.doc, inside)).scrollIntoView())
  return inside
}
/** 放得下这种块的地方：光标这一行是空的就换掉它，不是就放在这一块下面。放不下 = false。 */
export const putBlock = (state: EditorState, dispatch: Dispatch, block: PMNode): boolean => putBlocks(state, dispatch, [block])
/** 几块挨着放，合成一步。 */
export function putBlocks(state: EditorState, dispatch: Dispatch, blocks: readonly PMNode[]): boolean {
  const { $from } = state.selection, s = spanOf(state.selection), last = blocks.at(-1)
  if (!last || inCell(state) || depthOf($from, (n) => LISTS.has(n.type.name)) >= 0) return false
  const blank = s.to - s.from === 1 && s.holder.child(s.from).type.name === 'paragraph' && !s.holder.child(s.from).content.size
  if (!s.holder.canReplace(blank ? s.from : s.to, s.to, Fragment.from([...blocks]))) return false
  const at = blank ? s.start : s.end, tr = blank ? state.tr.replaceWith(s.start, s.end, [...blocks]) : state.tr.insert(at, [...blocks])
  const after = at + blocks.reduce((n, b) => n + b.nodeSize, 0)
  if (last.isAtom) {
    // 放完接着往下写：下面没有一行字就空出一行
    if (!tr.doc.resolve(after).nodeAfter?.isTextblock) tr.insert(after, state.schema.nodes.paragraph!.create())
    tr.setSelection(TextSelection.create(tr.doc, after + 1))
  } else tr.setSelection(Selection.near(tr.doc.resolve(at + 1)))
  dispatch?.(tr.scrollIntoView())
  return true
}
/** 这里能不能放这种块。 */
export function fits(state: EditorState, type: string): boolean {
  if (inCell(state)) return false
  const li = depthOf(state.selection.$from, (n) => LISTS.has(n.type.name)) >= 0
  if (li) return LISTS.has(type)
  const s = spanOf(state.selection)
  return s.holder.canReplaceWith(s.from, s.from, state.schema.nodes[type]!)
}

// ───── 出来 ─────
/** 光标外面最近的那个壳（框、秘密、列表、表格）；没有 = 光标在的那一块自己。 */
function shellDepth($p: ResolvedPos): number { const d = depthOf($p, (n) => n.type.name === 'table' || LISTS.has(n.type.name) || (HOLDERS.has(n.type.name) && n.type.name !== 'doc')); if (d < 0) return Math.min(1, $p.depth); let top = d; while (top > 1 && (LISTS.has($p.node(top - 1).type.name) || /Item$/.test($p.node(top - 1).type.name))) top--; return top }
/** Ctrl+回车跳到它下面，Ctrl+Shift+回车跳到上面。旁边已经是一行空的就用那一行。 */
export function jumpOut(state: EditorState, dispatch: Dispatch, above = false): boolean {
  const { $from } = state.selection
  let at: number
  if (state.selection instanceof NodeSelection) at = above ? state.selection.from : state.selection.to
  else { const d = shellDepth($from); if (d < 1) return false; at = above ? $from.before(d) : $from.after(d) }
  const near = above ? state.doc.resolve(at).nodeBefore : state.doc.resolve(at).nodeAfter, tr = state.tr
  if (near?.type.name === 'paragraph' && !near.content.size) dispatch?.(tr.setSelection(TextSelection.create(tr.doc, above ? at - 1 : at + 1)).scrollIntoView())
  else { tr.insert(at, state.schema.nodes.paragraph!.create()); dispatch?.(tr.setSelection(TextSelection.create(tr.doc, at + 1)).setStoredMarks([]).scrollIntoView()) }
  return true
}
/** ↓ 走到最底下那一块的最后一行再按一次：下面空出一行（↑ 同理）。光标不在尽头 = false。 */
export function walkOut(state: EditorState, dispatch: Dispatch, up: boolean): boolean {
  const { $from, $to, empty } = state.selection, node = state.selection instanceof NodeSelection
  const depthOk = node ? $from.depth === 0 : empty && $from.depth > 1
  if (!depthOk) return false
  const edge = up ? $from.index(0) === 0 : $to.indexAfter(0) >= state.doc.childCount
  if (!edge) return false
  if (!node) {
    // 必须在这一块最头（最尾）的那一行里
    const d = shellDepth($from)
    if (d !== 1) return false
    const line = up ? Selection.atStart($from.node(1)) : Selection.atEnd($from.node(1))
    const here = $from.pos - $from.start(1)
    if (up ? here > line.$from.end() : here < line.$from.start()) return false
  }
  const at = up ? 0 : state.doc.content.size, tr = state.tr.insert(at, state.schema.nodes.paragraph!.create())
  dispatch?.(tr.setSelection(TextSelection.create(tr.doc, up ? 1 : at + 1)).scrollIntoView())
  return true
}
/** 空的一行按回车：从框、秘密里出来（列表由列表自己管，表格由表格管）。 */
export function enterOut(state: EditorState, dispatch: Dispatch): boolean {
  const { $from, empty } = state.selection
  if (!empty || $from.parent.type.name !== 'paragraph' || $from.parent.content.size || $from.depth < 2) return false
  const d = $from.depth - 1, box = $from.node(d)
  if (!HOLDERS.has(box.type.name) || box.type.name === 'doc') return false
  const N = state.schema.nodes, before = $from.before(d), i = $from.index(d), kids = childrenOf(box), up = kids.slice(0, i), down = kids.slice(i + 1)
  // 夹在中间的：框从这里分成两个，名字留在上面那个、"谁说的"留在下面那个
  const next = [...(up.length ? [box.type.create({ ...box.attrs, ...(down.length && box.attrs.by !== undefined ? { by: null } : {}) }, up)] : []), N.paragraph!.create(), ...(down.length ? [box.type.create({ ...box.attrs, ...(up.length && box.attrs.name !== undefined ? { name: null } : {}) }, down)] : [])]
  const tr = state.tr.replaceWith(before, before + box.nodeSize, next)
  dispatch?.(tr.setSelection(TextSelection.create(tr.doc, before + (up.length ? next[0]!.nodeSize : 0) + 1)).scrollIntoView())
  return true
}
/** 行首按退格：标题变回正文；列表往外一层，到头变正文；框里第一行最前面 = 框没了字留着；前面是一整块就先选中它，不一下子删掉。 */
export function backspaceAtStart(state: EditorState, dispatch: Dispatch): boolean {
  const { $from, empty } = state.selection
  if (!empty || $from.parentOffset || !$from.parent.isTextblock || inCell(state)) return false
  if ($from.parent.type.name === 'heading') return turnInto(state, dispatch, 'p')
  if (depthOf($from, (n) => LISTS.has(n.type.name)) >= 0) return indent(state, dispatch, -1)
  const d = $from.depth - 1
  if ($from.index(d) === 0) {
    const box = $from.node(d)
    if (BOX.has(box.type.name)) { dispatch?.(unwrapBox(state, d)); return true }
    if (SECRETS.has(box.type.name)) return true // 不能靠退格把秘密变成公开的
    return false
  }
  const prev = $from.node(d).child($from.index(d) - 1), at = $from.before()
  if (prev.isTextblock) return false
  const tr = state.tr, blank = !$from.parent.content.size
  if (prev.isAtom) { if (blank) tr.delete(at, at + $from.parent.nodeSize); dispatch?.(tr.setSelection(NodeSelection.create(tr.doc, at - prev.nodeSize)).scrollIntoView()); return true }
  // 前面是框、列表、表格：光标退到它最后一个字后面；这一行是空的顺手收掉，有字的不动
  const end = Selection.findFrom(state.doc.resolve(at), -1, true)
  if (!end) return true
  if (LISTS.has(prev.type.name) && !blank) { tr.delete(at, at + $from.parent.nodeSize); tr.insert(end.head, $from.parent.content); dispatch?.(tr.setSelection(TextSelection.create(tr.doc, end.head)).scrollIntoView()); return true }
  if (blank) tr.delete(at, at + $from.parent.nodeSize)
  dispatch?.(tr.setSelection(TextSelection.create(tr.doc, end.head)).scrollIntoView())
  return true
}

/** 选中着一整块（图片、卡片、分隔线）时要打字：在它下面另起一行，不把它顶掉。 */
export function writeBelow(state: EditorState, dispatch: Dispatch): boolean {
  const s = state.selection
  if (!(s instanceof NodeSelection) || !s.node.isBlock || !s.node.isAtom) return false
  const next = state.doc.resolve(s.to).nodeAfter, tr = state.tr
  if (!(next?.type.name === 'paragraph' && !next.content.size)) tr.insert(s.to, state.schema.nodes.paragraph!.create())
  dispatch?.(tr.setSelection(TextSelection.create(tr.doc, s.to + 1)).scrollIntoView())
  return true
}
