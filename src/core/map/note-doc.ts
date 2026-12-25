// 笔记正文 ⇄ 编辑器文档（稿 §9.4，开发指令 §1）：存档里永远是 5etools 正文数组（entries[]），编辑器（TipTap / ProseMirror）打开时转一份文档、存的时候转回去。
//   块：段落、大标题 / 小标题（作者的 entries 小节）、圆点 / 编号 / 清单（能套）、表格、引文、提示框、分隔线、图片、卡片、整段秘密；
//   行内：粗斜下划删除、几个字的秘密（{@trpgSecret …}）、药丸（别的 {@…} 标签，整颗原样带着）。认不出的块原样带着（raw）。
//   花括号、竖线会和作者的记号撞：写出来的先读回来对一遍，对不上的那一段换保底写法（trpgText：字和格式分开记，不靠记号）。
//   没动过的那几块写回原来那几条，一个字节不变（docToEntries 的 base）；动过的才按规范写法重新生成。
import { splitInline } from '../../library/inline-text'
import { areaKey, areaTarget, parseTarget, targetString, safeLabel } from './note-tags'
import { readRowBlock, readTableBlock } from './note-table'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const has = (o: Row, keys: readonly string[]): boolean => Object.keys(o).every((k) => keys.includes(k))
const rest = (o: Row, keys: readonly string[]): Row | null => { const r = Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k))); return Object.keys(r).length ? r : null }

export type MarkName = 'secret' | 'bold' | 'italic' | 'underline' | 'strike'
export interface DocNode { type: string; attrs?: Row; content?: DocNode[]; text?: string; marks?: Array<{ type: string; attrs?: Row }> }
export interface NoteDoc { type: 'doc'; content: DocNode[] }

/** 从外到里的次序：秘密包在最外面。 */
const ORDER: readonly MarkName[] = ['secret', 'bold', 'italic', 'underline', 'strike']
const TAG_OF: Record<MarkName, string> = { secret: 'trpgSecret', bold: 'b', italic: 'i', underline: 'u', strike: 's' }
const MARK_OF: Record<string, MarkName> = { trpgSecret: 'secret', b: 'bold', bold: 'bold', i: 'italic', italic: 'italic', u: 'underline', underline: 'underline', s: 'strike', strike: 'strike' }
/** 保底写法里记格式的字母。 */
const LETTER: Record<MarkName, string> = { secret: 'secret', bold: 'b', italic: 'i', underline: 'u', strike: 's' }
const FROM_LETTER = Object.fromEntries(Object.entries(LETTER).map(([k, v]) => [v, k as MarkName]))
export const CHECKLIST_STYLE = 'trpgChecklist'
export const DECIMAL_STYLE = 'list-decimal'
export const MAX_LIST_DEPTH = 5

const marksOf = (names: readonly string[]): Array<{ type: string }> | undefined => { const l = ORDER.filter((k) => names.includes(k)); return l.length ? l.map((type) => ({ type })) : undefined }
const namesOf = (n: DocNode): MarkName[] => ORDER.filter((k) => n.marks?.some((m) => m.type === k))
const withMarks = (n: DocNode, names: readonly string[]): DocNode => { const m = marksOf(names); return m ? { ...n, marks: m } : n }

// ───── 行内 ─────
/** 普通的字 → 字和换行（Shift+回车在正文里就是一个换行符）。 */
const textNodes = (s: string, marks: readonly string[]): DocNode[] => s.split('\n').flatMap((t, i) => [...(i ? [withMarks({ type: 'hardBreak' }, marks)] : []), ...(t ? [withMarks({ type: 'text', text: t }, marks)] : [])])
/** 「{@dc 15} {@skill Perception||察觉}」：挨着、中间只有一个空格的，屏幕上是一颗。存回去还是两个标签。 */
const JOIN_HEAD = /^\{@dc [^{}]*\}$/, JOIN_TAIL = /^\{@(?:skill|actSave) [^{}]*\}$/
const sameMarks = (a: DocNode, b: DocNode): boolean => namesOf(a).join() === namesOf(b).join()
function joinPills(nodes: readonly DocNode[]): DocNode[] {
  const out: DocNode[] = []
  for (const n of nodes) {
    const gap = out.at(-1), head = out.at(-2)
    if (n.type === 'pill' && JOIN_TAIL.test(String(n.attrs?.raw)) && gap?.type === 'text' && gap.text === ' ' && head?.type === 'pill' && JOIN_HEAD.test(String(head.attrs?.raw)) && sameMarks(head, n) && sameMarks(gap, n)) {
      out.splice(-2, 2, { ...head, attrs: { ...head.attrs, raw: `${String(head.attrs!.raw)} ${String(n.attrs!.raw)}` } })
    } else out.push(n)
  }
  return out
}
function parseInline(s: string, marks: readonly MarkName[]): DocNode[] {
  return splitInline(s).flatMap((seg): DocNode[] => {
    if (seg.kind === 'text') return textNodes(seg.text, marks)
    const mark = MARK_OF[seg.tag]
    if (mark && seg.content) return parseInline(seg.content, marks.includes(mark) ? marks : [...marks, mark])
    if (seg.tag === 'trpgHidden') { const [n, len] = seg.content.split('|'); return [{ type: 'hiddenText', attrs: { n: Number(n) || 0, len: Number(len) || 0 } }] }
    return [withMarks({ type: 'pill', attrs: { raw: `{@${seg.tag}${seg.content ? ` ${seg.content}` : ''}}`, text: null } }, marks)]
  })
}
/** 一段带标签的字 → 行内节点。 */
export const inlineOf = (s: string): DocNode[] => joinPills(parseInline(s, []))

