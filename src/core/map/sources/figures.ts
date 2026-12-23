// 图形 → 能和附属资料核对的样子（P8-rendering 单元 1）：导入配对（界面线程）和建缓存（后台线程）共用。
import { isObj } from './formats'
import { batchesOf, type Figure } from './match-records'
import type { SvgHintPlace } from '../content/page-read'

const idText = (v: unknown): string | null => (typeof v === 'string' && v ? v : typeof v === 'number' ? String(v) : null)
/** 一层要素 → 几批可核对的图形（编号取外层 id 或属性 id，名字取名称列）。locate 配对和建缓存共用。 */
export function figuresOf(objs: ReadonlyArray<{ id: string; value: unknown }>, naming: unknown): Array<{ label: string; figures: Figure[] }> {
  const rows = objs.map((o) => { const v = o.value as { id?: unknown; properties?: unknown } | null; return { id: o.id, outer: idText(v?.id), properties: isObj(v?.properties) ? v.properties : {} } })
  if (!rows.length) return []
  const field = isObj(naming) && typeof naming.field === 'string' ? naming.field : null, byId = new Map(rows.map((r) => [r.id, r]))
  const number = (r: (typeof rows)[number]): string | null => idText(r.properties.id) ?? r.outer
  return batchesOf(rows.map((r) => ({ id: r.id, properties: { ...r.properties, id: number(r) } })), (p) => idText(p.id)).map((b) => ({ label: b.label, figures: b.ids.map((id): Figure => { const r = byId.get(id)!; const n = field ? r.properties[field] : undefined; return { key: id, id: number(r)!, names: typeof n === 'string' && n.trim() ? [n] : [] } }) }))
}

/** 一批图形（同一个上级里的）→ 能和资料核对的样子。 */
export function svgFigures(places: readonly SvgHintPlace[]): Array<{ label: string; figures: Figure[] }> {
  const by = new Map<number, SvgHintPlace[]>()
  for (const p of places) if (p.number) by.set(p.batch, [...(by.get(p.batch) ?? []), p])
  return [...by.values()].map((list) => ({ label: list[0]!.path.join(' / '), figures: list.map((p): Figure => ({ key: p.id, id: p.number, names: p.name ? [p.name] : [], at: p.at, reach: p.reach })) }))
}
