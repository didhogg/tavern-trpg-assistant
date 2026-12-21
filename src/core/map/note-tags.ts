// 笔记正文里的 trpg 链接族（P8-5E E1，差额卡 5；沿用已有的 {@link 显示字|trpg:person/编号}）：
//   {@link 显示字|trpg:note/<篇>[/<页>]}   {@link 显示字|trpg:item/<人物>/<物品>}   {@link 显示字|trpg:person/<人物>}
//   各段用 encodeURIComponent（编号里的 / | } 等不会撞到分隔符）；显示字不许含 | { }（写入前换成相近的全角字）。
//   未知的 trpg 标签、读不懂的链接原样保留，改号只动认得的；旧解析器认不出时它们不是网址，不会被当外部链接打开。
//   遍历按 5etools 正文的结构走（数组 / 对象里的每一段字符串），不对整份 JSON 文本做替换。
type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export type TrpgTarget =
  | { kind: 'note'; note: string; page?: string }
  | { kind: 'item'; actor: string; item: string }
  | { kind: 'person'; person: string }
const enc = encodeURIComponent
const safeText = (s: string): string => s.replace(/\|/g, '｜').replace(/\{/g, '（').replace(/\}/g, '）')

export function targetString(t: TrpgTarget): string {
  switch (t.kind) {
    case 'note': return `trpg:note/${enc(t.note)}${t.page ? `/${enc(t.page)}` : ''}`
    case 'item': return `trpg:item/${enc(t.actor)}/${enc(t.item)}`
    case 'person': return `trpg:person/${enc(t.person)}`
  }
}
export const linkTag = (text: string, t: TrpgTarget): string => `{@link ${safeText(text)}|${targetString(t)}}`

/** 读 trpg: 目标；不是 / 读不懂（空段、解码失败、段数不对）= null，调用方原样保留。 */
export function parseTarget(target: string): TrpgTarget | null {
  const m = /^trpg:(note|item|person)\/(.+)$/.exec(target)
  if (!m) return null
  let parts: string[]
  try { parts = m[2]!.split('/').map(decodeURIComponent) } catch { return null }
  if (parts.some((p) => !p)) return null
  if (m[1] === 'note' && (parts.length === 1 || parts.length === 2)) return { kind: 'note', note: parts[0]!, ...(parts[1] ? { page: parts[1] } : {}) }
  if (m[1] === 'item' && parts.length === 2) return { kind: 'item', actor: parts[0]!, item: parts[1]! }
  if (m[1] === 'person' && parts.length === 1) return { kind: 'person', person: parts[0]! }
  return null
}

const LINK = /\{@link ([^|}]*)\|(trpg:[^}|]*)\}/g
/** 一段字里的 trpg 链接（认得的）。 */
export function linksInText(s: string): Array<{ text: string; target: TrpgTarget }> {
  const out: Array<{ text: string; target: TrpgTarget }> = []
  for (const m of s.matchAll(LINK)) { const target = parseTarget(m[2]!); if (target) out.push({ text: m[1]!, target }) }
  return out
}
/** 正文（任意嵌套）里所有认得的 trpg 链接。 */
export function linksIn(entries: unknown, out: Array<{ text: string; target: TrpgTarget }> = []): Array<{ text: string; target: TrpgTarget }> {
  if (typeof entries === 'string') out.push(...linksInText(entries))
  else if (Array.isArray(entries)) for (const x of entries) linksIn(x, out)
  else if (isObject(entries)) for (const x of Object.values(entries)) linksIn(x, out)
  return out
}
/**
 * 改链接的目标：fn 返回新目标就换，返回 undefined 就不动；链接的显示字和其余文字原样。
 * 没有任何一处变化时交回同一个对象（调用方用 === 判断有没有动）。
 */
export function mapLinks<T>(entries: T, fn: (t: TrpgTarget) => TrpgTarget | undefined): T {
  const text = (s: string): string => (s.includes('{@link ') ? s.replace(LINK, (all, label: string, target: string) => {
    const t = parseTarget(target)
    const next = t ? fn(t) : undefined
    return next ? `{@link ${label}|${targetString(next)}}` : all
  }) : s)
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return text(v)
    if (Array.isArray(v)) { let out: unknown[] | null = null; v.forEach((x, i) => { const n = walk(x); if (n !== x) (out ??= [...v])[i] = n }); return out ?? v }
    if (isObject(v)) { let out: Row | null = null; for (const [k, x] of Object.entries(v)) { const n = walk(x); if (n !== x) (out ??= { ...v })[k] = n } return out ?? v }
    return v
  }
  return walk(entries) as T
}