/** 行内节点 → 一段字（不管读不读得回来）。 */
function rawInline(nodes: readonly DocNode[]): string {
  let s = ''
  const open: MarkName[] = []
  for (const n of nodes) {
    const want = namesOf(n)
    let keep = 0
    while (keep < open.length && open[keep] === want[keep]) keep++
    while (open.length > keep) { open.pop(); s += '}' }
    for (const w of want.slice(keep)) { open.push(w); s += `{@${TAG_OF[w]} ` }
    s += n.type === 'text' ? n.text ?? '' : n.type === 'hardBreak' ? '\n' : n.type === 'hiddenText' ? `{@trpgHidden ${Number(n.attrs?.n)}|${Number(n.attrs?.len)}}` : String(n.attrs?.raw ?? '')
  }
  return s + '}'.repeat(open.length)
}
/** 行内比对用的样子：挨着的同样式字并成一段，换行当字，药丸看原文和显示字。 */
function canonInline(nodes: readonly DocNode[] | undefined): unknown[] {
  const out: unknown[][] = []
  for (const n of joinPills((nodes ?? []).filter((x) => x.type !== 'text' || x.text))) {
    const m = namesOf(n).join('+')
    if (n.type === 'text' || n.type === 'hardBreak') { const t = n.type === 'text' ? n.text! : '\n', last = out.at(-1); if (last?.[0] === 't' && last[1] === m) last[2] = `${String(last[2])}${t}`; else out.push(['t', m, t]) }
    else out.push(n.type === 'hiddenText' ? ['h', n.attrs?.n] : ['p', m, n.attrs?.raw, n.attrs?.text ?? null])
  }
  return out
}
const sameInline = (a: readonly DocNode[] | undefined, b: readonly DocNode[] | undefined): boolean => JSON.stringify(canonInline(a)) === JSON.stringify(canonInline(b))
/** 行内节点 → 作者写法；读回来和原来不一样（撞了记号）= null，调用方换保底写法。 */
export function inlineText(nodes: readonly DocNode[] | undefined): string | null {
  const l = nodes ?? []
  if (l.some((n) => n.type === 'pill' && n.attrs?.text)) return null
  const s = rawInline(l)
  return sameInline(inlineOf(s), l) ? s : null
}

// ───── 保底写法：字和格式分开记 ─────
/** 链接药丸的原文 → 去处（地点、地图的 {@area} 也换成 trpg: 写法）。不是链接 = null。 */
export function pillTarget(raw: string): string | null {
  const link = /^\{@link [^|]*\|([^|}]*)\}$/.exec(raw)
  if (link) return link[1]!
  const area = /^\{@area [^|]*\|([^|}]*)\}$/.exec(raw)?.[1]
  return area ? targetString(areaTarget(area)) : null
}
/** 显示字 + 去处 → 一颗链接药丸。显示字里有记号用的符号时，原文里换全角，真正的字记在 text 上。 */
export function linkPill(text: string, to: string): DocNode {
  const t = parseTarget(to), area = t && areaKey(t), safe = safeLabel(text)
  const raw = area ? `{@area ${safe}|${area}}` : `{@link ${safe}|${to}}`
  return { type: 'pill', attrs: { raw, text: safe === text ? null : text } }
}
const wrapRaw = (raw: string, names: readonly MarkName[]): string => names.reduceRight((s, k) => `{@${TAG_OF[k]} ${s}}`, raw)
function runsOf(nodes: readonly DocNode[]): Row[] {
  const out: Row[] = []
  for (const n of joinPills(nodes)) {
    const m = namesOf(n).map((k) => LETTER[k]), extra = m.length ? { m } : {}
    if (n.type === 'text' || n.type === 'hardBreak') {
      const t = n.type === 'text' ? n.text ?? '' : '\n', last = out.at(-1)
      if (last && typeof last.t === 'string' && last.to === undefined && JSON.stringify(last.m ?? []) === JSON.stringify(m)) last.t += t
      else out.push({ t, ...extra })
      continue
    }
    const text = n.type === 'pill' && typeof n.attrs?.text === 'string' ? n.attrs.text : null, to = text === null ? null : pillTarget(String(n.attrs?.raw))
    out.push(to === null ? { raw: wrapRaw(n.type === 'pill' ? String(n.attrs?.raw) : rawInline([n]), n.type === 'pill' ? namesOf(n) : []) } : { t: text, ...extra, to })
  }
  return out
}
function inlineOfRuns(runs: readonly unknown[]): DocNode[] {
  return joinPills(runs.flatMap((r): DocNode[] => {
    if (!object(r)) return []
    if (typeof r.raw === 'string') return parseInline(r.raw, [])
    if (typeof r.t !== 'string') return []
    const marks = (Array.isArray(r.m) ? r.m : []).map((x) => FROM_LETTER[String(x)]).filter((x): x is MarkName => !!x)
    return typeof r.to === 'string' ? [withMarks(linkPill(r.t, r.to), marks)] : textNodes(r.t, marks)
  }))
}
const isText = (v: unknown): v is { type: 'trpgText'; runs: unknown[] } => object(v) && v.type === 'trpgText' && Array.isArray(v.runs)
/** 一行字：作者写法；撞了记号 = 保底块。 */
const lineOut = (nodes: readonly DocNode[] | undefined): string | Row => inlineText(nodes) ?? { type: 'trpgText', runs: runsOf(nodes ?? []) }
const isLine = (v: unknown): v is string | { type: 'trpgText'; runs: unknown[] } => typeof v === 'string' || isText(v)
const lineIn = (v: string | { runs: unknown[] }): DocNode[] => (typeof v === 'string' ? inlineOf(v) : inlineOfRuns(v.runs))
const node = (type: string, content: readonly DocNode[], attrs?: Row): DocNode => ({ type, ...(attrs ? { attrs } : {}), ...(content.length ? { content: [...content] } : {}) })
const para = (content: readonly DocNode[]): DocNode => node('paragraph', content)
export const emptyParagraph = (): DocNode => ({ type: 'paragraph' })

