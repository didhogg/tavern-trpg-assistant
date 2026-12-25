// 每种块、每种药丸在正文里长什么样（稿 §5.4.1、§5.4.9）。查看和编辑是同一个编辑器，两边的差别（× 出不出、名字能不能改）由外层的 data-mode 用样式切，节点不重画。
//   这里只画和转发「点了什么」；点了以后做什么由 NoteBody 决定。
import type { AnyExtension, Editor } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import type { NodeView } from '@tiptap/pm/view'
import { imageOfEntry } from '../../../core/map/ref-images'
import { iconSvg } from '../../kit/icon-svg'
import { entriesText } from '../../../core/map/journal'
import { noteSchema } from './schema'
import { tableView, type TableHooks } from './table/view'

/** 一颗药丸现在怎么画：图标、字、有没有毛病（找不到了、没装、读取中）。 */
export interface PillLook { icon: string; text: string; /** link = 看的（下划线字），roll = 掷的，plain = 点了没反应的。 */ role: 'link' | 'roll' | 'plain'; state?: 'gone' | 'uninstalled' | 'off'; title?: string }
export interface PillHit { raw: string; text: string | null; pos: number; el: HTMLElement; event: MouseEvent | KeyboardEvent }
export interface BodyHooks extends TableHooks {
  look: (raw: string, text: string | null) => PillLook
  pill: (hit: PillHit) => void
  /** 目标现状变了（改名、删了、资料库读完了）：登记一个重画，返回注销。 */
  watch: (repaint: () => void) => () => void
  image: (src: string) => Promise<string | null>
  imageClick: (hit: { pos: number; el: HTMLElement; src: string; title: string }) => void
  /** 点了一块盖着的。 */
  reveal: (n: number) => void
  /** 一张卡片画在 el 里（由外面的组件画）；交回换数据、收掉。 */
  card: (el: HTMLElement, data: Record<string, unknown>) => { update: (data: Record<string, unknown>) => void; remove: () => void }
  /** 一块资料表画在 el 里（外面的组件画）；at = 这一块现在在正文里的位置。 */
  dataTable: (el: HTMLElement, data: Record<string, unknown>, at: () => number | undefined) => { update: (data: Record<string, unknown>) => void; remove: () => void }
  /** 编辑器没有画法的一块画在 el 里（外面的组件画）；text = 画不出来时写的字。 */
  raw: (el: HTMLElement, data: Record<string, unknown>, text: string) => { update: (data: Record<string, unknown>, text: string) => void; remove: () => void }
  /** 只读时勾清单：交回能不能勾。 */
  check: (node: PMNode, checked: boolean) => boolean
}
type Maker = (p: { node: PMNode; editor: Editor; getPos: () => number | undefined }) => NodeView
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, more: Partial<HTMLElementTagNameMap[K]> = {}): HTMLElementTagNameMap[K] => Object.assign(document.createElement(tag), { className: cls }, more)

const pill = (h: BodyHooks): Maker => ({ node, editor, getPos }) => {
  let cur = node
  const dom = el('span', 'nw-pill'), icon = el('i', 'nw-pill__ic'), text = el('span', 'nw-pill__t'), x = el('button', 'nw-pill__x', { type: 'button', tabIndex: -1, innerHTML: iconSvg('x', 14), title: '删掉' })
  icon.setAttribute('aria-hidden', 'true'); x.setAttribute('aria-label', '删掉')
  dom.append(icon, text, x)
  const raw = (): string => String(cur.attrs.raw), own = (): string | null => cur.attrs.text as string | null
  const paint = (): void => {
    const l = h.look(raw(), own())
    dom.dataset.raw = l.role === 'plain' ? '' : raw(); dom.dataset.role = l.role; dom.dataset.state = l.state ?? ''
    icon.innerHTML = l.icon ? iconSvg(l.icon, 13) : ''; dom.title = l.title ?? ''
    // WebKit 里字变长了，摆在尾巴上的 × 不会自己跟过去：放回去一次让它重排
    if (text.textContent !== l.text) { text.textContent = l.text; dom.append(x) }
    if (l.role === 'plain') { dom.removeAttribute('role'); dom.removeAttribute('tabindex') } else { dom.setAttribute('role', l.role === 'link' ? 'link' : 'button'); dom.tabIndex = 0 }
  }
  paint()
  const hit = (event: MouseEvent | KeyboardEvent): void => { const pos = getPos(); if (pos !== undefined) h.pill({ raw: raw(), text: own(), pos, el: dom, event }) }
  dom.addEventListener('click', (e) => {
    e.preventDefault()
    if (x.contains(e.target as globalThis.Node)) {
      const at = getPos()
      if (at !== undefined && editor.isEditable) editor.chain().focus().command(({ tr }) => { dropRollSettings(tr, at); return true }).deleteRange({ from: at, to: at + cur.nodeSize }).run()
      return
    }
    if (dom.dataset.role !== 'plain' || editor.isEditable) hit(e)
  })
  dom.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !editor.isEditable) { e.preventDefault(); hit(e) } })
  const off = h.watch(paint)
  return {
    dom, update(next) { if (next.type !== cur.type) return false; cur = next; paint(); return true },
    selectNode() { dom.classList.add('is-on') }, deselectNode() { dom.classList.remove('is-on') },
    // 点 × 不当成「选中这一颗」，拖别的部分照常能拖
    stopEvent: (e) => x.contains(e.target as globalThis.Node), ignoreMutation: () => true, destroy: off,
  }
}

