// 一批里的表和记录文件（P8-rendering 支线 2）：谁和谁说的是同一批东西、哪些行对得上图上的地点、每张表挂在哪张图下面。整批一起看，不认软件。
//   几份 JSON 说的是同一批：只用一份。JSON 和同名分隔表是同一批（编号一样、行数一样、列大半相同）：用分隔表，JSON 那份默认不勾。
//   和地图一起选的表默认都导入，挂在对上最多的那张图下面，一样多挂第一张；整批没有图才单独放。
import { figuresOf, svgFigures } from '../sources/figures'
import { matchRecords, scaleRows, type Figure, type Row } from '../sources/match-records'
import { idColumn, type Column } from '../sources/readers/delimited'
import { namesIn } from '../sources/readers/record-lists'
import type { SourceDoc } from '../sources/records'
import type { CatalogItem } from '../sources/types'
import { homeOf, sourceCan } from './home'
import type { ImportAnalysis } from './import'
import { topOf } from './locate'
import type { SvgHintPlace } from './page-read'
import type { MapRelations, RelEnd } from './relations'
import type { ReadItem } from './relate'
import { tableLinks, type LinkTable } from './table-links'

type Doc = Record<string, unknown>
type Size = { width: number; height: number }
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
export interface Table { item: CatalogItem; label: string; columns: Array<{ key: string; name: string }>; /** 自己的编号列、名字列。 */ own: string[]; rows: Row[] }
export interface Group { doc: SourceDoc; json: boolean; frame: Size | null; tables: Table[]; placed: string[]; home?: RelEnd; /** 全部挂到别的对象上了、不用单独列的子层。 */ matched: Set<string>; why?: string; /** 在图形上对上了几条。 */ hit?: number; /** 对上最多的那张图对上几条。 */ best?: number }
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
  for (const t of g.tables) {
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
  const l = c.a.loaded[doc.id]!, root = l.root as { frame?: Size | null } | undefined, json = !/\.(csv|tsv|psv)$/i.test(doc.entry)
  const tables: Table[] = []
  for (const item of l.items.filter((i) => i.what === 'thing')) {
    const all = (await c.read(doc.id, item.key)).map(propsOf), values = all.map((v) => Object.fromEntries(Object.entries(v).filter(([k]) => k !== '_label')))
    const columns = ((Array.isArray(item.detail.columns) ? item.detail.columns : []) as Column[]).map((x) => ({ key: x.key, name: x.name })), id = idColumn(columns, values)
    const naming = item.detail as { nameFrom?: string[]; naming?: unknown }, named = (item.detail.naming as { field?: string } | undefined)?.field
    const own = [...(id ? [id] : []), ...(named && named !== '_label' ? [named] : []), ...(naming.nameFrom ?? []).flatMap((n) => n.split(' '))]
    tables.push({ item, label: json ? item.name : doc.name.replace(/\.[^.]+$/, ''), columns, own, rows: values.map((value, i): Row => ({ id: id ? String(value[id]) : `#${i}`, names: namesIn(all[i]!, naming), value })) })
  }
  return { doc, json, frame: root?.frame ?? null, tables, placed: l.items.filter((i) => i.what === 'thing' && homeOf(i) === 'feature').map((i) => i.key), matched: new Set() }
}

/** 同一批东西的 JSON 列表和分隔表：编号正好是同一组，列少的那一边大半在另一边也有（只是编号都从 1 排起的两张表不算）。 */
function sameBatch(json: Table, csv: Table): boolean {
  if (json.rows.length !== csv.rows.length || !csv.columns.length) return false
  const ids = new Set(csv.rows.map((r) => r.id))
  if (!json.rows.every((r) => ids.has(r.id))) return false
  const has = new Set(json.columns.map((c) => c.key))
  return csv.columns.filter((c) => has.has(c.key)).length * 2 > Math.min(csv.columns.length, has.size)
}

/** JSON 那份比分隔表多出来的列。 */
const more = (json: Table, csv: Table): string[] => { const has = new Set(csv.columns.map((c) => c.key)); return json.columns.filter((c) => !has.has(c.key) && c.key !== '_label').map((c) => c.name || c.key) }

/** 图上地点当关联的目标（自己的列只用来认「哪一列能当编号」，不拿去连别人）。 */
async function placesOf(c: Input, doc: SourceDoc): Promise<LinkTable[]> {
  const out: LinkTable[] = []
  for (const item of c.a.loaded[doc.id]!.items.filter((i) => i.what === 'thing' && homeOf(i) === 'feature')) {
    const naming = item.detail as { nameFrom?: string[]; naming?: unknown }
    const rows = (await c.read(doc.id, item.key)).map((v, i) => { const p = propsOf(v), id = p.id ?? (isObj(v) ? v.id : undefined); return { id: typeof id === 'string' || typeof id === 'number' ? String(id) : `#${i}`, name: namesIn(p, naming)[0] ?? '', value: p } })
    const columns = [...new Set(rows.flatMap((r) => Object.keys(r.value)))].filter((k) => !k.startsWith('_')).map((key) => ({ key, name: key }))
    out.push({ source: doc.id, item: item.key, label: doc.name.replace(/\.[^.]+$/, ''), columns, rows, own: [], place: true })
  }
  return out
}