// ───── 列表 ─────
const LIST_TYPE = (v: Row): string | null => (v.style === undefined || v.style === '' ? 'bulletList' : v.style === DECIMAL_STYLE ? 'orderedList' : v.style === CHECKLIST_STYLE ? 'taskList' : null)
export const LISTS: ReadonlySet<string> = new Set(['bulletList', 'orderedList', 'taskList'])
/** 能不能当成能改的列表：一项一行字，下面能再套列表。别的（带名字的项、悬挂样式……）原样带着。 */
function listIn(v: unknown): DocNode | null {
  if (!object(v) || v.type !== 'list' || !Array.isArray(v.items) || !v.items.length || !has(v, ['type', 'items', 'style', 'start'])) return null
  const type = LIST_TYPE(v), task = type === 'taskList'
  if (!type || (v.start !== undefined && type !== 'orderedList')) return null
  const items: DocNode[] = []
  for (const x of v.items) {
    if (object(x) && x.type === 'list') {
      const kid = listIn(x)
      if (!kid || !items.length) return null
      items.at(-1)!.content!.push(kid)
    } else if (task) {
      if (!object(x) || x.type !== 'item' || !isLine(x.entry) || typeof x.checked !== 'boolean' || !has(x, ['type', 'entry', 'checked'])) return null
      items.push({ type: 'taskItem', attrs: { checked: x.checked }, content: [para(lineIn(x.entry))] })
    } else { if (!isLine(x)) return null; items.push({ type: 'listItem', content: [para(lineIn(x))] }) }
  }
  return { type, ...(typeof v.start === 'number' ? { attrs: { start: v.start } } : {}), content: items }
}
function listOut(n: DocNode): Row {
  const task = n.type === 'taskList', start = Number(n.attrs?.start ?? 1)
  return {
    type: 'list', ...(n.type === 'orderedList' ? { style: DECIMAL_STYLE, ...(start !== 1 ? { start } : {}) } : task ? { style: CHECKLIST_STYLE } : {}),
    items: (n.content ?? []).flatMap((li) => {
      const [first, ...kids] = li.content ?? [], line = lineOut(first?.content)
      return [task ? { type: 'item', entry: line, checked: li.attrs?.checked === true } : line, ...kids.map(listOut)]
    }),
  }
}

