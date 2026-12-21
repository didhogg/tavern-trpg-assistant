// 笔记正文 ⇄ 编辑器文档（UNIT 7 整改，骨架 §7.8.5）：存档里永远是 5etools 正文数组（entries[]），编辑器（TipTap / ProseMirror）只在打开时转一份文档、保存时一字不差转回去。
// 只认最常见的备忘录写法：段落、大标题 / 小标题（= 作者的 entries 小节，第一层 / 第二层）、圆点列表（只有字的 list）、粗体 / 斜体（{@b} {@i}）。
// 其余一律原样：行内的 {@…} 标签 = 不可拆的药丸（raw 原文）；认不出的块（表格、数值摘要、图片、框…）= 原样块（data 原 JSON）。
// 无损保证：转过去再转回来要和原来完全一样，不一样就退一步（小节不展开 / 这一段整段当原样块），所以打开再保存、什么都没改时存档不变。
import { splitInline } from '../../library/inline-text'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export type Mark = { type: 'bold' | 'italic' }
export type InlineNode = { type: 'text'; text: string; marks?: Mark[] } | { type: 'tagPill'; attrs: { raw: string }; marks?: Mark[] }
export type BlockNode =
  | { type: 'paragraph'; content?: InlineNode[] }
  | { type: 'heading'; attrs: { level: 1 | 2 }; content?: InlineNode[] }
  | { type: 'bulletList'; content: { type: 'listItem'; content: [{ type: 'paragraph'; content?: InlineNode[] }] }[] }
  /** 清单（插件自己的 list 样式，项带布尔 checked）：和作者的普通圆点列表分开存、分开认。 */
  | { type: 'taskList'; content: { type: 'taskItem'; attrs: { checked: boolean }; content: [{ type: 'paragraph'; content?: InlineNode[] }] }[] }
  /** 简单表格（5etools table：colLabels + rows 都是只有字的格子）：第一行是表头。caption / colStyles 放 meta，原样带回去。 */
  | { type: 'table'; attrs: { meta: { caption?: string; colStyles?: unknown } }; content: TableRow[] }
  /** 秘密段（trpgSecret）：里面是一组块，限知看不到。 */
  | { type: 'secret'; content: BlockNode[] }
  | { type: 'entryBlock'; attrs: { data: unknown } }
export type TableCell = { type: 'tableHeader' | 'tableCell'; content: [{ type: 'paragraph'; content?: InlineNode[] }] }
export type TableRow = { type: 'tableRow'; content: TableCell[] }
export interface NoteDoc { type: 'doc'; content: BlockNode[] }

const MARK_TAG: Record<string, Mark['type']> = { b: 'bold', i: 'italic' }
const TAG_OF: Record<Mark['type'], string> = { bold: 'b', italic: 'i' }
const ORDER: Mark['type'][] = ['bold', 'italic']

// ───── 行内 ─────
function inlineOf(s: string, marks: Mark['type'][] = []): InlineNode[] {
  const out: InlineNode[] = []
  const m = (): Mark[] | undefined => (marks.length ? ORDER.filter((x) => marks.includes(x)).map((type) => ({ type })) : undefined)
  for (const seg of splitInline(s)) {
    if (seg.kind === 'text') { if (seg.text) out.push({ type: 'text', text: seg.text, ...(m() ? { marks: m() } : {}) }); continue }
    const mark = MARK_TAG[seg.tag]
    if (mark && seg.content && !marks.includes(mark)) { out.push(...inlineOf(seg.content, [...marks, mark])); continue }
    out.push({ type: 'tagPill', attrs: { raw: `{@${seg.tag}${seg.content ? ` ${seg.content}` : ''}}` }, ...(m() ? { marks: m() } : {}) })
  }
  return out
}
/** 行内节点 → 一段字（粗体包在外、斜体在里，连着的同样式合成一个标签）。 */
export function inlineText(nodes: readonly InlineNode[] | undefined): string {
  let s = ''
  const open: Mark['type'][] = []
  for (const n of nodes ?? []) {
    const want = ORDER.filter((x) => n.marks?.some((k) => k.type === x))
    // 栈里从第一处对不上的地方起全部关掉，再按顺序打开缺的
    let keep = 0
    while (keep < open.length && keep < want.length && open[keep] === want[keep]) keep++
    while (open.length > keep) { open.pop(); s += '}' }
    for (const w of want.slice(keep)) { open.push(w); s += `{@${TAG_OF[w]} ` }
    s += n.type === 'text' ? n.text : n.attrs.raw
  }
  s += '}'.repeat(open.length)
  return s
}
const para = (s: string): BlockNode => { const c = inlineOf(s); return c.length ? { type: 'paragraph', content: c } : { type: 'paragraph' } }