/** 删的是表左上角那一格里的骰式（变回普通表）：这张表的随机表设置一起去掉。 */
function dropRollSettings(tr: Transaction, at: number): void {
  const $p = tr.doc.resolve(at)
  for (let d = $p.depth; d > 0; d--) {
    if ($p.node(d).type.name !== 'table') continue
    const meta = $p.node(d).attrs.meta as Record<string, unknown> | null
    if ($p.index(d) === 0 && $p.index(d + 1) === 0 && meta?.trpgRoll) { const { trpgRoll: _, ...rest } = meta; tr.setNodeAttribute($p.before(d), 'meta', Object.keys(rest).length ? rest : null) }
    return
  }
}
const boxed = (kind: 'callout' | 'quote'): Maker => ({ node }) => {
  const dom = kind === 'callout' ? el('aside', 'nw-callout') : el('blockquote', 'nw-quote'), inner = el('div', 'nw-in')
  dom.append(inner)
  // 引文出自哪里：只显示
  return { dom, contentDOM: inner, update: (next) => next.type === node.type }
}
/** 盖着的秘密：页面里没有那些字，只有差不多长短的一排空格子（几个字的），或者一条（整段、表格、图片、卡片）。 */
const hole = (h: BodyHooks): Maker => ({ node }) => {
  const block = node.type.name === 'hiddenBlock', dom = el(block ? 'div' : 'span', block ? 'nw-cover' : 'nw-hole')
  dom.contentEditable = 'false'; dom.dataset.hidden = ''; dom.tabIndex = 0; dom.setAttribute('role', 'button'); dom.setAttribute('aria-label', '秘密，按回车显示'); dom.title = '秘密，点一下显示'
  if (block) dom.append(el('i', 'nw-cover__ic', { innerHTML: iconSvg('lock', 14) }), el('span', '', { textContent: '秘密 · 点一下显示' }))
  else for (let i = Math.min(400, Math.max(1, Number(node.attrs.len))); i > 0; i--) dom.append(document.createElement('i'))
  const show = (e: Event): void => { e.preventDefault(); e.stopPropagation(); h.reveal(Number(node.attrs.n)) }
  dom.addEventListener('click', show); dom.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') show(e) })
  return { dom, stopEvent: () => true, ignoreMutation: () => true }
}
const secret: Maker = ({ node }) => {
  const dom = el('div', 'nw-secretblock'), lock = el('i', 'nw-lock', { innerHTML: iconSvg('lock', 12), title: '秘密：限知下盖着' }), inner = el('div', 'nw-in')
  lock.contentEditable = 'false'; dom.append(lock, inner)
  if (node.attrs.cover !== null) dom.dataset.cover = String(node.attrs.cover)
  return { dom, contentDOM: inner, update: (n) => n.type === node.type && n.attrs.cover === node.attrs.cover, ignoreMutation: (m) => m.type !== 'selection' && lock.contains(m.target) }
}

