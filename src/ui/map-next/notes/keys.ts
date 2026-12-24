// 笔记正文的按键和「打几个符号自动变」（稿 §5.4.5、§5.4.9）。收下的键都 preventDefault，窗口那一层看到就不再管（ModalHost.onKeydown）。
import { Extension, InputRule } from '@tiptap/core'
import type { EditorState, Transaction } from '@tiptap/pm/state'
import { NodeSelection, Plugin, Selection, TextSelection } from '@tiptap/pm/state'
import { depthOf, backspaceAtStart, enterOut, inCell, indent, jumpOut, leaveSecret, moveUnit, toggleSecret, turnInto, walkOut, writeBelow, type Dispatch, type Kind } from './commands'
import { LISTS } from '../../../core/map/note-doc'

type Command = (state: EditorState, dispatch: Dispatch) => boolean
export const NoteKeys = Extension.create({
  name: 'noteKeys',
  priority: 1200, // 排在表格、列表自己的按键前面
  addKeyboardShortcuts() {
    const run = (f: Command) => (): boolean => f(this.editor.state, (tr: Transaction) => this.editor.view.dispatch(tr))
    const kind = (k: Kind) => run((s, d) => turnInto(s, d, k) || true)
    /** 真的到了这一块最上（最下）面那一行。 */
    const edge = (up: boolean) => (): boolean => { const { state, view } = this.editor; return (!state.selection.empty || view.endOfTextblock(up ? 'up' : 'down')) && walkOut(state, (tr) => view.dispatch(tr), up) }
    const list = (by: 1 | -1) => run((s, d) => !inCell(s) && depthOf(s.selection.$from, (n) => LISTS.has(n.type.name)) >= 0 && indent(s, d, by))
    /** 选中着一整块时，去开头、去末尾浏览器自己走不动。 */
    const jump = (end: boolean) => run((s, d) => s.selection instanceof NodeSelection && (d?.(s.tr.setSelection(end ? Selection.atEnd(s.doc) : Selection.atStart(s.doc)).scrollIntoView()), true))
    return {
      'Mod-End': jump(true), 'Mod-ArrowDown': jump(true), 'Mod-Home': jump(false), 'Mod-ArrowUp': jump(false),
      'Mod-Alt-0': kind('p'), 'Mod-Alt-1': kind('h1'), 'Mod-Alt-2': kind('h2'),
      'Mod-Shift-8': kind('ul'), 'Mod-Shift-7': kind('ol'), 'Mod-Shift-9': kind('task'), 'Mod-Shift-b': kind('quote'), 'Mod-Shift-B': kind('quote'),
      'Mod-Shift-h': run(toggleSecret), 'Mod-Shift-H': run(toggleSecret),
      'Alt-ArrowUp': run((s, d) => moveUnit(s, d, -1)), 'Alt-ArrowDown': run((s, d) => moveUnit(s, d, 1)),
      'Mod-Enter': run((s, d) => jumpOut(s, d) || true), 'Mod-Shift-Enter': run((s, d) => jumpOut(s, d, true) || true),
      'Ctrl-Enter': run((s, d) => jumpOut(s, d) || true), 'Ctrl-Shift-Enter': run((s, d) => jumpOut(s, d, true) || true), // 苹果电脑上 Ctrl 和 ⌘ 都认，酒馆两种都拿来「重新生成」
      Enter: run(enterOut), Backspace: run(backspaceAtStart),
      Tab: list(1), 'Shift-Tab': list(-1),
      ArrowRight: run(leaveSecret), ArrowUp: edge(true), ArrowDown: edge(false),
    }
  },
  addProseMirrorPlugins() {
    const below = (view: Parameters<NonNullable<Plugin['props']['handleTextInput']>>[0]): boolean => writeBelow(view.state, (tr) => view.dispatch(tr))
    return [new Plugin({ props: { handleTextInput: (view, _f, _t, text) => { if (!below(view)) return false; view.dispatch(view.state.tr.insertText(text)); return true }, handleDOMEvents: { compositionstart: (view) => { below(view); return false } } } })]
  },
  addInputRules() {
    const { schema } = this.editor
    return [
      // 直接打 ||这样|| 就是秘密，和 Discord 一样
      new InputRule({ find: /(?:^|[^|])(\|\|([^|]+)\|\|)$/, handler: ({ state, range, match }) => {
        const start = range.to - match[1]!.length, mark = schema.marks.secret!, tr = state.tr
        if (state.doc.resolve(range.to).parent.type.spec.code) return null
        tr.delete(range.to - 2, range.to).delete(start, start + 2)
        tr.addMark(start, start + match[2]!.length, mark.create()).removeStoredMark(mark)
      } }),
      new InputRule({ find: /^>\s$/, handler: ({ state, range }) => {
        const $p = state.doc.resolve(range.from), tr = state.tr, box = schema.nodes.quote!
        if ($p.parent.type.name !== 'paragraph' || !$p.node(-1).canReplaceWith($p.index(-1), $p.indexAfter(-1), box)) return null
        const at = $p.before(), rest = $p.parent.content.cut(range.to - $p.start())
        tr.replaceWith(at, $p.after(), box.create(null, schema.nodes.paragraph!.create(null, rest))).setSelection(TextSelection.create(tr.doc, at + 2))
      } }),
      new InputRule({ find: /^(?:---|—-)$/, handler: ({ state, range }) => {
        const $p = state.doc.resolve(range.from), tr = state.tr, hr = schema.nodes.horizontalRule!
        if ($p.parent.type.name !== 'paragraph' || $p.parent.content.size !== range.to - $p.start() || !$p.node(-1).canReplaceWith($p.index(-1), $p.indexAfter(-1), hr)) return null
        const at = $p.before()
        tr.replaceWith(at, $p.after(), [hr.create(), schema.nodes.paragraph!.create()]).setSelection(TextSelection.create(tr.doc, at + 2))
      } }),
    ]
  },
})
