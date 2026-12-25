// SVG 图里作者标出来的地点 → 一个对象子层（P8-rendering 单元 1）。形状由界面线程量好带来（content/page-read.ts），这里分组、合并、挂附属资料。
//   同一条资料的几个图形（图标、港口、名字标签）合成一个对象：编号用图标的，其余记在 _parts，点哪一个都是它。
import type { BuildCtx } from '../build-core'
import { GROUP_SEP, commonDepth } from '../../folders'
import { svgFigures } from '../figures'
import { matchRecords, scaleRows } from '../match-records'
import type { SvgHintPlace } from '../../content/page-read'
import type { CatalogItem, RecordExtra, SourceRecord } from '../types'
import type { JsonRead } from '../readers/json'
import { recordsOf } from './records'

export const SVG_PLACES = 'places'
type Size = { width: number; height: number }
type Obj = { id: string; value: unknown; extra?: RecordExtra[] }

export async function svgPlaces(ctx: BuildCtx, src: SourceRecord): Promise<Pick<JsonRead, 'items' | 'problems'> & { objects: Map<string, Obj[]> }> {
  const hint = ctx.hints?.[src.id] as { places?: SvgHintPlace[]; size?: Size; words?: string } | undefined, places = hint?.places ?? [], none = { items: [], problems: [], objects: new Map<string, Obj[]>() }
  if (!places.length) return none
  const batches = svgFigures(places), byId = new Map(places.map((p) => [p.id, p]))
  /** 图形 → 它对上的那一行（列表 + 行号）；同一行的几个图形是同一个东西。 */
  const rowOf = new Map<string, string>(), rows = new Map<string, { extra: RecordExtra; name: string }>(), used: string[] = []
  for (const r of await recordsOf(ctx, src)) for (const t of r.tables) {
    const scaled = scaleRows(t.rows, r.frame, hint!.size ?? null)
    for (const b of batches) {
      const m = matchRecords(b.figures, scaled)
      if (!m.ok) continue
      used.push(`${r.file} · ${t.list.label}`)
      for (const [f, row] of m.pairs) { const k = `${r.file}\n${t.list.path}\n${row.id}`; if (!rowOf.has(f.key)) rowOf.set(f.key, k); rows.set(k, { extra: { file: r.file, list: t.list.label, value: row.value, at: { path: r.path, item: t.list.path, id: row.id } }, name: row.names[0] ?? '' }) }
    }
  }
  const groups = new Map<string, SvgHintPlace[]>()
  for (const p of places) { const k = rowOf.get(p.id) ?? `#${p.id}`; groups.set(k, [...(groups.get(k) ?? []), p]) }
  const size = new Map<number, number>()
  for (const p of places) size.set(p.batch, (size.get(p.batch) ?? 0) + 1)
  // 代表：先图标后文字，再看这一批多不多，最后按文档次序
  const order = new Map(places.map((p, i) => [p.id, i])), rank = (a: SvgHintPlace, b: SvgHintPlace): number => Number(a.drawnText) - Number(b.drawnText) || size.get(b.batch)! - size.get(a.batch)! || order.get(a.id)! - order.get(b.id)!
  // 分类 = 作者的分组：分组套分组就是文件夹套子文件夹（左栏照 _path 摆，content/author-groups.ts）；只有一组就不分
  const pathKey = (p: SvgHintPlace): string => p.path.join(GROUP_SEP)
  const written = (name: string): boolean => { const t = name.replace(/\s+/g, ''); return !!t && (hint!.words ?? '').includes(t) }
  const list = [...groups].map(([k, g]) => { const sorted = [...g].sort(rank); return { row: rows.get(k), main: sorted[0]!, all: sorted } }).sort((a, b) => order.get(a.main.id)! - order.get(b.main.id)!)
  const cats = [...new Set(list.map((x) => pathKey(x.main)))]
  // 大家都一样的外层：最里面那一级就是这一层的名字；没有共同的分组就用文件名
  const paths = list.map((x) => x.main.path), same = commonDepth(paths)
  const objs = list.map(({ row, main, all }): Obj => {
    const own = all.map((p) => p.name).find(Boolean) ?? '', group = main.path.slice(same).slice(-2).join(GROUP_SEP) || main.path.at(-1), given = row?.name || own
    return { id: main.id, ...(row ? { extra: [row.extra] } : {}), value: { type: 'Feature', geometry: main.geometry, properties: {
      ...main.attrs, ...(own ? { name: own } : {}), ...(main.description ? { description: main.description } : {}), ...(main.path.length ? { group: pathKey(main), _path: main.path } : {}),
      _label: given || [group || main.tag, main.number || byId.get(main.id)!.id].join(' '), _parts: all.map((p) => p.id), ...(!given || all.some((p) => p.drawnText) || written(given) ? { _drawnName: true } : {}),
    } } }
  })
  const item: CatalogItem = { key: SVG_PLACES, name: paths[0]?.[same - 1] ?? src.entry.split('/').pop() ?? src.entry, kind: 'SVG 图形', what: 'thing', count: objs.length, detail: {
    idSource: 'id', naming: { field: '_label', by: 'format' }, coords: 'pixel', ...(hint!.size ? { pixelFrame: hint!.size } : {}), paintedByBase: true,
    propertyKeys: [...new Set(objs.flatMap((o) => Object.keys((o.value as { properties: object }).properties)))].filter((k) => !k.startsWith('_')),
    ...(cats.length > 1 ? { category: { field: 'group', list: cats.map((c, i) => ({ id: c, name: c.split(GROUP_SEP).slice(same).join(GROUP_SEP) || c, color: '', order: i })) } } : {}), ...(used.length ? { records: [...new Set(used)] } : {}),
  } }
  return { items: [item], problems: [], objects: new Map([[SVG_PLACES, objs]]) }
}
