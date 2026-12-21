// FVTT 导入页的 HTML 正文 ⇄ 编辑器文档（P8-5E R2，设计 E03.4）：认得的部分（段落、标题、圆点列表、简单表格、图片、纯链接、粗斜体、secret 区）可改；
//   认不出的片段 = 灰框「原样块」（行内的叫原样片段），可以移动、可以删，不能改字；整页一块也认不出时正文就是一个灰框，前后仍可加字。
//   无损：页的原文（text.content）按顶层一块一块切开；每个认得的块记下原来的整段（orig）和当时的内容签名（sig）——存回去时，内容没变的块一字不差写回原来那一段，
//   只有真被改过的块才按规范写法重新生成；原样块永远原文写回。打开再保存、什么都没改 = 原文一字不差。
//   不依赖浏览器 DOM（自己按标签配对切顶层，测试在 node 下直接跑）。
type Row = Record<string, unknown>

export interface HtmlDocNode { type: string; attrs?: Row; content?: HtmlDocNode[]; text?: string; marks?: Array<{ type: string }> }
export interface HtmlDoc { type: 'doc'; content: HtmlDocNode[] }

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decode = (s: string): string => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e: string) => {
  if (e[0] === '#') { const n = e[1]!.toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : all }
  return ENT[e.toLowerCase()] ?? all
})
const encode = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;')
const encodeAttr = (s: string): string => encode(s).replace(/"/g, '&quot;')

// ───── 切顶层 ─────
interface Piece { html: string; kind: 'el' | 'text' | 'raw'; name?: string; attrs?: string; inner?: string }
const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/y
/** 一段 HTML 切成顶层的块：元素（带它的整段）、文字、注释 / 游离的标签（raw）。读不懂的括号 / 没配上的标签一律并进原样块，不丢字。 */
export function splitTopLevel(html: string): Piece[] {
  const out: Piece[] = []
  let i = 0
  // 块与块之间的空白（换行、缩进）并进后面那一块的整段里，原文写回时不丢；最后剩下的并进最后一块
  let gap = ''
  const push = (p: Piece): void => {
    if (p.kind === 'text' && !p.html.trim()) { gap += p.html; return }
    if (gap) { p.html = gap + p.html; gap = '' }
    out.push(p)
  }
  while (i < html.length) {
    if (html[i] !== '<') { const j = html.indexOf('<', i); const end = j < 0 ? html.length : j; push({ html: html.slice(i, end), kind: 'text' }); i = end; continue }
    if (html.startsWith('<!--', i)) { const j = html.indexOf('-->', i + 4); const end = j < 0 ? html.length : j + 3; push({ html: html.slice(i, end), kind: 'raw' }); i = end; continue }
    TAG.lastIndex = i
    const m = TAG.exec(html)
    if (!m) { push({ html: html.slice(i, i + 1), kind: 'text' }); i++; continue } // 单独一个 <：当文字
    const [all, close, nameRaw, attrs] = m as unknown as [string, string, string, string]
    const name = nameRaw.toLowerCase()
    if (close) { push({ html: all, kind: 'raw' }); i += all.length; continue } // 游离的结束标签
    if (VOID.has(name) || attrs.trim().endsWith('/')) { push({ html: all, kind: 'el', name, attrs, inner: '' }); i += all.length; continue }
    // 配对：同名标签计深度（其余标签不管，容忍写得不规范的 HTML）
    let depth = 1, k = i + all.length, endAt = -1, innerEnd = -1
    const re = new RegExp(`<(/?)${name}(?=[\\s>/])((?:"[^"]*"|'[^']*'|[^>"'])*)>`, 'gi')
    re.lastIndex = k
    for (let t = re.exec(html); t; t = re.exec(html)) {
      if (t[1]) depth--; else if (!t[2]!.trim().endsWith('/')) depth++
      if (depth === 0) { innerEnd = t.index; endAt = t.index + t[0].length; break }
    }
    if (endAt < 0) { push({ html: html.slice(i), kind: 'raw' }); i = html.length; break } // 没闭合：剩下整段原样
    push({ html: html.slice(i, endAt), kind: 'el', name, attrs, inner: html.slice(k, innerEnd) })
    i = endAt
  }
  if (gap && out.length) out[out.length - 1]!.html += gap
  return out
}

// ───── 行内 ─────
type Inl = HtmlDocNode
const hasMark = (marks: string[]): Array<{ type: string }> | undefined => (marks.length ? marks.map((type) => ({ type })) : undefined)
/** 行内 HTML → 行内节点：文字（粗 / 斜体）、纯链接（药丸）、其余元素 = 原样片段（html 原文）。 */
export function inlineOfHtml(html: string, marks: string[] = []): Inl[] {
  const out: Inl[] = []
  let i = 0
  const text = (s: string): void => { if (s) out.push({ type: 'text', text: decode(s), ...(marks.length ? { marks: hasMark(marks)! } : {}) }) }
  while (i < html.length) {
    if (html[i] !== '<') { const j = html.indexOf('<', i); const end = j < 0 ? html.length : j; text(html.slice(i, end)); i = end; continue }
    TAG.lastIndex = i
    const m = TAG.exec(html)
    if (!m || m[1]) { const end = m ? i + m[0].length : i + 1; out.push({ type: 'htmlInline', attrs: { html: html.slice(i, end) } }); i = end; continue }
    const name = m[2]!.toLowerCase(), attrs = m[3]!
    if (VOID.has(name)) { out.push({ type: 'htmlInline', attrs: { html: m[0] } }); i += m[0].length; continue }
    const re = new RegExp(`<(/?)${name}(?=[\\s>/])((?:"[^"]*"|'[^']*'|[^>"'])*)>`, 'gi')
    re.lastIndex = i + m[0].length
    let depth = 1, endAt = -1, innerEnd = -1
    for (let t = re.exec(html); t; t = re.exec(html)) { if (t[1]) depth--; else depth++; if (depth === 0) { innerEnd = t.index; endAt = t.index + t[0].length; break } }
    if (endAt < 0) { out.push({ type: 'htmlInline', attrs: { html: html.slice(i) } }); break }
    const inner = html.slice(i + m[0].length, innerEnd)
    const whole = html.slice(i, endAt)
    const bare = !attrs.trim()
    const mark = bare && (name === 'b' || name === 'strong') ? 'bold' : bare && (name === 'i' || name === 'em') ? 'italic' : null
    if (mark && !marks.includes(mark)) out.push(...inlineOfHtml(inner, [...marks, mark]))
    else if (name === 'a' && /^\s*href\s*=\s*"([^"]*)"\s*$/i.test(attrs) && !/[<{}|]/.test(inner)) {
      const href = decode(/href\s*=\s*"([^"]*)"/i.exec(attrs)![1]!)
      if (!/[{}|]/.test(href) && /^(https?:|trpg:)/i.test(href)) out.push({ type: 'tagPill', attrs: { raw: `{@link ${decode(inner)}|${href}}` } })
      else out.push({ type: 'htmlInline', attrs: { html: whole } })
    } else out.push({ type: 'htmlInline', attrs: { html: whole } })
    i = endAt
  }
  return out
}
function htmlOfInline(nodes: readonly Inl[] | undefined): string {
  let s = ''
  const open: string[] = []
  const TAGOF: Record<string, string> = { bold: 'strong', italic: 'em' }
  for (const n of nodes ?? []) {
    const want = ['bold', 'italic'].filter((x) => n.marks?.some((k) => k.type === x))
    let keep = 0
    while (keep < open.length && keep < want.length && open[keep] === want[keep]) keep++
    while (open.length > keep) s += `</${TAGOF[open.pop()!]}>`
    for (const w of want.slice(keep)) { open.push(w); s += `<${TAGOF[w]}>` }
    if (n.type === 'text') s += encode(n.text ?? '')
    else if (n.type === 'htmlInline') s += String(n.attrs?.html ?? '')
    else if (n.type === 'tagPill') {
      const m = /^\{@link ([^|}]*)\|([^}]*)\}$/.exec(String(n.attrs?.raw ?? ''))
      s += m ? `<a href="${encodeAttr(m[2]!)}">${encode(m[1]!)}</a>` : encode(String(n.attrs?.raw ?? '').replace(/^\{@\w+\s*/, '').replace(/\}$/, ''))
    }
  }
  while (open.length) s += `</${TAGOF[open.pop()!]}>`
  return s
}

