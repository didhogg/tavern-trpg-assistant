// 笔记编辑器的扩展（P8-5E E2）：官方 TipTap 3.35.1（core / starter-kit / extension-list 的 TaskList / extension-table / extensions 的 Placeholder / suggestion），
//   节点规则在 schema.ts（新窗口也用它）；这里只剩旧窗口的画法，旧窗口拆掉时一起删。
import { Extension, type AnyExtension } from '@tiptap/core'
import { Placeholder } from '@tiptap/extensions'
import Suggestion, { type SuggestionOptions } from '@tiptap/suggestion'
import { PluginKey } from '@tiptap/pm/state'
import { splitInline, tagLabel } from '../../../library/inline-text'
import { Card, Image, Pill, Raw, noteSchema } from './schema'
import { imageOfEntry } from '../../../core/map/ref-images'
import { iconSvg } from '../../kit/icon-svg'

/** 药丸上显示的字：标签自己的显示字（{@link 邦妮|trpg:person/p1} → 邦妮；{@dice 1d20} → 1d20）。 */
export function pillLabel(raw: string): string {
  const seg = splitInline(raw)[0]
  return seg && seg.kind === 'tag' ? (tagLabel(seg.content, seg.tag) || seg.content || seg.tag) : raw
}

/** 药丸现在的样子（目标改名跟着变、目标没了变灰）：由编辑器的使用方按目标现状给；label 不给 = 用标签自己的显示字。 */
export interface PillState { icon: string; label?: string; gone?: boolean; note?: string }
export interface PillHooks {
  click?: (raw: string) => void
  /** 这个药丸现在该怎么画。 */
  state?: (raw: string) => PillState
  /** 登记一个「重画」函数（目标现状变了时统一重画所有药丸）；返回注销。 */
  watch?: (repaint: () => void) => () => void
}
/** 行内药丸：note-doc 的 tagPill（raw = 原样 {@…} 文字）。atom：整个删、整个选；可写时带 ×。浅底小药丸 + 种类小图标 + 目标名；目标没了变灰「（找不到了）」，× 照样能删。 */
export const TagPill = (hooks: PillHooks = {}) => Pill.extend({
  addNodeView() {
    return ({ node, editor, getPos }) => {
      const dom = document.createElement('span')
      dom.className = 'nt-pill'
      dom.contentEditable = 'false'
      const label = document.createElement('button')
      label.type = 'button'; label.className = 'nt-pill__label'
      const raw = String(node.attrs.raw)
      dom.dataset.raw = raw
      const paint = (): void => {
        const st = hooks.state?.(raw)
        label.innerHTML = st?.icon ? `<span class="nt-pill__ic">${iconSvg(st.icon, 12)}</span>` : ''
        label.append(document.createTextNode(`${st?.label ?? pillLabel(raw)}${st?.note ?? ''}`))
        label.title = st?.gone ? '找不到了：点开看说明（× 可以删掉这个链接）' : raw
        dom.classList.toggle('is-gone', !!st?.gone)
      }
      paint()
      label.addEventListener('click', (e) => { e.preventDefault(); hooks.click?.(raw) })
      dom.append(label)
      if (editor.isEditable) {
        const x = document.createElement('button')
        x.type = 'button'; x.className = 'nt-pill__x'; x.innerHTML = iconSvg('x', 10); x.setAttribute('aria-label', '删除这个链接')
        x.addEventListener('click', (e) => { e.preventDefault(); const at = getPos(); if (typeof at === 'number') editor.chain().focus().deleteRange({ from: at, to: at + node.nodeSize }).run() })
        dom.append(x)
      }
      const off = hooks.watch?.(paint)
      return { dom, destroy: () => off?.() }
    }
  },
})

/** 认不出的块：原样带着（data = 原 JSON），编辑器里只显示一个灰框，不能改里面的内容（改了就不无损了）。图片块（作者 image 写法）显示成图。 */
export const EntryBlock = (base: typeof Raw, resolveImage?: (src: string) => Promise<string | null>) => base.extend({
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement('div')
      dom.className = 'nt-raw'; dom.contentEditable = 'false'
      const d = node.attrs.data as unknown
      const img = imageOfEntry(d)
      if (img) {
        dom.className = 'nt-img'
        const el = document.createElement('img')
        el.alt = img.title ?? ''
        void (resolveImage ? resolveImage(img.src) : Promise.resolve(/^https?:|^data:image\//.test(img.src) ? img.src : null)).then((u) => { if (u) el.src = u; else { el.replaceWith(Object.assign(document.createElement('span'), { className: 'nt-img__missing', textContent: '（图片读不出来，原样保留）' })) } })
        dom.append(el)
        if (img.title) { const cap = document.createElement('small'); cap.textContent = img.title; dom.append(cap) }
        return { dom }
      }
      const kind = typeof d === 'string' ? '带标签的文字' : d && typeof d === 'object' && typeof (d as { type?: unknown }).type === 'string' ? String((d as { type: string }).type) : '内容'
      const tag = document.createElement('b'); tag.textContent = `原样内容 · ${kind}`
      const body = document.createElement('span'); body.textContent = typeof d === 'string' ? d : JSON.stringify(d).slice(0, 160)
      dom.append(tag, body)
      return { dom }
    }
  },
})

