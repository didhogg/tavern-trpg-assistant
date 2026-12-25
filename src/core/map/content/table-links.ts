// 谁连着谁（P8-rendering 支线 2 返工，指令 §5）：按列判断，只看结构，不认任何业务词。纯函数。
//   目标：别的表的编号列、名字列；图上地点的编号和名字。没有名字的列表（格子、顶点）不当目标。
//   自动连：非空的值九成以上对得上，并且（值是文字 → 对的是对方的名字，每个值在对方那边只有一个）
//     或者（值是编号 → 列名里带着对方的表名）。两张表都带得上 = 不自动连。
//   其余对得上九成的、名字对得上但不到九成的，列出来由用户勾。
import { plainName } from '../sources/match-records'
import { cellIds, plainCell } from '../sources/same-cell'

export interface LinkTable {
  source: string
  item: string
  /** 显示和比对表名用的原名。 */
  label: string
  columns: ReadonlyArray<{ key: string; name: string }>
  rows: ReadonlyArray<{ id: string; name: string; value: Record<string, unknown> }>
  /** 自己的编号列、名字列（这两列说的是自己，不拿去连别人）。 */
  own: readonly string[]
  /** 画在图上的地点：只当目标，不当来源。 */
  place?: boolean
}
export interface LinkTarget { source: string; item: string; name: string; /** 对得上几行 / 这一列非空几行。 */ hits: number; total: number; /** 对得上的不同值有几个。 */ distinct: number; example: { value: string; name: string } }
/** 一列一条：auto = 认准了的那一个（默认连上）；to 是全部能连的。 */
export interface ColumnLink { source: string; item: string; table: string; col: string; colName: string; to: LinkTarget[]; auto: number | null }

export const linkKey = (l: { source: string; item: string; col: string }): string => `${l.source}\n${l.item}\n${l.col}`
export const targetKey = (t: { source: string; item: string }): string => `${t.source}\n${t.item}`

/** 这批表名共同的开头（到分隔符为止）：「某城-buildings」「某城-people」去掉「某城-」。 */
export function commonPrefix(labels: readonly string[]): string {
  if (labels.length < 2) return ''
  let n = 0
  while (n < labels[0]!.length && labels.every((l) => l[n] === labels[0]![n])) n++
  const cut = /^(.*[-_ ·.])/.exec(labels[0]!.slice(0, n))?.[1] ?? ''
  return labels.every((l) => l.length > cut.length) ? cut : ''
}
const singular = (w: string): string => (/ies$/.test(w) ? w.replace(/ies$/, 'y') : /(ss|x|z|ch|sh)es$/.test(w) ? w.replace(/es$/, '') : /ss$/.test(w) ? w : w.replace(/s$/, ''))
const wordsOf = (s: string): string[] => s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(singular)
const HAN = /\p{Script=Han}/u
/** 列名里带不带这张表的名字：2 = 整个表名，1 = 表名最后一个词，0 = 没有。 */
export function carries(column: string, table: string): 0 | 1 | 2 {
  if (HAN.test(table)) return column.includes(table) ? 2 : 0
  const c = wordsOf(column), t = wordsOf(table)
  if (!t.length) return 0
  for (let i = 0; i + t.length <= c.length; i++) if (t.every((w, k) => c[i + k] === w)) return 2
  return c.includes(t.at(-1)!) ? 1 : 0
}

/** 中文写的编号列（等于 id）：每行都有、一个不重才算。行编号不改（旧存档按它记改动），只在认关联时当编号使。 */
const HAN_ID = /^(编号|序号)$/
function idKeyOf(t: LinkTable): string | null {
  if (t.rows.some((r) => !r.id.startsWith('#'))) return null
  const c = t.columns.find((x) => HAN_ID.test((x.name || x.key).trim()))
  if (!c) return null
  const values = t.rows.map((r) => plainCell(r.value[c.key]))
  return values.every(Boolean) && new Set(values).size === values.length ? c.key : null
}
interface Index { t: LinkTable; short: string; ids: Map<string, string>; names: Map<string, string | null> }
function indexOf(t: LinkTable, prefix: string): Index {
  const ids = new Map<string, string>(), names = new Map<string, string | null>(), key = idKeyOf(t)
  for (const r of t.rows) {
    if (key) ids.set(plainCell(r.value[key]), r.name)
    else if (!r.id.startsWith('#')) ids.set(r.id, r.name)
    const n = plainName(r.name)
    if (n) names.set(n, names.has(n) ? null : r.name)
  }
  return { t, short: t.label.startsWith(prefix) ? t.label.slice(prefix.length) : t.label, ids, names }
}