export async function relateTables(c: Input): Promise<void> {
  const { a, out } = c, left = (out.left ??= [])
  const all: Group[] = []
  for (const d of c.docs) all.push(await groupOf(c, d))
  const rel = (kind: 'depends' | 'table' | 'data', from: RelEnd, to: RelEnd, why: string): void => { out.relations.push({ kind, from, to, sure: 'stated', why }) }
  const maps = a.docs.filter((d) => !d.parent && !c.docs.includes(d) && !sourceCan(a, d).none && out.nodes.some((n) => n.end.source === d.id && n.role !== 'folder' && n.role !== 'table'))
  const linked: LinkTable[] = []
  for (const top of new Set(all.map((g) => topOf(g.doc.entry)))) {
    let mine = all.filter((g) => topOf(g.doc.entry) === top)
    // 几份 JSON 说的是同一批东西：内容一样就用小的那份（读得快），不一样用内容多的
    const print = (g: Group): string => JSON.stringify(g.tables.map((x) => [x.label, x.rows.map((r) => [r.id, r.names[0]])]))
    const weight = (g: Group): number => g.tables.reduce((n, x) => n + x.rows.reduce((m, r) => m + Object.keys(r.value).length, 0), 0)
    const size = (g: Group): number => g.doc.files.find((f) => f.path === g.doc.entry)?.size ?? 0
    const prints = new Map(mine.filter((g) => g.json).map((g) => [g, print(g)]))
    const drop = new Map<Group, Group>()
    for (const g of prints.keys()) for (const o of prints.keys()) {
      if (g === o || drop.has(o) || prints.get(o) !== prints.get(g)) continue
      if ((weight(o) - weight(g) || size(g) - size(o) || g.doc.entry.localeCompare(o.doc.entry)) > 0) { drop.set(g, o); break }
    }
    for (const [g, o] of drop) left.push({ end: { source: g.doc.id }, why: `和「${o.doc.name}」说的是同一批东西，用那一份`, same: true })
    mine = mine.filter((g) => !drop.has(g))
    // JSON 和分隔表是同一批：用分隔表。JSON 里每个列表都有对应的分隔表，整份默认不勾；只重复一部分的，重复的那几张默认不勾
    const sheets = mine.filter((g) => !g.json)
    for (const g of mine.filter((x) => x.json)) {
      const twins = g.tables.flatMap((t) => { const o = sheets.find((s) => s.tables[0] && sameBatch(t, s.tables[0])); return o ? [{ t, o }] : [] })
      if (!twins.length) continue
      for (const { t, o } of twins) {
        const extra = more(t, o.tables[0]!)
        ;(out.twins ??= []).push({ source: g.doc.id, item: t.item.key, file: o.doc.name, extra })
      }
      if (twins.length === g.tables.length) {
        const extra = [...new Set(twins.flatMap(({ t, o }) => more(t, o.tables[0]!)))]
        left.push({ end: { source: g.doc.id }, why: `和「${[...new Set(twins.map((x) => x.o.doc.name))].join('」「')}」是同一批${extra.length ? `，多了 ${extra.join('、')}` : ''}`, same: true })
        mine = mine.filter((x) => x !== g)
      }
    }
    // 和图形核对
    const near = maps.filter((d) => topOf(d.entry) === top), hosts = near.length ? near : maps
    for (const h of hosts) {
      const hint = a.hints?.[h.id] as HostHint | undefined, batches = await figureBatches(a.loaded[h.id]!.items.filter((i) => i.what === 'thing' && homeOf(i) === 'feature'), (item) => c.read(h.id, item), hint)
      for (const g of mine) {
        const before = g.hit ?? 0, got = hang(g, batches, hint?.size ?? null), now = (g.hit ?? 0) - before
        if (!got.length) continue
        rel('depends', { source: g.doc.id }, { source: h.id }, `${got.join('、')}都对上了`)
        if (now > (g.best ?? 0)) { g.best = now; g.home = { source: h.id } }
      }
    }
    for (const g of mine) linked.push(...g.tables.filter((t) => !out.twins?.some((x) => x.source === g.doc.id && x.item === t.item.key)).map((t): LinkTable => ({ source: g.doc.id, item: t.item.key, label: t.label, columns: t.columns, own: t.own, rows: t.rows.map((r) => ({ id: r.id, name: r.names[0] ?? '', value: r.value })) })))
    for (const g of mine) {
      const id = g.doc.id, end: RelEnd = { source: id, item: 'tables' }, rest = g.placed.filter((k) => !g.matched.has(k))
      let home: RelEnd | undefined = g.home ?? (hosts[0] ? { source: hosts[0].id } : undefined)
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
      out.nodes.push({ end, role: 'table', name: g.doc.name.replace(/\.[^.]+$/, '') })
      if (home) rel('table', end, home, g.home ? '说的是这张图上的东西' : '和这张图一起选的')
    }
  }
  if (!linked.length) return
  for (const d of maps) linked.push(...await placesOf(c, d))
  const links = tableLinks(linked)
  if (links.length) out.links = links
}
