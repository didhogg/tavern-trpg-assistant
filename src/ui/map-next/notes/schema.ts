// 笔记正文的节点和标记，一处定义（稿 §5.4.9「什么能放进什么」，开发指令 §3）。节点名和属性 = core/map/note-doc.ts 转出来的那份文档。
//   什么能放进什么只写在 content / group 里，编辑器自己拦：打字、粘贴、拖动、撤销都走同一套规矩，加不出套娃。
//     block 正文里能放的 ｜ plain 整段秘密里能放的 ｜ boxed 引文和提示框里能放的 ｜ calm 框里的秘密能放的
//   这里不画界面：药丸、卡片、秘密、表格长什么样由 NoteBody 给（addNodeView）；没有界面时照 renderHTML 出字，复制粘贴也走它。
import { Mark, Node, mergeAttributes, wrappingInputRule, type AnyExtension, type Extensions } from '@tiptap/core'
import type { NodeType } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { pillText } from '../../../core/map/note-pill'
import { entriesText } from '../../../core/map/journal'

const EVERYWHERE = 'block plain boxed calm', SUBLIST = 'paragraph (bulletList|orderedList|taskList)*'
/** 整份数据放进一个 data-* 属性：复制到别的笔记再粘贴，原样回来。读不懂的当没有。 */
const json = (name: string, fallback: unknown = null) => ({
  default: fallback,
  parseHTML: (el: HTMLElement): unknown => { const s = el.getAttribute(`data-${name}`); if (s === null) return fallback; try { return JSON.parse(s) as unknown } catch (e) { console.warn('粘进来的内容读不懂，当普通内容处理', e); return fallback } },
  renderHTML: (a: Record<string, unknown>): Record<string, string> => (a[name] === null || a[name] === undefined ? {} : { [`data-${name}`]: JSON.stringify(a[name]) }),
})

