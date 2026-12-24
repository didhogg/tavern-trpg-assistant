// 一页笔记的正文，只从这里读（稿 §9.4，开发指令 §2.1）：自己写的直接给；导入的 Foundry 日志把网页文字转成同一种 5etools 正文，只是显示用，不写回存档。
//   第一次真改才把转好的那份写进 flags.entries；text.content 一个字不动，就是留着的原文。有了 flags.entries 就不再看原文，限知下也不会从原文漏出来。
//   转的次序：网页文字 → 编辑器文档的块（note-doc.ts 的那几种）→ docToEntries。撞记号的符号、保底写法都由那边管，这里只认标签和 Foundry 的括号。
import { MAP_FLAG } from './data'
import { splitTopLevel, type Piece } from './html-doc'
import { MAX_LIST_DEPTH, LISTS, docToEntries, emptyParagraph, fitBox, linkPill, type DocNode, type MarkName } from './note-doc'
import { pillText } from './note-pill'
import { fvttTarget, targetString, type TrpgTarget } from './note-tags'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')

export interface BodyEnv {
  /** Foundry 的 UUID → 这里的去处；没有 = null，写成 fvtt: 链接。 */
  resolve(uuid: string): TrpgTarget | null
  /** 去处现在叫什么（链接没给显示字时用）；不知道 = null。 */
  nameOf?(target: TrpgTarget): string | null
  /** &deg; 这类字符代号 → 字。 */
  decode(s: string): string
  /** 先让浏览器把没闭合、写乱的标签理顺（DOMParser 不执行脚本、不取图）；不给 = 按原文切。 */
  tidy?(html: string): string
  /** 规则体系自己的括号写法（&Reference[…]、[[/check …]]）→ 作者标签；没登记的 = null。 */
  system?(code: string, label: string | null): string | null
}

// ───── 字符代号、理顺标签：交给浏览器 ─────
let area: HTMLTextAreaElement | null = null
const XML: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
/** 浏览器里用 textarea 解（全部代号都认）；没有浏览器时只解数字写法和 XML 规定的五个。 */
export function decodeHtml(s: string): string {
  if (!s.includes('&')) return s
  if (typeof document !== 'undefined') { area ??= document.createElement('textarea'); area.innerHTML = s.replace(/</g, '&lt;'); return area.value }
  return s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi, (_, hex?: string, dec?: string, name?: string) => (name ? XML[name.toLowerCase()]! : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec))))
}
export function tidyHtml(html: string): string {
  return typeof DOMParser === 'undefined' ? html : new DOMParser().parseFromString(html, 'text/html').body.innerHTML
}

// ───── 去处：UUID 按页编号在全部日志里找 ─────
let last: { sign: string; more: Partial<BodyEnv>; env: BodyEnv } | null = null
const NONE: Partial<BodyEnv> = {}
/** 现在这个规则体系认哪些括号写法（开战役时由外面设好）。换了就全部重转。 */
let codes: BodyEnv['system'] | null = null
export function setSystemCodes(f: BodyEnv['system'] | null): void { if (codes === f) return; codes = f; last = null; cache.clear() }
/** 由地图块算出来。日志、页、地图的编号和名字没变就是同一个（引用相等）：改正文不会让别的页重算。 */
export function bodyEnvOf(block: { journal?: unknown; scenes?: unknown }, more: Partial<BodyEnv> = NONE): BodyEnv {
  const pages = new Map<string, { note: string; name: string }>(), notes = new Map<string, string>(), scenes = new Map<string, string>()
  for (const j of Array.isArray(block.journal) ? block.journal : []) {
    if (!isObject(j) || !str(j._id)) continue
    notes.set(str(j._id), str(j.name))
    for (const p of Array.isArray(j.pages) ? j.pages : []) if (isObject(p) && str(p._id)) pages.set(str(p._id), { note: str(j._id), name: str(p.name) })
  }
  for (const s of Array.isArray(block.scenes) ? block.scenes : []) if (isObject(s) && str(s._id)) scenes.set(str(s._id), str(s.name))
  const sign = JSON.stringify([[...pages].map(([id, p]) => [id, p.note, p.name]), [...notes], [...scenes]])
  if (last?.sign === sign && last.more === more) return last.env
  const env: BodyEnv = {
    decode: decodeHtml, tidy: tidyHtml,
    resolve(uuid) {
      const parts = uuid.split('#')[0]!.split('.').filter(Boolean), last = parts.at(-1) ?? ''
      const page = pages.get(last)
      if (page) return { kind: 'note', note: page.note, page: last }
      if (uuid.startsWith('Compendium.')) return more.resolve?.(uuid) ?? null
      if (notes.has(last) && (parts.length === 1 || parts.at(-2) === 'JournalEntry')) return { kind: 'note', note: last }
      if (scenes.has(last) && parts.at(-2) === 'Scene') return { kind: 'scene', scene: last }
      return more.resolve?.(uuid) ?? null
    },
    nameOf: (t) => (t.kind === 'note' ? (t.page ? pages.get(t.page)?.name : notes.get(t.note)) ?? null : t.kind === 'scene' ? scenes.get(t.scene) ?? null : more.nameOf?.(t) ?? null),
    ...(more.system ?? codes ? { system: (more.system ?? codes)! } : {}),
  }
  last = { sign, more, env }
  return env
}