// ───── 表格：第一行全是表头格 = 有表头；列宽、对齐记在每一格上（同一列都一样），加列、挪列、删列时跟着格子走 ─────
//   格子有几种写法（一段字、数字、带骰点或合并几列的 cell、里面是列表或图的），原来是哪种记在格子上，没改字就照原样写回。
/** 作者的骰点格没写字时显示什么。 */
function rollText(roll: unknown): string {
  if (!object(roll)) return ''
  const pad = (n: unknown): string => (roll.pad ? String(n).padStart(2, '0') : String(n))
  return typeof roll.exact === 'number' ? pad(roll.exact) : typeof roll.min === 'number' ? `${pad(roll.min)}–${pad(roll.max)}` : ''
}
interface CellIn { content: DocNode[]; span: number; cell: Row | null }
function cellIn(v: unknown): CellIn {
  const line = (content: DocNode[], cell: Row | null, span = 1): CellIn => ({ content: [para(content)], span, cell })
  if (typeof v === 'string') return line(inlineOf(v), null)
  if (typeof v === 'number') return line(textNodes(String(v), []), { num: v })
  if (!object(v)) return line([], { as: v })
  if (v.type !== 'cell' && v.type !== 'cellHeader') return { content: fitBox(keepBoxes([blockIn(v)])), span: 1, cell: { block: true } }
  // 撞了记号的字才用的保底写法，不是作者的格子
  if (v.type === 'cell' && isText(v.entry) && has(v, ['type', 'entry'])) return line(inlineOfRuns(v.entry.runs), null)
  const span = typeof v.width === 'number' && v.width > 1 ? v.width : 1, meta = rest(v, ['entry'])!
  if (v.entry === undefined) return line(textNodes(rollText(v.roll), []), { meta, bare: true }, span)
  if (isLine(v.entry)) return line(lineIn(v.entry), { meta }, span)
  return { content: typeof v.entry === 'number' ? [para(textNodes(String(v.entry), []))] : fitBox(keepBoxes([blockIn(v.entry)])), span, cell: { meta, ...(typeof v.entry === 'number' ? { num: v.entry } : {}) } }
}
function cellOut(c: DocNode): unknown {
  const info = (object(c.attrs?.cell) ? c.attrs.cell : {}) as Row, blocks = c.content ?? []
  const one = blocks.length === 1 && blocks[0]!.type === 'paragraph'
  const value = one ? lineOut(blocks[0]!.content) : sections(blocks)
  const same = typeof info.num === 'number' && value === String(info.num)
  if (object(info.meta)) {
    if (info.bare && value === rollText(info.meta.roll)) return { ...info.meta }
    return { ...info.meta, entry: same ? info.num : one ? value : (value as unknown[]).length === 1 ? (value as unknown[])[0] : { type: 'entries', entries: value } }
  }
  if (info.block && !one && (value as unknown[]).length === 1) return (value as unknown[])[0]
  if (same) return info.num
  if (one) return typeof value === 'string' ? value : { type: 'cell', entry: value }
  return { type: 'cell', entry: { type: 'entries', entries: value } }
}
const colsOf = (cells: readonly unknown[]): number => cells.reduce<number>((n, c) => n + (object(c) && typeof c.width === 'number' && c.width > 1 ? c.width : 1), 0)
function tableIn(v: unknown): DocNode | null {
  if (!object(v) || v.type !== 'table' || !Array.isArray(v.rows)) return null
  if ((v.caption !== undefined && typeof v.caption !== 'string') || (v.colLabels !== undefined && !Array.isArray(v.colLabels)) || (v.colStyles !== undefined && !Array.isArray(v.colStyles)) || (v.colLabelRows !== undefined && !(Array.isArray(v.colLabelRows) && v.colLabelRows.every(Array.isArray)))) return null
  const multi = v.colLabelRows as unknown[][] | undefined, heads = multi ?? ((v.colLabels as unknown[] | undefined)?.length ? [v.colLabels as unknown[]] : [])
  const styles = (v.colStyles ?? []) as unknown[]
  const rows: Array<{ cells: unknown[]; row: Row | null }> = []
  for (const r of v.rows as unknown[]) {
    if (Array.isArray(r)) rows.push({ cells: r, row: null })
    else if (object(r) && Array.isArray(r.row)) rows.push({ cells: r.row, row: rest(r, ['row']) })
    else return null
  }
  const width = Math.max(0, ...heads.map(colsOf), ...rows.map((r) => colsOf(r.cells)))
  if (!width || (!heads.length && !rows.length)) return null
  const line = (type: string, cells: readonly unknown[], row: Row | null, headRow?: number): DocNode => {
    const out: DocNode[] = []
    let at = 0
    const add = (c: CellIn): void => { out.push({ type, attrs: { colStyle: typeof styles[at] === 'string' ? styles[at] : null, ...(c.span > 1 ? { colspan: c.span } : {}), cell: c.cell }, content: c.content }); at += c.span }
    for (const c of cells) add(cellIn(c))
    while (at < width) add({ content: [emptyParagraph()], span: 1, cell: { pad: true } })
    return { type: 'tableRow', ...(row || headRow !== undefined ? { attrs: { row, ...(headRow !== undefined ? { head: headRow } : {}) } } : {}), content: out }
  }
  const content = [...heads.map((h, i) => line('tableHeader', h, null, multi ? i : undefined)), ...rows.map((r) => line('tableCell', r.cells, r.row))]
  return { type: 'table', attrs: { caption: typeof v.caption === 'string' ? v.caption : null, meta: rest(v, ['type', 'caption', 'colLabels', 'colLabelRows', 'colStyles', 'rows']) }, content }
}
/** 表上下的字（引言、结语、脚注）：和表一起装在一层壳里，各是能改字的一段。 */
const TABLE_PARTS = ['intro', 'outro', 'footnotes'] as const
const TABLE_WRAP = 'trpgTableText'
function tableWithText(v: Row): DocNode | null {
  const parts = TABLE_PARTS.filter((k) => Array.isArray(v[k]) && (v[k] as unknown[]).length)
  if (!parts.length) return null
  const table = tableIn(Object.fromEntries(Object.entries(v).filter(([k]) => !parts.includes(k as typeof parts[number]))))
  if (!table) return null
  const part = (k: typeof parts[number]): DocNode => node('group', (v[k] as unknown[]).map(itemIn), { data: { type: k }, key: 'entries' })
  return node('group', [...(parts.includes('intro') ? [part('intro')] : []), table, ...parts.filter((k) => k !== 'intro').map(part)], { data: { type: TABLE_WRAP, keys: Object.keys(v).filter((k) => parts.includes(k as typeof parts[number])) }, key: 'entries' })
}
/** 壳 → 一张带引言、结语、脚注的表；表被删了 = 剩下的字照普通段落存。 */
function tableTextOut(n: DocNode): unknown {
  const kids = n.content ?? [], table = kids.find((k) => k.type === 'table')
  const partOf = (k: DocNode): string => String((k.attrs?.data as Row | undefined)?.type ?? '')
  const found = new Map(kids.filter((k) => (TABLE_PARTS as readonly string[]).includes(partOf(k))).map((k) => [partOf(k), (k.content ?? []).map((b) => blockOut(b))]))
  const loose = kids.filter((k) => k !== table && !found.has(partOf(k))).map((b) => blockOut(b))
  if (!table) return { type: 'entries', entries: [...[...found.values()].flat(), ...loose] }
  return { ...tableOut(table), ...Object.fromEntries(found) }
}
function tableOut(n: DocNode): Row {
  const rows = n.content ?? []
  const isHead = (r: DocNode): boolean => !!r.content?.length && r.content.every((c) => c.type === 'tableHeader')
  let heads = 0
  while (heads < rows.length && isHead(rows[heads]!) && (!heads || rows[heads]!.attrs?.head != null)) heads++
  const cells = (r: DocNode): unknown[] => (r.content ?? []).filter((c) => !(object(c.attrs?.cell) && c.attrs.cell.pad && c.content?.length === 1 && empty(c.content[0]))).map(cellOut)
  const line = (r: DocNode): unknown => (object(r.attrs?.row) ? { ...r.attrs.row, row: cells(r) } : cells(r))
  const styles: string[] = []
  for (const c of rows[0]?.content ?? []) { styles.push(typeof c.attrs?.colStyle === 'string' ? c.attrs.colStyle : ''); for (let i = 1; i < Number(c.attrs?.colspan ?? 1); i++) styles.push('') }
  const top = heads > 1 || rows[0]?.attrs?.head != null ? { colLabelRows: rows.slice(0, heads).map(cells) } : heads ? { colLabels: cells(rows[0]!) } : {}
  return {
    type: 'table', ...(typeof n.attrs?.caption === 'string' && n.attrs.caption ? { caption: n.attrs.caption } : {}), ...(object(n.attrs?.meta) ? n.attrs.meta : {}),
    ...top, ...(styles.some(Boolean) ? { colStyles: styles } : {}), rows: rows.slice(heads).map(line),
  }
}

