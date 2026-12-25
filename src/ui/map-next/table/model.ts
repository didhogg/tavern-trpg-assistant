// 资料表组件读写的东西（稿 §10.2）：来源里的表和图层，和存档里直接存着的图层（手画的、以前的旧图层），长得一样，组件不分。
//   行按需取；改格子走和右栏同一组写函数、同一份撤销记录。行的内容只在内存里，不抄进笔记。
import { cellEdit, cellLocked } from '../../../core/map/cell-edit'
import type { ColumnRef, ColumnValue, RefCandidate, RowFilter, RowRef, RowSort, TableKey } from '../../../core/map/content/table-query'
import { parseSourceLayerId } from '../../../core/map/content/views'
import { cellIds, plainCell } from '../../../core/map/sources/same-cell'
import { useMapStore } from '../../../stores/map'

export interface Row { id: string; ref: RowRef; name: string; values: Record<string, unknown>; edited: boolean }
export interface Column { key: string; name: string }
export interface Meta { name: string; columns: Column[]; nameColumn: string | null; nameParts?: string[]; count: number | null; /** 表（能挂笔记、导出、彻底删除）。 */ table: TableKey | null }
export interface Query { text: string; filter: RowFilter[]; sort: RowSort[]; offset: number; limit: number }
export interface TableModel {
  meta(): Promise<Meta>
  rows(q: Query): Promise<{ total: number; rows: Row[] }>
  /** 改一格；交回错在哪 = 没改。 */
  set(row: Row, col: string, text: string): string | null
  /** 直接写一个值（指着别人的格子换一个）。 */
  put(row: Row, col: string, value: unknown): void
  reset(row: Row, col: string): void
  editedCells(row: Row): string[]
  /** 原来的值（只有改过的格子才问）。 */
  original(row: Row, col: string): Promise<unknown>
  /** 这一列有哪些值、各几行。 */
  values(col: string): Promise<ColumnValue[]>
}

const compare = new Intl.Collator('zh', { numeric: true, sensitivity: 'base' })

/** 来源里的一张表或一层数据。 */
export function sourceModel(key: TableKey): TableModel {
  const map = useMapStore()
  const write = (row: Row, col: string, value: unknown): void => { map.editCell(row.ref.layer, row.ref.feature, { [col]: value }) }
  return {
    async meta() {
      const list = await map.tables(), t = list.find((x) => x.source === key.source && x.item === key.item)
      if (t) return { name: t.name, columns: t.columns, nameColumn: t.nameColumn, ...(t.nameParts ? { nameParts: t.nameParts } : {}), count: t.count, table: key }
      const layer = [...map.allLayers, ...map.tableLayers].find((l) => { const p = parseSourceLayerId(l.id); return p?.source === key.source && p.item === key.item })
      if (!layer) throw new Error('这张表不在了')
      const first = await map.tableRows(key, { limit: 200 }), cols: string[] = []
      for (const r of first.rows) for (const k of Object.keys(r.values)) if (!k.startsWith('_') && !cols.includes(k)) cols.push(k)
      return { name: layer.name, columns: cols.map((k) => ({ key: k, name: k })), nameColumn: layer.fields.name ?? null, count: first.total, table: null }
    },
    async rows(q) {
      const got = await map.tableRows(key, q)
      return { total: got.total, rows: got.rows.map((r) => ({ id: r.ref.feature, ref: r.ref, name: r.name, values: r.values, edited: r.edited })) }
    },
    set(row, col, text) {
      const why = cellLocked(col)
      if (why) return why
      const e = cellEdit(row.values[col], text)
      if (e.kind === 'bad') return e.why
      if (e.kind === 'set') write(row, col, e.value)
      return null
    },
    put: write,
    reset(row, col) { map.resetCell(row.ref.layer, row.id, col) },
    editedCells: (row) => map.editedCells(row.ref.layer, row.id),
    async original(row, col) { return (await map.rowInfo(row.ref))?.was[col] },
    values: (col) => map.columnValues(key, col),
  }
}

