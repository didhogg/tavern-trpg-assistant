// 一批里的表和附属资料（P8-rendering 支线 2）：谁和谁说的是同一批东西、哪些行对得上图上的地点、谁跟着谁。整批一起看，不认软件。
//   同一批东西只出一张表：几份 JSON 留内容多的，分隔表并进 JSON（两份原件都留着）。
//   对得上地点的，或者和对得上的那张表有登记过的关系的，跟着那张图；整批只有表的，各自独立；别的默认不导入。
import { listOfColumns, namesOf, RECORD_FORMS, type RecordForm, type RecordList } from '../sources/formats'
import { figuresOf, svgFigures } from '../sources/figures'
import { matchRecords, recordTables, sameRows, scaleRows, type Figure, type Row } from '../sources/match-records'
import { idColumn, type Column } from '../sources/readers/delimited'
import type { SourceDoc } from '../sources/records'
import { cellIds } from '../sources/same-cell'
import type { CatalogItem } from '../sources/types'
import { homeOf, sourceCan } from './home'
import type { ImportAnalysis } from './import'
import { topOf } from './locate'
import type { SvgHintPlace } from './page-read'
import type { MapRelations, RelEnd } from './relations'
import type { ReadItem } from './relate'
import { bindTarget, type BindTable } from './table-bind'

type Doc = Record<string, unknown>
type Size = { width: number; height: number }
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
export interface Table { item: CatalogItem; label: string; list?: RecordList; rows: Row[] }
export interface Group { doc: SourceDoc; json: boolean; frame: Size | null; tables: Table[]; placed: string[]; home?: RelEnd; /** 全部挂到别的对象上了、不用单独列的子层。 */ matched: Set<string>; why?: string; /** 在图形上对上了几条。 */ hit?: number }
interface Input { a: ImportAnalysis; docs: SourceDoc[]; read: ReadItem; out: MapRelations; asFile: (doc: SourceDoc) => Promise<void> }

const propsOf = (v: unknown): Doc => (isObj(v) && isObj(v.properties) ? v.properties : {})
/** 界面线程读到的那份画面里的地点（SVG）。 */
export interface HostHint { places?: SvgHintPlace[]; size?: Size }
/** 一份地点文件里的图形，几层分开核对。 */
export async function figureBatches(items: readonly CatalogItem[], read: (item: string) => Promise<readonly unknown[]>, hint?: HostHint): Promise<Array<{ figures: Figure[] }>> {
  if (hint?.places) return svgFigures(hint.places)
  const out: Array<{ figures: Figure[] }> = []
  for (const it of items) out.push(...figuresOf((await read(it.key)).map((value, i) => ({ id: String(i), value })), it.detail.naming))
  return out
}
/** 一份资料的各个列表和图形核对：对上了几条（写原因用）；全对上的列表记进 matched。 */
export function hang(g: Group, batches: ReadonlyArray<{ figures: Figure[] }>, size: Size | null): string[] {
  const got: string[] = []
  for (const t of g.tables.filter((x) => !x.list?.tablesOnly)) {
    const rows = scaleRows(t.rows, g.frame, size), ok = new Set<string>()
    for (const b of batches) { const m = matchRecords(b.figures, rows); if (m.ok) for (const [, r] of m.pairs) ok.add(r.id); else if (b.figures.length === t.rows.length) g.why ??= m.why }
    if (!ok.size) continue
    g.hit = (g.hit ?? 0) + ok.size
    got.push(`${t.label} ${ok.size} 条`)
    // 图上全都有了的列表不再单独列一层；还有多出来的照样列（有位置的画成点）
    if (ok.size === t.rows.length) g.matched.add(t.item.key)
  }
  return got
}
export async function groupOf(c: Pick<Input, 'a' | 'read'>, doc: SourceDoc): Promise<Group> {
  const l = c.a.loaded[doc.id]!, root = l.root as { form?: string; frame?: Size | null } | undefined, json = root?.form !== undefined, form: RecordForm | undefined = RECORD_FORMS.find((f) => f.id === root?.form)
  const tables: Table[] = []
  for (const item of l.items.filter((i) => i.what === 'thing')) {
    const values = (await c.read(doc.id, item.key)).map((v) => Object.fromEntries(Object.entries(propsOf(v)).filter(([k]) => k !== '_label')))
    const list = form?.lists.find((x) => x.path === item.key)
    if (list) { const holder = list.path.split('.').reduceRight<unknown>((o, k) => ({ [k]: o }), values); tables.push({ item, label: list.label, list, rows: recordTables(holder, { id: form!.id, lists: [list] }, true)[0]?.rows ?? [] }); continue }
    const columns = (Array.isArray(item.detail.columns) ? item.detail.columns : []) as Column[], known = listOfColumns(columns.map((x) => x.key))?.list, id = idColumn(columns, values), name = (item.detail.naming as { field?: string } | undefined)?.field
    tables.push({ item, label: known?.label ?? doc.name.replace(/\.[^.]+$/, ''), ...(known ? { list: known } : {}), rows: values.map((value, i): Row => ({ id: id ? String(value[id]) : `#${i}`, names: known ? namesOf(value, known.name) : name && typeof value[name] === 'string' && value[name] ? [value[name]] : [], value })) })
  }
  return { doc, json, frame: root?.frame ?? null, tables, placed: l.items.filter((i) => i.what === 'thing' && homeOf(i) === 'feature').map((i) => i.key), matched: new Set() }
}

