// 资料表的查询（P8-rendering 支线 2）：一行的内容；一个对象往外指着谁；谁指着它。全部现算，不存派生结果。
//   关系有三种来路：指着别的表的列（来源顶层 view[子层].refs：导入时认出来的和用户指定的）、
//   说明里的 [[词条]]（同一张图里只对得上一个地点）、地点自带的链接（同一种网址写法的编号整批核对过）。
//   一张表第一次要整张查时按页读一遍，按原样建索引；用户改过的行每次现叠，所以改一格两头同时变。
//   指着别的表的列，对方按哪一列对是从原件内容现算的（行编号，或某一列每行都有、一个不重），不存、不问表头叫什么。
import { isObject } from '../../saves/state'
import { joinedName } from '../sources/readers/record-lists'
import { plainName } from '../sources/match-records'
import { editIdsOf, nameFieldOf, parseSourceLayerId, sourceLayerId, type LoadedSource } from './views'
import { DELETED, editKey, parseEditKey, settingOf, tableRefsOf, TABLE_USE, useOf, type SourceDoc } from '../sources/records'
import { cellIds, plainCell } from '../sources/same-cell'
import { withNestedName } from '../sources/readers/name-column'
import type { CatalogItem, SourceObject } from '../sources/types'
import { drawnUses, layerOfItem, rowNow, rowOfExtra, tableUse } from './tables'
import { plainWiki } from '../wiki-text'
import { linkedNames, urlLinks, urlTargets, wikiTargets } from './place-text'
import type { AttachedRow } from '../origin-notes'

type Doc = Record<string, unknown>
export interface RowRef { kind: 'feature'; layer: string; feature: string }
export interface TableKey { source: string; item: string }
export interface QueryEnv {
  sources: () => readonly SourceDoc[]
  /** 只开目录；读取缓存不在了会抛错，那张表这次就不参加。 */
  open: (s: SourceDoc) => Promise<LoadedSource>
  page: (l: LoadedSource, item: string, offset: number, limit: number) => Promise<readonly SourceObject[]>
  /** 限知时不能露出来的地点（图层编号/要素编号）；不限 = 不给。 */
  hidden?: () => ReadonlySet<string>
  /** 原件笔记变成了真笔记、或删了的地点：「说明里提到」按它现在的正文算（null = 什么都不说；undefined = 按原件）。 */
  said?: (source: string, key: string) => unknown[] | null | undefined
}
export interface LinkEnd { ref: RowRef; name: string; /** 在哪张表 / 哪一层。 */ table: string; /** 图上说的就是它的那些地点（它自己画在图上的不重复写）。 */ places: RowRef[]; /** 它自己就画在图上。 */ drawn: boolean }
export interface LinkOut { role: string; /** 哪一列写的（说明、链接来的没有）。 */ col?: string; to: LinkEnd | null; /** 指着的编号找不到时，原来写的。 */ missing?: string }
export interface LinkGroup { role: string; total: number; rows: LinkEnd[] }
export interface RowInfo {
  ref: RowRef; table: TableKey & { name: string }; name: string
  columns: Array<{ key: string; name: string }>
  values: Doc; /** 没改以前。 */ was: Doc; edited: string[]
  /** 另一份原件里写得不一样的格子。 */
  differs: Array<{ file: string; value: Doc }>
  places: RowRef[]; drawn: boolean
}
export interface RowFilter { /** 不写 = 每一列都找。 */ col?: string; has?: string; is?: string }
export interface RowSort { col: string; desc?: true }
export interface RowQuery { text?: string; filter?: readonly RowFilter[]; sort?: readonly RowSort[]; offset?: number; limit?: number }
export interface TableInfo extends TableKey { layer: string; name: string; count: number | null; scene: string | null; columns: Array<{ key: string; name: string }>; /** 哪一列是名字（能改字的那一列）；名字是几列拼出来的、没有名字列的 = null。 */ nameColumn: string | null; /** 名字是哪几列拼的（按拼的次序），按名字排序用；有名字列的不写。 */ nameParts?: string[] }
/** 一列指着哪张表（导入时认出来的、用户指定的，存法一样）。by = 按对方哪一列对（列的原名）；null = 按行编号。 */
export interface ColumnRef { col: string; to: TableKey; toName: string; by: string | null }
/** 这一列有的一个值、几行。label = 指着别人的列写对方的名字。 */
export interface ColumnValue { value: string; label: string; count: number }
/** 「这一列指着谁」的一个候选：几行对得上、一行真实的例子。 */
export interface RefCandidate { to: TableKey; name: string; layer: boolean; hits: number; total: number; by: string | null; example: { value: string; name: string } }

/** 一张表原件里的全部行（不含用户的修改）。 */
interface Sheet { rows: readonly SourceObject[]; at: Map<string, number>; by: Map<string, Map<string, number[]>>; texts: string[] | null; keys?: Key[] }
/** 能拿来对的一列：col = null 是行编号；at = 原件里的值 → 行编号。 */
interface Key { col: string | null; name: string; at: Map<string, string> }
interface Table { s: SourceDoc; l: LoadedSource; it: CatalogItem; layer: string }
interface Def { from: Table; col: string; to: Table; role: string; back: string; key: Key }

