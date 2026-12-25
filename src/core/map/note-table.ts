// 笔记里的资料表块（P8-rendering 支线 2）：{ type: 'trpgTable', source, item, cols?, filter?, sort? }。只记哪张表、看哪几列、怎么筛怎么排，行的内容不抄进正文。
import { MAP_FLAG } from './data'
import { tableRefsOf, type SourceDoc } from './sources/records'
import type { RowFilter, RowSort } from './content/table-query'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Doc[] => (Array.isArray(v) ? v.filter(isObject) : [])
export interface TableBlock { type: 'trpgTable'; source: string; item: string; cols?: string[]; filter?: RowFilter[]; sort?: RowSort[] }

/** 一行数据块（地点的行笔记）：只记哪张表的哪一行，内容现取，改一格就是改表。 */
export interface RowBlock { type: 'trpgRow'; source: string; item: string; id: string }
export function readRowBlock(v: unknown): RowBlock | null {
  return isObject(v) && v.type === 'trpgRow' && typeof v.source === 'string' && !!v.source && typeof v.item === 'string' && !!v.item && typeof v.id === 'string' ? { type: 'trpgRow', source: v.source, item: v.item, id: v.id } : null
}
/** 读一块；缺了哪张表 = null。读不懂的筛选、排序丢掉，不猜。 */
export function readTableBlock(v: unknown): TableBlock | null {
  if (!isObject(v) || v.type !== 'trpgTable' || typeof v.source !== 'string' || !v.source || typeof v.item !== 'string' || !v.item) return null
  const cols = Array.isArray(v.cols) ? v.cols.filter((c): c is string => typeof c === 'string') : [], text = (x: unknown): x is string => typeof x === 'string'
  const filter = list(v.filter).flatMap((f): RowFilter[] => (text(f.has) || text(f.is) ? [{ ...(text(f.col) ? { col: f.col } : {}), ...(text(f.has) ? { has: f.has } : {}), ...(text(f.is) ? { is: f.is } : {}) }] : []))
  const sort = list(v.sort).flatMap((s): RowSort[] => (text(s.col) ? [{ col: s.col, ...(s.desc === true ? { desc: true as const } : {}) }] : []))
  return { type: 'trpgTable', source: v.source, item: v.item, ...(cols.length ? { cols } : {}), ...(filter.length ? { filter } : {}), ...(sort.length ? { sort } : {}) }
}

/** 正文里用到表的块：整张的资料表、单独一行（套在小节、框、秘密里的也算）。 */
export function tableBlocksIn(v: unknown, out: Array<TableBlock | RowBlock> = []): Array<TableBlock | RowBlock> {
  if (Array.isArray(v)) for (const x of v) tableBlocksIn(x, out)
  else if (isObject(v)) { const b = readTableBlock(v) ?? readRowBlock(v); if (b) out.push(b); else for (const x of Object.values(v)) if (x && typeof x === 'object') tableBlocksIn(x, out) }
  return out
}
const entriesOf = (p: Doc): unknown => (isObject(p.flags) && isObject(p.flags[MAP_FLAG]) ? (p.flags[MAP_FLAG] as Doc).entries : undefined)
/** 哪几篇笔记的哪一页放着这张表（删表以前列给用户看）。 */
export function notesWithTable(journal: unknown, source: string): Array<{ note: string; name: string; page: string }> {
  return list(journal).flatMap((n) => list(n.pages).flatMap((p) => (tableBlocksIn(entriesOf(p)).some((b) => b.source === source) ? [{ note: String(n._id ?? ''), name: String(n.name ?? ''), page: String(p._id ?? '') }] : [])))
}
/** 正文里的来源编号换成新的（复制、放入、换文件）；没变的原样交回同一个对象。 */
export function retable<T>(v: T, to: (source: string) => string | undefined): T {
  if (Array.isArray(v)) { let out: unknown[] | null = null; v.forEach((x, i) => { const n = retable(x, to); if (n !== x) (out ??= [...v])[i] = n }); return (out ?? v) as T }
  if (!isObject(v)) return v
  if ((v.type === 'trpgTable' || v.type === 'trpgRow') && typeof v.source === 'string') { const n = to(v.source); return (n && n !== v.source ? { ...v, source: n } : v) as T }
  let out: Doc | null = null
  for (const [k, x] of Object.entries(v)) { if (!x || typeof x !== 'object') continue; const n = retable(x, to); if (n !== x) (out ??= { ...v })[k] = n }
  return (out ?? v) as T
}
/** 正文里去掉放着这些表的块；别的原样，没有就交回同一个对象。 */
export function dropBlocks<T>(v: T, gone: ReadonlySet<string>): T {
  if (Array.isArray(v)) { const out = v.filter((x) => !(isObject(x) && (x.type === 'trpgTable' || x.type === 'trpgRow') && gone.has(String(x.source)))).map((x) => dropBlocks(x, gone)); return (out.length === v.length && out.every((x, i) => x === v[i]) ? v : out) as T }
  if (!isObject(v)) return v
  let out: Doc | null = null
  for (const [k, x] of Object.entries(v)) { if (!x || typeof x !== 'object') continue; const n = dropBlocks(x, gone); if (n !== x) (out ??= { ...v })[k] = n }
  return (out ?? v) as T
}
/** 用户指定的列指向里的来源编号换成新的。 */
export function rerefs<T extends Pick<SourceDoc, 'view'>>(s: T, to: (source: string) => string | undefined): T {
  let view: SourceDoc['view'] | null = null
  for (const [k, v] of Object.entries(s.view ?? {})) if (Array.isArray(v.refs) && v.refs.some((r) => to(r.to?.source))) (view ??= { ...s.view })[k] = { ...v, refs: v.refs.map((r) => (to(r.to.source) ? { ...r, to: { ...r.to, source: to(r.to.source)! } } : r)) }
  return view ? { ...s, view } : s
}

/** 这些笔记和来源还用到哪些表（笔记里放着的、用户指定的列指着的，一路跟下去），不含已经在里面的。 */
export function tablesUsed(sources: readonly SourceDoc[], have: readonly SourceDoc[], notes: readonly unknown[]): SourceDoc[] {
  const by = new Map(sources.map((s) => [s.id, s])), seen = new Set(have.map((s) => s.id)), out: SourceDoc[] = []
  const add = (id: string): void => { const s = by.get(id); if (!s || seen.has(id) || !s.uses?.some((u) => u.as === 'table')) return; seen.add(id); out.push(s); follow(s) }
  const follow = (s: SourceDoc): void => { for (const item of Object.keys(s.view ?? {})) for (const r of tableRefsOf(s, item)) add(r.to.source) }
  have.forEach(follow)
  for (const b of tableBlocksIn(notes.map((n) => list((n as Doc).pages).map(entriesOf)))) add(b.source)
  return out
}