// ───── 行内 ─────
const WRAP = /^(div|article|aside|header|footer|main|section|figure|details|center|nav|form|fieldset|address|hgroup|search)$/
const BLOCK = /^(p|h[1-6]|ul|ol|menu|table|img|blockquote|hr|pre|dl|iframe|video|audio|object|embed|canvas|svg)$/
/** 只有这几种真转不过来（放视频、嵌网页）：原文放进保底块。 */
const MEDIA = /^(iframe|video|audio|object|embed|canvas|svg)$/
const SKIP = /^(script|style|template|noscript|link|meta|title|head)$/
const MARK: Record<string, MarkName> = { b: 'bold', strong: 'bold', i: 'italic', em: 'italic', cite: 'italic', dfn: 'italic', u: 'underline', ins: 'underline', s: 'strike', strike: 'strike', del: 'strike' }
const ORDER: readonly MarkName[] = ['secret', 'bold', 'italic', 'underline', 'strike']
const ATTR = /([a-zA-Z_:][-\w:.]*)\s*(?:=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g
/** Foundry 正文里的括号写法：@UUID[…]{字}、@Actor[…]{字}、@Embed[…]、&Reference[…]、[[/r 2d6]]{字}。 */
const CODE = /([@&])([A-Z][A-Za-z]*)\[([^\]]+)\](?:\{([^}]*)\})?|\[\[(\/[a-zA-Z]+\s)?([\s\S]*?)(\]{2,3})(?:\{([^}]+)\})?/g
/** 掷骰的命令：明掷、暗掷、自己看、玩家掷，都是普通的骰式。 */
const ROLL = /^\/(r|roll|publicroll|pr|gmr|gmroll|broll|blindroll|br|selfroll|sr)$/
/** 没给显示字、又不知道叫什么的东西，写它是 Foundry 里的哪一种（译名照 Foundry 官方中文 DOCUMENT.*）。 */
const KIND: Record<string, string> = { Actor: '角色', Item: '物品', JournalEntry: '日志条目', JournalEntryPage: '日志页', Macro: '宏', RollTable: '随机表', Scene: '场景', Playlist: '播放列表', Cards: '卡牌' }