// ───── 壳：没标题的分段、各种列表和列表项、图片组、外壳、表组、流程图…… 一层壳里若干块 ─────
//   看不见的格子（编号、页码、样式、出处）整包记在壳上，改了里面的字也不丢。名字单独一行，能改。
/** 哪一格装着里面的东西。list = 一项一块（不把带名字的项拆成标题）。 */
const SHELLS: Record<string, { key: string; list?: true }> = {
  list: { key: 'items', list: true }, gallery: { key: 'images', list: true }, wrapper: { key: 'wrappeds', list: true }, tableGroup: { key: 'tables', list: true }, flowchart: { key: 'blocks', list: true },
  flowBlock: { key: 'entries' }, optfeature: { key: 'entries' }, variant: { key: 'entries' }, variantInner: { key: 'entries' }, variantSub: { key: 'entries' }, homebrew: { key: 'entries' }, inlineBlock: { key: 'entries' }, inline: { key: 'entries' },
  entries: { key: 'entries' }, section: { key: 'entries' }, item: { key: 'entries' }, itemSub: { key: 'entries' }, itemSpell: { key: 'entries' }, options: { key: 'entries', list: true },
  // 公式那一行里自己写的字（作者的 text 或 entry）
  abilityGeneric: { key: 'text' },
}
function shellIn(v: Row): DocNode | null {
  const type = typeof v.type === 'string' ? v.type : v.entries !== undefined ? 'entries' : '', shell = SHELLS[type]
  if (!shell) return null
  const key = (shell.key === 'text' || shell.key === 'entries') && v[shell.key] === undefined && v.entry !== undefined ? 'entry' : shell.key, inside = v[key], single = key === 'entry' || key === 'text'
  if ((inside !== undefined && !single && !Array.isArray(inside)) || (v.name !== undefined && typeof v.name !== 'string')) return null
  const list = inside === undefined ? [] : Array.isArray(inside) ? inside : [inside]
  const blocks = shell.list || single ? list.map(itemIn) : flatten(list, 0)
  const name: DocNode[] = typeof v.name === 'string' ? [node('groupName', inlineOf(v.name))] : []
  const need = typeof v.prerequisite === 'string' && v.prerequisite ? [shown(`先决条件：${v.prerequisite}`)] : []
  return node('group', [...name, ...need, ...blocks], { data: rest(v, ['name', key]) ?? {}, key: inside === undefined ? null : key })
}
/** 列表里的一项：正好一块。 */
function itemIn(x: unknown): DocNode { return (object(x) && x.type !== 'list' ? shellIn(x) : null) ?? blockIn(x) }
function shellOut(n: DocNode): Row {
  const data = (object(n.attrs?.data) ? n.attrs.data : {}) as Row, key = typeof n.attrs?.key === 'string' ? n.attrs.key : null
  const [first, ...rest_] = n.content ?? [], named = first?.type === 'groupName', blocks = (named ? rest_ : n.content ?? []).filter((b) => b.type !== 'shownText')
  const name = named ? { name: headingName(first!) } : {}
  const type = String(data.type ?? 'entries'), shell = SHELLS[type]
  if (key === null && !blocks.length) return { ...data, ...name }
  const single = key === 'entry' || key === 'text'
  const items = shell?.list || single ? blocks.map(blockOut) : blocks.length ? sections(blocks) : []
  if (single) return { ...data, ...name, ...(items.length === 1 && typeof items[0] === 'string' ? { [key]: items[0] } : { entries: items }) }
  return { ...data, ...name, [key ?? shell?.key ?? 'entries']: items }
}

