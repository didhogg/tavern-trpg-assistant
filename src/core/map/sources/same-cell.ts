// 同一条记录的两份写法比一比（P8-rendering 支线 2）：数字和文字、数组和带引号的一串、空着的几种写法，意思一样就算一样。只用来比，不改原值。
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
export function plainCell(v: unknown): string {
  if (v === null || v === undefined) return ''
  if (Array.isArray(v)) return v.map(plainCell).join(',')
  if (isObj(v)) return JSON.stringify(v)
  let s = String(v).trim()
  if (/^".*"$/s.test(s)) s = s.slice(1, -1).trim()
  if (/^\[.*\]$/s.test(s)) { try { return plainCell(JSON.parse(s)) } catch { return s } } // 不是数组写法：照原文比
  return s === 'null' ? '' : s
}
/** 编号列里写着的编号（一个、几个、带引号的一串都认）。 */
export const cellIds = (v: unknown): string[] => plainCell(v).split(',').map((x) => x.trim()).filter(Boolean)
/** 套着的内容里叫这个名字的那一格（只有一处才算）。 */
function inside(v: Record<string, unknown>, key: string): unknown {
  const hits: unknown[] = []
  const walk = (o: Record<string, unknown>, depth: number): void => { for (const [k, x] of Object.entries(o)) { if (depth && k === key) hits.push(x); else if (isObj(x) && depth < 3) walk(x, depth + 1) } }
  walk(v, 0)
  return hits.length === 1 ? hits[0] : undefined
}
/** 用另一份补：这份没写的补上；两边都写了又不一样的交出来。 */
export function fillRow(mine: Record<string, unknown>, other: Record<string, unknown>): { value: Record<string, unknown>; filled: string[]; differs: Record<string, unknown> } {
  const value = { ...mine }, filled: string[] = [], differs: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(other)) {
    const own = k in mine ? mine[k] : inside(mine, k), theirs = plainCell(v)
    if (!theirs) continue
    if (!plainCell(own)) { value[k] = v; filled.push(k) } else if (plainCell(own) !== theirs) differs[k] = v
  }
  return { value, filled, differs }
}