const PAGE = 1000, KEEP = 24
const INLINE_URL = /https?:\/\/(?:[^\s()<>"'[\]]|\([^\s()]*\))+/gi
/** 正文里指着图上东西的链接：{@area 字|图层/要素}。 */
const AREA = /\{@area [^|}]*\|([^|}]+)\}/g
const keyOf = (t: TableKey): string => `${t.source}\n${t.item}`
export const refKeyOf = (r: RowRef): string => `${r.layer}/${r.feature}`
const propsOf = (v: unknown): Doc => (isObject(v) ? (v.type === 'Feature' ? (isObject(v.properties) ? v.properties : {}) : v) : {})
/** 列的次序和原来的表头；读取器没写的看内容。 */
const columnsOf = (it: CatalogItem): Array<{ key: string; name: string }> => (Array.isArray(it.detail.columns) ? it.detail.columns as Array<{ key: string; name: string }> : (Array.isArray(it.detail.propertyKeys) ? it.detail.propertyKeys as string[] : []).map((key) => ({ key, name: key }))).filter((c) => !c.key.startsWith('_') || c.key === '_group')

/** 一张表叫什么：一份文件就是一张表的（分隔表、标记单子）叫文件名，别的叫列表自己的名字。 */
export const tableLabel = (file: string, it: Pick<CatalogItem, 'key' | 'name'>): string => (it.key === 'rows' || it.name === 'markers' ? file.replace(/\.[^.]+$/, '') : it.name)

const chosen = (t: { s: SourceDoc; it: CatalogItem }): string | undefined => settingOf(t.s, t.it.key).name

export class TableQuery {
  private sheets = new Map<string, Promise<Sheet>>()
  private memo = new Map<string, Promise<unknown>>()
  constructor(private readonly env: QueryEnv) {}

  // ───── 读 ─────
  private sheet(t: Table): Promise<Sheet> {
    const k = `${t.l.key}\n${t.it.key}`, hit = this.sheets.get(k)
    if (hit) { this.sheets.delete(k); this.sheets.set(k, hit); return hit }
    const p = (async (): Promise<Sheet> => {
      const rows: SourceObject[] = []
      for (let off = 0; ; off += PAGE) { const page = await this.env.page(t.l, t.it.key, off, PAGE); rows.push(...page); if (page.length < PAGE) break }
      return { rows, at: new Map(rows.map((r, i) => [r.id, i])), by: new Map(), texts: null }
    })()
    p.catch(() => this.sheets.delete(k))
    this.sheets.set(k, p)
    while (this.sheets.size > KEEP) this.sheets.delete(this.sheets.keys().next().value!)
    return p
  }
  /** 同样的来源（不看改了哪些格子）只算一次。 */
  private once<T>(name: string, run: () => Promise<T>): Promise<T> {
    const sign = `${name}\n${this.env.sources().map((s) => `${s.id}|${s.batch}|${s.files.map((f) => f.hash).join()}|${s.uses.map((u) => `${u.as}:${u.scene ?? ''}:${u.level ?? ''}`).join()}|${JSON.stringify(Object.entries(s.view).map(([k, v]) => [k, v.refs, v.name]))}`).join('\n')}`
    const hit = this.memo.get(sign)
    if (hit) return hit as Promise<T>
    const p = run()
    p.catch(() => this.memo.delete(sign))
    this.memo.set(sign, p)
    while (this.memo.size > 12) this.memo.delete(this.memo.keys().next().value!)
    return p
  }
  /** 全部表和画在图上的数据层。来源自己（修改）每次取现在的。 */
  private async all(): Promise<Table[]> {
    const opened = await this.once('open', async () => {
      const out = new Map<string, LoadedSource>()
      for (const s of this.env.sources()) {
        if (s.parent || s.reader === 'none' || !s.uses.some((u) => u.as === 'data' || u.as === 'table')) continue
        try { out.set(s.id, await this.env.open(s)) } catch (e) { console.warn(`[trpg-assistant] 「${s.name}」现在读不了，这次查关系没算它`, e) }
      }
      return out
    })
    return this.env.sources().flatMap((s) => { const l = opened.get(s.id); return l ? l.items.filter((i) => i.what === 'thing').flatMap((it) => { const layer = layerOfItem(s, it); return layer ? [{ s, l, it, layer }] : [] }) : [] })
  }
  private async tableOf(ref: RowRef): Promise<Table | null> {
    const p = parseSourceLayerId(ref.layer)
    return p ? (await this.all()).find((t) => t.s.id === p.source && t.it.key === p.item) ?? null : null
  }
  private static naming(t: Table): { nameColumn: string | null; nameParts?: string[] } {
    const from = t.it.detail.nameFrom
    if (chosen(t) !== undefined || !Array.isArray(from)) return { nameColumn: nameFieldOf(t.s, t.it) ?? null }
    const have = new Set(columnsOf(t.it).map((c) => c.key)), parts = String(from[0] ?? '').split(' ').filter((k) => have.has(k))
    return { nameColumn: null, ...(parts.length ? { nameParts: parts } : {}) }
  }
  private static label(t: Table): string { return settingOf(t.s, t.it.key).label ?? tableLabel(t.s.name, t.it) }
  /** 这一行自己写着的名字；没有名字列、没填 = 空。 */
  private static ownName(t: Table, p: Doc): string {
    const chosen = settingOf(t.s, t.it.key).name, from = t.it.detail.nameFrom
    if (chosen === undefined && Array.isArray(from)) { const n = joinedName(p, from as string[])[0]; if (n) return plainWiki(n) }
    const f = nameFieldOf(t.s, t.it), v = f ? withNestedName(t.it.detail.naming, p)[f] : undefined
    return typeof v === 'string' && v.trim() ? plainWiki(v) : typeof v === 'number' ? String(v) : ''
  }
  private static nameOf(t: Table, id: string, p: Doc): string { return TableQuery.ownName(t, p) || `${TableQuery.label(t)} ${id}` }
  /** 一列 → 编号在哪几行（原件的）。 */
  private static index(sheet: Sheet, col: string): Map<string, number[]> {
    let m = sheet.by.get(col)
    if (!m) { m = new Map(); sheet.rows.forEach((r, i) => { for (const v of new Set(cellIds(propsOf(r.value)[col]))) { const l = m!.get(v); if (l) l.push(i); else m!.set(v, [i]) } }); sheet.by.set(col, m) }
    return m
  }
  /** 现在这一列写着这个编号的行（改过的按改过以后的，删了的不算），照原来的次序。 */
  private static holding(t: Table, sheet: Sheet, col: string, id: string): number[] {
    const edited = new Set(editIdsOf(t.s, t.it.key).flatMap((x) => sheet.at.get(x) ?? [])), out = (TableQuery.index(sheet, col).get(id) ?? []).filter((i) => !edited.has(i))
    for (const i of edited) { const now = rowNow(t.s, t.it.key, sheet.rows[i]!); if (now && cellIds(now[col]).includes(id)) out.push(i) }
    return edited.size ? out.sort((a, b) => a - b) : out
  }

