// 附属资料和图形是不是同一批东西（P8-rendering 单元 1，规划 §3「附属资料」）。纯函数：导入时配对、建缓存时挂上，用的是同一个。
//   按列表、按批核对：图上这一批的每一个都要在列表里找得到同编号的；光编号相同不算（很多软件各个列表都从 1 编起），还要有一样证据：
//     名字全部对上（两边都没写名字的算一致，但至少要有写了名字的）；或者位置全部对上——同一套图幅里，误差不超过图形自己的大小，而且别的行都离得明显更远。
//   有一个对不上，这个列表整个不挂，说出是哪一个。不认软件、不认列名、不设数量门槛。
import { atPath, isObj, namesOf, type RecordForm, type RecordList } from './formats'

export interface Figure { /** 这个图形自己的键（缓存里的对象编号）。 */ key: string; id: string; names: readonly string[]; at?: readonly [number, number]; /** 图形的大小（半条对角线），和 at 同一种单位。 */ reach?: number }
export interface Row { id: string; names: readonly string[]; at?: readonly [number, number]; value: Record<string, unknown> }
export type Matched = { ok: true; by: 'name' | 'place'; pairs: Array<[figure: Figure, row: Row]> } | { ok: false; why: string }

/** 名字比较用的写法：换行、连续空白当一个空格，大小写和字符宽窄不计较。 */
export const plainName = (s: string): string => s.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase()

export function matchRecords(figures: readonly Figure[], rows: readonly Row[]): Matched {
  if (!figures.length || !rows.length) return { ok: false, why: '没有可核对的内容' }
  const byId = new Map<string, Row>()
  for (const r of rows) { if (byId.has(r.id)) return { ok: false, why: `资料里有两条编号都是「${r.id}」` }; byId.set(r.id, r) }
  const seen = new Set<string>()
  const pairs: Array<[Figure, Row]> = []
  for (const f of figures) {
    if (seen.has(f.id)) return { ok: false, why: `图上有两个编号都是「${f.id}」` }
    seen.add(f.id)
    const r = byId.get(f.id)
    if (!r) return { ok: false, why: `图上编号「${f.id}」的，资料里没有` }
    pairs.push([f, r])
  }
  const sameName = ([f, r]: [Figure, Row]): boolean => { const own = new Set(r.names.map(plainName).filter(Boolean)); return f.names.map(plainName).some((n) => !!n && own.has(n)) }
  const named = pairs.filter(([f]) => f.names.some((n) => plainName(n)))
  if (named.length === pairs.length) {
    const bad = pairs.find((p) => !sameName(p))
    if (!bad) return { ok: true, by: 'name', pairs }
    return { ok: false, why: `编号「${bad[0].id}」图上叫「${bad[0].names[0]}」，资料里叫「${bad[1].names[0] ?? ''}」` }
  }
  // 有的写了名字、有的没写：写了的先不能矛盾，再看位置
  const wrong = named.find((p) => !sameName(p))
  if (wrong) return { ok: false, why: `编号「${wrong[0].id}」图上叫「${wrong[0].names[0]}」，资料里叫「${wrong[1].names[0] ?? ''}」` }
  // 没写名字的那些，资料里同一编号的也没写名字：两边说法一致
  if (named.length && pairs.every(([f, r]) => f.names.some((n) => plainName(n)) || !r.names.some((n) => plainName(n)))) return { ok: true, by: 'name', pairs }
  const placed = rows.filter((r): r is Row & { at: readonly [number, number] } => !!r.at)
  if (!placed.length || pairs.some(([f, r]) => !f.at || !r.at)) return { ok: false, why: '只有编号相同，没有名字或位置能核对' }
  for (const [f, r] of pairs) {
    const d = Math.hypot(f.at![0] - r.at![0], f.at![1] - r.at![1])
    if (d > (f.reach ?? 0)) return { ok: false, why: `编号「${f.id}」的位置对不上` }
    // 候选要唯一：别的行离这个图形的距离要比它远一倍以上
    if (placed.some((o) => o.id !== r.id && Math.hypot(f.at![0] - o.at[0], f.at![1] - o.at[1]) <= d * 2)) return { ok: false, why: `编号「${f.id}」旁边不止一条资料，分不清是哪一条` }
  }
  return { ok: true, by: 'place', pairs }
}