// ───── 块 ─────
const QUOTES: ReadonlySet<string> = new Set(['quote', 'insetReadaloud'])
const isSection = (v: unknown): v is Row & { entries: unknown[] } => object(v) && (v.type === 'entries' || v.type === 'section') && Array.isArray(v.entries) && (v.name === undefined || typeof v.name === 'string')
/** 框、引文里放不下的：标题变成粗体的一段，框里再套的框拆开（字一个不丢）。 */
export function fitBox(blocks: readonly DocNode[]): DocNode[] {
  const bold = (l: readonly DocNode[] | undefined): DocNode => para((l ?? []).map((n) => withMarks(n, [...namesOf(n), 'bold'])))
  return blocks.flatMap((b): DocNode[] => {
    if (b.type === 'heading') return [bold(b.content)]
    if (b.type === 'callout' || b.type === 'quote') return fitBox(b.content ?? [])
    if (b.type === 'secretBlock') return [{ ...b, type: 'secretInner', content: full(oneSecret(fitBox(b.content ?? []))) }]
    if (b.type === 'group' || b.type === 'groupInner') return [{ ...b, type: 'groupInner', content: (b.content ?? []).flatMap((c) => (c.type === 'groupName' ? [c] : fitBox([c]))) }]
    return [b]
  })
}
/** 资料里框套框（读进来时）：里面那个框当一层壳留着，出处、名字这些看不见的格子不丢。用户在编辑器里套框仍照 fitBox 拆开。 */
function keepBoxes(blocks: readonly DocNode[]): DocNode[] {
  return blocks.map((b): DocNode => {
    const content = b.content && keepBoxes(b.content)
    if (b.type !== 'callout' && b.type !== 'quote') return content ? { ...b, content } : b
    const { by: _by, ...meta } = (object(b.attrs?.meta) ? b.attrs.meta : {}) as Row
    const from = typeof meta.from === 'string' && meta.from ? [shown(`—— ${meta.from}`)] : []
    return node('group', [...(content ?? []), ...from], { data: { type: b.type === 'callout' ? 'inset' : String(b.attrs?.kind ?? 'quote'), ...meta }, key: 'entries' })
  })
}
/** 只显示的一行字（出处、朗读框的名字、先决条件）：原来的值照旧记在壳上，这一行不存进正文。 */
const shown = (text: string): DocNode => ({ type: 'shownText', attrs: { text } })
/** 卡片放不进去的地方只留名字。 */
export function cardName(card: DocNode): DocNode {
  const d = (card.attrs?.data ?? {}) as Row, name = String(d.displayName ?? d.name ?? '')
  return typeof d.ref === 'string' ? linkPill(name, d.ref) : { type: 'pill', attrs: { raw: `{@${String(d.tag ?? d.prop ?? 'link')} ${safeLabel(String(d.name ?? name))}|${String(d.source ?? '')}}`, text: null } }
}
const full = (l: DocNode[]): DocNode[] => (l.length ? l : [emptyParagraph()])
/** 秘密里再套秘密还是一层。 */
const oneSecret = (l: readonly DocNode[]): DocNode[] => l.flatMap((b) => (b.type === 'secretBlock' || b.type === 'secretInner' ? oneSecret(b.content ?? []) : [b]))

function blockIn(v: unknown): DocNode {
  const raw: DocNode = { type: 'raw', attrs: { data: v } }
  if (isLine(v)) return para(lineIn(v))
  if (!object(v)) return typeof v === 'number' ? para([{ type: 'text', text: String(v) }]) : raw
  switch (v.type) {
    case 'list': return listIn(v) ?? shellIn(v) ?? raw
    case 'table': return tableWithText(v) ?? tableIn(v) ?? raw
    case 'hr': return has(v, ['type']) ? { type: 'horizontalRule' } : raw
    case 'image': return object(v.href) ? { type: 'image', attrs: { data: v } } : raw
    case 'statblock': case 'trpgCard': return { type: 'card', attrs: { data: v } }
    // 资料表：只记哪张表、看哪几列、怎么筛排，行的内容不进正文
    case 'trpgTable': return readTableBlock(v) ? { type: 'dataTable', attrs: { data: v } } : raw
    case 'trpgRow': return readRowBlock(v) ? { type: 'dataTable', attrs: { data: v } } : raw
    case 'trpgSecret': return Array.isArray(v.entries) ? { type: 'secretBlock', content: full(oneSecret(flatten(v.entries, 0))) } : raw
    case 'trpgHidden': return { type: 'hiddenBlock', attrs: { n: Number(v.n) || 0 } }
    // 名字、谁说的没有单独的格子：读成框里的一行字（名字 = 加粗的第一行，谁说的 = 最后一行"—— 某某"）。
    // 没改过的整条照抄（Kept），改了才按屏幕上的字存，不再写 name / by。里面带名字的小节照样是带名字的一段
    case 'inset': return Array.isArray(v.entries) && (v.name === undefined || typeof v.name === 'string')
      ? { type: 'callout', attrs: { meta: rest(v, ['type', 'name', 'entries']) }, content: full([...(v.name ? [para(inlineOf(v.name).map((n) => withMarks(n, [...namesOf(n), 'bold'])))] : []), ...fitBox(keepBoxes(v.entries.map(itemIn)))]) } : raw
    case 'quote': case 'insetReadaloud': return Array.isArray(v.entries) && (v.by === undefined || typeof v.by === 'string')
      ? { type: 'quote', attrs: { kind: v.type, meta: rest(v, ['type', 'by', 'entries']) }, content: full([...(typeof v.name === 'string' && v.name ? [shown(v.name)] : []), ...fitBox(keepBoxes(v.entries.map(itemIn))), ...(v.by ? [para(inlineOf(`—— ${v.by}`))] : []), ...(typeof v.from === 'string' && v.from ? [shown(`—— ${v.from}`)] : [])]) } : raw
    default: return shellIn(v) ?? raw
  }
}
/** 小节展开成标题 + 后面的块。没名字的小节只是往里一层（作者的写法：小标题上面没有大标题时，外面包一个没名字的）。 */
function flatten(entries: readonly unknown[], depth: number): DocNode[] {
  return entries.flatMap((v): DocNode[] => {
    if (!isSection(v)) return [blockIn(v)]
    // 名字是空的（刚点了标题还没打字）也是标题；没有名字这一格的才是外壳
    // 里面没有小标题的外壳也留着壳，不然改过以后这一层就没了
    if (v.name === undefined) return rest(v, ['type', 'entries']) || !v.entries.some((x) => isSection(x) && x.name !== undefined) ? [shellIn(v)!] : flatten(v.entries, depth + 1)
    const d = depth + 1, meta = rest(v, ['name', 'entries', ...(v.type === 'entries' ? ['type'] : [])])
    return [node('heading', inlineOf(String(v.name)), { level: d === 1 ? 1 : 2, depth: d > 2 ? d : null, meta }), ...flatten(v.entries, d)]
  })
}