  // ───── 按对方哪一列对 ─────
  /** 行编号，加上每一列“每行都有、一个不重”的（按原件的值）。 */
  private static keys(t: Table, sheet: Sheet): Key[] {
    if (sheet.keys) return sheet.keys
    const out: Key[] = [{ col: null, name: '', at: new Map(sheet.rows.map((r) => [r.id, r.id])) }]
    for (const c of columnsOf(t.it)) {
      const at = new Map<string, string>()
      for (const r of sheet.rows) { const v = plainCell(propsOf(r.value)[c.key]); if (!v || at.has(v)) break; at.set(v, r.id) }
      if (sheet.rows.length && at.size === sheet.rows.length) out.push({ col: c.key, name: c.name || c.key, at })
    }
    return (sheet.keys = out)
  }
  /** 这一列的值按对方哪一列对得上的行最多；一样多 = 行编号优先，再按列的次序。按原件的值算，改一格不会换列。 */
  private static bestKey(from: Sheet, col: string, to: Table, there: Sheet): { key: Key; hits: number; total: number; example: string | null } {
    // 同一张表：这一列不能拿自己当对照（不然每一行都“对得上”自己）
    const mine: string[][] = []
    for (const r of from.rows) { const ids = cellIds(propsOf(r.value)[col]); if (ids.length) mine.push(ids) }
    let best: { key: Key; hits: number; total: number; example: string | null } | null = null
    for (const key of TableQuery.keys(to, there)) {
      if (there === from && key.col === col) continue
      let hits = 0, example: string | null = null
      for (const ids of mine) if (ids.every((v) => key.at.has(v))) { hits++; example ??= ids[0]! }
      if (!best || hits > best.hits) best = { key, hits, total: mine.length, example }
    }
    return best!
  }
  /** 值 → 对方的行编号。先认原件里的值，再认用户在对方改过的那几格。 */
  private static finder(to: Table, there: Sheet, key: Key | null): (v: string) => string | undefined {
    if (!key?.col) return (v) => (there.at.has(v) ? v : undefined)
    const col = key.col, edited = new Map<string, string>()
    for (const id of editIdsOf(to.s, to.it.key)) { const i = there.at.get(id), now = i === undefined ? null : rowNow(to.s, to.it.key, there.rows[i]!), v = now ? plainCell(now[col]) : ''; if (v && !key.at.has(v) && !edited.has(v)) edited.set(v, id) }
    return (v) => key.at.get(v) ?? edited.get(v)
  }
  /** 写回去用哪个值：按行编号的写编号，按某一列的写那一列的值。 */
  async refValues(table: TableKey, col: string, ids: readonly string[]): Promise<string[]> {
    const got = await this.find(table), d = got && (await this.defs(got.tables)).find((x) => x.from.layer === got.t.layer && x.col === col)
    if (!d?.key.col) return [...ids]
    const there = await this.sheet(d.to), find = TableQuery.finder(d.to, there, d.key), key = d.key.col
    return ids.map((id) => {
      const i = there.at.get(id), row = i === undefined ? null : there.rows[i]!, now = row && rowNow(d.to.s, d.to.it.key, row), cur = now ? plainCell(now[key]) : ''
      return cur && find(cur) === id ? cur : row ? plainCell(propsOf(row.value)[key]) : id
    })
  }

