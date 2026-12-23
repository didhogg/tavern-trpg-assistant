// 附属资料（P8-rendering 单元 1）：自己当一份来源时，每个列表一个子层（有坐标又有图幅的是点，其余是表）；
//   跟着地图文件走时（来源的依赖里有它），逐个列表核对，对得上的那几行挂到图形旁边（extra），原属性不动。
import { bytesOf, putObjects, type BuildCtx, type Builder } from '../build-core'
import { recordFormOf } from '../formats'
import { figuresOf } from '../figures'
import { matchRecords, recordFrame, recordTables, type RecordTable } from '../match-records'
import type { JsonRead } from '../readers/json'

import type { CatalogItem, RecordExtra, SourceRecord } from '../types'

export const buildRecords: Builder = async (ctx, key, src) => {
  const raw = JSON.parse(new TextDecoder().decode(await bytesOf(ctx, src.entry))) as unknown, form = recordFormOf(raw)
  if (!form) throw new Error('这份 JSON 不是登记过的附属资料')
  const frame = recordFrame(raw, form), items: CatalogItem[] = []
  for (const t of recordTables(raw, form)) {
    const placed = !!frame && t.rows.every((r) => r.at && r.at[0] >= 0 && r.at[1] >= 0 && r.at[0] <= frame.width && r.at[1] <= frame.height)
    const objs = t.rows.map((r) => ({ id: r.id, value: { type: 'Feature', properties: { ...r.value, _label: r.names[0] ?? '' }, geometry: placed ? { type: 'Point', coordinates: [...r.at!] } : null } }))
    await putObjects(ctx, key, t.list.path, objs)
    items.push({ key: t.list.path, name: t.list.label, kind: '附属资料', what: 'thing', count: objs.length, detail: { idSource: 'id', naming: { field: '_label', by: 'format' }, ...(placed ? { coords: 'pixel', pixelFrame: frame } : { geometryFields: [] }), propertyKeys: [...new Set(t.rows.flatMap((r) => Object.keys(r.value)))] } })
  }
  return { items, problems: [], root: { form: form.id, frame } }
}

export interface LoadedRecords { file: string; frame: { width: number; height: number } | null; tables: RecordTable[] }
/** 这份来源的依赖里有哪些附属资料。 */
export async function recordsOf(ctx: BuildCtx, src: SourceRecord): Promise<LoadedRecords[]> {
  const out: LoadedRecords[] = []
  for (const p of src.deps.filter((d) => /\.json$/i.test(d))) {
    let raw: unknown
    try { raw = JSON.parse(new TextDecoder().decode(await bytesOf(ctx, p))) } catch { continue } // 随附的别的文件（图标表等）碰巧叫 .json：不是附属资料
    const form = recordFormOf(raw)
    if (form) out.push({ file: p.split('/').pop() ?? p, frame: recordFrame(raw, form), tables: recordTables(raw, form) })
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
      for (const [f, row] of m.pairs) { const o = byKey.get(f.key)!; (o.extra ??= [] as RecordExtra[]).push({ file: r.file, list: t.list.label, value: row.value }) }
    }
    if (used.length) it.detail.records = [...new Set(used)]
  }
}
