// 表和地点数据（P8-rendering 支线 2）：分隔表、按形状认的地点数据、没登记过的记录 → 缓存。读法在 readers/，这里只取原件、写缓存。
import { bytesOf, putObjects, type Builder } from '../build-core'
import { listOfColumns, type RecordList } from '../formats'
import type { CatalogItem, OriginalFile } from '../types'
import { idColumn, readDelimited, type Delimited } from '../readers/delimited'
import { inDegrees } from '../readers/degrees'
import { guessedNaming } from '../readers/name-column'
import { featureRow, imageRefs, readPlaces, recordRows, tableItem } from '../readers/places'
import { xyColumns } from '../readers/xy-columns'
import { cellNumber } from '../../content/table-coords'

const json = async (ctx: Parameters<Builder>[0], path: string): Promise<unknown> => JSON.parse(new TextDecoder().decode(await bytesOf(ctx, path)))
export const buildPlaces: Builder = async (ctx, key, src) => {
  const r = readPlaces(await json(ctx, src.entry) as Record<string, unknown>)
  for (const [item, objs] of r.objects) await putObjects(ctx, key, item, objs)
  return { items: r.items, problems: r.problems, root: r.root }
}
export const buildRows: Builder = async (ctx, key, src) => {
  const items: CatalogItem[] = []
  for (const t of recordRows(await json(ctx, src.entry))) { await putObjects(ctx, key, t.key, t.rows.map((r) => featureRow(r.id, r.value))); items.push(tableItem(t)) }
  return { items, problems: [] }
}
/** 这段字里写着这个文件名（前面不能还连着别的字母数字）。 */
const mentions = (t: string, name: string): boolean => { for (let i = t.indexOf(name); i >= 0; i = t.indexOf(name, i + 1)) if (i === 0 || !/[a-z0-9_-]/i.test(t[i - 1]!)) return true; return false }
/** 同批里它写明要用的图片：图标名可以不写扩展名，大小写、空格和下划线不计较。写着的底图不算，它自己是一张图。 */
export function placeImages(raw: unknown, files: readonly OriginalFile[]): string[] {
  const want = imageRefs(raw), same = (s: string): string => s.replace(/[\s_]+/g, ' ').trim().toLowerCase(), stem = (s: string): string => s.replace(/\.[^.]+$/, '')
  const icons = new Set([...want.icons].map(same)), said = [...want.files].map(same), base = same(want.base)
  return files.filter((f) => /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i.test(f.name) && same(f.name) !== base && (icons.has(same(f.name)) || icons.has(same(stem(f.name))) || said.some((t) => mentions(t, same(f.name))))).map((f) => f.path)
}

export const TABLE_ITEM = 'rows'
/** 分隔表 → 一行一条：编号列当行的编号，没有就按次序。 */
export function tableRows(t: Delimited): Array<{ id: string; value: Record<string, string> }> { const id = idColumn(t.columns, t.rows); return t.rows.map((value, i) => ({ id: id ? value[id]! : `#${i}`, value })) }
/** 登记里认得的列表 → 目录项里要记的（名字怎么拼、指着谁、一家人）。to = 目标列表的 path。 */
export const listDetail = (l: RecordList): Record<string, unknown> => ({ list: l.path, nameFrom: [...l.name], ...(l.refs ? { refs: l.refs.map((r) => ({ ...r })) } : {}), ...(l.family ? { family: { ...l.family } } : {}) })
export const buildTable: Builder = async (ctx, key, src) => {
  const t = readDelimited(await bytesOf(ctx, src.entry)), rows = tableRows(t), keys = t.columns.map((c) => c.key), problems: string[] = []
  const known = listOfColumns(keys)
  const number = (k: string): boolean => { let any = false; for (const r of t.rows) { const v = r[k]; if (v === undefined || v === '') continue; if (cellNumber(v) === null) return false; any = true } return any }
  const xy = xyColumns(keys, number)
  const objs = rows.map((r) => { const x = xy && cellNumber(r.value[xy.x]), y = xy && cellNumber(r.value[xy.y]); return featureRow(r.id, r.value, typeof x === 'number' && typeof y === 'number' ? { type: 'Point', coordinates: [x, y] } : null) })
  await putObjects(ctx, key, TABLE_ITEM, objs)
  if (t.how.encoding !== 'UTF-8') problems.push(`这份文件不是 UTF-8，按 ${t.how.encoding} 读的`)
  if (t.bad.length) problems.push(`有 ${t.bad.length} 行的格数和表头（${t.columns.filter((c) => c.name).length} 列）对不上：${t.bad.slice(0, 20).map((b) => `第 ${b.line} 行 ${b.cells} 格`).join('、')}${t.bad.length > 20 ? '……' : ''}`)
  if (t.how.errors) problems.push(`有 ${t.how.errors} 处引号没配对，请核对原文件`)
  const located = xy ? objs.map((o) => (o.value as { geometry: { coordinates: [number, number] } | null }).geometry).filter((g): g is { coordinates: [number, number] } => !!g) : []
  const box = located.reduce((b, g) => [Math.min(b[0]!, g.coordinates[0]), Math.min(b[1]!, g.coordinates[1]), Math.max(b[2]!, g.coordinates[0]), Math.max(b[3]!, g.coordinates[1])], [Infinity, Infinity, -Infinity, -Infinity])
  const item: CatalogItem = { key: TABLE_ITEM, name: TABLE_ITEM, kind: xy ? 'vector' : 'attributes', what: 'thing', count: rows.length, detail: {
    idSource: rows[0]?.id.startsWith('#') ? 'index' : 'id', columns: t.columns, propertyKeys: keys, read: t.how, ...(t.bad.length ? { bad: t.bad } : {}), geometryFields: xy ? [{ name: '', type: 'Point', extent: box }] : [],
    ...(xy ? { coordColumns: [xy.x, xy.y], ...(xy.degrees && inDegrees(located) ? { frame: 'EPSG:4326', frameBy: 'default' } : {}) } : {}),
    ...(known ? { form: known.form.id, ...listDetail(known.list) } : guessedNaming(keys, undefined, t.rows)),
  } }
  return { items: [item], problems, root: { table: true } }
}
