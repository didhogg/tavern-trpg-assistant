// 打字、粘贴时把骰式、检定这些变成药丸（稿 §5.4.3、§5.4.10）。认什么、变成什么在 core/map/note-autopill.ts，这里只管什么时候变、怎么退回去。
//   打一个空格或标点时变：只看这一口气刚打的字，正文里早就写着的不动。变完按一下退格变回字，这一处以后不再自动认。输入法选字时不变，选完那一下再看。
//   已经变成药丸的，按它显示的字接着认：「DC 15」变了再打「察觉」，并成一颗。
import { Extension } from '@tiptap/core'
import { DOMSerializer, Fragment, Slice, type Mark, type Node as PMNode, type Schema } from '@tiptap/pm/model'
import { closeHistory } from '@tiptap/pm/history'
import { NodeSelection, Plugin, PluginKey, TextSelection, type EditorState, type Transaction } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'
import { findPills } from '../../../core/map/note-autopill'
import { entriesToDoc, linkPill } from '../../../core/map/note-doc'
import { pillText } from '../../../core/map/note-pill'
import { readPill } from '../../../core/map/note-pill-edit'
import type { SystemNotesSpec } from '../../../rules/system-modules'

export interface PillHooks {
  spec: () => SystemNotesSpec | null
  /** 别处来的网页文字 → 正文。 */
  html: (html: string) => unknown[]
  /** 打开这一颗的小窗。 */
  open: (pos: number) => void
}
interface Span { from: number; to: number }
interface Undo { from: number; to: number; /** 变完以后光标在的地方。 */ cursor: number; back: PMNode[] }
interface State { off: readonly Span[]; last: Undo | null }
const key = new PluginKey<State>('notePills')