// ───── 块 ─────
/** 内容签名：只看真正有意义的东西（类型、标题级别、文字和粗斜体、药丸 / 原样片段原文、图片数据、子节点），不看编辑器自己补的默认属性（表格的 colspan 等）。 */
function canon(n: HtmlDocNode): unknown {
  const a = n.attrs ?? {}
  return [n.type, n.type === 'heading' ? a.level : n.type === 'tagPill' ? a.raw : n.type === 'htmlInline' || n.type === 'htmlRaw' ? a.html : n.type === 'entryBlock' ? a.data : null, n.text ?? null, (n.marks ?? []).map((m) => m.type).sort(), (n.content ?? []).map(canon)]
}
const sigOf = (n: HtmlDocNode): string => JSON.stringify(canon(n))
const withOrig = (n: HtmlDocNode, orig: string): HtmlDocNode => { const base = { ...n, attrs: { ...(n.attrs ?? {}), orig } }; return { ...base, attrs: { ...base.attrs, sig: sigOf(base) } } }
const raw = (html: string): HtmlDocNode => ({ type: 'htmlRaw', attrs: { html } })
const paragraph = (inner: string): HtmlDocNode => { const c = inlineOfHtml(inner); return c.length ? { type: 'paragraph', content: c } : { type: 'paragraph' } }
const plainAttrs = (attrs: string | undefined): boolean => !(attrs ?? '').trim()

