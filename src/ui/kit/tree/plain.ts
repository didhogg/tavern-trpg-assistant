// 只有编号、名字、上级的那种分类 → 树上的行（素材分类、选分类、资料库的类别和书共用，纯计算）。
import { hitRanges } from '../../../core/map/journal'

export interface PlainRow<N> { key: string; kind: string; depth: number; name: string; path: string; node: N; open?: boolean; dim?: boolean; hits?: Array<[number, number]> }
export interface PlainInput<N> {
  id: (n: N) => string; parent: (n: N) => string | null; name: (n: N) => string; kind?: (n: N) => string
  /** 第二个数 = 用户没动过这一行时该不该开着（只有搜索时给）。 */
  open: (id: string, fallback?: boolean) => boolean
  query?: string
  /** 同一层怎么排；不给 = 照给的先后。 */
  sort?: (list: readonly N[]) => readonly N[]
  /** 下一层还没读出来，但知道有。 */
  more?: (n: N) => boolean
}
export function plainRows<N>(nodes: readonly N[], o: PlainInput<N>): Array<PlainRow<N>> {
  const ids = new Set(nodes.map(o.id)), under = new Map<string | null, N[]>(), q = o.query?.trim() ?? '', out: Array<PlainRow<N>> = []
  for (const n of nodes) { const p = o.parent(n), k = p !== null && ids.has(p) ? p : null, l = under.get(k); if (l) l.push(n); else under.set(k, [n]) }
  const kids = (id: string | null): readonly N[] => { const l = under.get(id) ?? []; return o.sort ? o.sort(l) : l }
  const row = (n: N, depth: number, up: string, more: Partial<PlainRow<N>>): PlainRow<N> => ({ key: o.id(n), kind: o.kind?.(n) ?? 'category', depth, name: o.name(n), path: up ? `${up} › ${o.name(n)}` : o.name(n), node: n, ...more })
  const walk = (n: N, depth: number, up: string, into: Array<PlainRow<N>>): void => {
    const l = kids(o.id(n)), open = l.length || o.more?.(n) ? o.open(o.id(n), q ? false : undefined) : undefined, r = row(n, depth, up, open === undefined ? {} : { open })
    into.push(r); if (open) for (const k of l) walk(k, depth + 1, r.path, into)
  }
  if (!q) { for (const n of kids(null)) walk(n, 0, '', out); return out }
  /** 搜到的和它们的上级留下；搜到的那一行自己下面的收着，点开照样看得到。 */
  const find = (n: N, depth: number, up: string, into: Array<PlainRow<N>>): boolean => {
    const hits = hitRanges(o.name(n), q), below: Array<PlainRow<N>> = [], path = up ? `${up} › ${o.name(n)}` : o.name(n)
    for (const k of kids(o.id(n))) find(k, depth + 1, path, below)
    if (!below.length) { if (!hits.length) return false; const at = into.length; walk(n, depth, up, into); into[at]!.hits = hits; return true }
    const open = o.open(o.id(n), true)
    into.push(row(n, depth, up, { open, ...(hits.length ? { hits } : { dim: true }) })); if (open) into.push(...below)
    return true
  }
  for (const n of kids(null)) find(n, 0, '', out)
  return out
}