  // ───── 谁指着谁 ─────
  private async defs(tables: readonly Table[]): Promise<Def[]> {
    const plan = await this.once('defs', async () => {
      const out: Array<Omit<Def, 'from' | 'to'> & { from: TableKey; to: TableKey }> = [], key = (t: Table): TableKey => ({ source: t.s.id, item: t.it.key })
      for (const t of tables) for (const r of tableRefsOf(t.s, t.it.key)) {
        const to = tables.find((x) => x.s.id === r.to.source && x.it.key === r.to.item)
        if (to) out.push({ from: key(t), to: key(to), col: r.col, role: r.col, back: `${TableQuery.label(t)}（${r.col}）`, key: TableQuery.bestKey(await this.sheet(t), r.col, to, await this.sheet(to)).key })
      }
      return out
    })
    const by = new Map(tables.map((t) => [keyOf({ source: t.s.id, item: t.it.key }), t]))
    return plan.flatMap((d) => { const from = by.get(keyOf(d.from)), to = by.get(keyOf(d.to)); return from && to ? [{ ...d, from, to }] : [] })
  }

  // ───── 行和图上的地点 ─────
  private async attached(tables: readonly Table[]): Promise<{ toPlaces: Map<string, RowRef[]>; toRows: Map<string, RowRef[]> }> {
    return this.once('attached', async () => {
      const toPlaces = new Map<string, RowRef[]>(), toRows = new Map<string, RowRef[]>()
      const add = (m: Map<string, RowRef[]>, k: string, r: RowRef): void => { const l = m.get(k); if (l) l.push(r); else m.set(k, [r]) }
      for (const h of tables) {
        if (!Array.isArray(h.it.detail.records)) continue
        for (const o of (await this.sheet(h)).rows) for (const x of o.extra ?? []) {
          const hit = rowOfExtra(this.env.sources(), h.s, x), t = hit && tables.find((y) => y.s.id === hit.s.id && y.it.key === hit.item)
          if (!hit || !t) continue
          const row: RowRef = { kind: 'feature', layer: t.layer, feature: hit.id }, places = drawnUses(h.s, h.it).map((u): RowRef => ({ kind: 'feature', layer: h.layer.replace(encodeURIComponent(drawnUses(h.s, h.it)[0]!), encodeURIComponent(u)), feature: o.id }))
          for (const p of places) { add(toPlaces, refKeyOf(row), p); add(toRows, refKeyOf(p), row) }
        }
      }
      await this.byName(tables, toPlaces, toRows)
      return { toPlaces, toRows }
    })
  }
  /** 表里的一行，名字在它那张图上正好只有一个同名地点：说的就是那个地点。编号已经对上的不再按名字配。 */
  private async byName(tables: readonly Table[], toPlaces: Map<string, RowRef[]>, toRows: Map<string, RowRef[]>): Promise<void> {
    const scenes = new Map<string, Map<string, RowRef | null>>()
    const placesOn = async (scene: string): Promise<Map<string, RowRef | null>> => {
      let names = scenes.get(scene)
      if (names) return names
      names = new Map()
      for (const h of tables) for (const use of drawnUses(h.s, h.it)) {
        if (useOf(h.s, use)?.scene !== scene) continue
        const layer = sourceLayerId(h.s.id, use, h.it.key)
        for (const o of (await this.sheet(h)).rows) { const p = rowNow(h.s, h.it.key, o), n = p ? plainName(TableQuery.ownName(h, p)) : ''; if (n) names.set(n, names.has(n) ? null : { kind: 'feature', layer, feature: o.id }) }
      }
      scenes.set(scene, names)
      return names
    }
    for (const t of tables) {
      const scene = tableUse(t.s)?.scene
      if (!scene || drawnUses(t.s, t.it).length) continue
      const names = await placesOn(scene)
      if (!names.size) continue
      for (const o of (await this.sheet(t)).rows) {
        const row: RowRef = { kind: 'feature', layer: t.layer, feature: o.id }, p = rowNow(t.s, t.it.key, o)
        if (!p || toPlaces.has(refKeyOf(row))) continue
        const place = names.get(plainName(TableQuery.ownName(t, p)))
        if (!place) continue
        toPlaces.set(refKeyOf(row), [place]); toRows.set(refKeyOf(place), [...(toRows.get(refKeyOf(place)) ?? []), row])
      }
    }
  }
  private async end(t: Table, id: string, tables: readonly Table[]): Promise<LinkEnd | null> {
    const sheet = await this.sheet(t), i = sheet.at.get(id), now = i === undefined ? null : rowNow(t.s, t.it.key, sheet.rows[i]!)
    if (!now) return null
    const ref: RowRef = { kind: 'feature', layer: t.layer, feature: id }, hidden = this.env.hidden?.(), all = (await this.attached(tables)).toPlaces.get(refKeyOf(ref)) ?? [], places = hidden ? all.filter((p) => !hidden.has(refKeyOf(p))) : all
    if (hidden && (hidden.has(refKeyOf(ref)) || (all.length && !places.length))) return null // 图上那个地点还没给看
    return { ref, name: TableQuery.nameOf(t, id, now), table: TableQuery.label(t), places, drawn: drawnUses(t.s, t.it).length > 0 }
  }

