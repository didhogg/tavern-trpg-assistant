// 表格里的按键（稿 §5.4.7）：Tab 去下一格、停在字后面；回车到下面一格；最后一格再按就多一行；空的一行再按回车就出来；Ctrl+A 一层一层选大；选几格按退格只清字。
//   粘贴：一行一行、制表符隔开的字（WPS、记事本、有的网页给的）变成表格；Excel 自己给的是网页写法，走粘网页那条路。
import { Extension } from '@tiptap/core'
import { Fragment, Slice, type Node as PMNode, type Schema } from '@tiptap/pm/model'
import { AllSelection, Plugin, TextSelection, type EditorState, type Transaction } from '@tiptap/pm/state'
import { CellSelection, TableMap, deleteCellSelection } from '@tiptap/pm/tables'
import { depthOf } from '../commands'
import { addRows, caretIn, cellSelection, dropRow, sizeOf, type Spot } from './ops'

/** 光标在哪张表的第几行第几列；不在表里 = null。 */
export function spotOf(state: EditorState): Spot | null {
  const $p = state.selection instanceof CellSelection ? state.selection.$headCell : state.selection.$from, d = depthOf($p, (n) => n.type.name === 'table')
  if (d < 0) return null
  const t = $p.node(d), cellAt = state.selection instanceof CellSelection ? $p.pos : $p.before(d + 2), r = TableMap.get(t).findCell(cellAt - $p.start(d))
  return { pos: $p.before(d), row: r.top, col: r.left }
}
const tsv = (schema: Schema, text: string): PMNode | null => {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n').map((l) => l.split('\t')), cols = Math.max(...lines.map((l) => l.length)), N = schema.nodes
  if (cols < 2 || !lines.every((l) => l.length > 1 || lines.length > 1)) return null
  return N.table!.create(null, lines.map((l) => N.tableRow!.create(null, Array.from({ length: cols }, (_, i) => N.tableCell!.create(null, N.paragraph!.create(null, l[i]?.trim() ? schema.text(l[i]!.trim()) : null))))))
}
export const NoteTableKeys = Extension.create({
  name: 'noteTableKeys', priority: 1240, // 排在认药丸的后面、换块的前面
  addKeyboardShortcuts() {
    const run = (f: (s: EditorState, at: Spot, go: (tr: Transaction) => void) => boolean) => (): boolean => { const { state, view } = this.editor, at = spotOf(state); return !!at && f(state, at, (tr) => view.dispatch(tr)) }
    const step = (by: 1 | -1) => run((s, at, go) => {
      const { rows, cols } = sizeOf(s.doc.nodeAt(at.pos)!), n = at.row * cols + at.col + by
      if (n < 0) return true
      if (n < rows * cols) { go(caretIn(s.tr, { pos: at.pos, row: Math.floor(n / cols), col: n % cols })); return true }
      go(caretIn(addRows(s, at.pos, rows), { pos: at.pos, row: rows, col: 0 }))
      return true
    })
    const erase = (): boolean => deleteCellSelection(this.editor.state, (tr) => this.editor.view.dispatch(tr))
    return {
      Tab: step(1), 'Shift-Tab': step(-1), Backspace: erase, Delete: erase, 'Mod-Backspace': erase, 'Mod-Delete': erase,
      Enter: run((s, at, go) => {
        const t = s.doc.nodeAt(at.pos)!, { rows } = sizeOf(t), row = t.child(at.row)
        let blank = at.row > 0
        row.forEach((c) => { if (c.firstChild!.content.size) blank = false })
        if (at.row < rows - 1) { go(caretIn(s.tr, { ...at, row: at.row + 1 })); return true }
        if (!blank) { go(caretIn(addRows(s, at.pos, rows), { ...at, row: rows })); return true }
        // 空的一行再按回车：这一行收掉，光标出到表格下面
        const tr = dropRow(s, at.pos, at.row), after = at.pos + tr.doc.nodeAt(at.pos)!.nodeSize
        if (tr.doc.resolve(after).nodeAfter?.type.name !== 'paragraph') tr.insert(after, s.schema.nodes.paragraph!.create())
        go(tr.setSelection(TextSelection.create(tr.doc, after + 1)).scrollIntoView())
        return true
      }),
      'Mod-a': run((s, at, go) => {
        const sel = s.selection, { rows, cols } = sizeOf(s.doc.nodeAt(at.pos)!)
        if (sel instanceof CellSelection) { let n = 0; sel.forEachCell(() => { n++ }); go(s.tr.setSelection(n < rows * cols ? cellSelection(s.doc, { pos: at.pos }) : new AllSelection(s.doc))); return true }
        const $p = sel.$from, from = $p.start(), to = $p.end(), all = sel.from === from && sel.to === to
        go(s.tr.setSelection(all ? cellSelection(s.doc, { pos: at.pos }) : TextSelection.create(s.doc, from, to)))
        return true
      }),
    }
  },
  addProseMirrorPlugins: () => [new Plugin({
    props: { clipboardTextParser: (text, _at, plain, view) => { const t = plain || !text.includes('\t') ? null : tsv(view.state.schema, text); return t ? new Slice(Fragment.from(t), 0, 0) : (null as unknown as Slice) } },
  })],
})
