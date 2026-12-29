// 左栏【资料】的筛选和排序（P8-6A §8.6）。纯函数：有哪几项、从哪取值由规则体系登记（SystemTokenSpec），这里只认登记出来的值。
export interface FilterRow { name: string; /** 每个可选项的值（一条可以占几个）。 */ facets: Record<string, string[]>; /** 能比大小的项；null = 这一条没有。 */ keys: Record<string, number | string | null> }
export interface Filter { picked: Record<string, string[]>; ranges: Record<string, { from: number | null; to: number | null }> }

export const emptyFilter = (): Filter => ({ picked: {}, ranges: {} })
/** 现在开着几项。 */
export const filterCount = (f: Filter): number => Object.values(f.picked).filter((v) => v.length).length + Object.values(f.ranges).filter((r) => r.from !== null || r.to !== null).length

/** 条件之间都要满足，同一条件里多选满足一个就行。设了范围时没有这个值的不算。 */
export function filterRows<T extends FilterRow>(rows: readonly T[], f: Filter): T[] {
  const picked = Object.entries(f.picked).filter(([, v]) => v.length), ranges = Object.entries(f.ranges).filter(([, r]) => r.from !== null || r.to !== null)
  return rows.filter((row) => picked.every(([id, want]) => (row.facets[id] ?? []).some((v) => want.includes(v)))
    && ranges.every(([id, r]) => { const n = row.keys[id]; return typeof n === 'number' && (r.from === null || n >= r.from) && (r.to === null || n <= r.to) }))
}
/** 没有这个值的总排最后（反过来排也是）；一样的按名称。 */
export function sortRows<T extends FilterRow>(rows: readonly T[], id: string, desc: boolean): T[] {
  const name = (a: T, b: T): number => a.name.localeCompare(b.name, 'zh'), sign = desc ? -1 : 1
  if (id === 'name') return [...rows].sort((a, b) => sign * name(a, b))
  return [...rows].sort((a, b) => {
    const x = a.keys[id] ?? null, y = b.keys[id] ?? null
    if (x === null || y === null) return x === y ? name(a, b) : x === null ? 1 : -1
    const by = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'zh')
    return by ? sign * by : name(a, b)
  })
}
/** 某一项在这批资料里出现过的值（不写死名单）。 */
export const facetValues = (rows: readonly FilterRow[], id: string): string[] => [...new Set(rows.flatMap((r) => r.facets[id] ?? []))]
