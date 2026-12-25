// 附属资料（P8-rendering 单元 1、支线 2）：自己当一份来源时，每个列表一个子层（有坐标又有图幅的是点，其余是表）；
//   跟着地图文件走时（来源的依赖里有它），逐个列表核对，对得上的那几行挂到图形旁边（extra），原属性不动。JSON 和分隔表走同一套核对。
//   同一批东西又有一份分隔表（来源的依赖里有它）：合成一张表，只有一边写了的补上，两边写得不一样的都留着（extra）。
import { bytesOf, putObjects, type BuildCtx, type Builder } from '../build-core'
import { listOfColumns, namesOf, recordFormOf, type RecordList } from '../formats'
import { figuresOf } from '../figures'
import { matchRecords, recordFrame, recordTables, sameRows, type RecordTable, type Row } from '../match-records'
import type { JsonRead } from '../readers/json'
import { readDelimited } from '../readers/delimited'
import { guessNameColumn } from '../readers/name-column'
import { fillRow } from '../same-cell'
import { TABLE_ITEM, listDetail, tableRows } from './tables'

import type { CatalogItem, RecordExtra, SourceRecord } from '../types'

const DELIMITED = /\.(csv|tsv|psv)$/i
/** 分隔表 → 能核对的行：登记里认得的用登记的名字写法，不然看列名猜名称列。 */
function delimitedTable(bytes: Uint8Array, file: string, like?: RecordList): RecordTable | null {
  const t = readDelimited(bytes), keys = t.columns.map((c) => c.key), known = like ?? listOfColumns(keys)?.list, name = known ? null : guessNameColumn(keys)
  if (!t.rows.length) return null
  const rows = tableRows(t).map((r): Row => ({ id: r.id, names: known ? namesOf(r.value, known.name) : name && r.value[name] ? [r.value[name]] : [], value: r.value }))
  return { list: { path: TABLE_ITEM, id: 'id', name: [], label: known?.label ?? file.replace(/\.[^.]+$/, '') }, rows }
}

export const buildRecords: Builder = async (ctx, key, src) => {
  const raw = JSON.parse(new TextDecoder().decode(await bytesOf(ctx, src.entry))) as unknown, form = recordFormOf(raw), all = src.open.tables === true
  if (!form) throw new Error('这份 JSON 不是登记过的附属资料')
  const frame = recordFrame(raw, form), items: CatalogItem[] = [], tables = recordTables(raw, form, all)
  const more = all ? await Promise.all(src.deps.filter((d) => DELIMITED.test(d)).map(async (path) => ({ path, bytes: await bytesOf(ctx, path) }))) : []
  for (const t of tables) {
    const placed = !!frame && t.rows.every((r) => r.at && r.at[0] >= 0 && r.at[1] >= 0 && r.at[0] <= frame.width && r.at[1] <= frame.height)
    const extra = new Map<string, RecordExtra[]>(), merged: Array<{ file: string; filled: string[]; differs: number }> = []
    let values = t.rows.map((r) => r.value)
    for (const m of more) {
      const file = m.path.split('/').pop()!, other = delimitedTable(m.bytes, file, t.list)
      if (!other || !sameRows(t.rows, other.rows)) continue
      const by = new Map(other.rows.map((r) => [r.id, r.value])), filled = new Set<string>()
      values = values.map((v, i) => { const f = fillRow(v, by.get(t.rows[i]!.id)!); f.filled.forEach((c) => filled.add(c)); if (Object.keys(f.differs).length) extra.set(t.rows[i]!.id, [...(extra.get(t.rows[i]!.id) ?? []), { file, list: t.list.label, value: f.differs }]); return f.value })
      merged.push({ file, filled: [...filled], differs: extra.size })
    }
    const objs = t.rows.map((r, i) => ({ id: r.id, value: { type: 'Feature', properties: { ...values[i]!, _label: r.names[0] ?? '' }, geometry: placed ? { type: 'Point', coordinates: [...r.at!] } : null }, ...(extra.has(r.id) ? { extra: extra.get(r.id)! } : {}) }))
    await putObjects(ctx, key, t.list.path, objs)
    const keys = [...new Set(values.flatMap((r) => Object.keys(r)))]
    items.push({ key: t.list.path, name: t.list.label, kind: '附属资料', what: 'thing', count: objs.length, detail: { idSource: 'id', naming: { field: '_label', by: 'format' }, ...(placed ? { coords: 'pixel', pixelFrame: frame } : { geometryFields: [] }), propertyKeys: keys, ...(all ? { columns: keys.map((k) => ({ key: k, name: k })), form: form.id, ...listDetail(t.list), idStable: true, ...(merged.length ? { merged } : {}) } : {}) } })
  }
  return { items, problems: [], root: { form: form.id, frame } }
}

export interface LoadedRecords { file: string; /** 在同一批里的路径。 */ path: string; frame: { width: number; height: number } | null; tables: RecordTable[] }
/** 这份来源的依赖里有哪些附属资料。 */
export async function recordsOf(ctx: BuildCtx, src: SourceRecord): Promise<LoadedRecords[]> {
  const out: LoadedRecords[] = []
  for (const p of src.deps.filter((d) => /\.json$/i.test(d) || DELIMITED.test(d))) {
    const file = p.split('/').pop() ?? p
    if (DELIMITED.test(p)) { const t = delimitedTable(await bytesOf(ctx, p), file); if (t) out.push({ file, path: p, frame: null, tables: [t] }); continue }
    let raw: unknown
    try { raw = JSON.parse(new TextDecoder().decode(await bytesOf(ctx, p))) } catch { continue } // 随附的别的文件（图标表等）碰巧叫 .json：不是附属资料
    const form = recordFormOf(raw)
    if (form) out.push({ file, path: p, frame: recordFrame(raw, form), tables: recordTables(raw, form) })
  }
  return out
}
/** GeoJSON 读完以后，把依赖里的附属资料挂上去。 */
export async function attachRecords(ctx: BuildCtx, src: SourceRecord, read: JsonRead): Promise<void> {
  const records = await recordsOf(ctx, src)
  if (!records.length) return
  for (const it of read.items) {
    const objs = read.objects.get(it.key)!, byKey = new Map(objs.map((o) => [String(o.id), o])), used: string[] = []
    for (const b of figuresOf(objs.map((o) => ({ id: String(o.id), value: o.value })), it.detail.naming)) for (const r of records) for (const t of r.tables) {
      const m = matchRecords(b.figures, t.rows)
      if (!m.ok) continue
      used.push(`${r.file} · ${t.list.label}`)
      for (const [f, row] of m.pairs) { const o = byKey.get(f.key)!; (o.extra ??= [] as RecordExtra[]).push({ file: r.file, list: t.list.label, value: row.value, at: { path: r.path, item: t.list.path, id: row.id } }) }
    }
    if (used.length) it.detail.records = [...new Set(used)]
  }
}
