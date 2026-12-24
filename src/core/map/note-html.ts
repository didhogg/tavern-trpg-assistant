// 笔记导出给 Foundry（开发指令 §2.6）：每页写一份网页文字，那边打开就能看；自己的正文照样留在 flags 里。导回来时那边没改过就用自己那份，改过就用那边的。
//   骰式写 [[/r …]]，指向同一个文件里的笔记写 @UUID，本来就是 Foundry 的链接还原成原写法，别的只留字；有秘密的整块写成 <section class="secret">。
import { sha256Hex } from '../hash'
import { MAP_FLAG } from './data'
import { entriesText } from './journal'
import { decodeHtml, tidyHtml } from './note-body'
import { hasSecret } from './note-cover'
import { entriesToDoc, pillTarget, type DocNode } from './note-doc'
import { pillText } from './note-pill'
import { readPill, rollOf } from './note-pill-edit'
import { mapLinks, parseTarget, readFvtt } from './note-tags'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const brace = (s: string): string => s.replace(/[{}\n]/g, ' ').trim()
const TAG: Record<string, string> = { bold: 'strong', italic: 'em', underline: 'u', strike: 's' }

/** 一篇正文 → 网页文字。inFile：这个文件里有哪些笔记和页（只有它们能写成链接）。 */
export function entriesToHtml(entries: readonly unknown[], inFile: ReadonlyMap<string, ReadonlySet<string>>): string {
  const uuid = (to: string): string | null => {
    const t = parseTarget(to)
    if (t?.kind !== 'note' && t?.kind !== 'heading') return null
    const pages = inFile.get(t.note)
    if (!pages) return null
    const only = pages.size === 1 ? [...pages][0]! : null, page = t.page && pages.has(t.page) ? t.page : t.page ? null : only
    return `JournalEntry.${t.note}${page ? `.JournalEntryPage.${page}` : ''}`
  }
  const pill = (n: DocNode): string => {
    const raw = String(n.attrs?.raw), text = pillText(raw, n.attrs?.text as string | null), to = pillTarget(raw)
    if (to) {
      const source = readFvtt(to), id = uuid(to)
      if (source !== null) return esc(source)
      if (/^https?:\/\//i.test(to)) return `<a href="${esc(to)}">${esc(text)}</a>`
      return id ? `@UUID[${id}]{${esc(brace(text))}}` : esc(text)
    }
    const m = readPill(raw), r = m && m.kind !== 'link' && m.kind !== 'check' ? rollOf(m) : null
    return r && !/[\]|{}]/.test(r.formula) ? `[[/r ${esc(r.formula)}]]${text === r.formula ? '' : `{${esc(brace(text))}}`}` : esc(text)
  }
  const inline = (l: readonly DocNode[] = []): string => l.map((n) => {
    const s = n.type === 'text' ? esc(n.text ?? '') : n.type === 'hardBreak' ? '<br>' : n.type === 'pill' ? pill(n) : ''
    return (n.marks ?? []).reduceRight((x, m) => (TAG[m.type] ? `<${TAG[m.type]}>${x}</${TAG[m.type]}>` : x), s)
  }).join('')
  const veiled = (n: DocNode): boolean => hasSecret(n) || n.type === 'secretInner' || !!n.content?.some(veiled)
  const blocks = (l: readonly DocNode[] = []): string => l.map(block).join('\n')
  /** 格子、列表的一项：只有一段字的不套 <p>。 */
  const calm = (n: DocNode): string => (n.content?.length === 1 && n.content[0]!.type === 'paragraph' ? inline(n.content[0]!.content) : blocks(n.content))
  const item = (n: DocNode): string => {
    const [first, ...more] = n.content ?? [], box = n.type === 'taskItem' ? (n.attrs?.checked ? '☑ ' : '☐ ') : ''
    return `<li>${box}${first?.type === 'paragraph' ? inline(first.content) : first ? block(first) : ''}${more.length ? `\n${blocks(more)}` : ''}</li>`
  }
  const card = (d: Row): string => { const name = String(d.displayName ?? d.name ?? ''), id = typeof d.ref === 'string' ? uuid(d.ref) : null; return `<p>${id ? `@${d.view === 'full' ? 'Embed' : 'UUID'}[${id}]{${esc(brace(name))}}` : esc(name)}</p>` }
  const image = (d: Row): string => {
    const h = isObject(d.href) ? d.href : {}, src = String(h.url ?? h.path ?? ''), title = typeof d.title === 'string' ? d.title : ''
    if (!src || src.startsWith('trpg-asset/')) return `<p>［图${title ? `：${esc(title)}` : ''}］</p>` // 存在本插件图片库里的，那边打不开
    const img = `<img src="${esc(src)}"${title ? ` alt="${esc(title)}"` : ''}>`
    return title ? `<figure>${img}<figcaption>${esc(title)}</figcaption></figure>` : img
  }
  const table = (n: DocNode): string => {
    const cell = (c: DocNode): string => { const t = c.type === 'tableHeader' ? 'th' : 'td', a = /text-(center|right)/.exec(String(c.attrs?.colStyle ?? ''))?.[1]; return `<${t}${a ? ` style="text-align:${a}"` : ''}>${calm(c)}</${t}>` }
    const rows = (n.content ?? []).map((r) => ({ head: r.content?.[0]?.type === 'tableHeader', html: `<tr>${(r.content ?? []).map(cell).join('')}</tr>` })), head = rows.filter((r) => r.head), body = rows.filter((r) => !r.head)
    return `<table>${n.attrs?.caption ? `<caption>${esc(String(n.attrs.caption))}</caption>` : ''}${head.length ? `<thead>${head.map((r) => r.html).join('')}</thead>` : ''}<tbody>${body.map((r) => r.html).join('')}</tbody></table>`
  }
  const plain = (n: DocNode): string => {
    switch (n.type) {
      case 'paragraph': return `<p>${inline(n.content)}</p>`
      case 'heading': { const h = `h${Math.min(6, Number(n.attrs?.depth) || Number(n.attrs?.level) || 1)}`; return `<${h}>${inline(n.content)}</${h}>` }
      case 'bulletList': case 'taskList': return `<ul>${(n.content ?? []).map(item).join('')}</ul>`
      case 'orderedList': { const s = Number(n.attrs?.start); return `<ol${s > 1 ? ` start="${s}"` : ''}>${(n.content ?? []).map(item).join('')}</ol>` }
      case 'table': return table(n)
      case 'horizontalRule': return '<hr>'
      case 'quote': return `<blockquote>${blocks(n.content)}${n.attrs?.by ? `<p>—— ${esc(entriesText(String(n.attrs.by)))}</p>` : ''}</blockquote>`
      case 'callout': return `<blockquote>${n.attrs?.name ? `<p><strong>${esc(entriesText(String(n.attrs.name)))}</strong></p>` : ''}${blocks(n.content)}</blockquote>`
      case 'image': return image((n.attrs?.data ?? {}) as Row)
      case 'card': return card((n.attrs?.data ?? {}) as Row)
      case 'raw': { const d = n.attrs?.data; return isObject(d) && d.type === 'trpgHtml' ? String(d.html) : `<p>${esc(entriesText(d)).replace(/\n/g, '<br>')}</p>` }
      default: return n.content ? blocks(n.content) : ''
    }
  }
  function block(n: DocNode): string {
    if (n.type === 'secretBlock') return `<section class="secret">${blocks(n.content)}</section>`
    return plain(n)
  }
  return entriesToDoc(entries as unknown[]).content.map((n) => (n.type !== 'secretBlock' && veiled(n) ? `<section class="secret">${plain(n)}</section>` : block(n))).join('\n')
}

