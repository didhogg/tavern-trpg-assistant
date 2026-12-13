// 笔记写作框的 TipTap 扩展（UNIT 7 整改，骨架 §7.8.5）：只挂极简一套——段落、大标题 / 小标题、圆点列表、粗体 / 斜体、撤销，
// 加两个不可拆节点：tagPill（行内药丸 = 一个 {@…} 标签原文）、entryBlock（渲染块 = 一块 5etools 正文原样 JSON：骰表、数值摘要、图片、框…）。
// 文档形状和 core/map/note-doc.ts 一一对应（存档永远是 5etools 正文数组）。没有的东西（代码、引用、分隔线、换行、编号列表、多层列表）一律不挂，粘贴进来也会被丢成普通字。
import { Node, mergeAttributes, type Extensions } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import TagPillView from './TagPillView.vue'
import EntryBlockView from './EntryBlockView.vue'

export const TagPill = Node.create({
  name: 'tagPill',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() { return { raw: { default: '' } } },
  parseHTML() { return [{ tag: 'span[data-tag-pill]', getAttrs: (el) => ({ raw: (el as HTMLElement).getAttribute('data-raw') ?? '' }) }] },
  renderHTML({ HTMLAttributes }) { return ['span', mergeAttributes({ 'data-tag-pill': '', 'data-raw': HTMLAttributes.raw as string }), HTMLAttributes.raw as string] },
  renderText({ node }) { return String(node.attrs.raw) },
  addNodeView() { return VueNodeViewRenderer(TagPillView) },
})

/** 复制粘贴时块的原样 JSON 放在 data-entry 上；读不懂的不认（交回 false = 这个元素不当渲染块）。 */
function parseEntry(el: HTMLElement): { data: unknown } | false {
  const s = el.getAttribute('data-entry')
  if (!s) return false
  const data = JSON.parse(s) as unknown
  return data === null || data === undefined ? false : { data }
}
export const EntryBlock = Node.create({
  name: 'entryBlock',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,
  addAttributes() { return { data: { default: null, rendered: false } } },
  parseHTML() { return [{ tag: 'div[data-entry]', getAttrs: (el) => parseEntry(el as HTMLElement) }] },
  renderHTML({ node }) { return ['div', { 'data-entry': JSON.stringify(node.attrs.data) }] },
  addNodeView() { return VueNodeViewRenderer(EntryBlockView) },
})

/** 列表项只放一段字（5etools 圆点列表 = 一串字；不支持多层，所以没有 Tab 缩进）。 */
const ListItem = Node.create({
  name: 'listItem',
  content: 'paragraph',
  defining: true,
  parseHTML() { return [{ tag: 'li' }] },
  renderHTML({ HTMLAttributes }) { return ['li', mergeAttributes(HTMLAttributes), 0] },
  addKeyboardShortcuts() {
    return {
      Enter: () => this.editor.commands.splitListItem(this.name),
      'Shift-Tab': () => this.editor.commands.liftListItem(this.name),
    }
  },
})

export function noteExtensions(): Extensions {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2] },
      blockquote: false, code: false, codeBlock: false, hardBreak: false, horizontalRule: false, link: false, orderedList: false, strike: false, underline: false,
      // 末尾自动补空段会改存档（打开再保存要不变）
      trailingNode: false,
      listItem: false, listKeymap: false,
    }),
    ListItem,
    TagPill,
    EntryBlock,
  ]
}