export const Pill = Node.create({
  name: 'pill', group: 'inline', inline: true, atom: true, selectable: true, draggable: true,
  /** raw = 作者的标签原文；text = 显示字里有记号用的符号时另记的那一份。 */
  addAttributes: () => ({ raw: { default: '', parseHTML: (el) => el.getAttribute('data-raw') ?? '', renderHTML: (a) => ({ 'data-raw': String(a.raw) }) }, text: json('text') }),
  parseHTML: () => [{ tag: 'span[data-note-pill]' }],
  renderHTML: ({ node, HTMLAttributes }) => ['span', mergeAttributes(HTMLAttributes, { 'data-note-pill': '' }), pillText(String(node.attrs.raw), node.attrs.text as string | null)],
  renderText: ({ node }) => pillText(String(node.attrs.raw), node.attrs.text as string | null),
})
/** 限知下点开露着的那一块是第几块（盖回去要用）；不进存档，也不带出去。 */
const cover = { default: null, rendered: false }
/** 几个字的秘密。 */
export const Secret = Mark.create({
  name: 'secret', inclusive: true, priority: 2000,
  addAttributes: () => ({ cover: { default: null, parseHTML: () => null, renderHTML: (a) => (a.cover === null ? {} : { 'data-cover': String(a.cover) }) } }),
  parseHTML: () => [{ tag: 'span[data-secret]' }],
  renderHTML: ({ HTMLAttributes }) => ['span', mergeAttributes(HTMLAttributes, { 'data-secret': '', class: 'nw-secret' }), 0],
})
/** 限知下盖着的几个字：只有第几块和大约多长，没有字。 */
export const HiddenText = Node.create({
  name: 'hiddenText', group: 'inline', inline: true, atom: true, selectable: false,
  addAttributes: () => ({ n: json('n', 0), len: json('len', 0) }),
  renderHTML: ({ HTMLAttributes }) => ['span', mergeAttributes(HTMLAttributes, { 'data-hidden': '' })],
  renderText: () => '',
})
export const HiddenBlock = Node.create({
  name: 'hiddenBlock', group: 'block boxed', atom: true, selectable: false,
  addAttributes: () => ({ n: json('n', 0) }),
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-hidden': '' })],
  renderText: () => '',
})
/** 整段秘密：正文里的，和框里的（框里放不下标题和框，所以分两种；存下来是同一种）。 */
export const SecretBlock = Node.create({
  name: 'secretBlock', group: 'block', content: 'plain+', defining: true, addAttributes: () => ({ cover }),
  parseHTML: () => [{ tag: 'div[data-secret-block]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-secret-block': '', class: 'nw-secretblock' }), 0],
})
export const SecretInner = Node.create({
  name: 'secretInner', group: 'boxed', content: 'calm+', defining: true, addAttributes: () => ({ cover }),
  parseHTML: () => [{ tag: 'div[data-secret-inner]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-secret-inner': '', class: 'nw-secretblock' }), 0],
})
export const Quote = Node.create({
  name: 'quote', group: 'block plain', content: 'boxed+', defining: true,
  addAttributes: () => ({ kind: json('kind', 'quote'), meta: json('meta') }),
  parseHTML: () => [{ tag: 'blockquote' }],
  renderHTML: ({ HTMLAttributes }) => ['blockquote', mergeAttributes(HTMLAttributes, { class: 'nw-quote' }), 0],
})
export const Callout = Node.create({
  name: 'callout', group: 'block plain', content: 'boxed+', defining: true,
  addAttributes: () => ({ meta: json('meta') }),
  parseHTML: () => [{ tag: 'aside[data-callout]' }],
  renderHTML: ({ HTMLAttributes }) => ['aside', mergeAttributes(HTMLAttributes, { 'data-callout': '', class: 'nw-callout' }), 0],
})
/** 一层壳（列表项、图片组、外壳、流程图的框……）：看不见的格子记在 data 上，里面装块，名字单独一行。框里用 groupInner。 */
const shell = (name: 'group' | 'groupInner', group: string, content: string) => Node.create({
  name, group, content, defining: true,
  addAttributes: () => ({ data: json('data', {}), key: json('key'), cover }),
  parseHTML: () => [{ tag: `div[data-note-${name}]` }],
  renderHTML: ({ node, HTMLAttributes }) => {
    const d = node.attrs.data as { type?: unknown; style?: unknown }
    return ['div', mergeAttributes(HTMLAttributes, { [`data-note-${name}`]: '', class: 'nw-group', 'data-kind': String(d.type ?? ''), 'data-style': String(d.style ?? '') }), 0]
  },
})
export const Group = shell('group', 'block plain', 'groupName? block*')
export const GroupInner = shell('groupInner', 'boxed calm', 'groupName? boxed*')
export const GroupName = Node.create({
  name: 'groupName', content: 'inline*', defining: true,
  parseHTML: () => [{ tag: 'div[data-group-name]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-group-name': '', class: 'nw-gname' }), 0],
})
/** 只显示的一行字：出处、朗读框的名字、先决条件。不能打字；删掉它也不动正文里记着的值。 */
export const ShownText = Node.create({
  name: 'shownText', group: 'block boxed calm', atom: true, selectable: false,
  addAttributes: () => ({ text: json('text', '') }),
  parseHTML: () => [{ tag: 'div[data-shown]' }],
  renderHTML: ({ node, HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-shown': '', class: 'nw-shown' }), entriesText(String(node.attrs.text))],
  renderText: ({ node }) => entriesText(String(node.attrs.text)),
})
/** 整块带着数据的：图片、卡片和整张、认不出的一段。里面不能打字，能选中、能拖、能删。 */
const whole = (name: string, group: string, tag: string) => Node.create({
  name, group, atom: true, selectable: true, draggable: true,
  addAttributes: () => ({ data: json('data'), cover }),
  parseHTML: () => [{ tag: `div[${tag}]`, getAttrs: (el) => (el.getAttribute('data-data') ? null : false) }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { [tag]: '' })],
})
export const Image = whole('image', EVERYWHERE, 'data-note-image')
export const Card = whole('card', EVERYWHERE, 'data-note-card')
export const Raw = whole('raw', EVERYWHERE, 'data-note-raw')
export const DataTableBlock = whole('dataTable', 'block plain', 'data-note-datatable')

/** 官方那一套里要改规矩的几样：放在哪、多带哪几格、不自动变格式（打 **字** 出来就是 **字**，稿里只列了 # - 1. [] > --- 和 ||字||）。 */
const PATCH: Record<string, Record<string, unknown>> = {
  paragraph: { group: EVERYWHERE },
  heading: { group: 'block plain', addAttributes(this: { parent?: () => object }) { return { ...this.parent?.(), depth: json('depth'), meta: json('meta') } } },
  // 引文、分隔线的自动变在 keys.ts；圆点只认 - 开头（* 和 + 多半是普通的字）
  horizontalRule: { group: EVERYWHERE, addInputRules: () => [] },
  bulletList: { group: `${EVERYWHERE} list`, addInputRules(this: { type: NodeType }) { return [wrappingInputRule({ find: /^\s*-\s$/, type: this.type })] } },
  orderedList: { group: `${EVERYWHERE} list` },
  listItem: { content: SUBLIST },
  bold: { addInputRules: () => [] },
  italic: { addInputRules: () => [] },
  strike: { addInputRules: () => [] },
  // Shift+回车换行；Ctrl+回车留给「跳出这一块」
  hardBreak: { addKeyboardShortcuts(this: { editor: { commands: { setHardBreak: () => boolean } } }) { return { 'Shift-Enter': () => this.editor.commands.setHardBreak() } } },
}
type Patchable = AnyExtension & { extend: (c: Record<string, unknown>) => AnyExtension }
const Kit = StarterKit.extend({ addExtensions() { return ((this.parent?.() ?? []) as Patchable[]).map((e) => (PATCH[e.name] ? e.extend(PATCH[e.name]!) : e)) } })
/** 列宽和对齐记在每一格上，写法就是作者的（col-3-5 text-right）。cell = 这一格原来是哪种写法。 */
const cellAttrs = { cell: json('cell'), colStyle: { default: null, parseHTML: (el: HTMLElement): string | null => el.getAttribute('data-col'), renderHTML: (a: Record<string, unknown>): Record<string, string> => (typeof a.colStyle === 'string' && a.colStyle ? { 'data-col': a.colStyle } : {}) } }
const NoteRow = TableRow.extend({ addAttributes() { return { ...this.parent?.(), row: json('row'), head: json('head') } } })
const NoteTable = Table.extend({ group: EVERYWHERE, addAttributes() { return { ...this.parent?.(), caption: json('caption'), meta: json('meta') } } })

/** 编辑器和单元测试用同一份。界面那层拿 name 对上再补画法。 */
export function noteSchema(): Extensions {
  return [
    Kit.configure({ heading: { levels: [1, 2] }, blockquote: false, code: false, codeBlock: false, link: false, trailingNode: false, dropcursor: { width: 2, color: false, class: 'nw-drop' } }), Secret,
    TaskList.extend({ group: `${EVERYWHERE} list` }), TaskItem.extend({ content: SUBLIST }).configure({ nested: true }),
    NoteTable.configure({ resizable: false }), NoteRow,
    TableHeader.extend({ content: 'boxed+', addAttributes() { return { ...this.parent?.(), ...cellAttrs } } }),
    TableCell.extend({ content: 'boxed+', addAttributes() { return { ...this.parent?.(), ...cellAttrs } } }),
    Pill, HiddenText, HiddenBlock, SecretBlock, SecretInner, Quote, Callout, Group, GroupInner, GroupName, ShownText, Image, Card, Raw, DataTableBlock,
  ]
}