function cellsOf(rowHtml: string): Array<{ head: boolean; inner: string }> | null {
  const cells: Array<{ head: boolean; inner: string }> = []
  for (const c of splitTopLevel(rowHtml)) {
    if (c.kind !== 'el' || (c.name !== 'td' && c.name !== 'th') || !plainAttrs(c.attrs) || /<(p|ul|ol|div|table|h\d)\b/i.test(c.inner ?? '')) return null
    cells.push({ head: c.name === 'th', inner: c.inner ?? '' })
  }
  return cells.length ? cells : null
}
function tableOf(inner: string): HtmlDocNode | null {
  const rows: Array<Array<{ head: boolean; inner: string }>> = []
  const walk = (html: string): boolean => {
    for (const p of splitTopLevel(html)) {
      if (p.kind !== 'el' || !plainAttrs(p.attrs)) return false
      if (p.name === 'thead' || p.name === 'tbody') { if (!walk(p.inner ?? '')) return false; continue }
      if (p.name !== 'tr') return false
      const c = cellsOf(p.inner ?? '')
      if (!c) return false
      rows.push(c)
    }
    return true
  }
  if (!walk(inner) || !rows.length || rows.some((r) => r.length !== rows[0]!.length)) return null
  return { type: 'table', attrs: { meta: {} }, content: rows.map((r) => ({ type: 'tableRow', content: r.map((c) => ({ type: c.head ? 'tableHeader' : 'tableCell', content: [paragraph(c.inner)] })) })) }
}
const imageOnly = (inner: string): { src: string; alt: string } | null => {
  const ps = splitTopLevel(inner)
  if (ps.length !== 1 || ps[0]!.kind !== 'el' || ps[0]!.name !== 'img') return null
  const a = ps[0]!.attrs ?? ''
  const src = /\ssrc\s*=\s*"([^"]*)"/i.exec(` ${a}`)?.[1]
  const alt = /\salt\s*=\s*"([^"]*)"/i.exec(` ${a}`)?.[1] ?? ''
  const extra = a.replace(/\s(src|alt)\s*=\s*"[^"]*"/gi, '').replace(/\/\s*$/, '').trim()
  return src && !extra ? { src: decode(src), alt: decode(alt) } : null
}
const imageNode = (src: string, alt: string): HtmlDocNode => ({ type: 'entryBlock', attrs: { data: { type: 'image', href: { type: 'external', url: src }, ...(alt ? { title: alt } : {}) } } })

