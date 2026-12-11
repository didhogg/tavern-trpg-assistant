/**
 * 给 AI 的文字里的骰子 / 骰表记号（P7-12 ④）。作者导出给 AI 的文字时（frame markdown-commands withRollMarks），
 * 在骰式后面、能掷的表格前后各留一个看不见的记号，里面装着作者的骰子数据 / 表格原对象（base64，免得去累赘写法动到）。
 * 文字（含记号）照常缓存、拆块；每次真正发给 AI 前（ai-delivery 的送出那一步）按记号重新掷，换成「（本次骰出 N）」与表格三种显示。
 *
 *   骰子：D<codeSet>:<b64(作者骰子数据)>                     → 「（本次骰出 11）」或空
 *   骰表：T<codeSet>:<b64(表格原对象)> 整张表文字 /T → 只给结果 / 全表 / 全表 + 结果
 *
 * 记号按内容编码（同一颗骰子、同一张表在哪儿出字都一样），分块时按原文定位不受影响。
 */
export const MARK_OPEN = ''
export const MARK_CLOSE = ''
export const TABLE_END = `${MARK_OPEN}/T${MARK_CLOSE}`

export const AI_TABLE_SHOW = ['result', 'full', 'both'] as const
export type AiTableShow = typeof AI_TABLE_SHOW[number]

export function b64(json: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(json))
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}
export function unb64<T = unknown>(s: string): T {
  const bin = atob(s)
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes)) as T
}

export const diceMark = (codeSet: string, entry: unknown): string => `${MARK_OPEN}D${codeSet}:${b64(entry)}${MARK_CLOSE}`
export const tableOpen = (codeSet: string, table: unknown): string => `${MARK_OPEN}T${codeSet}:${b64(table)}${MARK_CLOSE}`

const DICE_RE = /D([a-z]+):([A-Za-z0-9+/=]+)/g
const TABLE_RE = /T([a-z]+):([A-Za-z0-9+/=]+)([\s\S]*?)\/T/g

/** 一次要掷的（按 codeSet 分）。键 = 记号里的 b64；同一颗骰子出现几次就掷几次（每处各自一个结果），同一张表只掷一次。 */
export interface RollWants { dice: Map<string, string[]>; tables: Map<string, string[]> }

export function hasMarks(text: string): boolean { return text.includes(MARK_OPEN) }

export function collectMarks(texts: Iterable<string>, wants: RollWants = { dice: new Map(), tables: new Map() }): RollWants {
  const add = (m: Map<string, string[]>, set: string, key: string): void => {
    const list = m.get(set) ?? []
    if (!list.includes(key)) list.push(key)
    m.set(set, list)
  }
  for (const t of texts) {
    if (!hasMarks(t)) continue
    for (const m of t.matchAll(DICE_RE)) wants.dice.set(m[1], [...(wants.dice.get(m[1]) ?? []), m[2]])
    for (const m of t.matchAll(TABLE_RE)) add(wants.tables, m[1], m[2])
  }
  return wants
}

/**
 * 掷出来的结果：骰子 = 每处一个「17」「31，失败」这种短字（同一颗骰子出现几次就有几个，按出现先后用掉）；
 * 表 = 一行结果（【随机表·名】本次骰出 5：…）。掷不了（要用户填数等）= 没有。
 */
export interface RollResults { dice: Map<string, string[]>; tables: Map<string, string> }

export interface ApplyOptions {
  /** 骰式后面跟不跟本次骰出的结果。 */
  dice: boolean
  table: AiTableShow
}

/** 记号换成本次结果；results 不给 = 只去掉记号（表格整张留着）。掷不了的表一律整张送，不丢内容。 */
export function applyMarks(text: string, results: RollResults | null, opts: ApplyOptions): string {
  if (!hasMarks(text)) return text
  const dice = (s: string): string => s.replace(DICE_RE, (_m, _set, key: string) => {
    const r = opts.dice ? results?.dice.get(key)?.shift() : undefined
    return r ? `（本次骰出 ${r}）` : ''
  })
  const out = text.replace(TABLE_RE, (_m, _set, key: string, inner: string) => {
    const full = dice(inner)
    const line = results?.tables.get(key)
    if (!line || opts.table === 'full') return full
    if (opts.table === 'result') return line
    return `${full.replace(/\s+$/, '')}\n${line}`
  })
  return dice(out).replaceAll(TABLE_END, '')
}

/** 只去掉记号（界面看原文、搜文字时用）。 */
export const stripMarks = (text: string): string => applyMarks(text, null, { dice: false, table: 'full' })

/** 这段文字里有没有能掷的表（眼睛详细设置里「骰表怎么给 AI」只在有表时出现）。 */
export const hasTables = (text: string): boolean => text.includes(`${MARK_OPEN}T`)
