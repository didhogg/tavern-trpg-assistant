// 笔记正文里的 trpg 链接族（P8-5E E1，差额卡 5；沿用已有的 {@link 显示字|trpg:person/编号}）：
//   {@link 显示字|trpg:note/<篇>[/<页>]}   {@link 显示字|trpg:item/<人物>/<物品>}   {@link 显示字|trpg:person/<人物>}
//   各段用 encodeURIComponent（编号里的 / | } 等不会撞到分隔符）；显示字不许含 | { }（写入前换成相近的全角字）。
//   正文里指向别处的写法有三处，都从这里认：文字里的 {@link}、卡片（trpgCard.ref）、保底块里的一段字（trpgText.runs[].to）。
//   未知的 trpg 标签、读不懂的链接原样保留，改号只动认得的；旧解析器认不出时它们不是网址，不会被当外部链接打开。
//   遍历按 5etools 正文的结构走（数组 / 对象里的每一段字符串），不对整份 JSON 文本做替换。
type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export type TrpgTarget =
  | { kind: 'note'; note: string; page?: string }
  /** 不在这个战役里的：人物把整个 ext 写法放在 person；物品放在 actor，item 空着。 */
  | { kind: 'item'; actor: string; item: string }
  | { kind: 'person'; person: string }
  /** 附件（素材库里存好的本机文件，trpg-asset/<哈希>.<扩展名>）：trpg:file/<哈希>.<扩展名>，不写前缀。 */
  | { kind: 'file'; file: string }
  /** 【库】资料条目：稳定身份 = 数据集 / 类别 / 作者编号（不按名字配）。 */
  | { kind: 'entry'; set: string; prop: string; hash: string }
  /** 地图上的一件东西（图块 tiles、图钉 notes、楼层 levels）：和 refs.ts 的 embedded 一一对应。 */
  | { kind: 'embedded'; scene: string; field: string; id: string }
  /** 笔记里的一个标题；找不到这个标题就停在这一页开头。 */
  | { kind: 'heading'; note: string; page: string; heading: string }
  /** 地点、地图：文字里照旧写 {@area}，这两种只给卡片和保底块用。地点在包外时 layer 放整个 ext 写法、feature 空着。 */
  | { kind: 'feature'; layer: string; feature: string }
  | { kind: 'scene'; scene: string }
const enc = encodeURIComponent
/** 名字写进标签前，把会撞记号的三个符号换成全角。只有这一份。 */
export const safeLabel = (s: string): string => s.replace(/\|/g, '｜').replace(/\{/g, '｛').replace(/\}/g, '｝')
/** 标签里写着的字是不是这个名字；以前花括号存成过圆括号，也认。 */
export const isNameOf = (label: string, name: string): boolean => label === name || label === safeLabel(name) || label === name.replace(/\|/g, '｜').replace(/\{/g, '（').replace(/\}/g, '）')

export function targetString(t: TrpgTarget): string {
  switch (t.kind) {
    case 'note': return `trpg:note/${enc(t.note)}${t.page ? `/${enc(t.page)}` : ''}`
    case 'item': return `trpg:item/${enc(t.actor)}${t.item ? `/${enc(t.item)}` : ''}`
    case 'person': return `trpg:person/${enc(t.person)}`
    case 'file': return `trpg:file/${t.file}`
    case 'entry': return `trpg:entry/${enc(t.set)}/${enc(t.prop)}/${enc(t.hash)}`
    case 'embedded': return `trpg:embedded/${enc(t.scene)}/${enc(t.field)}/${enc(t.id)}`
    case 'heading': return `trpg:heading/${enc(t.note)}/${enc(t.page)}/${enc(t.heading)}`
    case 'feature': return `trpg:feature/${enc(t.layer)}${t.feature ? `/${enc(t.feature)}` : ''}`
    case 'scene': return `trpg:scene/${enc(t.scene)}`
  }
}
export const linkTag = (text: string, t: TrpgTarget): string => `{@link ${safeLabel(text)}|${targetString(t)}}`