// ───── 块 ─────
const keysOnly = (o: Row, keys: string[]) => Object.keys(o).every((k) => keys.includes(k))
const isSection = (v: unknown): v is { type: 'entries'; name: string; entries: unknown[] } =>
  object(v) && v.type === 'entries' && typeof v.name === 'string' && !!v.name.trim() && Array.isArray(v.entries) && keysOnly(v, ['type', 'name', 'entries'])
const isPlainList = (v: unknown): v is { type: 'list'; items: string[] } =>
  object(v) && v.type === 'list' && Array.isArray(v.items) && v.items.length > 0 && v.items.every((x) => typeof x === 'string') && keysOnly(v, ['type', 'items'])

/** 插件清单：{type:'list', style:'trpgChecklist', items:[{type:'item', entry, checked}]}（checked 一定写出来，全未勾也和普通列表分得开）。 */
export const CHECKLIST_STYLE = 'trpgChecklist'
const isChecklist = (v: unknown): v is { type: 'list'; style: string; items: Array<{ type: 'item'; entry: string; checked: boolean }> } =>
  object(v) && v.type === 'list' && v.style === CHECKLIST_STYLE && Array.isArray(v.items) && v.items.length > 0 && keysOnly(v, ['type', 'style', 'items'])
  && v.items.every((x) => object(x) && x.type === 'item' && typeof x.entry === 'string' && typeof x.checked === 'boolean' && keysOnly(x, ['type', 'entry', 'checked']))
const isSecret = (v: unknown): v is { type: 'trpgSecret'; entries: unknown[] } => object(v) && v.type === 'trpgSecret' && Array.isArray(v.entries) && keysOnly(v, ['type', 'entries'])

const isPlainTable = (v: unknown): v is { type: 'table'; caption?: string; colLabels: string[]; colStyles?: unknown; rows: string[][] } =>
  object(v) && v.type === 'table' && keysOnly(v, ['type', 'caption', 'colLabels', 'colStyles', 'rows']) && (v.caption === undefined || typeof v.caption === 'string')
  && Array.isArray(v.colLabels) && v.colLabels.length > 0 && v.colLabels.every((x) => typeof x === 'string')
  && Array.isArray(v.rows) && v.rows.every((r) => Array.isArray(r) && r.length === (v.colLabels as unknown[]).length && r.every((x) => typeof x === 'string'))
const cell = (type: TableCell['type'], s: string): TableCell => ({ type, content: [para(s) as { type: 'paragraph'; content?: InlineNode[] }] })

function blockOf(v: unknown): BlockNode {
  if (typeof v === 'string') return inlineText(inlineOf(v)) === v ? para(v) : { type: 'entryBlock', attrs: { data: v } }
  if (isChecklist(v) && v.items.every((x) => inlineText(inlineOf(x.entry)) === x.entry)) {
    return { type: 'taskList', content: v.items.map((x) => ({ type: 'taskItem', attrs: { checked: x.checked }, content: [para(x.entry) as { type: 'paragraph'; content?: InlineNode[] }] })) }
  }
  if (isSecret(v)) return { type: 'secret', content: entriesToDoc(v.entries).content }
  if (isPlainTable(v) && [...v.colLabels, ...v.rows.flat()].every((x) => inlineText(inlineOf(x)) === x)) {
    return { type: 'table', attrs: { meta: { ...(v.caption !== undefined ? { caption: v.caption } : {}), ...(v.colStyles !== undefined ? { colStyles: structuredClone(v.colStyles) } : {}) } }, content: [{ type: 'tableRow', content: v.colLabels.map((x) => cell('tableHeader', x)) }, ...v.rows.map((r) => ({ type: 'tableRow' as const, content: r.map((x) => cell('tableCell', x)) }))] }
  }
  if (isPlainList(v) && v.items.every((x) => inlineText(inlineOf(x)) === x)) {
    return { type: 'bulletList', content: v.items.map((x) => ({ type: 'listItem', content: [para(x) as { type: 'paragraph'; content?: InlineNode[] }] })) }
  }
  return { type: 'entryBlock', attrs: { data: structuredClone(v) } }
}
function flatten(entries: readonly unknown[], depth: number, open: boolean): BlockNode[] {
  const out: BlockNode[] = []
  for (const v of entries) {
    if (open && depth < 2 && isSection(v) && inlineText(inlineOf(v.name)) === v.name) {
      out.push({ type: 'heading', attrs: { level: (depth + 1) as 1 | 2 }, ...(inlineOf(v.name).length ? { content: inlineOf(v.name) } : {}) })
      out.push(...flatten(v.entries, depth + 1, open))
    } else out.push(blockOf(v))
  }
  return out
}