export interface RecordTable { list: RecordList; rows: Row[] }
/** 登记的列表 → 逐行（没有编号的占位行、作者标了删除的行不算）。all = 连只当表看的列表也要。 */
export function recordTables(raw: unknown, form: RecordForm, all = false): RecordTable[] {
  return form.lists.filter((l) => all || !l.tablesOnly).flatMap((list): RecordTable[] => {
    const v = atPath(raw, list.path)
    if (!Array.isArray(v)) return []
    const rows = v.filter(isObj).filter((r) => (typeof r[list.id] === 'string' || typeof r[list.id] === 'number') && r.removed !== true).map((r): Row => {
      const names = namesOf(r, list.name)
      const x = list.x ? r[list.x] : undefined, y = list.y ? r[list.y] : undefined
      return { id: String(r[list.id]), names, ...(typeof x === 'number' && typeof y === 'number' ? { at: [x, y] as const } : {}), value: r }
    })
    return rows.length ? [{ list, rows }] : []
  })
}
export const recordFrame = (raw: unknown, form: RecordForm): { width: number; height: number } | null => (form.frame ? { width: Number(atPath(raw, form.frame[0])), height: Number(atPath(raw, form.frame[1])) } : null)
/** 资料的坐标换到图形的图幅上（两边图幅大小不同、长宽比相同才换得过去；没写图幅 = 原样）。 */
export function scaleRows(rows: readonly Row[], from: { width: number; height: number } | null, to: { width: number; height: number } | null): Row[] {
  const kx = from && to ? to.width / from.width : 1, ky = from && to ? to.height / from.height : 1
  const fits = Math.abs(kx - ky) <= 0.002 * Math.max(kx, ky)
  return rows.map((r) => (r.at ? { ...r, at: fits ? [r.at[0] * kx, r.at[1] * ky] as const : undefined } as Row : r))
}

/** 一层要素里「哪些是同一批」：编号不重复 = 整层一批；重复 = 按「加上它编号就不重复、取值又最少」的那一列分。分不出 = 空。 */
export function batchesOf(objs: ReadonlyArray<{ id: string; properties: Record<string, unknown> }>, idOf: (p: Record<string, unknown>) => string | null): Array<{ label: string; ids: string[] }> {
  const nums = objs.map((o) => idOf(o.properties))
  if (nums.some((n) => n === null)) return []
  if (new Set(nums).size === nums.length) return [{ label: '', ids: objs.map((o) => o.id) }]
  let best: { key: string; n: number } | null = null
  for (const key of Object.keys(objs[0]!.properties)) {
    const vals = objs.map((o) => o.properties[key])
    if (!vals.every((v) => typeof v === 'string')) continue
    const n = new Set(vals).size
    if (n < objs.length && (!best || n < best.n) && new Set(vals.map((v, i) => `${v as string}\n${nums[i]}`)).size === objs.length) best = { key, n }
  }
  if (!best) return []
  const by = new Map<string, string[]>()
  objs.forEach((o) => { const v = String(o.properties[best.key]); by.set(v, [...(by.get(v) ?? []), o.id]) })
  return [...by].map(([label, ids]) => ({ label, ids }))
}

/** 两份资料说的是不是同一批东西：编号正好是同一组，写了名字的名字也都一样（至少要有写了名字的）。 */
export function sameRows(a: readonly Row[], b: readonly Row[]): boolean {
  if (a.length !== b.length) return false
  const by = new Map(b.map((r) => [r.id, r]))
  let named = false
  for (const r of a) {
    const o = by.get(r.id)
    if (!o) return false
    const mine = r.names.map(plainName).filter(Boolean), theirs = new Set(o.names.map(plainName).filter(Boolean))
    if (mine.length && theirs.size) { if (!mine.some((n) => theirs.has(n))) return false; named = true }
  }
  return named
}
