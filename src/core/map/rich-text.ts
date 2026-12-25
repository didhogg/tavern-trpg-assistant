// 原件里写的字 → 插件的正文（P8-rendering 支线 2 返工，指令 §2）。只看写法，不看哪个网站。
//   排版五种：分段换行、「- 」「* 」列点、**粗** *斜*、wiki 的 '''粗''' ''斜''、网页写法（走 note-body.ts htmlToEntries）。
//   链接六种：记录带着的链接清单（网址＋标题）、[字](网址)、<a href>、[[词条]] / [[词条|字]]、[网址 字]、光写着的网址。
//   指向同一张图里的地点 → 图上的链接；别的完整网址 → 网页链接；对不上又没写网址的词条只留字，不编网址。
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
}
type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const WEB = /^https?:\/\/[^\s<>"]+$/i

/** 格名本身就说是链接的：里面写的不是网址就是页面名。 */
const LINKING = /^(link|article|page|wiki|wiki_?page|link_?page)$/i
const PAGE = (s: string): boolean => !!s.trim() && !/[/\\]|^\d+$|\.(?:png|jpe?g|webp|gif|svg)$/i.test(s.trim())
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
  for (const [k, v] of Object.entries(record)) {
    if (k.startsWith('_') || skip.has(k)) continue
    if (v && typeof v === 'object') walk(v, 0, k)
    else if (typeof v === 'string' && LINKING.test(k)) { if (WEB.test(v.trim())) add(v.trim(), v.trim()); else if (PAGE(v)) add(v.trim().replace(/_/g, ' '), '', v.trim()) }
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
/** 一段文字里的几种链接写法 → 网页链接标记；已经写成 <a> 的不在这里动。 */
function links(s: string, m: Marks): string {
  const safe = (t: string): string => (m.html ? t : escape(t))
  return s
    .replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, term: string, label: string | undefined) => m.anchor(safe((label ?? '').trim() || term.trim().replace(/_/g, ' ')), null, term.trim()))
    .replace(/\[([^\]]+)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/gi, (_, label: string, url: string) => m.anchor(safe(label), url, null))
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
    const target = place ? `trpg:feature/${place.split('/').map(encodeURIComponent).join('/')}` : url && WEB.test(url) ? url.replace(/[{}|]/g, encodeURIComponent) : null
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
  source = source.replace(/<a\b[\s\S]*?<\/a>|<[^>]*>|\[\[[^\]]*\]\]|\[[^\]]*\]\([^)]*\)|\[https?:\/\/[^\]]*\]|https?:\/\/[^\s<>"]+/gi, hold)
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
      const to = place ? `trpg:feature/${place.split('/').map(encodeURIComponent).join('/')}` : l.url.replace(/[{}|]/g, encodeURIComponent)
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
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]*\)/gi, '$1')
    .replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/gi, '$1')
    .replace(/\*\*|'''|''/g, ''))
}