/** 网页文字认不认得出是同一份：那边存一遍只会动标签的写法，不会动字。 */
const mark = (html: string): string => sha256Hex(new TextEncoder().encode(decodeHtml(tidyHtml(html)).replace(/\s+/g, ' ').trim()))
const mineOf = (p: Row): Row | null => { const f = isObject(p.flags) ? p.flags[MAP_FLAG] : null; return isObject(f) ? f : null }

/** 导出一组日志：有自己正文的页，网页文字那一格换成照它写的一份，记下是哪一份，这一格原来是什么也带着。没改过的导入页原样。 */
export function journalForFoundry(rows: readonly Row[]): Row[] {
  const inFile = new Map(rows.map((j) => [String(j._id), new Set((Array.isArray(j.pages) ? j.pages : []).filter(isObject).map((p) => String(p._id)))]))
  return rows.map((j) => ({ ...j, pages: (Array.isArray(j.pages) ? j.pages : []).map((p: unknown) => {
    const mine = isObject(p) ? mineOf(p) : null
    if (!isObject(p) || !mine || !Array.isArray(mine.entries)) return p
    const content = entriesToHtml(mine.entries, inFile)
    return { ...p, text: { ...(isObject(p.text) ? p.text : {}), content, format: 1 }, flags: { ...(p.flags as Row), [MAP_FLAG]: { ...mine, sent: { mark: mark(content), text: p.text ?? null } } } }
  }) }))
}
/** 导回来的一页：那边没动过就用自己那份，网页文字那一格也还原，和导出以前逐字相同；动过就用那边的。没有这个记号的（以前导出的）照原样。 */
export function pageFromFoundry(p: unknown): unknown {
  const mine = isObject(p) ? mineOf(p) : null
  if (!isObject(p) || !mine || !isObject(mine.sent)) return p
  const { sent, entries, ...rest } = mine, text = isObject(p.text) ? p.text : {}, same = mark(typeof text.content === 'string' ? text.content : '') === (sent as Row).mark
  if (!same) return { ...p, flags: { ...(p.flags as Row), [MAP_FLAG]: rest } }
  const back: Row = { ...p, flags: { ...(p.flags as Row), [MAP_FLAG]: { ...rest, entries } } }, was = (sent as Row).text
  if (was === null || was === undefined) delete back.text; else back.text = was
  return back
}
/** 编号撞了换新编号的几篇：同一个文件里互相指的链接跟着改。 */
export function followIds(row: Row, ids: ReadonlyMap<string, string>): Row {
  if (!ids.size || !Array.isArray(row.pages)) return row
  return { ...row, pages: row.pages.map((p: unknown) => {
    const mine = isObject(p) ? mineOf(p) : null
    return isObject(p) && mine && Array.isArray(mine.entries) ? { ...p, flags: { ...(p.flags as Row), [MAP_FLAG]: { ...mine, entries: mapLinks(mine.entries, (t) => ((t.kind === 'note' || t.kind === 'heading') && ids.has(t.note) ? { ...t, note: ids.get(t.note)! } : undefined)) } } } : p
  }) }
}