/** 打了这些才算一句说完：空格和标点；骰式、区间、百分数、叫单子用的几个符号不算。 */
const STOP = /[\s\p{P}]/u, NOT_STOP = /[-–%％*/@#&'’~～]/u
const stops = (c: string): boolean => STOP.test(c) && !NOT_STOP.test(c)

const rolls = (n: PMNode): boolean => { if (n.type.name !== 'pill') return false; const m = readPill(String(n.attrs.raw), n.attrs.text as string | null); return !!m && m.kind !== 'link' }
const wordOf = (n: PMNode): string => pillText(String(n.attrs.raw), n.attrs.text as string | null)
interface Hit extends Span { raw: string; marks: readonly Mark[]; span: Span; /** 在那串字里到哪里。 */ end: number }
/** 一段里（到 upto 为止）能变的几处。交回那串字和每个字在正文里的位置。 */
function scan(parent: PMNode | Fragment, base: number, spec: SystemNotesSpec | null, upto = Infinity): { text: string; at: Array<Span & { node: PMNode }>; hits: Hit[] } {
  let text = ''
  const at: Array<Span & { node: PMNode }> = []
  parent.forEach((node, offset) => {
    if (offset >= upto) return
    const from = base + offset
    if (node.isText) { const s = node.text!.slice(0, upto - offset); for (let i = 0; i < s.length; i++) at.push({ from: from + i, to: from + i + 1, node }); text += s } else { const s = rolls(node) ? wordOf(node) : '\uFFFC'; for (let i = 0; i < s.length; i++) at.push({ from, to: from + node.nodeSize, node }); text += s }
  })
  const secret = (n: PMNode): boolean => n.marks.some((m) => m.type.name === 'secret'), hits: Hit[] = []
  for (const f of findPills(text, spec)) {
    const a = at[f.from]!, b = at[f.to - 1]!, inside = at.slice(f.from, f.to)
    // 只有整颗算进来才行；本来就是一颗的不动；一半秘密一半公开的不并（并了会把秘密带出来）
    if ((at[f.from - 1]?.from === a.from && !a.node.isText) || (at[f.to]?.from === b.from && !b.node.isText)) continue
    if ((a.node === b.node && !a.node.isText) || new Set(inside.map((x) => secret(x.node))).size > 1) continue
    hits.push({ from: a.from, to: b.to, raw: f.raw, marks: a.node.marks, span: f.span!, end: f.to })
  }
  return { text, at, hits }
}
const pillOf = (schema: Schema, raw: string, marks: readonly Mark[]): PMNode => schema.nodes.pill!.create({ raw, text: null }, null, marks)

/** 光标前面这一口气打的字里，能变的都变。交回变了没有。 */
function convert(view: EditorView, pos: number, h: PillHooks, undoable: boolean): boolean {
  const { state } = view, $p = state.doc.resolve(pos)
  if (!$p.parent.inlineContent || $p.parent.type.spec.code) return false
  const { text, at, hits } = scan(state.doc.content.size ? $p.parent : Fragment.empty, $p.start(), h.spec(), $p.parentOffset)
  let run = text.length
  while (run > 0 && !stops(text[run - 1]!)) run--
  const off = key.getState(state)!.off, now = hits.filter((x) => x.span.to > run && !off.some((o) => o.from < x.to && o.to > x.from))
  if (!now.length) return false
  const first = now[0]!.from, back: PMNode[] = [], tr = closeHistory(state.tr)
  // 退格要变回的字：照屏幕上写的，粗体、秘密照旧
  at.forEach((x, i) => {
    if (x.from < first || (!x.node.isText && at[i - 1]?.from === x.from)) return
    const word = x.node.isText ? state.doc.textBetween(x.from, x.to) : now.some((n) => x.from >= n.from && x.to <= n.to) ? wordOf(x.node) : null
    back.push(word === null ? x.node : state.schema.text(word, x.node.marks))
  })
  for (const x of [...now].reverse()) tr.replaceWith(x.from, x.to, pillOf(state.schema, x.raw, x.marks))
  const end = tr.mapping.map(pos), cursor = tr.mapping.map(state.selection.from)
  if (undoable) tr.setMeta(key, { from: first, to: end, cursor, back } satisfies Undo)
  view.dispatch(tr)
  return true
}
/** 回车、Tab、离开这一格以前：最后打的那几个字也认一遍。 */
export const settlePills = (view: EditorView, h: PillHooks): boolean => { const s = view.state.selection; return s instanceof TextSelection && s.empty && !view.composing && convert(view, s.from, h, false) }

/** 整篇认一遍（⋯ 里的「认出正文里的骰式和检定」）。交回改好的一步和认出几处；一处没有 = null。 */
export function findAll(state: EditorState, spec: SystemNotesSpec | null): { tr: Transaction; count: number } | null {
  const all: Hit[] = []
  state.doc.descendants((n, pos) => { if (!n.inlineContent) return true; all.push(...scan(n, pos + 1, spec).hits); return false })
  if (!all.length) return null
  const tr = closeHistory(state.tr)
  for (const x of all.reverse()) tr.replaceWith(x.from, x.to, pillOf(state.schema, x.raw, x.marks))
  return { tr, count: all.length }
}
/** 粘进来的一段先认一遍再放。 */
function inPasted(f: Fragment, schema: Schema, spec: SystemNotesSpec | null): Fragment {
  if (f.firstChild?.isInline) {
    const { hits } = scan(f, 0, spec)
    let out = f
    for (const x of [...hits].reverse()) out = out.cut(0, x.from).append(Fragment.from(pillOf(schema, x.raw, x.marks))).append(out.cut(x.to))
    return out
  }
  const l: PMNode[] = []
  f.forEach((n) => l.push(n.isLeaf ? n : n.copy(inPasted(n.content, schema, spec))))
  return Fragment.from(l)
}
const URL = /^https?:\/\/[^\s<>|{}]+$/i

export const NotePills = (h: PillHooks) => Extension.create({
  name: 'notePills', priority: 1250,
  addKeyboardShortcuts() {
    const settle = (): boolean => { settlePills(this.editor.view, h); return false }
    return {
      Enter: () => { const s = this.editor.state.selection; if (s instanceof NodeSelection && s.node.type.name === 'pill') { h.open(s.from); return true } return settle() },
      'Mod-Enter': settle, 'Ctrl-Enter': settle, Tab: settle, 'Shift-Tab': settle,
      Backspace: () => {
        const { state, view } = this.editor, u = key.getState(state)?.last
        if (!u || !state.selection.empty || state.selection.from !== u.cursor) return false
        const tr = closeHistory(state.tr).replaceWith(u.from, u.to, u.back), size = u.back.reduce((n, x) => n + x.nodeSize, 0)
        tr.setSelection(TextSelection.create(tr.doc, u.from + size + (u.cursor - u.to))).setMeta(key, { off: { from: u.from, to: u.from + size } })
        view.dispatch(tr)
        return true
      },
    }
  },
  addProseMirrorPlugins() {
    let plain = false, own = false
    return [new Plugin<State>({
      key,
      state: {
        init: () => ({ off: [], last: null }),
        apply(tr, s) {
          const meta = tr.getMeta(key) as Undo | { off: Span } | undefined
          const off = tr.docChanged ? s.off.map((o) => ({ from: tr.mapping.map(o.from, 1), to: tr.mapping.map(o.to, -1) })).filter((o) => o.from < o.to) : s.off
          if (meta && 'back' in meta) return { off, last: meta }
          if (meta) return { off: [...off, meta.off], last: null }
          return { off, last: tr.docChanged || tr.selectionSet ? null : s.last }
        },
      },
      props: {
        handleTextInput(view, from, to, text, deflt) {
          if (text.length !== 1 || !stops(text) || from !== to || view.composing) return false
          // 先看有没有，没有就照平常那样打进去
          const before = view.state.doc.resolve(from)
          if (!before.parent.inlineContent || !scan(before.parent, before.start(), h.spec(), before.parentOffset).hits.length) return false
          view.dispatch(deflt ? deflt() : view.state.tr.insertText(text, from, to))
          convert(view, from, h, true)
          return true
        },
        handleDOMEvents: {
          compositionend(view) {
            setTimeout(() => {
              if (view.isDestroyed || view.composing) return
              const s = view.state.selection, c = s.empty ? s.$from.nodeBefore?.text?.at(-1) : ''
              if (c && stops(c)) convert(view, s.from - 1, h, true)
            }, 0)
            return false
          },
        },
        handlePaste(view, e) {
          const url = e.clipboardData?.getData('text/plain').trim() ?? '', s = view.state.selection
          if (plain || !URL.test(url) || e.clipboardData?.types.includes('Files') || !(s instanceof TextSelection) || !s.$from.sameParent(s.$to) || !s.$from.parent.inlineContent) return false
          // 选中几个字再粘网址 = 给这几个字加链接；没选中 = 放一颗，接着在小窗里写显示的字
          const word = view.state.doc.textBetween(s.from, s.to, '', (n) => (n.type.name === 'pill' ? wordOf(n) : '')), marks = s.$from.marks()
          const node = view.state.schema.nodeFromJSON(linkPill(word.trim() || url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''), url)).mark(marks), tr = view.state.tr.replaceWith(s.from, s.to, node)
          view.dispatch(tr.setSelection(TextSelection.create(tr.doc, s.from + 1)).scrollIntoView())
          if (!word) h.open(s.from)
          return true
        },
        transformPastedText(text, isPlain) { plain = isPlain; return text },
        transformPastedHTML(html, view) {
          plain = false; own = /data-pm-slice/.test(html)
          if (own) return html
          const at = document.implementation.createHTMLDocument('')
          at.body.innerHTML = html
          at.querySelectorAll('style, script, meta, link, title').forEach((x) => x.remove())
          // 认不出的一段（表单、按钮…）只要里面的字
          const words = (x: unknown): unknown => { const r = x as { type?: string; html?: string } | null; return r && typeof r === 'object' && r.type === 'trpgHtml' ? String(r.html ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : x }
          const doc = view.state.schema.nodeFromJSON(entriesToDoc(h.html(at.body.innerHTML).map(words).filter((x) => x !== ''))), box = document.createElement('div')
          box.append(DOMSerializer.fromSchema(view.state.schema).serializeFragment(doc.content))
          return box.innerHTML
        },
        transformPasted(slice, view, asText) {
          const keep = asText ? plain : own || !!view.dragging // 只要纯文字的、自己这边复制和拖动的：原样
          own = false
          if (keep) return slice
          return new Slice(inPasted(slice.content, view.state.schema, h.spec()), slice.openStart, slice.openEnd)
        },
      },
    })]
  },
})
