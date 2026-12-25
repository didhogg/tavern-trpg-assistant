// 这次导入会带进来哪几张资料表、哪几张在笔记里放一篇（稿 §10.1、§10.9）。预览画的和落地时做的是同一份清单，纯函数，什么都不写。
//   和地图一起选的表默认都导入、放一篇；只给地点分类的小表不放笔记也不列。
//   和某份分隔表是同一批的 JSON、战役里已经有同一份文件的表：默认不勾，勾了才另建（跟着新图来的重复表照样跟着新图，只是不放笔记）。
import { tableLabel } from './table-query'
import { homeOf, sourceCan } from './home'
import type { ImportAnalysis } from './import'
import type { ImportPlan, Ref } from './plan'
import type { CatalogItem, OriginalFile } from '../sources/types'
import type { SourceDoc } from '../sources/records'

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
  /** 勾着 = 在【笔记】里放一篇。 */
  on: boolean
  /** 战役里已经有同一份文件的表。 */
  dup: boolean
  /** 勾选就是导不导入（不跟着这次新建的图的重复表、整份重复的 JSON）。 */
  bring: boolean
  /** 右边那句：对上几个、连着哪张表、默认不勾的原因。 */
  note: string
}

export const tableKey = (source: string, item: string): string => `${source}\n${item}`
const fingerprint = (s: { entry: string; files: readonly OriginalFile[] }): string => s.files.find((f) => f.path === s.entry)?.hash ?? ''
/** 战役里已经当表放着的那些原件。 */
export const tableFiles = (sources: readonly SourceDoc[]): Set<string> => new Set(sources.filter((s) => s.uses.some((u) => u.as === 'table')).map(fingerprint).filter(Boolean))
const num = (n: number): string => n.toLocaleString('en-US')

/** hits = 放进已有的图时，每份新资料在图上对上了几条（join-existing.ts，和落地同一个核对）。have = 战役里已经当表放着的原件（tableFiles）。 */
export function planTables(a: ImportAnalysis, plan: ImportPlan, hits?: ReadonlyMap<string, number>, have?: ReadonlySet<string>): PlanTable[] {
  const things = (id: string): CatalogItem[] => (a.loaded[id]?.items ?? []).filter((it) => it.what === 'thing' && homeOf(it) !== null && it.detail.usedAsCategory !== true)
  const twins = a.relations?.twins ?? [], twinOf = (source: string, item: string) => twins.find((t) => t.source === source && t.item === item)
  const found: Array<{ d: ImportAnalysis['docs'][number]; it: CatalogItem; map: Ref | null; placed: boolean; dup: boolean }> = []
  for (const d of a.docs) {
    if (d.parent) continue
    const put = plan.puts.find((p) => p.source === d.id && p.as === 'table'), can = sourceCan(a, d)
    const data = plan.puts.filter((p) => p.source === d.id && p.as === 'data'), dup = !!can.table && !!have?.has(fingerprint(d))
    // 整份重复的、已经有的那份没勾时计划里没有它，清单里还得在
    const same = twins.some((t) => t.source === d.id) && !data.length
    if (!put && !same && !(dup && !data.length)) continue
    for (const it of things(d.id)) {
      const drawn = homeOf(it) === 'feature' && data.some((p) => p.as === 'data' && !p.hide?.includes(it.key))
      if (!drawn) found.push({ d, it, map: put?.as === 'table' ? put.map : null, placed: !!put, dup })
    }
  }
  const nameOf = (d: ImportAnalysis['docs'][number], it: CatalogItem): string => tableLabel(d.name, it)
  return found.map(({ d, it, map, placed, dup }): PlanTable => {
    const count = typeof it.count === 'number' ? it.count : 0, twin = twinOf(d.id, it.key), key = tableKey(d.id, it.key)
    const link = (a.relations?.links ?? []).find((l) => l.source === d.id && l.item === it.key && l.auto !== null)?.to[0]
    const matched = (a.relations?.relations ?? []).some((r) => r.from.source === d.id && !r.from.item && r.why.includes('都对上了'))
    const there = hits?.get(d.id), fresh = !!map && 'key' in map
    const why = dup ? '战役里已经有这张表' : twin ? `和《${twin.file}》是同一批${twin.extra.length ? `，多了 ${twin.extra.join('、')}` : ''}` : there ? `补到现有地图，${num(there)} 个对上了` : matched ? `${num(count)} 个都对上了` : link ? `连着 ${link.name}` : ''
    // 整份都是重复的（没进计划）或者战役里已经有：勾选就是导不导入
    const whole = !placed || (dup && !fresh), auto = !dup && !twin
    return { key, source: d.id, item: it.key, name: nameOf(d, it), count, map, included: placed, on: whole ? placed : plan.tableNotes?.[key] ?? auto, dup, bring: whole, note: why }
  })
}