export interface SuggestItem { key: string; label: string; hint?: string; /** 导入页（HTML 正文）里也能用。 */ html?: boolean; run: () => void }
export interface SuggestState { char: string; items: SuggestItem[]; index: number; rect: DOMRect | null; query: string; /** 选中一项：先删掉触发字和已输入的搜索字，再执行它。 */ select: (i: SuggestItem) => void }
export interface SuggestHooks {
  /** 某个触发字（/ 或 @）现在该列哪些项；不给 = 不触发。 */
  items: (char: '/' | '@', query: string, run: (replace: () => void) => void) => SuggestItem[]
  /** 菜单状态（给 Vue 画）；null = 关了。 */
  show: (s: SuggestState | null) => void
}
function suggest(char: '/' | '@', name: string, hooks: SuggestHooks, editor: import('@tiptap/core').Editor): ReturnType<typeof Suggestion> {
  let state: SuggestState | null = null
  const opts: SuggestionOptions<SuggestItem> = {
    editor, char, pluginKey: new PluginKey(name), startOfLine: char === '/', allowedPrefixes: char === '/' ? null : [' ', '\n', '\u00a0'],
    // 中文输入法组词期间不抢回车和方向键（组词中 keydown 的 isComposing 为 true）
    items: ({ query }) => hooks.items(char, query, () => undefined),
    command: ({ editor: ed, range, props }) => { ed.chain().focus().deleteRange(range).run(); props.run() },
    render: () => ({
      onStart: (p) => { state = { char, items: p.items, index: 0, rect: p.clientRect?.() ?? null, query: p.query, select: p.command }; hooks.show(state) },
      onUpdate: (p) => { state = { char, items: p.items, index: Math.min(state?.index ?? 0, Math.max(0, p.items.length - 1)), rect: p.clientRect?.() ?? null, query: p.query, select: p.command }; hooks.show(state) },
      onKeyDown: ({ event }) => {
        if (!state || (event as KeyboardEvent).isComposing || event.keyCode === 229) return false
        if (event.key === 'ArrowDown') { state = { ...state, index: (state.index + 1) % Math.max(1, state.items.length) }; hooks.show(state); return true }
        if (event.key === 'ArrowUp') { state = { ...state, index: (state.index - 1 + state.items.length) % Math.max(1, state.items.length) }; hooks.show(state); return true }
        if (event.key === 'Enter' || event.key === 'Tab') { const it = state.items[state.index]; if (!it) return false; state.select(it); return true }
        if (event.key === 'Escape') { hooks.show(null); state = null; return false }
        return false
      },
      onExit: () => { state = null; hooks.show(null) },
    }),
  }
  return Suggestion(opts)
}
/** 斜杠菜单（/ 在行首）和 @ 搜索：两个不同的插件键，互不抢。选中的项执行时，已经把触发字和已输入的字删掉了。 */
export const Suggestions = (hooks: SuggestHooks) => Extension.create({
  name: 'noteSuggestions',
  addProseMirrorPlugins() { return [suggest('/', 'noteSlash', hooks, this.editor), suggest('@', 'noteAt', hooks, this.editor)] },
})

export interface NoteExtOptions { pill: PillHooks; /** 正文里的图（trpg-asset/…）换成能显示的地址。 */ image?: (src: string) => Promise<string | null>; suggest: SuggestHooks; placeholder: string; /** 阅读态点勾选也能改（有写权才给 true）：返回 true = 允许。 */ checkInReadOnly: () => boolean }
export function noteExtensions(o: NoteExtOptions) {
  const views: Record<string, AnyExtension> = { pill: TagPill(o.pill), raw: EntryBlock(Raw, o.image), image: EntryBlock(Image, o.image), card: EntryBlock(Card, o.image) }
  return [
    ...noteSchema().map((e) => views[e.name] ?? (e.name === 'taskItem' ? (e as typeof Raw).configure({ onReadOnlyChecked: () => o.checkInReadOnly() }) : e)),
    Placeholder.configure({ placeholder: o.placeholder }),
    Suggestions(o.suggest),
  ]
}