/** 读 trpg: 目标；不是 / 读不懂（空段、解码失败、段数不对）= null，调用方原样保留。 */
export function parseTarget(target: string): TrpgTarget | null {
  const f = /^trpg:file\/([0-9a-f]{64}\.[a-z0-9]+)$/i.exec(target)
  if (f) return { kind: 'file', file: f[1]!.toLowerCase() }
  const m = /^trpg:(note|item|person|entry|embedded|heading|feature|scene)\/(.+)$/.exec(target)
  if (!m) return null
  let parts: string[]
  try { parts = m[2]!.split('/').map(decodeURIComponent) } catch { return null }
  if (parts.some((p) => !p)) return null
  if (m[1] === 'note' && (parts.length === 1 || parts.length === 2)) return { kind: 'note', note: parts[0]!, ...(parts[1] ? { page: parts[1] } : {}) }
  if (m[1] === 'item' && parts.length === 2) return { kind: 'item', actor: parts[0]!, item: parts[1]! }
  if (m[1] === 'item' && parts.length === 1 && parts[0]!.startsWith('ext:')) return { kind: 'item', actor: parts[0]!, item: '' }
  if (m[1] === 'person' && parts.length === 1) return { kind: 'person', person: parts[0]! }
  if (m[1] === 'entry' && parts.length === 3) return { kind: 'entry', set: parts[0]!, prop: parts[1]!, hash: parts[2]! }
  if (m[1] === 'embedded' && parts.length === 3) return { kind: 'embedded', scene: parts[0]!, field: parts[1]!, id: parts[2]! }
  if (m[1] === 'heading' && parts.length === 3) return { kind: 'heading', note: parts[0]!, page: parts[1]!, heading: parts[2]! }
  if (m[1] === 'feature' && parts.length <= 2) return { kind: 'feature', layer: parts[0]!, feature: parts[1] ?? '' }
  if (m[1] === 'scene' && parts.length === 1) return { kind: 'scene', scene: parts[0]! }
  return null
}
/** 地点、地图的去处 ⇄ {@area} 里那种键（图层/要素、scene:地图、包外的 ext:…）。 */
export const areaKey = (t: TrpgTarget): string | null => (t.kind === 'scene' ? `scene:${t.scene}` : t.kind === 'feature' ? (t.feature ? `${t.layer}/${t.feature}` : t.layer) : null)
export function areaTarget(key: string): TrpgTarget {
  if (key.startsWith('scene:')) return { kind: 'scene', scene: key.slice(6) }
  const i = key.startsWith('ext:') ? -1 : key.indexOf('/')
  return i > 0 ? { kind: 'feature', layer: key.slice(0, i), feature: key.slice(i + 1) } : { kind: 'feature', layer: key, feature: '' }
}
/** 只有 Foundry 里才有的东西（宏、没导进来的物品……）：把原来的写法整个编码进去处，点了只说一句，导回 Foundry 还原成原样。 */
export const FVTT_PREFIX = 'fvtt:'
export const fvttTarget = (source: string): string => FVTT_PREFIX + enc(source)
export function readFvtt(target: string): string | null {
  if (!target.startsWith(FVTT_PREFIX)) return null
  try { return decodeURIComponent(target.slice(FVTT_PREFIX.length)) } catch { return null }
}
/** 去处写在哪一格：卡片的 ref、保底块一段字的 to；别的对象没有。 */
const slotOf = (o: Row): 'ref' | 'to' | null => (o.type === 'trpgCard' && typeof o.ref === 'string' ? 'ref' : typeof o.t === 'string' && typeof o.to === 'string' ? 'to' : null)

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
  else if (isObject(entries)) {
    const slot = slotOf(entries), target = slot ? parseTarget(String(entries[slot])) : null
    if (target) out.push({ text: String((slot === 'ref' ? entries.name : entries.t) ?? ''), target })
    for (const x of Object.values(entries)) linksIn(x, out)
  }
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
    if (isObject(v)) {
      let out: Row | null = null
      const slot = slotOf(v), t = slot ? parseTarget(String(v[slot])) : null, next = t ? fn(t) : undefined
      if (slot && next) out = { ...v, [slot]: targetString(next) }
      for (const [k, x] of Object.entries(v)) { const n = walk(x); if (n !== x) (out ??= { ...v })[k] = n }
      return out ?? v
    }
    return v
  }
  return walk(entries) as T
}

