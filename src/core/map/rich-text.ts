// 原件里写的字 → 插件的正文（P8-rendering 支线 2 返工，指令 §2）。只看写法，不看哪个网站。
//   排版五种：分段换行、「- 」「* 」列点、**粗** *斜*、wiki 的 '''粗''' ''斜''、网页写法（走 note-body.ts htmlToEntries）。
//   链接六种：记录带着的链接清单（网址＋标题）、[字](网址)、<a href>、[[词条]] / [[词条|字]]、[网址 字]、光写着的网址。
//   指向同一张图里的地点 → 图上的链接；别的完整网址 → 网页链接；相对词条名在有词条根地址（wikiBase）时按 MediaWiki 规则拼网址，否则只留字，不编网址。
//   {{名字|…}} 这类模板：有参数写参数，没参数写名字。
import { decodeHtml, htmlToEntries, type BodyEnv } from './note-body'
import { docToEntries, linkPill, type DocNode } from './note-doc'

/** url = 完整网址；没有网址、只写着百科页面名的：url 空、term = 页面名（term 也空 = 说的就是自己，只显示字）。 */
export interface TextLink { title: string; url: string; term?: string }
export interface Targets {
  /** 网址指着同一张图里的哪个地点（图层/要素键）；不是 = null。 */
  place?: (url: string) => string | null
  /** 词条名指着哪个地点（同一张图里只对得上一个才算）。 */
  term?: (term: string) => string | null
  /** 可选的词条根地址（例如 https://xxx.wiki.gg/wiki/）：用于把相对词条名拼成可点外链。 */
  wikiBase?: string
}
type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const WEB = /^https?:\/\/[^\s<>"]+$/i

/** 规范化用户粘贴或原件顶层里的百科根地址（贴任意一页都能自动截出 /wiki/ 前缀）。不合法 = null。 */
export function normalizeWikiBase(raw: string): string | null {
  let s = raw.trim()
  if (!s) return null
  if (!/^https?:\/\//i.test(s)) {
    if (/^[a-z0-9.-]+\.[a-z]{2,}(?:\/|$)/i.test(s)) s = `https://${s}`
    else return null
  }
  let u: URL
  try { u = new URL(s) } catch { return null }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
  const p = u.pathname, low = p.toLowerCase(), at = low.indexOf('/wiki/')
  if (at >= 0) return `${u.origin}${p.slice(0, at + 6)}`
  if (low.endsWith('/wiki')) return `${u.origin}${p}/`
  if (p === '/' || p.endsWith('/')) return `${u.origin}${p}`
  return `${u.origin}${p.slice(0, p.lastIndexOf('/') + 1)}`
}

/** 从原件顶层元数据里自动嗅探 /wiki/ 根地址（通用匹配，不认网站名）。 */
export function detectWikiBase(root: unknown): string | null {
  const seen = new Set<unknown>()
  const walk = (v: unknown, depth: number): string | null => {
    if (depth > 2 || !v) return null
    if (typeof v === 'string') {
      const m = /https?:\/\/[^\s<>"'\])]+\/wiki\/[^\s<>"'\])]*/i.exec(v)
      return m ? normalizeWikiBase(m[0]!) : null
    }
    if (typeof v !== 'object' || seen.has(v)) return null
    seen.add(v)
    if (Array.isArray(v)) { for (const x of v.slice(0, 20)) { const hit = walk(x, depth + 1); if (hit) return hit } return null }
    for (const x of Object.values(v as Row)) { const hit = walk(x, depth + 1); if (hit) return hit }
    return null
  }
  return walk(root, 0)
}

/** 按 MediaWiki 通用规则拼接相对词条网址：空格换下划线，保留子路径斜杠 `/` 和 `#锚点`。 */
export function resolveWikiUrl(base: string, page: string): string {
  const clean = page.trim().replace(/^\/+/, '')
  const hash = clean.indexOf('#')
  const pathPart = hash >= 0 ? clean.slice(0, hash) : clean
  const fragPart = hash >= 0 ? clean.slice(hash + 1).trim() : ''
  const encodedPath = pathPart.split('/').map((seg) => encodeURIComponent(seg.trim().replace(/\s+/g, '_'))).join('/')
  const suffix = fragPart ? `#${encodeURIComponent(fragPart.replace(/\s+/g, '_'))}` : ''
  return `${base.endsWith('/') ? base : `${base}/`}${encodedPath}${suffix}`
}

/** 格名本身就说是链接的：里面写的不是网址就是页面名。 */
const LINKING = /^(link|article|page|wiki|wiki_?page|link_?page)$/i
/** 允许带子路径斜杠 `/` 的百科页面名（如 Baldur's Gate/The Wide），排除协议头、反斜杠、纯数字与常见图片文件名。 */
const PAGE = (s: string): boolean => {
  const t = s.trim()
  return !!t && !/^https?:/i.test(t) && !/\\|^\/|\/$|^\d+$|\.(?:png|jpe?g|webp|gif|svg)$/i.test(t)
}
/** 记录里带着的链接清单：一个对象里有网址，又有标题；或者链接格里写着页面名。说明列自己里写的链接不在这里（正文那边认）。 */
export function linkListsIn(record: Row, skip: ReadonlySet<string> = new Set()): TextLink[] {
  const out = new Map<string, TextLink>()
  const add = (title: string, url: string, term?: string): void => { out.set(`${title}\n${url}\n${term ?? ''}`, { title, url, ...(term !== undefined ? { term } : {}) }) }
  const walk = (v: unknown, depth: number, key: string): void => {
    if (depth > 4) return
    if (Array.isArray(v)) { for (const x of v) walk(x, depth + 1, key); return }
    if (!isObject(v)) return
    const to = [v.url, v.href, v.link].filter((x): x is string => typeof x === 'string'), url = to.find((x) => WEB.test(x.trim())), title = [v.title, v.label, v.name, v.text].find((x): x is string => typeof x === 'string' && !!x.trim())
    if (url && title) add(title.trim(), url.trim())
    else if (!url && LINKING.test(key) && to[0] && PAGE(to[0])) add((title ?? to[0].replace(/_/g, ' ')).trim(), '', to[0].trim())
    for (const [k, x] of Object.entries(v)) if (x && typeof x === 'object') walk(x, depth + 1, k)
  }
  const pageOverride = typeof record._page === 'string' && PAGE(record._page) ? record._page.trim() : null
  for (const [k, v] of Object.entries(record)) {
    if (k.startsWith('_') || skip.has(k)) continue
    if (v && typeof v === 'object') walk(v, 0, k)
    else if (typeof v === 'string' && LINKING.test(k)) {
      if (WEB.test(v.trim())) add(v.trim(), v.trim())
      else if (PAGE(v)) add(v.trim().replace(/_/g, ' '), '', k === 'link' && pageOverride ? pageOverride : v.trim())
    }
  }
  return [...out.values()]
}

const HTML = /<(?:p|br|a|b|i|u|s|em|strong|ul|ol|li|div|span|h[1-6]|table|tr|td|img|hr|blockquote|font|center|sup|sub)\b[^>]*>/i
const escape = (s: string): string => s.replace(/&(?!(?:#\d+|#x[0-9a-f]+|[a-z]+\d*);)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** 模板 {{名字|a|b}}：有参数写参数，没参数写名字。套着的从里往外拆。 */
function templates(s: string): string {
  let out = s
  for (let i = 0; i < 4 && out.includes('{{'); i++) out = out.replace(/\{\{([^{}]*)\}\}/g, (_, body: string) => { const [name, ...args] = body.split('|'); const said = args.map((a) => a.replace(/^[^=|[\]]*=/, '').trim()).filter(Boolean); return said.length ? said.join(' ') : (name ?? '').trim() })
  return out
}

interface Marks { /** 网页写法：原样是标签，只换链接。 */ html: boolean; anchor: (label: string, url: string | null, term: string | null) => string }
/** 支持链接标题内嵌一层方括号，例如 [Archived Conversation: [UNKNOWN] and X](https://...) */
const MD_LINK = /\[((?:[^[\]\n]|\[[^[\]\n]*\])+)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/gi
/** 一段文字里的几种链接写法 → 网页链接标记；已经写成 <a> 的不在这里动。 */
function links(s: string, m: Marks): string {
  const safe = (t: string): string => (m.html ? t : escape(t))
  return s
    .replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, term: string, label: string | undefined) => m.anchor(safe((label ?? '').trim() || term.trim().replace(/_/g, ' ')), null, term.trim()))
    .replace(MD_LINK, (_, label: string, url: string) => m.anchor(safe(label), url, null))
    .replace(/\[(https?:\/\/[^\s\]]+)\s+([^\]]+)\]/gi, (_, url: string, label: string) => m.anchor(safe(label), url, null))
}
/** 光写着的网址（不在标签里、也不是上面几种写法里的）。 */
const bare = (s: string, m: Marks): string => s.replace(/(<a\b[\s\S]*?<\/a>|<[^>]*>)|(https?:\/\/[^\s<>"（）【】「」《》、，。；：！？]*[^\s<>"'（）【】「」《》、，。；：！？.,;:!?)\]])/gi, (all, tag: string | undefined, url: string | undefined) => (tag ? all : m.anchor(m.html ? url! : escape(url!), url!, null)))

/** 不是网页写法的文字：分段、列点、粗斜 → 网页写法。 */
function marked(s: string, m: Marks): string {
  const inline = (t: string): string => bare(links(t, m).split(/(<a\b[\s\S]*?<\/a>)/i).map((part) => (/^<a\b/i.test(part) ? part : escape(part)
    .replace(/'''(.+?)'''/g, '<b>$1</b>').replace(/''(.+?)''/g, '<i>$1</i>')
    .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<b>$1</b>').replace(/(?<![*\w])\*(?=[^\s*])([^*\n]+?)(?<=[^\s*])\*(?![*\w])/g, '<i>$1</i>'))).join(''), m)
  const out: string[] = []
  let para: string[] = [], items: string[] = []
  const flush = (): void => {
    if (para.length) out.push(`<p>${para.join('<br>')}</p>`)
    if (items.length) out.push(`<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`)
    para = []; items = []
  }
  for (const line of s.replace(/\r\n?/g, '\n').split('\n')) {
    const item = /^\s*[-*•]\s+(.*)$/.exec(line), head = /^\s*(?:(#{1,6})\s+(.*)|(={2,6})\s*(.+?)\s*\3\s*)$/.exec(line)
    if (!line.trim()) flush()
    else if (item) { if (para.length) flush(); items.push(inline(item[1]!)) }
    else if (head) { flush(); out.push(`<h3>${inline(head[2] ?? head[4]!)}</h3>`) }
    else { if (items.length) flush(); para.push(inline(line.trim())) }
  }
  flush()
  return out.join('')
}

const PLAIN_ENV: BodyEnv = { resolve: () => null, decode: decodeHtml }
const FAKE = 'https://link.invalid/'
/** 原件里的一段字 → 正文。list = 记录带着的链接清单：标题在正文里出现就把第一处变成链接，没出现的列在正文下面，一条不丢。 */
export function textToEntries(text: string, list: readonly TextLink[] = [], targets: Targets = {}): unknown[] {
  const to: Array<string | null> = []
  const mark = (url: string | null, term: string | null): string | null => {
    const place = url ? targets.place?.(url) ?? null : term ? targets.term?.(term) ?? null : null
    const external = url && WEB.test(url) ? url : term && targets.wikiBase ? resolveWikiUrl(targets.wikiBase, term) : null
    const target = place ? `trpg:feature/${place.split('/').map(encodeURIComponent).join('/')}` : external ? external.replace(/[{}|]/g, encodeURIComponent) : null
    if (!target) return null
    to.push(target)
    return `${FAKE}${to.length - 1}`
  }
  const anchor = (label: string, url: string | null, term: string | null): string => { const href = mark(url, term); return href ? `<a href="${href}">${label}</a>` : label }
  let source = templates(text)
  const html = HTML.test(source)
  // 清单里的标题：先在原文里占住第一处（已经写成链接的地方不碰）
  const rest: TextLink[] = [], held: string[] = []
  const hold = (s: string): string => `\uE000${held.push(s) - 1}\uE000`
  source = source.replace(/<a\b[\s\S]*?<\/a>|<[^>]*>|\[\[[^\]]*\]\]|\[(?:[^[\]\n]|\[[^[\]\n]*\])+\]\([^)]*\)|\[https?:\/\/[^\]]*\]|https?:\/\/[^\s<>"]+/gi, hold)
  for (const link of [...list].sort((a, b) => b.title.length - a.title.length)) {
    const at = source.indexOf(link.title)
    if (at < 0) { rest.push(link); continue }
    const written = link.url ? `[${link.title}](${link.url.replace(/\)/g, '%29').replace(/\(/g, '%28')})` : link.term ? `[[${link.term}|${link.title}]]` : link.title
    source = source.slice(0, at) + hold(written) + source.slice(at + link.title.length)
  }
  for (let i = 0; i < 3 && source.includes('\uE000'); i++) source = source.replace(/\uE000(\d+)\uE000/g, (_, n: string) => held[Number(n)]!)
  // 网页写法里自己写的 <a href>：同样认去处
  if (html) source = source.replace(/(<a\b[^>]*?\bhref\s*=\s*)("([^"]*)"|'([^']*)')/gi, (all, head: string, _q: string, d: string | undefined, s: string | undefined) => { const url = decodeHtml(d ?? s ?? ''); if (url.startsWith(FAKE)) return all; const href = WEB.test(url) ? mark(url, null) : null; return href ? `${head}"${href}"` : all })
  const marks: Marks = { html, anchor }
  const page = html ? bare(links(source, marks), marks) : marked(source, marks)
  const entries = htmlToEntries(page, PLAIN_ENV)
  const swap = (v: unknown): unknown => {
    if (typeof v === 'string') return v.replace(/\{@link ([^|}]*)\|https:\/\/link\.invalid\/(\d+)\}/g, (_, label: string, n: string) => (linkPill(label, to[Number(n)]!).attrs!.raw as string))
    if (Array.isArray(v)) return v.map(swap)
    if (isObject(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'to' && typeof x === 'string' && x.startsWith(FAKE) ? to[Number(x.slice(FAKE.length))] : swap(x)]))
    return v
  }
  const out = swap(entries) as unknown[]
  // 清单里正文没提到的：列在下面
  if (rest.length) {
    const items = rest.map((l): DocNode => {
      const place = l.url ? targets.place?.(l.url) ?? null : l.term ? targets.term?.(l.term) ?? null : null
      const external = l.url ? l.url : l.term && targets.wikiBase ? resolveWikiUrl(targets.wikiBase, l.term) : ''
      const to = place ? `trpg:feature/${place.split('/').map(encodeURIComponent).join('/')}` : external.replace(/[{}|]/g, encodeURIComponent)
      return { type: 'listItem', content: [{ type: 'paragraph', content: [to ? linkPill(l.title, to) : { type: 'text', text: l.title }] }] }
    })
    out.push(...docToEntries({ type: 'doc', content: [{ type: 'bulletList', content: items }] }))
  }
  return out
}

/** 搜索用的纯文字：去掉记号，只留看得见的字（不做排版，快）。 */
export function plainText(text: string): string {
  return decodeHtml(templates(text)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, term: string, label: string | undefined) => label || term)
    .replace(MD_LINK, '$1')
    .replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/gi, '$1')
    .replace(/\*\*|'''|''/g, ''))
}
