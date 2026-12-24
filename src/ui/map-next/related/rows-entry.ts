// 【关联 · 资料】（稿 §5.9.8，纯计算）：先是书，再是地图，后面照库的登记排；库里有哪些类别就认哪些。名字、列、章节都是外面问库要来的。
import type { LinkItem } from '../../../core/map/links-of'
import { byAdded, byName, type RelNode, type RelSort } from './rel-tree'

export interface EntryFact {
  item: LinkItem; set: string; prop: string; hash: string
  /** 书里的哪一处：sec:作者编号、map:编号、href:路径。 */
  part?: string
  name: string; state: 'ok' | 'pending' | 'failed' | 'uninstalled'
  /** 书名缩写和全名。 */
  source?: string; sourceName?: string
  /** 本战役没启用。 */
  closed?: boolean
  /** 作者列表页那几列（名字、来源已去掉，空的已跳过）。 */
  cells?: string
  /** 书里的一处：那本书叫什么，这一处叫什么、在哪一章；书里的地图：几个区块、有没有玩家版、用没用。 */
  book?: string; place?: string; chapter?: string; map?: { regions: number; player: boolean; used: boolean }
}
export const BOOK = 'book', MAP = 'map'
/** 整本的：阅读器打开的那几种。 */
export interface EntryKinds { isBook: (prop: string) => boolean; bookLabel: (prop: string) => string; catName: (prop: string) => string; /** 类别排第几；没登记的排最后。 */ rank: (prop: string) => number }
export const isMapPart = (part: string | undefined): boolean => !!part && !part.startsWith('sec:')

export function entryNodes(facts: readonly EntryFact[], k: EntryKinds, o: { sort: RelSort; /** 某一类单独选了排法：关联的键 → 第几。 */ ranks?: ReadonlyMap<string, ReadonlyMap<string, number>> }): RelNode[] {
  const end = (f: EntryFact): Partial<RelNode> => ({ ...(f.source ? { hint: f.source, tip: f.sourceName ?? f.source } : {}), ...(f.state === 'uninstalled' ? { state: 'book' as const } : f.state === 'ok' ? {} : { state: f.state }) })
  const off = (f: EntryFact): string[] => (f.closed ? ['本战役没启用'] : [])
  const node = (f: EntryFact): RelNode => ({ key: f.item.key, name: f.name, kids: [], item: f.item, lines: [...(f.cells ? [f.cells] : []), ...off(f)], ...end(f) })
  const sorted = (l: readonly EntryFact[], prop: string): EntryFact[] => {
    const at = o.ranks?.get(prop)
    return [...l].sort((a, b) => (at ? (at.get(a.item.key) ?? Infinity) - (at.get(b.item.key) ?? Infinity) || 0 : 0) || (o.sort === 'name' ? byName(a, b) : byAdded(a.item, b.item)))
  }
  const out: RelNode[] = [], books = facts.filter((f) => k.isBook(f.prop) && !isMapPart(f.part)), maps = facts.filter((f) => isMapPart(f.part)), rest = facts.filter((f) => !k.isBook(f.prop))
  if (books.length) {
    const by = new Map<string, EntryFact[]>()
    for (const f of sorted(books, BOOK)) { const id = JSON.stringify([f.set, f.prop, f.hash]), l = by.get(id); if (l) l.push(f); else by.set(id, [f]) }
    out.push({ key: 'e:book', name: '书', counted: true, prop: BOOK, kids: [...by].map(([id, l]) => {
      const whole = l.find((f) => !f.part), one = whole ?? l[0]!, src = [k.bookLabel(one.prop), one.source].filter(Boolean).join(' ')
      return { key: whole?.item.key ?? `e:book:${id}`, name: whole?.name ?? one.book ?? one.name, hint: src, tip: one.sourceName ?? src, ...(whole ? { item: whole.item } : {}), lines: off(one), ...(one.state === 'uninstalled' ? { state: 'book' as const } : {}),
        kids: l.filter((f) => f.part).map((f) => ({ key: f.item.key, name: f.place ?? f.name, kids: [], item: f.item, lines: f.chapter ? [f.chapter] : [], ...(f.state === 'pending' || f.state === 'failed' ? { state: f.state } : {}) })) }
    }) })
  }
  if (maps.length) out.push({ key: 'e:map', name: '地图', counted: true, prop: MAP, kids: sorted(maps, MAP).map((f) => ({ ...node(f), name: f.place ?? f.name, lines: [...(f.chapter ? [f.chapter] : []), [f.map?.regions ? `${f.map.regions} 区块` : '', f.map?.player ? '有玩家版' : ''].filter(Boolean).join(' · '), f.map?.used ? '本战役已用' : '', ...off(f)].filter(Boolean) })) })
  const props = [...new Set(rest.map((f) => f.prop))].sort((a, b) => k.rank(a) - k.rank(b) || a.localeCompare(b))
  for (const p of props) out.push({ key: `e:${p}`, name: k.catName(p), counted: true, prop: p, kids: sorted(rest.filter((f) => f.prop === p), p).map(node) })
  return out
}

/** 作者列表页那几列 → 第二行：去掉名字和来源，空的、只有一横的跳过；光一个数看不懂的带上列名（CR 1/4）。 */
export function cellLine(columns: ReadonlyArray<{ sort: string; text: string; title?: string }>, cells: readonly string[] | undefined): string {
  return columns.flatMap((c, i) => {
    const v = (cells?.[i] ?? '').trim()
    if (!v || /^[—–-]$/.test(v) || c.sort === 'name' || c.sort === 'source') return []
    return [c.sort === 'concentration' ? c.title ?? c.text : /^[\d¼½¾⅛+\-/.]+$/.test(v) ? `${c.text} ${v}` : v]
  }).join(' · ')
}