  // ───── 说明里的词条、地点自带的链接 ─────
  private texts(tables: readonly Table[]): Promise<{ out: Map<string, Array<{ role: string; to: RowRef }>>; back: Map<string, Array<{ role: string; from: RowRef }>> }> {
    // 说明、名字都可能被改：改过的来源要重算
    const edits = tables.filter((t) => drawnUses(t.s, t.it).length).map((t) => JSON.stringify([Object.entries(t.s.edits ?? {}).map(([k, e]) => [k, e.properties, e.$deleted]), Object.keys(t.s.notes ?? {}).map((k) => [k, this.env.said?.(t.s.id, k)])])).join()
    return this.once(`texts\n${edits}`, async () => {
      const out = new Map<string, Array<{ role: string; to: RowRef }>>(), back = new Map<string, Array<{ role: string; from: RowRef }>>()
      const link = (from: RowRef, to: RowRef, role: string, rolled: string): void => {
        const a = out.get(refKeyOf(from)) ?? [], b = back.get(refKeyOf(to)) ?? []
        if (a.some((x) => x.role === role && refKeyOf(x.to) === refKeyOf(to))) return
        a.push({ role, to }); b.push({ role: rolled, from }); out.set(refKeyOf(from), a); back.set(refKeyOf(to), b)
      }
      const scenes = new Set(tables.flatMap((t) => t.s.uses.filter((u) => u.as === 'data' && u.scene).map((u) => u.scene!)))
      const rowsOf = async (t: Table): Promise<Array<{ ref: RowRef; name: string; p: Doc; now: unknown[] | null | undefined }>> => (await this.sheet(t)).rows.flatMap((o) => { const p = rowNow(t.s, t.it.key, o); return p ? [{ ref: { kind: 'feature' as const, layer: t.layer, feature: o.id }, name: TableQuery.nameOf(t, o.id, p), p, now: this.env.said?.(t.s.id, editKey(t.it.key, o.id)) }] : [] })
      for (const scene of scenes) {
        const here = tables.filter((t) => t.s.uses.some((u) => u.as === 'data' && u.scene === scene) && drawnUses(t.s, t.it).length), lists = await Promise.all(here.map(rowsOf)), rows = lists.flat()
        const byPlace = new Map(rows.map((r) => [refKeyOf(r.ref), r]))
        for (const list of lists) {
          const plain = list.map((r) => ({ id: r.ref.feature, name: r.name, value: r.p })), at = urlTargets(plain)
          for (const x of urlLinks(plain)) if (list[x.from]!.now === undefined) link(list[x.from]!.ref, list[x.to]!.ref, '链接到', '链接到这里')
          // 说明里写着的网址（[字](网址) 这类）指着同图地点的，也算
          list.forEach((r) => { if (r.now === undefined) for (const v of Object.values(r.p)) if (typeof v === 'string') for (const m of v.matchAll(INLINE_URL)) { const to = at(m[0]); if (to !== null && list[to] !== r) link(r.ref, list[to]!.ref, '链接到', '链接到这里') } })
        }
        // 改过的按现在正文里指着图上东西的链接算
        for (const r of rows) if (r.now) for (const m of JSON.stringify(r.now).matchAll(AREA)) { const to = byPlace.get(m[1]!); if (to && to !== r) link(r.ref, to.ref, '说明里提到', '说明里提到这里') }
        const said = rows.map((r) => (r.now === undefined ? wikiTargets(r.p) : []))
        if (!said.some((x) => x.length)) continue
        const names = new Map<string, Set<number>>()
        rows.forEach((r, i) => { for (const n of new Set([r.name, ...linkedNames(r.p)].map((x) => plainName(x.replace(/_/g, ' '))))) if (n) names.set(n, (names.get(n) ?? new Set()).add(i)) })
        said.forEach((list, i) => { for (const n of list) { const hit = [...(names.get(plainName(n.replace(/_/g, ' '))) ?? [])].filter((x) => x !== i); if (hit.length === 1) link(rows[i]!.ref, rows[hit[0]!]!.ref, '说明里提到', '说明里提到这里') } })
      }
      return { out, back }
    })
  }