function blockOut(n: DocNode): unknown {
  const inside = (): unknown[] => sections(n.content ?? [])
  switch (n.type) {
    case 'paragraph': return lineOut(n.content)
    case 'bulletList': case 'orderedList': case 'taskList': return listOut(n)
    case 'table': return tableOut(n)
    case 'group': case 'groupInner': return (n.attrs?.data as Row | undefined)?.type === TABLE_WRAP ? tableTextOut(n) : shellOut(n)
    case 'horizontalRule': return { type: 'hr' }
    case 'secretBlock': case 'secretInner': return { type: 'trpgSecret', entries: inside() }
    case 'hiddenBlock': return { type: 'trpgHidden', n: Number(n.attrs?.n) }
    case 'callout': return { type: 'inset', ...(object(n.attrs?.meta) ? n.attrs.meta : {}), entries: inside() }
    case 'quote': return { type: QUOTES.has(String(n.attrs?.kind)) ? n.attrs!.kind : 'quote', ...(object(n.attrs?.meta) ? n.attrs.meta : {}), entries: inside() }
    case 'image': case 'card': case 'raw': case 'dataTable': return structuredClone(n.attrs?.data)
    default: throw new Error(`正文里有不认识的块：${n.type}`)
  }
}
const depthOf = (n: DocNode): number => (n.type !== 'heading' ? 0 : Number(n.attrs?.depth) || (Number(n.attrs?.level) === 1 ? 1 : 2))
/** 标题里撞了记号的符号换全角（稿 §9.4）：标题存成小节的名字，只能是一段字。 */
function headingName(n: DocNode): string {
  return inlineText(n.content) ?? rawInline(fullWidth(n.content))
}
const fullWidth = (l: readonly DocNode[] | undefined): DocNode[] => (l ?? []).map((x) => (x.type === 'text' ? { ...x, text: safeLabel(x.text ?? '') } : x.type === 'pill' ? { ...x, attrs: { ...x.attrs, text: null } } : x))

/** 原来那几条各自摊开成哪几块（按内容认）：没动过的整条照抄。 */
class Kept {
  private readonly runs = new Map<string, Array<{ keys: string[]; entry: unknown; next: string | null; headed: boolean; first: number }>>()
  constructor(base: readonly unknown[]) {
    const flat = base.map((e) => flatten([e], 0)), keys = flat.map((l) => l.map(keyOf))
    base.forEach((entry, i) => {
      if (!keys[i]!.length) return
      const row = { keys: keys[i]!, entry, next: keys[i + 1]?.[0] ?? null, headed: flat[i]!.some((b) => b.type === 'heading'), first: depthOf(flat[i]![0]!) }
      const l = this.runs.get(row.keys[0]!); if (l) l.push(row); else this.runs.set(row.keys[0]!, [row])
    })
    for (const l of this.runs.values()) l.sort((a, b) => b.keys.length - a.keys.length)
  }
  find(blocks: readonly DocNode[], keys: readonly string[], at: number, inSection: boolean): { entry: unknown; size: number; headed: boolean } | null {
    for (const r of this.runs.get(keys[at]!) ?? []) {
      if (!r.keys.every((k, j) => keys[at + j] === k)) continue
      const after = at + r.keys.length
      // 带标题的一条后面还跟着别的字：那些字现在归它管，整条照抄就漏了它们的归属，除非原来就是这样排的
      if (r.headed && ((inSection && r.first !== 1) || (after < blocks.length && depthOf(blocks[after]!) !== 1 && keys[after] !== r.next))) continue
      return { entry: r.entry, size: r.keys.length, headed: r.headed }
    }
    return null
  }
}
function sections(blocks: readonly DocNode[], kept?: Kept): unknown[] {
  const top: unknown[] = [], stack: Array<{ depth: number; entries: unknown[] }> = []
  const into = (): unknown[] => stack.at(-1)?.entries ?? top
  const keys = kept ? blocks.map(keyOf) : []
  for (let i = 0; i < blocks.length; i++) {
    const same = kept?.find(blocks, keys, i, stack.length > 0)
    if (same) { if (same.headed) stack.length = 0; into().push(same.entry); i += same.size - 1; continue }
    const n = blocks[i]!
    if (n.type === 'shownText') continue
    if (n.type !== 'heading') { into().push(blockOut(n)); continue }
    const depth = depthOf(n)
    while (stack.length && stack.at(-1)!.depth >= depth) stack.pop()
    for (let d = (stack.at(-1)?.depth ?? 0) + 1; d < depth; d++) { const wrap = { type: 'entries', entries: [] as unknown[] }; into().push(wrap); stack.push({ depth: d, entries: wrap.entries }) }
    const sec = { type: 'entries', name: headingName(n), ...(object(n.attrs?.meta) ? n.attrs.meta : {}), entries: [] as unknown[] }
    into().push(sec); stack.push({ depth, entries: sec.entries })
  }
  return top.length ? top : ['']
}