export async function relateTables(c: Input): Promise<void> {
  const { a, out } = c, left = (out.left ??= [])
  const optional = c.docs.filter((d) => a.loaded[d.id]!.items.every((i) => i.what === 'thing') && !sourceCan(a, d).records)
  for (const d of optional) left.push({ end: { source: d.id }, why: '里面是一行行的记录，没登记过是什么：要的话可以当表导入' })
  const all: Group[] = []
  for (const d of c.docs) if (!optional.includes(d)) all.push(await groupOf(c, d))
  const rel = (kind: 'depends' | 'table' | 'data', from: RelEnd, to: RelEnd, why: string): void => { out.relations.push({ kind, from, to, sure: 'stated', why }) }
  /** 整批里有没有能成图的东西：没有就是用户专门来导表的。 */
  const alone = !out.nodes.some((n) => n.role !== 'folder' && n.role !== 'table')
  for (const top of new Set(all.map((g) => topOf(g.doc.entry)))) {
    let mine = all.filter((g) => topOf(g.doc.entry) === top)
    // 几份 JSON 说的是同一批东西：内容一样就用小的那份（读得快），不一样用内容多的
    const print = (g: Group): string => JSON.stringify(g.tables.filter((t) => !t.list?.tablesOnly).map((x) => [x.label, x.rows.map((r) => [r.id, r.names[0]])]))
    const weight = (g: Group): number => g.tables.filter((t) => !t.list?.tablesOnly).reduce((n, x) => n + x.rows.reduce((m, r) => m + Object.keys(r.value).length, 0), 0)
    const size = (g: Group): number => g.doc.files.find((f) => f.path === g.doc.entry)?.size ?? 0
    const prints = new Map(mine.filter((g) => g.json).map((g) => [g, print(g)]))
    const drop = new Map<Group, Group>()
    for (const g of prints.keys()) for (const o of prints.keys()) {
      if (g === o || drop.has(o) || prints.get(o) !== prints.get(g)) continue
      if ((weight(o) - weight(g) || size(g) - size(o) || g.doc.entry.localeCompare(o.doc.entry)) > 0) { drop.set(g, o); break }
    }
    for (const [g, o] of drop) left.push({ end: { source: g.doc.id }, why: `和「${o.doc.name}」说的是同一批东西，用那一份`, same: true })
    mine = mine.filter((g) => !drop.has(g))
    // 分隔表和 JSON 里的一个列表是同一批东西：并进 JSON 那张表
    for (const g of mine.filter((x) => !x.json)) for (const o of mine.filter((x) => x.json)) {
      const t = g.tables[0]!, hit = o.tables.find((x) => x.list && sameRows(x.rows, t.rows.map((r) => ({ ...r, names: namesOf(r.value, x.list!.name) }))))
      if (!hit) continue
      drop.set(g, o)
      rel('depends', { source: g.doc.id }, { source: o.doc.id }, `和「${o.doc.name}」里的${hit.label}是同一批，合成一张表`)
      break
    }
    mine = mine.filter((g) => !drop.has(g))
    // 和图形核对
    const hosts = a.docs.filter((d) => !d.parent && topOf(d.entry) === top && !c.docs.includes(d) && !sourceCan(a, d).none)
    for (const h of hosts) {
      const hint = a.hints?.[h.id] as HostHint | undefined, batches = await figureBatches(a.loaded[h.id]!.items.filter((i) => i.what === 'thing' && homeOf(i) === 'feature'), (item) => c.read(h.id, item), hint)
      for (const g of mine) {
        const got = hang(g, batches, hint?.size ?? null)
        if (!got.length) continue
        rel('depends', { source: g.doc.id }, { source: h.id }, `${got.join('、')}都对上了`)
        g.home ??= { source: h.id }
      }
    }
    // 登记过的关系：谁指着谁，跟着一起走
    const key = (g: Group, t: Table): string => `${g.doc.id}\n${t.item.key}`
    const cards: BindTable[] = mine.flatMap((g) => g.tables.map((t) => ({ key: key(g, t), file: g.doc.name, ...(t.list ? { list: t.list.path } : {}), ids: new Set(t.rows.map((r) => r.id)), named: t.rows.some((r) => r.names.length > 0) })))
    const linked = new Map<Group, Set<Group>>(mine.map((g) => [g, new Set<Group>()]))
    for (const g of mine.filter((x) => !x.json)) for (const t of g.tables) for (const to of new Set((t.list?.refs ?? []).map((r) => r.to))) {
      const values = new Set(t.list!.refs!.filter((r) => r.to === to).flatMap((r) => t.rows.flatMap((x) => cellIds(x.value[r.col]))))
      const hit = bindTarget({ key: key(g, t), file: g.doc.name }, to, values, cards), o = hit && mine.find((x) => hit.startsWith(`${x.doc.id}\n`))
      if (o && o !== g) { linked.get(g)!.add(o); linked.get(o)!.add(g) }
    }
    for (let again = true; again;) { again = false; for (const g of mine) if (!g.home) { const o = [...linked.get(g)!].find((x) => x.home); if (o) { g.home = o.home!; again = true } } }
    for (const g of mine) {
      const id = g.doc.id, end: RelEnd = { source: id, item: 'tables' }, rest = g.placed.filter((k) => !g.matched.has(k))
      let home = g.home
      if (rest.length) {
        // 有位置、图上又没有的：照样画出来
        if (g.json) {
          const hide = g.tables.map((t) => t.item.key).filter((k) => !rest.includes(k))
          out.nodes.push({ end: { source: id }, role: 'layer', name: g.doc.name.replace(/\.[^.]+$/, ''), order: 3, ...(hide.length ? { seed: { hide } } : {}) })
        } else await c.asFile(g.doc)
        if (home) rel('data', { source: id }, home, '和这张图说的是同一批东西')
        home ??= { source: id }
        if (!g.json) continue // 带坐标的分隔表：点就是它的行，不另出一张表
      }
      if (!home && !alone) { left.push({ end: { source: id }, why: g.why ? `和旁边的地图对不上：${g.why}` : g.json ? '只有资料、没有位置，要和它说的那张地图一起导入' : '和这批里的地图对不上，也没有登记过的关系' }); continue }
      out.nodes.push({ end, role: 'table', name: g.doc.name.replace(/\.[^.]+$/, '') })
      if (home) rel('table', end, home, '说的是这张图上的东西')
    }
  }
}