  // ───── 对外 ─────
  /** 有哪些表：没画在图上的列表都算，以前导入时当数据列着、没有位置的也算；画在图上的不算。 */
  async tables(): Promise<TableInfo[]> {
    return (await this.all()).filter((t) => !drawnUses(t.s, t.it).length).map((t) => ({ source: t.s.id, item: t.it.key, layer: t.layer, name: TableQuery.label(t), count: typeof t.it.count === 'number' ? t.it.count : null, scene: (tableUse(t.s) ?? t.s.uses.find((u) => u.as === 'data'))?.scene ?? null, columns: columnsOf(t.it), ...TableQuery.naming(t) }))
  }
  /** 画在图上的地点一共几个（只数 where 说的那几层；用户删掉的不算）。没算上读不了的来源。 */
  async placesWhere(where: (layer: string) => boolean): Promise<number> {
    let n = 0
    const delBySource = new Map<string, Map<string, number>>()
    const deletedCount = (s: SourceDoc, item: string): number => {
      let m = delBySource.get(s.id)
      if (!m) {
        m = new Map<string, number>()
        for (const [k, e] of Object.entries(s.edits ?? {})) {
          if (!e[DELETED]) continue
          const at = parseEditKey(k)
          if (at) m.set(at.item, (m.get(at.item) ?? 0) + 1)
        }
        delBySource.set(s.id, m)
      }
      return m.get(item) ?? 0
    }
    for (const t of await this.all()) for (const u of drawnUses(t.s, t.it)) if (where(sourceLayerId(t.s.id, u, t.it.key))) n += (typeof t.it.count === 'number' ? t.it.count : (await this.sheet(t)).rows.length) - deletedCount(t.s, t.it.key)
    return n
  }
  /** 说着某个地点的那些行（行笔记用）：表里对上地点的行；从分隔表画到图上的点，它自己那一行也算。不看限知，看不看得见由界面定。 */
  async rowNotes(): Promise<AttachedRow[]> {
    const tables = await this.all(), { toPlaces } = await this.attached(tables), out: AttachedRow[] = []
    for (const t of tables) {
      const drawn = t.s.reader === 'table' || t.s.reader === 'records' ? drawnUses(t.s, t.it) : []
      // 只用来分类的小表不出笔记
      if (t.it.detail.usedAsCategory === true || (!drawn.length && !tableUse(t.s))) continue
      for (const o of (await this.sheet(t)).rows) {
        const places = toPlaces.get(refKeyOf({ kind: 'feature', layer: t.layer, feature: o.id }))
        const own = drawn.map((u) => ({ layer: sourceLayerId(t.s.id, u, t.it.key), feature: o.id })), at = own.length ? own : places?.map((p) => ({ layer: p.layer, feature: p.feature }))
        if (!at) continue
        const values = rowNow(t.s, t.it.key, o)
        if (values) out.push({ source: t.s.id, item: t.it.key, id: o.id, table: TableQuery.label(t), values, places: at })
      }
    }
    return out
  }
  /** 一行的内容。 */
  async row(ref: RowRef): Promise<RowInfo | null> {
    const tables = await this.all(), t = await this.tableOf(ref)
    if (!t) return null
    const sheet = await this.sheet(t), i = sheet.at.get(ref.feature), end = await this.end(t, ref.feature, tables)
    if (i === undefined || !end) return null
    const o = sheet.rows[i]!, clean = (p: Doc): Doc => Object.fromEntries(Object.entries(p).filter(([k]) => k !== '_label')), was = clean(propsOf(o.value)), values = clean(rowNow(t.s, t.it.key, o)!)
    return { ref: end.ref, table: { source: t.s.id, item: t.it.key, name: TableQuery.label(t) }, name: end.name, columns: columnsOf(t.it), values, was, edited: [...new Set([...Object.keys(was), ...Object.keys(values)])].filter((k) => JSON.stringify(was[k]) !== JSON.stringify(values[k])), differs: tableUse(t.s) ? (o.extra ?? []).filter((x) => !x.at).map((x) => ({ file: x.file, value: x.value })) : [], places: end.places, drawn: end.drawn }
  }
  /** 一张表按条件找、按列排、按页取。 */
  async rows(key: TableKey, q: RowQuery = {}): Promise<{ total: number; rows: Array<{ ref: RowRef; name: string; values: Doc; edited: boolean }> }> {
    const tables = await this.all(), t = tables.find((x) => x.s.id === key.source && x.it.key === key.item), offset = q.offset ?? 0, limit = q.limit ?? 100
    if (!t) throw new Error('这张表不在了')
    const sheet = await this.sheet(t), edited = new Set(editIdsOf(t.s, t.it.key)), cols = columnsOf(t.it).map((c) => c.key)
    const now = (i: number): Doc | null => rowNow(t.s, t.it.key, sheet.rows[i]!)
    const text = q.text?.trim().toLowerCase(), asked = (q.filter ?? []).filter((f) => f.has || f.is !== undefined)
    // 同一列写了好几个 is = 勾了好几个值，是哪个都行；别的条件都要满足
    const ticked = new Map<string, Set<string>>(), filter = asked.filter((f) => !(f.col && f.is !== undefined))
    for (const f of asked) if (f.col && f.is !== undefined) ticked.set(f.col, (ticked.get(f.col) ?? new Set()).add(f.is))
    const joined = (p: Doc): string => cols.map((c) => plainCell(p[c])).join('\n').toLowerCase()
    if ((text || filter.some((f) => !f.col)) && !sheet.texts) sheet.texts = sheet.rows.map((r) => joined(propsOf(r.value)))
    const fits = (i: number, p: Doc): boolean => {
      const whole = (): string => (edited.has(sheet.rows[i]!.id) ? joined(p) : sheet.texts![i]!)
      if (text && !whole().includes(text)) return false
      for (const [col, set] of ticked) if (!set.has(plainCell(p[col]))) return false
      return filter.every((f) => { const v = f.col ? plainCell(p[f.col]) : whole(); return (f.is === undefined || v === f.is) && (!f.has || v.toLowerCase().includes(f.has.toLowerCase())) })
    }
    const seen = await this.seen(t, tables)
    let hits: number[] = []
    sheet.rows.forEach((r, i) => { const p = now(i); if (p && fits(i, p) && seen(r.id)) hits.push(i) })
    if (q.sort?.length) {
      const order = new Intl.Collator('zh', { numeric: true, sensitivity: 'base' }), keys = new Map(hits.map((i) => { const p = now(i)!; return [i, q.sort!.map((s) => plainCell(p[s.col]))] as const }))
      hits = hits.sort((a, b) => { for (const [n, s] of q.sort!.entries()) { const x = keys.get(a)![n]!, y = keys.get(b)![n]!; if (!x !== !y) return x ? -1 : 1; const d = order.compare(x, y); if (d) return s.desc ? -d : d } return a - b })
    }
    return { total: hits.length, rows: hits.slice(offset, offset + limit).map((i) => { const id = sheet.rows[i]!.id, p = now(i)!; return { ref: { kind: 'feature', layer: t.layer, feature: id }, name: TableQuery.nameOf(t, id, p), values: p, edited: edited.has(id) } }) }
  }
  /** 限知时哪几行能露出来（图上那个地点还没给看的行，连数字也不露）。 */
  private async seen(t: Table, tables: readonly Table[]): Promise<(id: string) => boolean> {
    const hidden = this.env.hidden?.().size ? this.env.hidden() : null, places = hidden ? (await this.attached(tables)).toPlaces : null
    if (!hidden || !places) return () => true
    return (id) => { const k = refKeyOf({ kind: 'feature', layer: t.layer, feature: id }), on = places.get(k); return !hidden.has(k) && !(on?.length && on.every((x) => hidden.has(refKeyOf(x)))) }
  }
  private async find(key: TableKey): Promise<{ t: Table; tables: Table[] } | null> {
    const tables = await this.all(), t = tables.find((x) => x.s.id === key.source && x.it.key === key.item)
    return t ? { t, tables } : null
  }
  /** 这张表的哪几列指着别的表。 */
  async refsOf(key: TableKey): Promise<ColumnRef[]> {
    const got = await this.find(key)
    if (!got) return []
    return (await this.defs(got.tables)).filter((d) => d.from.layer === got.t.layer).map((d) => ({ col: d.col, to: { source: d.to.s.id, item: d.to.it.key }, toName: TableQuery.label(d.to), by: d.key.col ? d.key.name : null }))
  }
  /** 这一列有哪些值、各几行，多的在前。指着别人的列顺带写对方的名字。 */
  async values(key: TableKey, col: string): Promise<ColumnValue[]> {
    const got = await this.find(key)
    if (!got) return []
    const { t, tables } = got, sheet = await this.sheet(t), seen = await this.seen(t, tables), count = new Map<string, number>()
    for (const r of sheet.rows) { const p = rowNow(t.s, t.it.key, r); if (p && seen(r.id)) { const v = plainCell(p[col]); count.set(v, (count.get(v) ?? 0) + 1) } }
    const d = (await this.defs(tables)).find((x) => x.from.layer === t.layer && x.col === col), find = d ? TableQuery.finder(d.to, await this.sheet(d.to), d.key) : null
    const label = async (v: string): Promise<string> => {
      if (!d || !find || !v) return v
      const names = await Promise.all(cellIds(v).map(async (x) => { const id = find(x); return (id === undefined ? null : (await this.end(d.to, id, tables))?.name) ?? x }))
      return names.join('、')
    }
    const order = new Intl.Collator('zh', { numeric: true, sensitivity: 'base' })
    return (await Promise.all([...count].map(async ([value, n]) => ({ value, label: await label(value), count: n })))).sort((a, b) => b.count - a.count || order.compare(a.label, b.label))
  }
  /** 这一列能指向谁：每张表、图上每层数据里对得上几行。一行都对不上的不列；多的在前。 */
  async refCandidates(key: TableKey, col: string): Promise<RefCandidate[]> {
    const got = await this.find(key)
    if (!got) return []
    const { t, tables } = got, sheet = await this.sheet(t), out: RefCandidate[] = []
    for (const to of tables) {
      const there = await this.sheet(to), { key, hits, total, example } = TableQuery.bestKey(sheet, col, to, there)
      if (!hits || example === null) continue
      const e = await this.end(to, key.at.get(example)!, tables)
      if (e) out.push({ to: { source: to.s.id, item: to.it.key }, name: TableQuery.label(to), layer: drawnUses(to.s, to.it).length > 0, hits, total, by: key.col ? key.name : null, example: { value: example, name: e.name } })
    }
    return out.sort((a, b) => b.hits - a.hits)
  }
  /** 一个对象往外指着谁。图上的地点：连它挂着的那几行资料一起算。 */
  async out(ref: RowRef): Promise<LinkOut[]> {
    const tables = await this.all(), defs = await this.defs(tables), out: LinkOut[] = [], self = await this.selves(ref, tables)
    for (const { t, id } of self) {
      const sheet = await this.sheet(t), i = sheet.at.get(id), now = i === undefined ? null : rowNow(t.s, t.it.key, sheet.rows[i]!)
      if (!now) continue
      for (const d of defs.filter((x) => x.from.layer === t.layer)) {
        const find = TableQuery.finder(d.to, await this.sheet(d.to), d.key)
        for (const v of new Set(cellIds(now[d.col]))) {
          const row = find(v), to = row === undefined ? null : await this.end(d.to, row, tables)
          if (to) out.push({ role: d.role, col: d.col, to }); else if (row === undefined) out.push({ role: d.role, col: d.col, to: null, missing: v })
        }
      }
    }
    for (const x of (await this.texts(tables)).out.get(refKeyOf(ref)) ?? []) { const t = tables.find((y) => y.layer === x.to.layer)!, to = await this.end(t, x.to.feature, tables); if (to) out.push({ role: x.role, to }) }
    return out
  }
  /** 谁指着它：按关系名分组，每组带总数，按页取。role 给了 = 只要那一组。 */
  async back(ref: RowRef, page: { role?: string; offset?: number; limit?: number } = {}): Promise<LinkGroup[]> {
    const tables = await this.all(), defs = await this.defs(tables), groups = new Map<string, Array<{ t: Table; id: string }>>()
    const add = (role: string, t: Table, id: string): void => { if (page.role !== undefined && role !== page.role) return; const l = groups.get(role) ?? []; if (!l.some((x) => x.t === t && x.id === id)) l.push({ t, id }); groups.set(role, l) }
    for (const { t, id } of await this.selves(ref, tables)) for (const d of defs.filter((x) => x.to.layer === t.layer)) {
      const sheet = await this.sheet(d.from), had = groups.get(d.back)
      const rows = (await this.saying(d, id)).flatMap((v) => TableQuery.holding(d.from, sheet, d.col, v)).map((i) => sheet.rows[i]!.id)
      if (!rows.length || (page.role !== undefined && page.role !== d.back)) continue
      if (had) rows.forEach((x) => add(d.back, d.from, x)); else groups.set(d.back, rows.map((x) => ({ t: d.from, id: x })))
    }
    for (const x of (await this.texts(tables)).back.get(refKeyOf(ref)) ?? []) add(x.role, tables.find((y) => y.layer === x.from.layer)!, x.from.feature)
    const offset = page.offset ?? 0, limit = page.limit ?? 50, out: LinkGroup[] = [], limited = !!this.env.hidden?.().size
    for (const [role, list] of groups) {
      // 限知时先去掉不能露的再数，数字也不能露
      const seen = limited ? (await Promise.all(list.map((x) => this.end(x.t, x.id, tables)))).filter((x): x is LinkEnd => !!x) : null
      const rows = seen ? seen.slice(offset, offset + limit) : (await Promise.all(list.slice(offset, offset + limit).map((x) => this.end(x.t, x.id, tables)))).filter((x): x is LinkEnd => !!x)
      if (seen ? seen.length : list.length) out.push({ role, total: seen?.length ?? list.length, rows })
    }
    return out
  }
  /** 指着这一行的格子里会怎么写：行编号，或对方那一列的值（原件的、改过的）。 */
  private async saying(d: Def, id: string): Promise<string[]> {
    if (!d.key.col) return [id]
    const there = await this.sheet(d.to), i = there.at.get(id)
    if (i === undefined) return []
    const find = TableQuery.finder(d.to, there, d.key), now = rowNow(d.to.s, d.to.it.key, there.rows[i]!)
    return [...new Set([plainCell(propsOf(there.rows[i]!.value)[d.key.col]), now ? plainCell(now[d.key.col]) : ''])].filter((v) => v && find(v) === id)
  }
  /** 这个对象是哪几行：它自己，图上的地点连它挂着的资料。 */
  private async selves(ref: RowRef, tables: readonly Table[]): Promise<Array<{ t: Table; id: string }>> {
    const own = await this.tableOf(ref), more = (await this.attached(tables)).toRows.get(refKeyOf(ref)) ?? []
    return [...(own ? [{ t: own, id: ref.feature }] : []), ...more.flatMap((r) => { const t = tables.find((x) => x.layer === r.layer); return t ? [{ t, id: r.feature }] : [] })]
  }
}
export const isTableLayer = (layer: string): boolean => parseSourceLayerId(layer)?.use === TABLE_USE