export function tableLinks(tables: readonly LinkTable[]): ColumnLink[] {
  const prefix = commonPrefix(tables.filter((t) => !t.place).map((t) => t.label))
  // 没有名字的列表不当目标
  const targets = tables.filter((t) => t.rows.some((r) => r.name)).map((t) => indexOf(t, prefix))
  const out: ColumnLink[] = []
  for (const from of tables) {
    if (from.place) continue
    const mine = idKeyOf(from)
    for (const column of from.columns) {
      if (from.own.includes(column.key) || column.key === mine) continue
      const cells = from.rows.map((r) => ({ text: plainCell(r.value[column.key]), ids: cellIds(r.value[column.key]) })).filter((c) => c.text && c.ids.length)
      if (!cells.length) continue
      const found: Array<{ to: LinkTarget; byName: boolean; unique: boolean; carry: 0 | 1 | 2; place: boolean }> = []
      for (const x of targets) {
        const tally = (has: (v: string) => string | null | undefined, one: (c: (typeof cells)[number]) => string[]): { hits: number; distinct: Set<string>; unique: boolean; example: { value: string; name: string } | null } => {
          let hits = 0, unique = true, example: { value: string; name: string } | null = null
          const distinct = new Set<string>()
          for (const c of cells) {
            const values = one(c), got = values.map(has)
            if (!got.length || got.some((g) => g === undefined)) continue
            hits++
            if (got.includes(null)) unique = false
            for (const v of values) distinct.add(v)
            example ??= { value: values[0]!, name: got[0] ?? values[0]! }
          }
          return { hits, distinct, unique, example }
        }
        // 自己连自己：只认列名带着自己表名的（邻居、上级这类），别的同表列不比
        if (x.t === from && !carries(column.name || column.key, x.short)) continue
        const byId = tally((v) => x.ids.get(v), (c) => c.ids)
        const byName = tally((v) => x.names.get(plainName(v)), (c) => { const whole = plainName(c.text); return x.names.has(whole) ? [c.text] : c.ids })
        const named = byName.hits > byId.hits, best = named ? byName : byId
        if (!best.example) continue
        found.push({ byName: named, unique: best.unique, carry: carries(column.name || column.key, x.short), place: !!x.t.place, to: { source: x.t.source, item: x.t.item, name: x.t.label, hits: best.hits, total: cells.length, distinct: best.distinct.size, example: best.example } })
      }
      // 同样对得上的表和地点层是同一批东西的两个样子：有表就不再列地点层
      const sheets = found.filter((f) => !f.place)
      const usable = found.filter((f) => !f.place || !sheets.some((s) => s.to.hits >= f.to.hits))
      const enough = (f: (typeof found)[number]): boolean => f.to.hits * 10 >= f.to.total * 9
      const list = usable.filter((f) => enough(f) || f.byName).sort((a, b) => Number(enough(b)) - Number(enough(a)) || b.carry - a.carry || b.to.distinct - a.to.distinct || b.to.hits - a.to.hits)
      if (!list.length) continue
      // 文字值对名字（每个值对方只有一个）或者编号列名带表名；整个表名带得上的优先于只带最后一个词的
      const text = list.filter((f) => enough(f) && f.byName && f.unique)
      const numbered = list.filter((f) => enough(f) && !f.byName && f.carry)
      const top = Math.max(0, ...numbered.map((f) => f.carry))
      const sure = [...new Set([...text, ...numbered.filter((f) => f.carry === top)])]
      out.push({ source: from.source, item: from.item, table: from.label, col: column.key, colName: column.name || column.key, to: list.map((f) => f.to), auto: sure.length === 1 ? list.indexOf(sure[0]!) : null })
    }
  }
  // 认准的在前；要问的按对得上的不同值多少排
  return out.sort((a, b) => Number(b.auto !== null) - Number(a.auto !== null) || (b.to[0]?.distinct ?? 0) - (a.to[0]?.distinct ?? 0))
}

/** 用户的选择（列 → 目标；'' = 不连；没提到 = 认准的照认准的）。 */
export function chosenLinks(links: readonly ColumnLink[], picked?: Readonly<Record<string, string>>): Array<{ source: string; item: string; col: string; to: { source: string; item: string } }> {
  return links.flatMap((l) => {
    const want = picked?.[linkKey(l)], to = want === undefined ? (l.auto === null ? null : l.to[l.auto]) : l.to.find((t) => targetKey(t) === want)
    return to ? [{ source: l.source, item: l.item, col: l.col, to: { source: to.source, item: to.item } }] : []
  })
}