const image = (h: BodyHooks): Maker => ({ node, getPos }) => {
  let cur = node, live = true
  const dom = el('figure', 'nw-img'), img = el('img', 'nw-img__pic', { draggable: false }), cap = el('figcaption', 'nw-img__cap')
  dom.append(img, cap)
  const paint = (): void => {
    const d = cur.attrs.data as Record<string, unknown>, got = imageOfEntry(d), title = entriesText(got?.title ?? ''), credit = typeof d.credit === 'string' ? entriesText(d.credit) : ''
    img.alt = title; cap.textContent = title; cap.hidden = !title && !credit
    if (credit) cap.append(el('small', 'nw-img__credit', { textContent: title ? ` · ${credit}` : credit }))
    // 小、中、满（作者的 maxWidth）；窄的地方一律占满，由样式管
    const w = typeof d.maxWidth === 'number' && d.maxWidthUnits === '%' ? d.maxWidth : null
    dom.style.setProperty('--nw-img-w', w ? `${w}%` : '100%')
    const src = got?.src ?? ''
    if (img.dataset.src === src) return
    dom.dataset.file = /^(data:|blob:|trpg-asset\/)/.test(src) ? '' : src.split(/[?#]/)[0]!.split('/').at(-1)! // 打不开时写出是哪张
    img.dataset.src = src; img.removeAttribute('src'); dom.dataset.state = 'loading'
    void h.image(src).then((u) => { if (!live || img.dataset.src !== src) return; if (u) { img.src = u; dom.dataset.state = '' } else { dom.dataset.state = 'gone' } }).catch((e: unknown) => { console.warn('图片读不出来', e); dom.dataset.state = 'gone' })
  }
  img.addEventListener('error', () => { if (img.getAttribute('src')) dom.dataset.state = 'gone' })
  dom.addEventListener('click', () => { const pos = getPos(), got = imageOfEntry(cur.attrs.data); if (pos !== undefined && got) h.imageClick({ pos, el: dom, src: got.src, title: got.title ?? '' }) })
  paint()
  return { dom, update(n) { if (n.type !== cur.type) return false; cur = n; paint(); return true }, ignoreMutation: () => true, destroy() { live = false } }
}
/** 卡片、整张：里面由 NoteCard.vue 画，这里只给一个放的地方。里面的按钮、骰子照常能点，点别处才是选中整张。 */
const card = (h: BodyHooks): Maker => ({ node, editor }) => {
  const dom = el('div', 'nw-card'), slot = h.card(dom, node.attrs.data as Record<string, unknown>)
  dom.contentEditable = 'false'
  // 编辑时点哪里都是选中这一张：里面的名字、骰子不响应，Ctrl（⌘）+点照旧等于查看时点
  const picking = (e: Event): boolean => editor.isEditable && !(e as MouseEvent).ctrlKey && !(e as MouseEvent).metaKey
  dom.addEventListener('click', (e) => { if (picking(e)) { e.preventDefault(); e.stopPropagation() } }, true)
  return { dom, update(n) { if (n.type !== node.type) return false; slot.update(n.attrs.data as Record<string, unknown>); return true }, stopEvent: (e) => e.type !== 'dragstart' && !picking(e) && !!(e.target as HTMLElement).closest?.('button, a, input, [role="button"], [data-roll], .lib-term'), ignoreMutation: () => true, destroy: () => slot.remove() }
}
/** 资料表：里面由组件画，打字、点格子都归它自己，不惊动编辑器。 */
const dataTable = (h: BodyHooks): Maker => ({ node, getPos }) => {
  const dom = el('div', 'nw-dtable'), slot = h.dataTable(dom, node.attrs.data as Record<string, unknown>, getPos)
  dom.contentEditable = 'false'
  return { dom, update(n) { if (n.type !== node.type) return false; slot.update(n.attrs.data as Record<string, unknown>); return true }, stopEvent: (e) => e.type !== 'dragstart', ignoreMutation: () => true, destroy: () => slot.remove() }
}
/** 编辑器自己没有画法的一段：按资料阅读器的画法显示，能挪能删，存的时候原样带着。粘网页带进来的那种只写里面的字。 */
const raw = (h: BodyHooks): Maker => ({ node }) => {
  const dom = el('div', 'nw-raw'), d = node.attrs.data as Record<string, unknown> | null
  if (node.attrs.cover !== null) dom.dataset.cover = String(node.attrs.cover)
  dom.contentEditable = 'false'
  const html = d?.type === 'trpgHtml'
  const say = (html ? String(d.html).replace(/<[^>]*>/g, ' ') : JSON.stringify(d, (k, v: unknown) => (['type', 'source', 'page', 'id'].includes(k) ? undefined : v)).replace(/[{}"[\],]|\w+:/g, ' ')).replace(/\s+/g, ' ').trim()
  // 没字没图的（多半是以前粘网页带进来的小图标、空框）：查看时不画，编辑时照画、能删
  if (!say && !/<img\b/i.test(String(d?.html ?? ''))) dom.dataset.empty = 'true'
  if (html || !d) { dom.append(el('b', '', { textContent: '认不出的一段，原样留着' }), el('span', '', { textContent: say || '（里面没有字）' })); return { dom, ignoreMutation: () => true } }
  dom.dataset.kind = String(d.type ?? '')
  const slot = h.raw(dom, d, say)
  return { dom, stopEvent: (e) => e.type !== 'dragstart' && !!(e.target as HTMLElement).closest?.('button, a, [data-roll]'), ignoreMutation: () => true, destroy: () => slot.remove() }
}

/** 编辑器用的全套节点：schema.ts 的规矩 + 这里的画法。 */
export function noteViews(h: BodyHooks, more: Record<string, Maker> = {}): AnyExtension[] {
  const views: Record<string, Maker> = { pill: pill(h), callout: boxed('callout'), quote: boxed('quote'), hiddenText: hole(h), hiddenBlock: hole(h), secretBlock: secret, secretInner: secret, image: image(h), card: card(h), dataTable: dataTable(h), table: tableView(h), raw: raw(h), ...more }
  return noteSchema().map((e) => {
    const x = e as AnyExtension & { extend: (c: object) => AnyExtension; configure: (o: object) => AnyExtension }
    if (views[e.name]) return x.extend({ addNodeView: () => views[e.name] })
    return e.name === 'taskItem' ? x.configure({ onReadOnlyChecked: h.check }) : e
  })
}