class Reader {
  constructor(private readonly env: BodyEnv) {}
  private attrs(p: Piece): Record<string, string> {
    const out: Record<string, string> = {}
    for (const m of (p.attrs ?? '').matchAll(ATTR)) out[m[1]!.toLowerCase()] ??= this.env.decode(m[3] ?? m[4] ?? m[5] ?? '')
    return out
  }
  private mark(n: DocNode, marks: readonly MarkName[]): DocNode { const l = ORDER.filter((k) => marks.includes(k)); return l.length ? { ...n, marks: l.map((type) => ({ type })) } : n }
  private link(uuid: string, label: string | null, source: string): DocNode {
    const t = this.env.resolve(uuid)
    if (t) return linkPill(label || this.env.nameOf?.(t) || '链接', targetString(t))
    // 有的系统拿名字当编号（…conditions.Item.Unconscious）：最后那一段不是随机编号，就是它的名字。存的是原写法，导出时照样没有显示字
    const parts = uuid.split('#')[0]!.split('.').filter(Boolean), at = parts.map((x) => !!KIND[x]).lastIndexOf(true), own = parts.slice(at >= 0 ? at + 1 : parts[0] === 'Compendium' ? 3 : -1).join('.').trim()
    return linkPill(label || (own && !/^[A-Za-z0-9]{16}$/.test(own) ? own : `Foundry 的${at >= 0 ? KIND[parts[at]!] : '内容'}`), fvttTarget(source))
  }
  private code(m: RegExpMatchArray): DocNode {
    const source = m[0]
    if (m[2]) {
      const target = m[3]!.trim(), label = m[4]?.trim() || null
      if (m[1] === '@' && m[2] === 'UUID') return this.link(target, label, source)
      if (m[1] === '@' && m[2] === 'Embed') return { type: 'embed', attrs: { uuid: target.split(/\s+/)[0]!, label, source } }
      if (m[1] === '@' && KIND[m[2]]) return this.link(`${m[2]}.${target}`, label, source)
      if (m[1] === '@' && m[2] === 'Compendium') return this.link(`Compendium.${target}`, label, source)
      const own = this.env.system?.(source, label)
      return own ? { type: 'pill', attrs: { raw: own, text: null } } : linkPill(label || target, fvttTarget(source))
    }
    const command = m[5]?.trim() ?? '', label = m[8]?.trim() || null, formula = `${m[6]!}${m[7] === ']]]' ? ']' : ''}`.trim()
    if (command ? ROLL.test(command) : !/^[a-z]+\s/i.test(formula)) { // [[lookup @name]]、[[language …]] 不是骰子
      const [dice, flavor] = formula.split('#').map((x) => x.trim()), text = label || flavor || null
      if (dice && !/[|{}]/.test(dice)) return { type: 'pill', attrs: { raw: `{@dice ${dice}${text ? `|${text.replace(/[|{}]/g, ' ')}` : ''}}`, text: null } }
    }
    const own = this.env.system?.(source, label)
    return own ? { type: 'pill', attrs: { raw: own, text: null } } : linkPill(label || `${command} ${formula}`.trim(), fvttTarget(source))
  }
  private words(s: string, marks: readonly MarkName[]): DocNode[] {
    const out: DocNode[] = [], text = (t: string): void => { if (t) out.push(this.mark({ type: 'text', text: t }, marks)) }
    let at = 0
    for (const m of s.matchAll(CODE)) { text(s.slice(at, m.index)); out.push(this.mark(this.code(m), marks)); at = m.index + m[0].length }
    text(s.slice(at))
    return out
  }
  /** 行内网页文字 → 行内节点；图片、嵌进来的文档先夹在里面，由段落拆开。 */
  inline(html: string, marks: readonly MarkName[] = []): DocNode[] {
    return splitTopLevel(html).flatMap((p): DocNode[] => {
      const text = (s: string): DocNode[] => this.words(this.env.decode(s).replace(/[ \t\r\n\f]+/g, ' '), marks)
      if (p.kind === 'text') return text(p.html)
      if (p.kind === 'raw') return /^\s*<(?:!--|\/)/.test(p.html) ? text(/^\s+/.exec(p.html)?.[0] ?? '') : [...text(/^\s+/.exec(p.html)?.[0] ?? ''), ...this.inline(p.html.trimStart().replace(/^<[^>]*>/, ''), marks)]
      const lead = text(/^\s+/.exec(p.html)?.[0] ?? ''), name = p.name!, inner = p.inner ?? ''
      if (SKIP.test(name)) return lead
      if (name === 'br') return [...lead, this.mark({ type: 'hardBreak' }, marks)]
      if (name === 'img') return [...lead, ...this.image(p, null)]
      if (MEDIA.test(name)) return [...lead, this.raw(p.html)]
      if (name === 'a') return [...lead, ...this.anchor(p, inner, marks)]
      const mark = MARK[name]
      return [...lead, ...this.inline(inner, mark && !marks.includes(mark) ? [...marks, mark] : marks)]
    })
  }
  private anchor(p: Piece, inner: string, marks: readonly MarkName[]): DocNode[] {
    const a = this.attrs(p), kids = this.inline(inner, marks), label = kids.map((n) => n.text ?? '').join('').trim()
    if (kids.some((n) => n.type !== 'text' && n.type !== 'hardBreak')) return kids // 图片、药丸外面的链接：里面的东西要紧
    if (a['data-uuid']) return [this.mark(this.link(a['data-uuid'], label || null, `@UUID[${a['data-uuid']}]${label ? `{${label}}` : ''}`), marks)]
    if (a['data-formula'] && !/[|{}]/.test(a['data-formula'])) return [this.mark({ type: 'pill', attrs: { raw: `{@dice ${a['data-formula']}${label && label !== a['data-formula'] ? `|${label.replace(/[|{}]/g, ' ')}` : ''}}`, text: null } }, marks)]
    const href = a.href ?? ''
    // 竖线、花括号在网址里本来就该编码
    if (/^https?:\/\//i.test(href)) return [this.mark(linkPill(label || href, href.replace(/[{}|]/g, encodeURIComponent)), marks)]
    return kids
  }
  private image(p: Piece, title: string | null): DocNode[] {
    const a = this.attrs(p), src = a.src || a['data-src'] || ''
    return src ? [{ type: 'image', attrs: { data: { type: 'image', href: { type: 'external', url: src }, ...(title ? { title } : {}) } } }] : []
  }
  private raw(html: string): DocNode {
    return { type: 'raw', attrs: { data: { type: 'trpgHtml', html: html.trim(), ...(SECRET.test(html) ? { secret: true } : {}) } } }
  }

  // ───── 块 ─────
  /** 一行行内节点 → 段落；夹着的图片、嵌进来的文档各自成块，字不断。 */
  private lines(nodes: readonly DocNode[]): DocNode[] {
    const out: DocNode[] = []
    let run: DocNode[] = []
    const flush = (): void => { const l = squeeze(run); if (l.length) out.push({ type: 'paragraph', content: l }); run = [] }
    const alone = squeeze(nodes).length === 1
    for (const n of nodes) {
      if (n.type === 'embed') { if (alone) { flush(); out.push(this.embed(n)) } else run.push(this.link(String(n.attrs!.uuid), n.attrs!.label as string | null, String(n.attrs!.source))) }
      else if (n.type === 'image' || n.type === 'raw') { flush(); out.push(n) }
      else run.push(n)
    }
    flush()
    return out
  }
  /** 嵌进来的别的文档：一起导进来的放成整张；别的当链接。 */
  private embed(n: DocNode): DocNode {
    const uuid = String(n.attrs!.uuid), label = n.attrs!.label as string | null, t = this.env.resolve(uuid)
    if (!t || t.kind === 'entry') return { type: 'paragraph', content: [this.link(uuid, label, String(n.attrs!.source))] }
    return { type: 'card', attrs: { data: { type: 'trpgCard', ref: targetString(t), name: label || this.env.nameOf?.(t) || '', view: 'full' } } }
  }
  /** 只能放一行字的地方（格子、标题、列表的一项）：块拆成一行行，用换行隔开；标题当粗体，图片另外交出来。 */
  private oneLine(html: string, marks: readonly MarkName[] = [], depth = 0): { line: DocNode[]; blocks: DocNode[] } {
    const line: DocNode[] = [], blocks: DocNode[] = []
    const add = (l: readonly DocNode[]): void => { if (!l.length) return; if (line.length) line.push({ type: 'hardBreak' }); line.push(...l) }
    for (const b of this.blocks(html, marks, depth)) {
      if (b.type === 'paragraph') add(b.content ?? [])
      else if (b.type === 'heading') add((b.content ?? []).map((n) => this.mark(n, [...ORDER.filter((k) => n.marks?.some((m) => m.type === k)), 'bold'])))
      else blocks.push(b)
    }
    return { line, blocks }
  }
  private list(p: Piece, depth: number): DocNode[] {
    const type = p.name === 'ol' ? 'orderedList' : 'bulletList', start = Number(this.attrs(p).start), out: DocNode[] = []
    let items: DocNode[] = []
    const flush = (): void => { if (items.length) out.push({ type, ...(type === 'orderedList' && !out.length && start > 1 ? { attrs: { start } } : {}), content: items }); items = [] }
    /** 再往里套：第 5 层以下并到第 5 层。 */
    const nest = (kids: readonly DocNode[]): void => { for (const k of kids) { if (depth >= MAX_LIST_DEPTH || !items.length) items.push(...(k.content ?? []).map((x) => ({ ...x, type: 'listItem' }))); else items.at(-1)!.content!.push(k) } }
    for (const li of splitTopLevel(p.inner ?? '')) {
      if (li.kind === 'el' && (li.name === 'ul' || li.name === 'ol' || li.name === 'menu')) { nest(this.list(li, depth + 1)); continue }
      if (li.kind === 'raw' && !li.html.replace(/<[^>]*>/g, '').trim()) continue
      const { line, blocks } = this.oneLine(li.kind === 'el' && li.name === 'li' ? li.inner ?? '' : li.html, [], depth)
      if (!line.length && !blocks.length) continue
      if (line.length || !blocks.every((b) => LISTS.has(b.type))) items.push({ type: 'listItem', content: [line.length ? { type: 'paragraph', content: line } : emptyParagraph()] })
      for (const b of blocks) { if (LISTS.has(b.type)) nest([b]); else { flush(); out.push(b) } } // 表格、图片、秘密段放不进一项里：跟在后面，列表接着往下
    }
    flush()
    return out
  }
  /** 合并的格子拆开：字留在左上那一格，其余空着，每一行的格数一样。 */
  private table(p: Piece): DocNode[] {
    const rows: Array<Array<{ head: boolean; line: DocNode[] } | undefined>> = [], after: DocNode[] = []
    let caption = ''
    const heads: boolean[] = []
    let y = -1
    const line = (tr: Piece, inHead: boolean): void => {
      const row = (rows[++y] ??= [])
      let x = 0
      for (const c of splitTopLevel(tr.inner ?? '')) {
        if (c.kind !== 'el' || (c.name !== 'td' && c.name !== 'th')) continue
        while (row[x]) x++
        const a = this.attrs(c), got = this.oneLine(c.inner ?? '')
        const w = Math.min(100, Math.max(1, Number(a.colspan) || 1)), h = Math.min(1000, Math.max(1, Number(a.rowspan) || 1))
        for (const b of got.blocks) { if (LISTS.has(b.type)) { const flat = listLines(b); if (flat.length) got.line.push(...(got.line.length ? [{ type: 'hardBreak' }] : []), ...flat) } else after.push(b) }
        for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) (rows[y + dy] ??= [])[x + dx] = { head: c.name === 'th', line: dy || dx ? [] : got.line }
        x += w
      }
      heads[y] = inHead || (row.length > 0 && row.every((c) => c?.head))
    }
    const walk = (html: string, inHead: boolean): void => {
      for (const q of splitTopLevel(html)) {
        if (q.kind !== 'el') continue
        if (q.name === 'caption') caption = plain(this.oneLine(q.inner ?? '').line)
        else if (q.name === 'tr') line(q, inHead)
        else if (q.name === 'thead' || q.name === 'tbody' || q.name === 'tfoot') walk(q.inner ?? '', q.name === 'thead')
      }
    }
    walk(p.inner ?? '', false)
    const lines = rows.filter((r) => r?.length), width = Math.max(0, ...lines.map((r) => r.length))
    if (!width) return caption ? [{ type: 'paragraph', content: [{ type: 'text', text: caption }] }] : after
    const content = lines.map((r, y) => ({ type: 'tableRow', content: Array.from({ length: width }, (_, x) => ({ type: y === 0 && heads[0] ? 'tableHeader' : 'tableCell', attrs: { colStyle: null }, content: [r[x]?.line.length ? { type: 'paragraph', content: r[x]!.line } : emptyParagraph()] })) }))
    return [{ type: 'table', attrs: { caption: caption || null, meta: null }, content }, ...after]
  }
  /** depth = 已经在第几层列表里。 */
  blocks(html: string, marks: readonly MarkName[] = [], depth = 0): DocNode[] {
    const out: DocNode[] = []
    let run = ''
    const flush = (): void => { if (run) out.push(...this.lines(this.inline(run, marks))); run = '' }
    for (const p of splitTopLevel(html)) {
      const name = p.name ?? ''
      if (p.kind === 'raw' && !/^\s*<(?:!--|\/)/.test(p.html)) { flush(); out.push(...this.blocks(p.html.trimStart().replace(/^<[^>]*>/, ''), marks, depth)); continue } // 没闭合：剩下的照样往下认
      if (p.kind !== 'el' || (!BLOCK.test(name) && !WRAP.test(name))) { if (p.kind !== 'raw') run += p.html; continue }
      if (name === 'img' && run.trim()) { run += p.html; continue }
      flush()
      const inner = p.inner ?? ''
      if (/^h[1-6]$/.test(name)) { const { line, blocks } = this.oneLine(inner, marks); if (line.length) out.push({ type: 'heading', attrs: { level: name === 'h1' ? 1 : 2, depth: null, meta: null }, content: line }); out.push(...blocks) }
      else if (name === 'p') out.push(...(/<(p|div|ul|ol|table|blockquote|section|h[1-6])\b/i.test(inner) ? this.blocks(inner, marks, depth) : this.lines(this.inline(inner, marks))))
      else if (name === 'hr') out.push({ type: 'horizontalRule' })
      else if (name === 'img') out.push(...this.image(p, null))
      else if (name === 'ul' || name === 'ol' || name === 'menu') out.push(...this.list(p, depth + 1))
      else if (name === 'table') out.push(...this.table(p))
      else if (name === 'pre') out.push(...this.lines(this.env.decode(inner.replace(/<[^>]*>/g, '')).replace(/^\n|\n$/g, '').split('\n').flatMap((t, i) => [...(i ? [{ type: 'hardBreak' }] : []), ...this.words(t, marks)])))
      else if (name === 'dl') for (const d of splitTopLevel(inner)) out.push(...(d.name === 'dt' ? this.lines(this.inline(d.inner ?? '', [...marks, 'bold'])) : d.name === 'dd' ? this.blocks(d.inner ?? '', marks) : []))
      else if (MEDIA.test(name)) out.push(this.raw(p.html))
      else if (name === 'blockquote') { const kids = fitBox(this.blocks(inner, marks)); if (kids.length) out.push({ type: 'quote', attrs: { kind: 'quote', by: null, meta: null }, content: kids }) }
      else if (name === 'figure') out.push(...this.figure(inner, marks))
      else if (name === 'details') for (const d of splitTopLevel(inner)) out.push(...(d.name === 'summary' ? this.lines(this.inline(d.inner ?? '', [...marks, 'bold'])) : this.blocks(d.html, marks)))
      else if (SECRET_CLASS.test(this.attrs(p).class ?? '')) { const kids = this.blocks(inner, marks).flatMap((b) => (b.type === 'secretBlock' ? b.content ?? [] : [b])); if (kids.length) out.push({ type: 'secretBlock', content: kids }) }
      else out.push(...this.blocks(inner, marks, depth))
    }
    flush()
    return out
  }
  /** 一张图带说明：说明放在图下面；别的摆法拆开放。 */
  private figure(inner: string, marks: readonly MarkName[]): DocNode[] {
    const ps = splitTopLevel(inner), cap = ps.find((x) => x.name === 'figcaption'), others = this.blocks(ps.filter((x) => x !== cap).map((x) => x.html).join(''), marks)
    const words = cap ? this.inline(cap.inner ?? '', marks) : [], text = plain(words)
    if (text && others.length === 1 && others[0]!.type === 'image' && words.every((n) => n.type === 'text')) { const data = others[0]!.attrs!.data as Row; return [{ type: 'image', attrs: { data: { ...data, title: text } } }] }
    return [...others, ...this.lines(words)]
  }
}
const SECRET_CLASS = /(?:^|\s)secret(?:\s|$)/, SECRET = /<section\b[^>]*\bclass\s*=\s*["'][^"']*\bsecret\b/i
const plain = (l: readonly DocNode[]): string => l.map((n) => (n.type === 'hardBreak' ? ' ' : n.type === 'pill' ? pillText(String(n.attrs?.raw), n.attrs?.text as string | null) : n.text ?? '')).join('').trim()
/** 格子里的列表：一项一行，前面加个点（格子里只放得下字和药丸）。 */
function listLines(list: DocNode): DocNode[] {
  const out: DocNode[] = []
  for (const li of list.content ?? []) for (const k of li.content ?? []) { const l = LISTS.has(k.type) ? listLines(k) : [{ type: 'text', text: '• ' }, ...(k.content ?? [])]; out.push(...(out.length ? [{ type: 'hardBreak' }] : []), ...l) }
  return out
}
/** 一行字：挨着的空白并成一个，行首行尾的去掉，换行前后的也去掉。 */
function squeeze(nodes: readonly DocNode[]): DocNode[] {
  const out: DocNode[] = []
  let gap = true
  for (const n of nodes) {
    if (n.type !== 'text') { if (n.type === 'hardBreak') { const last = out.at(-1); if (last?.type === 'text') { last.text = last.text!.replace(/ +$/, ''); if (!last.text) out.pop() } } out.push(n); gap = n.type === 'hardBreak'; continue }
    const t = gap ? n.text!.replace(/^ +/, '') : n.text!
    if (!t) continue
    out.push({ ...n, text: t }); gap = t.endsWith(' ')
  }
  while (out.length) { const last = out.at(-1)!; if (last.type === 'hardBreak') { out.pop(); continue } if (last.type !== 'text') break; const t = last.text!.replace(/ +$/, ''); if (t) { last.text = t; break } out.pop() }
  while (out[0]?.type === 'hardBreak') out.shift()
  return out
}

/** 网页文字 → 5etools 正文数组。 */
export function htmlToEntries(html: string, env: BodyEnv): unknown[] {
  return docToEntries({ type: 'doc', content: new Reader(env).blocks(env.tidy ? env.tidy(html) : html) })
}

// ───── 读一页 ─────
/** 转好的按原文记着：同一段原文、里面的链接去处没变，就交回同一份（引用相等）。 */
const cache = new Map<string, { entries: unknown[]; asked: Map<string, string> }>()
const CACHE_MAX = 20000
const askKey = (env: BodyEnv, uuid: string): string => { const t = env.resolve(uuid); return t ? `${targetString(t)} ${env.nameOf?.(t) ?? ''}` : '' }
function convert(html: string, env: BodyEnv): unknown[] {
  const hit = cache.get(html)
  if (hit && [...hit.asked].every(([u, k]) => askKey(env, u) === k)) { cache.delete(html); cache.set(html, hit); return hit.entries }
  const asked = new Map<string, string>()
  const entries = htmlToEntries(html, { ...env, resolve: (u) => { asked.set(u, askKey(env, u)); return env.resolve(u) } })
  cache.delete(html); cache.set(html, { entries, asked })
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!)
  return entries
}
const flagsOf = (o: Row): Row => { const f = isObject(o.flags) ? o.flags[MAP_FLAG] : null; return isObject(f) ? f : {} }
/** 这一页的正文：自己写的直接给；导入的把网页文字转成同一种（按原文记着，不写回）；没有正文 = null。 */
export function pageEntries(page: Row, env: BodyEnv): unknown[] | null {
  const f = flagsOf(page)
  if (Array.isArray(f.entries)) return f.entries
  const html = pageHtml(page)
  return html === null ? null : convert(html, env)
}
/** 一页的网页文字：平常在 text.content；官方 dnd5e 的职业页、子职页没有这一格，字在 system.description.value。没有 = null。 */
export function pageHtml(page: Row): string | null {
  if (isObject(page.text) && typeof page.text.content === 'string' && page.text.content) return page.text.content
  const d = isObject(page.system) && isObject(page.system.description) ? page.system.description.value : null
  return typeof d === 'string' && d ? d : isObject(page.text) && typeof page.text.content === 'string' ? '' : null
}
/** 这一页还是导入来的原样（正文没在这里改过）。 */
export const isImportedPage = (page: Row): boolean => !Array.isArray(flagsOf(page).entries) && !!pageHtml(page)