/** 存档里直接存着的图层（没有来源）：整层在内存里，在这里筛、排。 */
export function layerModel(layerId: string): TableModel {
  const map = useMapStore()
  const layer = () => { const l = map.allLayers.find((x) => x.id === layerId); if (!l) throw new Error('这一层不在了'); return l }
  const columnsOf = (rows: ReadonlyArray<{ properties?: Record<string, unknown> }>): string[] => {
    const out: string[] = []
    for (const f of rows) for (const k of Object.keys(f.properties ?? {})) if (!k.startsWith('_') && !out.includes(k)) out.push(k)
    return out
  }
  return {
    async meta() {
      const l = layer(), all = await map.sourcePage(layerId, 0, Infinity)
      return { name: l.name, columns: columnsOf(all).map((k) => ({ key: k, name: k })), nameColumn: l.fields.name ?? null, count: all.length, table: null }
    },
    async rows(q) {
      const all = await map.sourcePage(layerId, 0, Infinity), field = layer().fields.name ?? 'name', text = q.text.trim().toLowerCase()
      const value = (p: Record<string, unknown>, col: string): string => plainCell(p[col])
      const whole = (p: Record<string, unknown>): string => Object.entries(p).filter(([k]) => !k.startsWith('_')).map(([, v]) => plainCell(v)).join('\n').toLowerCase()
      const ticked = new Map<string, Set<string>>()
      for (const f of q.filter) if (f.col && f.is !== undefined) ticked.set(f.col, (ticked.get(f.col) ?? new Set()).add(f.is))
      let hits = all.filter((f) => {
        const p = f.properties ?? {}
        if (text && !whole(p).includes(text)) return false
        for (const [col, set] of ticked) if (!set.has(value(p, col))) return false
        return q.filter.every((x) => !x.has || (x.col ? value(p, x.col) : whole(p)).toLowerCase().includes(x.has.toLowerCase()))
      })
      if (q.sort.length) hits = [...hits].sort((a, b) => { for (const s of q.sort) { const d = compare.compare(value(a.properties ?? {}, s.col), value(b.properties ?? {}, s.col)); if (d) return s.desc ? -d : d } return 0 })
      return { total: hits.length, rows: hits.slice(q.offset, q.offset + q.limit).map((f) => { const p = f.properties ?? {}, n = p[field]; return { id: f.id, ref: { kind: 'feature' as const, layer: layerId, feature: f.id }, name: typeof n === 'string' && n ? n : f.id, values: p, edited: map.editedCells(layerId, f.id).length > 0 } }) }
    },
    set(row, col, text) {
      const why = cellLocked(col)
      if (why) return why
      const e = cellEdit(row.values[col], text)
      if (e.kind === 'bad') return e.why
      if (e.kind === 'set') map.editCell(layerId, row.id, { [col]: e.value })
      return null
    },
    put: (row, col, v) => { map.editCell(layerId, row.id, { [col]: v }) },
    reset: (row, col) => { map.resetCell(layerId, row.id, col) },
    editedCells: (row) => map.editedCells(layerId, row.id),
    async original() { return undefined },
    async values(col) {
      const count = new Map<string, number>()
      for (const f of await map.sourcePage(layerId, 0, Infinity)) { const v = plainCell(f.properties?.[col]); count.set(v, (count.get(v) ?? 0) + 1) }
      return [...count].map(([value, n]) => ({ value, label: value, count: n })).sort((a, b) => b.count - a.count || compare.compare(a.label, b.label))
    },
  }
}

/** 这一层用哪个：图层编号里带着来源的走来源，别的整层在内存里。 */
export const modelOfLayer = (layerId: string): TableModel => { const p = parseSourceLayerId(layerId); return p ? sourceModel({ source: p.source, item: p.item }) : layerModel(layerId) }

/** 换绑写回那一列原来的编号值：原来是数字、数组、带引号的一串，写回去还是那个样子。 */
export function writeIds(old: unknown, ids: readonly string[]): unknown {
  const numeric = ids.every((x) => /^-?\d+$/.test(x))
  if (Array.isArray(old)) return ids.map((x) => (old.every((o) => typeof o === 'number') && numeric ? Number(x) : x))
  if (typeof old === 'string') {
    const t = old.trim()
    if (/^\[.*\]$/.test(t)) return JSON.stringify(numeric ? ids.map(Number) : ids)
    if (ids.length > 1) return ids.join(t.includes('; ') ? '; ' : ',')
    return ids[0] ?? ''
  }
  if (ids.length === 1) return numeric && (typeof old === 'number' || old === null || old === undefined) ? Number(ids[0]) : ids[0]
  return ids.join(',')
}
export const idsIn = (v: unknown): string[] => cellIds(v)
export type { ColumnRef, ColumnValue, RefCandidate, RowFilter, RowRef, RowSort, TableKey }
