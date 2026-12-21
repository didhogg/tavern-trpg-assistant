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
  /** 附件（素材库里存好的本机文件，trpg-asset/<哈希>.<扩展名>）：trpg:file/<哈希>.<扩展名>，不写前缀。 */
  | { kind: 'file'; file: string }
  /** 【库】资料条目：稳定身份 = 数据集 / 类别 / 作者编号（不按名字配）。 */
  | { kind: 'entry'; set: string; prop: string; hash: string }
const enc = encodeURIComponent
const safeText = (s: string): string => s.replace(/\|/g, '｜').replace(/\{/g, '（').replace(/\}/g, '）')

export function targetString(t: TrpgTarget): string {
  switch (t.kind) {
    case 'note': return `trpg:note/${enc(t.note)}${t.page ? `/${enc(t.page)}` : ''}`
    case 'item': return `trpg:item/${enc(t.actor)}/${enc(t.item)}`
    case 'person': return `trpg:person/${enc(t.person)}`
    case 'file': return `trpg:file/${t.file}`
    case 'entry': return `trpg:entry/${enc(t.set)}/${enc(t.prop)}/${enc(t.hash)}`
  }
}
export const linkTag = (text: string, t: TrpgTarget): string => `{@link ${safeText(text)}|${targetString(t)}}`

/** 读 trpg: 目标；不是 / 读不懂（空段、解码失败、段数不对）= null，调用方原样保留。 */
export function parseTarget(target: string): TrpgTarget | null {
  const f = /^trpg:file\/([0-9a-f]{64}\.[a-z0-9]+)$/i.exec(target)
  if (f) return { kind: 'file', file: f[1]!.toLowerCase() }
  const m = /^trpg:(note|item|person|entry)\/(.+)$/.exec(target)
  if (!m) return null
  let parts: string[]
  try { parts = m[2]!.split('/').map(decodeURIComponent) } catch { return null }
  if (parts.some((p) => !p)) return null
  if (m[1] === 'note' && (parts.length === 1 || parts.length === 2)) return { kind: 'note', note: parts[0]!, ...(parts[1] ? { page: parts[1] } : {}) }
  if (m[1] === 'item' && parts.length === 2) return { kind: 'item', actor: parts[0]!, item: parts[1]! }
  if (m[1] === 'person' && parts.length === 1) return { kind: 'person', person: parts[0]! }
  if (m[1] === 'entry' && parts.length === 3) return { kind: 'entry', set: parts[0]!, prop: parts[1]!, hash: parts[2]! }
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

// ───── 限知时把指向「看不见的笔记 / 页」的链接整个去掉（连显示字一起，不留名称、不留目标） ─────
/** hide(目标) = true 的 {@link …|trpg:…} 整段去掉；其余原样；没有变化交回同一个对象。 */
export function dropLinks<T>(entries: T, hide: (t: TrpgTarget) => boolean): T {
  const text = (s: string): string => (s.includes('{@link ') ? s.replace(LINK, (all, _label: string, target: string) => { const t = parseTarget(target); return t && hide(t) ? '' : all }) : s)
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return text(v)
    if (Array.isArray(v)) { let out: unknown[] | null = null; v.forEach((x, i) => { const n = walk(x); if (n !== x) (out ??= [...v])[i] = n }); return out ?? v }
    if (isObject(v)) { let out: Row | null = null; for (const [k, x] of Object.entries(v)) { const n = walk(x); if (n !== x) (out ??= { ...v })[k] = n } return out ?? v }
    return v
  }
  return walk(entries) as T
}
/** FVTT HTML 里指向日志（篇 / 页）的内容链接：@UUID[JournalEntry.篇(.JournalEntryPage.页)]{字}、@JournalEntry[篇]{字}、<a data-uuid="JournalEntry.…">字</a>。hide 返回 true 的整段去掉。 */
export function dropHtmlNoteLinks(html: string, hide: (note: string, page?: string) => boolean): string {
  const h = (note: string, page?: string): boolean => hide(note, page)
  return html
    .replace(/<a\b[^>]*\bdata-uuid\s*=\s*["']JournalEntry\.([A-Za-z0-9]+)(?:\.JournalEntryPage\.([A-Za-z0-9]+))?["'][^>]*>[\s\S]*?<\/a>/gi, (all, n: string, p?: string) => (h(n, p) ? '' : all))
    .replace(/@UUID\[JournalEntry\.([A-Za-z0-9]+)(?:\.JournalEntryPage\.([A-Za-z0-9]+))?\](?:\{[^}]*\})?/g, (all, n: string, p?: string) => (h(n, p) ? '' : all))
    .replace(/@JournalEntry\[([A-Za-z0-9]+)\](?:\{[^}]*\})?/g, (all, n: string) => (h(n) ? '' : all))
}
