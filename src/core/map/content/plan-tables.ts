// 这次导入会带进来哪几张资料表、哪几张在笔记里放一篇（稿 §10.1）。预览画的和落地时做的是同一份清单，纯函数，什么都不写。
//   对上地图的默认放一篇；只给地点分类的小表、看不出和地图有什么关系的记录表默认不放；和地图对不上的整份默认不导入，勾上才单独导入。
import { tableLabel } from './table-query'
import { homeOf, sourceCan } from './home'
import type { ImportAnalysis } from './import'
import type { ImportPlan, Ref } from './plan'
import type { CatalogItem } from '../sources/types'

export interface PlanTable {
  key: string
  source: string
  item: string
  name: string
  count: number
  /** 跟着哪张图（待建或已有的）；null = 单独的表。 */
  map: Ref | null
  /** 这次会导进来。 */
  included: boolean
  /** 勾着 = 在【笔记】里放一篇；对不上的那一组里 = 单独导入。 */
  on: boolean
  /** 和地图对不上的整份文件（单独一组）。 */
  unmatched: boolean
  /** 右边那句：对上几个、连着哪张表、默认不勾的原因。 */
  note: string
}

export const tableKey = (source: string, item: string): string => `${source}\n${item}`
const num = (n: number): string => n.toLocaleString('en-US')
type Ref_ = { to?: unknown }
const refsOf = (it: CatalogItem): string[] => (Array.isArray(it.detail.refs) ? (it.detail.refs as Ref_[]).flatMap((r) => (typeof r.to === 'string' ? [r.to] : [])) : [])

/** hits = 放进已有的图时，每份新资料在图上对上了几条（join-existing.ts，和落地同一个核对）。 */
export function planTables(a: ImportAnalysis, plan: ImportPlan, hits?: ReadonlyMap<string, number>): PlanTable[] {
  const left = new Map((a.relations?.left ?? []).map((x) => [x.end.source, x]))
  const things = (id: string): CatalogItem[] => (a.loaded[id]?.items ?? []).filter((it) => it.what === 'thing' && homeOf(it) !== null)
  const says = (it: CatalogItem, other: CatalogItem, file: string): boolean => refsOf(it).some((to) => other.detail.list === to || other.key === to || file.toLowerCase().includes(to.toLowerCase()))
  /** 放进已有的图时：自己对上了，或者指着 / 被指着对上了的那份。 */
  const joins = (d: ImportAnalysis['docs'][number]): boolean => !!hits!.get(d.id) || a.docs.some((o) => o !== d && !!hits!.get(o.id) && things(d.id).some((x) => things(o.id).some((y) => says(x, y, o.name) || says(y, x, d.name))))
  const found: Array<{ d: ImportAnalysis['docs'][number]; it: CatalogItem; map: Ref | null; placed: boolean; unmatched: boolean }> = []
  for (const d of a.docs) {
    if (d.parent) continue
    const put = plan.puts.find((p) => p.source === d.id && p.as === 'table'), can = sourceCan(a, d), lost = left.get(d.id)
    const unmatched = hits ? !!can.table && !joins(d) : !!can.table && !!lost && !lost.same
    if (!put && !unmatched) continue
    const data = plan.puts.filter((p) => p.source === d.id && p.as === 'data')
    for (const it of things(d.id)) {
      const drawn = homeOf(it) === 'feature' && data.some((p) => p.as === 'data' && !p.hide?.includes(it.key))
      if (!drawn) found.push({ d, it, map: put?.as === 'table' ? put.map : null, placed: !!put, unmatched })
    }
  }
  const nameOf = (d: ImportAnalysis['docs'][number], it: CatalogItem): string => tableLabel(d.name, it)
  return found.map(({ d, it, map, placed, unmatched }): PlanTable => {
    const count = typeof it.count === 'number' ? it.count : 0, inFile = plan.puts.some((p) => p.source === d.id && p.as === 'data')
    // 这张表的哪一列指着别的列表（buildings…）：这批里认成那个列表的，或者文件名带着那个词的
    const mates = found.filter((x) => x.it !== it), linked = refsOf(it).flatMap((to) => mates.find((x) => x.it.detail.list === to || x.it.key === to) ?? mates.find((x) => x.d !== d && x.d.name.toLowerCase().includes(to.toLowerCase())) ?? [])[0]
    const referenced = mates.some((x) => x.d === d && refsOf(x.it).includes(it.key))
    const category = it.detail.usedAsCategory === true, unknown = inFile && !it.detail.form && !refsOf(it).length && !referenced
    const matched = (a.relations?.relations ?? []).some((r) => r.from.source === d.id && !r.from.item && r.why.includes('都对上了'))
    const there = hits?.get(d.id)
    const why = unmatched ? '' : category ? '已用于地图分类' : unknown ? '没认出它和地图的关系' : there ? `补到现有地图，${num(there)} 个对上了` : matched ? `${num(count)} 个都对上了` : linked ? `连着 ${nameOf(linked.d, linked.it)}` : ''
    const key = tableKey(d.id, it.key), auto = unmatched ? placed : !category && !unknown
    return { key, source: d.id, item: it.key, name: nameOf(d, it), count, map, included: placed, on: unmatched ? placed : plan.tableNotes?.[key] ?? auto, unmatched, note: why }
  })
}