// ───── 名字：提到了谁、写的什么字 ─────
const NAMED = /\{@(link|area) ([^|}]*)\|([^}]*)\}/g
/** 不带字的写法当钥匙：同一样东西不管写了什么字，钥匙都一样。 */
const keyOfName = (tag: string, to: string): string => `{@${tag} |${to}}`
/** 正文里提到的东西（钥匙，有重复）。 */
export function labelsIn(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') { if (v.includes('{@')) for (const m of v.matchAll(NAMED)) out.push(keyOfName(m[1]!, m[3]!)) }
  else if (Array.isArray(v)) for (const x of v) labelsIn(x, out)
  else if (isObject(v)) { const slot = slotOf(v); if (slot) out.push(keyOfName('link', String(v[slot]))); for (const x of Object.values(v)) labelsIn(x, out) }
  return out
}
/** 换掉写着的字：fn 收钥匙和现在写的字，交回新字就换。没有变化交回同一个对象。 */
export function relabel<T>(entries: T, fn: (key: string, text: string) => string | undefined): T {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return v.includes('{@') ? v.replace(NAMED, (all, tag: string, text: string, to: string) => { const n = fn(keyOfName(tag, to), text); return n === undefined ? all : `{@${tag} ${safeLabel(n)}|${to}}` }) : v
    if (Array.isArray(v)) { let out: unknown[] | null = null; v.forEach((x, i) => { const n = walk(x); if (n !== x) (out ??= [...v])[i] = n }); return out ?? v }
    if (!isObject(v)) return v
    let out: Row | null = null
    const slot = slotOf(v), at = slot === 'ref' ? 'name' : 't', next = slot ? fn(keyOfName('link', String(v[slot])), String(v[at] ?? '')) : undefined
    if (next !== undefined) out = { ...v, [at]: next }
    for (const [k, x] of Object.entries(v)) { if (slot && k === at) continue; const n = walk(x); if (n !== x) (out ??= { ...v })[k] = n }
    return out ?? v
  }
  return walk(entries) as T
}

// ───── 限知时把指向「看不见的笔记 / 页」的链接整个去掉（连显示字一起，不留名称、不留目标） ─────
/** hide(目标) = true 的 {@link …|trpg:…} 整段去掉；其余原样；没有变化交回同一个对象。 */
export function dropLinks<T>(entries: T, hide: (t: TrpgTarget) => boolean): T {
  const text = (s: string): string => (s.includes('{@link ') ? s.replace(LINK, (all, _label: string, target: string) => { const t = parseTarget(target); return t && hide(t) ? '' : all }) : s)
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return text(v)
    if (Array.isArray(v)) {
      const kept = v.filter((x) => { const slot = isObject(x) ? slotOf(x) : null, t = slot ? parseTarget(String((x as Row)[slot])) : null; return !(t && hide(t)) })
      let out: unknown[] | null = kept.length === v.length ? null : kept
      kept.forEach((x, i) => { const n = walk(x); if (n !== x) (out ??= [...kept])[i] = n })
      return out ?? v
    }
    if (isObject(v)) { let out: Row | null = null; for (const [k, x] of Object.entries(v)) { const n = walk(x); if (n !== x) (out ??= { ...v })[k] = n } return out ?? v }
    return v
  }
  return walk(entries) as T
}