/** 编辑器文档 → 5etools 正文数组。大标题开一个第一层小节，小标题在当前小节里开第二层，后面的内容收进最近的小节。 */
export function docToEntries(doc: NoteDoc): unknown[] {
  const top: unknown[] = []
  let h1: { type: 'entries'; name: string; entries: unknown[] } | null = null
  let h2: { type: 'entries'; name: string; entries: unknown[] } | null = null
  const into = () => (h2 ?? h1)?.entries ?? top
  for (const n of doc.content) {
    if (n.type === 'heading') {
      const sec = { type: 'entries' as const, name: inlineText(n.content), entries: [] as unknown[] }
      if (n.attrs.level === 1) { h1 = sec; h2 = null; top.push(sec) } else { h2 = sec; (h1?.entries ?? top).push(sec) }
    } else if (n.type === 'paragraph') into().push(inlineText(n.content))
    else if (n.type === 'bulletList') into().push({ type: 'list', items: n.content.map((li) => inlineText(li.content[0]?.content)) })
    else if (n.type === 'taskList') into().push({ type: 'list', style: CHECKLIST_STYLE, items: n.content.map((li) => ({ type: 'item', entry: inlineText(li.content[0]?.content), checked: li.attrs.checked })) })
    else if (n.type === 'table') {
      const [head, ...body] = n.content
      const text = (c: TableCell): string => inlineText(c.content[0]?.content)
      into().push({ type: 'table', ...(n.attrs.meta.caption !== undefined ? { caption: n.attrs.meta.caption } : {}), colLabels: (head?.content ?? []).map(text), ...(n.attrs.meta.colStyles !== undefined ? { colStyles: structuredClone(n.attrs.meta.colStyles) } : {}), rows: body.map((r) => r.content.map(text)) })
    }
    else if (n.type === 'secret') into().push({ type: 'trpgSecret', entries: docToEntries({ type: 'doc', content: n.content }) })
    else into().push(structuredClone(n.attrs.data))
  }
  return top.length ? top : ['']
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
/** 5etools 正文数组 → 编辑器文档（无损：转回去和原来一样；做不到就不展开小节，各段原样）。 */
export function entriesToDoc(entries: readonly unknown[] | null | undefined): NoteDoc {
  const src = entries?.length ? entries : ['']
  const open: NoteDoc = { type: 'doc', content: flatten(src, 0, true) }
  if (same(docToEntries(open), src)) return open
  const closed: NoteDoc = { type: 'doc', content: flatten(src, 0, false) }
  if (same(docToEntries(closed), src)) return closed
  // 兜底：整份当一个原样块（不会发生在正常数据上，但保证不丢）
  return { type: 'doc', content: src.map((v) => ({ type: 'entryBlock', attrs: { data: structuredClone(v) } })) }
}
/** 插入用：一段带标签的字 → 行内节点（编辑器在光标处插）。 */
export const inlineNodesOf = (s: string): InlineNode[] => inlineOf(s)
/** 插入用：几块 5etools 正文 → 编辑器块（表格等是原样块）。 */
export const blockNodesOf = (blocks: readonly unknown[]): BlockNode[] => flatten(blocks, 0, true)