function blockOf(p: Piece): HtmlDocNode {
  if (p.kind === 'raw') return raw(p.html)
  if (p.kind === 'text') return withOrig(paragraph(p.html.trim()), p.html)
  const name = p.name!
  const inner = p.inner ?? ''
  const plain = plainAttrs(p.attrs)
  if (name === 'p' && plain) { const img = imageOnly(inner); return withOrig(img ? imageNode(img.src, img.alt) : paragraph(inner), p.html) }
  if (name === 'img') { const img = imageOnly(p.html); return img ? withOrig(imageNode(img.src, img.alt), p.html) : raw(p.html) }
  if ((name === 'h1' || name === 'h2') && plain) return withOrig({ type: 'heading', attrs: { level: name === 'h1' ? 1 : 2 }, content: inlineOfHtml(inner) }, p.html)
  if (name === 'ul' && plain) {
    const items = splitTopLevel(inner)
    if (items.length && items.every((x) => x.kind === 'el' && x.name === 'li' && plainAttrs(x.attrs) && !/<(p|ul|ol|div|table|h\d)\b/i.test(x.inner ?? ''))) {
      return withOrig({ type: 'bulletList', content: items.map((x) => ({ type: 'listItem', content: [paragraph(x.inner ?? '')] })) }, p.html)
    }
  }
  if (name === 'table' && plain) { const t = tableOf(inner); if (t) return withOrig(t, p.html) }
  if (name === 'section' && /^\s*class\s*=\s*"secret"\s*$/i.test(p.attrs ?? '')) {
    const kids = splitTopLevel(inner).map(blockOf)
    return withOrig({ type: 'secret', content: kids.length ? kids : [{ type: 'paragraph' }] }, p.html)
  }
  if (name === 'section' && /\bsecret\b/i.test(p.attrs ?? '')) return raw(p.html) // 带 id 等别的属性的 secret 区：原样（限知过滤仍认得它）
  return raw(p.html)
}

/** 一页 HTML → 编辑器文档。空页 = 一个空段落。 */
export function htmlToDoc(html: string): HtmlDoc {
  const content = splitTopLevel(html).map(blockOf)
  return { type: 'doc', content: content.length ? content : [{ type: 'paragraph' }] }
}

function htmlOfBlock(n: HtmlDocNode): string {
  const orig = typeof n.attrs?.orig === 'string' ? n.attrs.orig : ''
  if (orig && n.attrs?.sig === sigOf(n)) return orig // 没改过：原文一字不差
  // 改过的块重新生成，但它前后的空白（换行、缩进）照原样留着
  const lead = orig ? /^\s*/.exec(orig)![0] : '', tail = orig ? /\s*$/.exec(orig)![0] : ''
  return lead + regenerate(n) + (tail === orig ? '' : tail)
}
function regenerate(n: HtmlDocNode): string {
  switch (n.type) {
    case 'htmlRaw': return String(n.attrs?.html ?? '')
    case 'paragraph': return `<p>${htmlOfInline(n.content)}</p>`
    case 'heading': return `<h${n.attrs?.level === 1 ? 1 : 2}>${htmlOfInline(n.content)}</h${n.attrs?.level === 1 ? 1 : 2}>`
    case 'bulletList': return `<ul>${(n.content ?? []).map((li) => `<li>${htmlOfInline(li.content?.[0]?.content)}</li>`).join('')}</ul>`
    case 'table': return `<table><tbody>${(n.content ?? []).map((r) => `<tr>${(r.content ?? []).map((c) => { const t = c.type === 'tableHeader' ? 'th' : 'td'; return `<${t}>${htmlOfInline(c.content?.[0]?.content)}</${t}>` }).join('')}</tr>`).join('')}</tbody></table>`
    case 'secret': return `<section class="secret">${(n.content ?? []).map(htmlOfBlock).join('')}</section>`
    case 'entryBlock': { const d = n.attrs?.data as Row | undefined; const href = d && typeof d.href === 'object' && d.href ? (d.href as Row).url : ''; return `<p><img src="${encodeAttr(String(href ?? ''))}" alt="${encodeAttr(String(d?.title ?? ''))}"></p>` }
    default: return ''
  }
}
/** 编辑器文档 → 一页 HTML。 */
export function docToHtml(doc: HtmlDoc): string { return doc.content.map(htmlOfBlock).join('') }
/** 这一页里认不出、只能原样带着的块 / 片段有几处（编辑条上提示用）。 */
export function rawCount(html: string): number {
  const walk = (n: HtmlDocNode): number => (n.type === 'htmlRaw' || n.type === 'htmlInline' ? 1 : (n.content ?? []).reduce((s, x) => s + walk(x), 0))
  return htmlToDoc(html).content.reduce((s, n) => s + walk(n), 0)
}