const empty = (n: DocNode | undefined): boolean => n?.type === 'paragraph' && !n.content?.length
const TEXTUAL: ReadonlySet<string> = new Set(['paragraph', 'heading'])
/** 块贴着顶、贴着底时编辑器自己垫的空行：没写字就不算正文（原来就有的照留）。 */
function trimEdges(blocks: readonly DocNode[], base: readonly unknown[] | undefined): DocNode[] {
  let l = [...blocks]
  const tail = l.length > 1 && empty(l.at(-1)) && !TEXTUAL.has(l.at(-2)!.type), head = l.length > 1 && empty(l[0]) && !TEXTUAL.has(l[1]!.type)
  if (!tail && !head) return l
  const was = base && !(base.length === 1 && base[0] === '') ? flatten(base, 0) : [] // 新写的一篇：原来那一行空的不算
  if (tail && !empty(was.at(-1))) l = l.slice(0, -1)
  if (head && !empty(was[0])) l = l.slice(1)
  return l
}
/** 5etools 正文数组 → 编辑器文档。 */
export function entriesToDoc(entries: readonly unknown[] | null | undefined): NoteDoc {
  return { type: 'doc', content: full(flatten(entries?.length ? entries : [''], 0)) }
}
/** 编辑器文档 → 5etools 正文数组。base = 打开时那一份：没动过的几条照抄，一个字节不变。 */
export function docToEntries(doc: NoteDoc, base?: readonly unknown[]): unknown[] {
  // 原来一行都没有的小节：没打字就还是没有
  if (base && !base.length && doc.content.length === 1 && empty(doc.content[0])) return []
  return sections(trimEdges(doc.content, base), base ? new Kept(base) : undefined)
}

// ───── 比对：字、格式、药丸、块的样子 ─────
function canon(n: DocNode): unknown {
  const a = n.attrs ?? {}
  switch (n.type) {
    case 'paragraph': return ['p', canonInline(n.content)]
    case 'heading': return ['h', depthOf(n) === 1 ? 1 : 2, canonInline(inlineText(n.content) === null ? fullWidth(n.content) : n.content)]
    case 'taskItem': return ['li', a.checked === true, (n.content ?? []).map(canon)]
    case 'orderedList': return ['ol', Number(a.start ?? 1), (n.content ?? []).map(canon)]
    case 'tableHeader': case 'tableCell': return [n.type, a.colStyle || null, (n.content ?? []).map(canon), Number(a.colspan ?? 1), a.cell ?? null]
    case 'tableRow': return [n.type, (n.content ?? []).map(canon), a.row ?? null, a.head ?? null]
    case 'group': case 'groupInner': return ['g', a.data ?? {}, a.key ?? null, (n.content ?? []).map(canon)]
    case 'groupName': return ['n', canonInline(n.content)]
    case 'table': return ['table', a.caption || null, (n.content ?? []).map(canon), a.meta ?? null]
    case 'callout': return ['box', (n.content ?? []).map(canon)]
    case 'quote': return ['quote', a.kind ?? 'quote', (n.content ?? []).map(canon)]
    case 'image': case 'card': case 'raw': case 'dataTable': return [n.type, a.data]
    case 'hiddenBlock': return ['hidden', a.n]
    case 'secretBlock': case 'secretInner': return ['secret', (n.content ?? []).map(canon)]
    default: return [n.type, (n.content ?? []).map(canon)]
  }
}
/** 一块的内容键：和 canon 一样，另带标题的深度和作者的附加字段，照抄原条时不会认错。 */
const keyOf = (n: DocNode): string => JSON.stringify([canon(n), depthOf(n), n.attrs?.meta ?? null])
/** 两份文档看起来是不是一样（字、格式、药丸、块）。 */
export const sameDoc = (a: NoteDoc, b: NoteDoc): boolean => JSON.stringify(a.content.map(canon)) === JSON.stringify(b.content.map(canon))
/** 存之前自己对一遍：要存的读回来，和屏幕上是不是一样。 */
export const readsBack = (doc: NoteDoc, entries: readonly unknown[], base?: readonly unknown[]): boolean => sameDoc({ type: 'doc', content: full(trimEdges(doc.content, base)) }, entriesToDoc(entries))
