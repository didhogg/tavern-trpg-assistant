// 笔记里的表格：加删挪排、列宽、秘密、随机表的号（稿 §5.4.7）。
import { getSchema } from '@tiptap/core'
import { EditorState, TextSelection, type Transaction } from '@tiptap/pm/state'
import { describe, expect, it } from 'vitest'
import { docToEntries, entriesToDoc } from '../../src/core/map/note-doc'
import { noteSchema } from '../../src/ui/map-next/notes/schema'
import * as T from '../../src/ui/map-next/notes/table/ops'

const schema = getSchema(noteSchema())
type Tab = { colLabels?: unknown[]; colStyles?: string[]; rows: unknown[][] }
const open = (t: Tab): EditorState => { const doc = schema.nodeFromJSON(entriesToDoc([{ type: 'table', ...t }])); doc.check(); return EditorState.create({ doc, schema }) }
const run = (s: EditorState, tr: Transaction | null): EditorState => { if (!tr) return s; const mid = s.apply(tr); mid.doc.check(); const fix = T.renumber(s, mid), out = fix ? mid.apply(fix) : mid; out.doc.check(); return out }
const out = (s: EditorState): Tab & { type?: string } => { const { type: _t, ...rest } = docToEntries(s.doc.toJSON() as never)[0] as Tab & { type: string }; return rest }
const base: Tab = { colLabels: ['床位', '藏着什么'], rows: [['靠门', '治疗药水'], ['靠窗', '一封信'], ['中间', '半张草图']] }
const d6: Tab = { colLabels: ['{@dice d6}', '藏着什么'], rows: [['1-2', '药水'], ['3-4', '信'], ['5-6', '草图']] }

describe('行和列', () => {
  it('加、删、挪、复制、清空', () => {
    const s = open(base)
    expect(out(run(s, T.addRows(s, 0, 2))).rows).toEqual([['靠门', '治疗药水'], ['', ''], ['靠窗', '一封信'], ['中间', '半张草图']]); expect(out(run(s, T.addCols(s, 0, 1))).colLabels).toEqual(['床位', '', '藏着什么'])
    expect(out(run(s, T.dropRow(s, 0, 1))).rows.length).toBe(2); expect(out(run(s, T.dropCol(s, 0, 0)))).toEqual({ colLabels: ['藏着什么'], rows: [['治疗药水'], ['一封信'], ['半张草图']] })
    expect(out(run(s, T.moveCol(s, 0, 0, 1))).colLabels).toEqual(['藏着什么', '床位']); expect(out(run(s, T.moveRow(s, 0, 3, 1))).rows.map((r) => r[0])).toEqual(['中间', '靠门', '靠窗'])
    expect(out(run(s, T.copyRow(s, 0, 1))).rows.map((r) => r[0])).toEqual(['靠门', '靠门', '靠窗', '中间']); expect(out(run(s, T.copyCol(s, 0, 1))).rows[0]).toEqual(['靠门', '治疗药水', '治疗药水']); expect(out(run(s, T.clearCells(s, { pos: 0, col: 1 }))).rows).toEqual([['靠门', ''], ['靠窗', ''], ['中间', '']])
  })
  it('表头那一行不动，别的行挪不到它上面；删到不剩就没有表了', () => {
    const s = open(base); expect(T.moveRow(s, 0, 0, 2)).toBeNull(); expect(out(run(s, T.moveRow(s, 0, 2, 0))).colLabels).toEqual(['床位', '藏着什么'])
    const one = open({ rows: [['甲']] }); expect(docToEntries(one.apply(T.dropCol(one, 0, 0)).doc.toJSON() as never)).toEqual(['']); expect(docToEntries(one.apply(T.dropRow(one, 0, 0)).doc.toJSON() as never)).toEqual([''])
  })
  it('往外拖加几个，往回拖只收空的', () => {
    const s = open(base), more = run(s, T.resize(s, 0, 'row', 3)); expect(out(more).rows.length).toBe(6); expect(out(run(more, T.resize(more, 0, 'row', -9))).rows).toEqual(base.rows); expect(T.resize(s, 0, 'row', -1)).toBeNull()
    const wide = run(s, T.resize(s, 0, 'col', 2)); expect(out(wide).colLabels!.length).toBe(4); expect(out(run(wide, T.resize(wide, 0, 'col', -5))).colLabels).toEqual(['床位', '藏着什么'])
  })
  it('排序：数按大小，分数认得，空的排最后，相同的不换次序；表头不动', () => {
    const s = open({ colLabels: ['名字', '挑战'], rows: [['甲', '10'], ['乙', '1/4'], ['丙', ''], ['丁', '2'], ['戊', '1/4']] }), txt = (c: { textContent: string }): string => c.textContent
    expect(out(run(s, T.sortRows(s, 0, 1, false, txt))).rows.map((r) => r[0]).join('')).toBe('乙戊丁甲丙'); expect(out(run(s, T.sortRows(s, 0, 1, true, txt))).rows.map((r) => r[0]).join('')).toBe('甲丁乙戊丙')
  })
  it('一行、一列设成秘密，再来一次去掉', () => { const s = open(base), a = run(s, T.secretCells(s, { pos: 0, row: 2 })); expect(out(a).rows[1]).toEqual(['{@trpgSecret 靠窗}', '{@trpgSecret 一封信}']); expect(out(run(a, T.secretCells(a, { pos: 0, row: 2 })))).toEqual(base) })
  it('第一行当不当表头', () => { const s = open(base), a = run(s, T.setHead(s, 0, false)); expect(out(a)).toEqual({ rows: [base.colLabels, ...base.rows] }); expect(out(run(a, T.setHead(a, 0, true)))).toEqual(base) })
})
describe('列宽、对齐', () => {
  it('作者的写法读得出、写得回，别的样式不丢', () => {
    expect(T.widthOf('col-3-5')).toBe(3.5); expect(T.widthOf('text-center')).toBeNull(); expect(T.styleWith('col-2 text-center foo', { width: 3.5 })).toBe('col-3-5 text-center foo'); expect(T.styleWith('col-2', { align: 'right' })).toBe('col-2 text-right'); expect(T.styleWith('text-right', { align: 'left' })).toBeNull()
  })
  it('怎么拖，几列加起来都是十二分', () => { for (const w of [[1, 1, 1], [200, 33, 417], [5, 0.01, 3, 9], [1], [7, 7, 7, 7, 7, 7, 7]]) { const f = T.fitWidths(w); expect(Math.round(f.reduce((a, b) => a + b, 0) * 10)).toBe(120); expect(Math.min(...f)).toBeGreaterThanOrEqual(0.5) } })
  it('有列宽的表加一列删一列，还是十二分；存成作者的写法', () => {
    const s = open({ ...base, colStyles: ['col-2', 'col-10 text-center'] }), a = run(s, T.addCols(s, 0, 2)); expect(out(a).colStyles).toHaveLength(3); expect(Math.round((out(a).colStyles as string[]).reduce((n, x) => n + T.widthOf(x)!, 0) * 10)).toBe(120); expect(T.alignOf(out(a).colStyles![1])).toBe('center')
    expect(out(run(a, T.dropCol(a, 0, 0))).colStyles!.reduce((n, x) => n + T.widthOf(x)!, 0)).toBeCloseTo(12); expect(out(run(s, T.setWidths(s, 0, null))).colStyles).toEqual(['', 'text-center']); expect(out(run(s, T.moveCol(s, 0, 0, 1))).colStyles).toEqual(['col-10 text-center', 'col-2'])
  })
})
describe('随机表的号', () => {
  const put = (s: EditorState, row: number, col: number, text: string): Transaction => { const p = T.cellPos(s.doc, { pos: 0, row, col }), c = s.doc.nodeAt(p)!; return text.startsWith('{') ? s.tr.replaceWith(p + 2, p + c.nodeSize - 2, schema.nodes.pill!.create({ raw: text, text: null })) : text ? s.tr.replaceWith(p + 2, p + c.nodeSize - 2, schema.text(text)) : s.tr.delete(p + 2, p + c.nodeSize - 2) }
  it('左上角填骰式，空着的第一列自己编号', () => { const s = open({ colLabels: ['', '藏着什么'], rows: [['', '药水'], ['', '信'], ['', '草图']] }); expect(out(run(s, put(s, 0, 0, '{@dice d6}'))).rows.map((r) => r[0])).toEqual(['1-2', '3-4', '5-6']) })
  it('加行、删行、换次序、换骰子：跟着重分', () => {
    const s = open(d6); expect(out(run(s, T.addRows(s, 0, 4))).rows.map((r) => r[0])).toEqual(['1-2', '3-4', '5', '6']); expect(out(run(s, T.dropRow(s, 0, 1))).rows).toEqual([['1-3', '信'], ['4-6', '草图']])
    expect(out(run(s, T.moveRow(s, 0, 3, 1))).rows).toEqual([['1-2', '草图'], ['3-4', '药水'], ['5-6', '信']]); expect(out(run(s, put(s, 0, 0, '{@dice d12}'))).rows.map((r) => r[0])).toEqual(['1-4', '5-8', '9-12'])
  })
  it('自己改过号以后不再动；只改别的格子、清空号，也不动', () => {
    const s = open(d6), own = run(s, put(s, 1, 0, '1')); expect(out(own).rows.map((r) => r[0])).toEqual(['1', '3-4', '5-6']); expect(out(run(own, T.addRows(own, 0, 4))).rows.map((r) => r[0])).toEqual(['1', '3-4', '5-6', '']); expect(T.tableInfo(own.doc.firstChild!).roll?.gaps).toBe('2')
    expect(out(run(s, put(s, 1, 1, '毒药'))).rows.map((r) => r[0])).toEqual(['1-2', '3-4', '5-6']); const cleared = run(s, T.clearCells(s, { pos: 0, col: 0 })); expect(out(cleared).rows.map((r) => r[0])).toEqual(['', '', '']); expect(out(run(cleared, T.addRows(cleared, 0, 4))).rows.map((r) => r[0])).toEqual(['1-2', '3-4', '5', '6'])
  })
  it('变成随机表：左边多一列号，原来的字都在；没有表头的补一行', () => {
    const s = open(base), a = out(run(s, T.makeRoll(s, 0, 'd6'))); expect(a.colLabels).toEqual(['{@dice d6}', '床位', '藏着什么']); expect(a.rows[0]).toEqual(['1-2', '靠门', '治疗药水']); expect(T.widthOf(a.colStyles![0])).toBeCloseTo(3)
    const b = open({ rows: [['药水'], ['信']] }); expect(out(run(b, T.makeRoll(b, 0, 'd4')))).toMatchObject({ colLabels: ['{@dice d4}', ''], rows: [['1-2', '药水'], ['3-4', '信']] })
  })
})

describe('挪行列不看光标在哪', () => {
  const two = (): EditorState => { const doc = schema.nodeFromJSON(entriesToDoc(['前面一行', { type: 'inset', entries: [{ type: 'table', ...base, colStyles: ['col-3', 'col-9'] }] }, { type: 'table', ...base }])); doc.check(); return EditorState.create({ doc, schema }) }
  const posOf = (s: EditorState, i: number): number => { const l: number[] = []; s.doc.descendants((n, p) => { if (n.type.name === 'table') l.push(p) }); return l[i]! }
  const rowsOf = (s: EditorState, i: number): string[] => { const t = s.doc.nodeAt(posOf(s, i))!, o: string[] = []; t.forEach((r) => o.push(r.firstChild!.textContent)); return o }
  const at = (s: EditorState, p: number): EditorState => s.apply(s.tr.setSelection(TextSelection.near(s.doc.resolve(p))))
  it('光标在表外、在另一张表里、表在提示框里：照样挪这一张；列宽跟着走', () => {
    for (const cursor of [1, -1]) {
      let s = two(); const box = posOf(s, 0)
      s = at(s, cursor > 0 ? cursor : posOf(s, 1) + 4)
      const r = run(s, T.moveRow(s, box, 3, 1)); expect(rowsOf(r, 0)).toEqual(['床位', '中间', '靠门', '靠窗']); expect(rowsOf(r, 1)).toEqual(['床位', '靠门', '靠窗', '中间'])
      const c = run(r, T.moveCol(r, posOf(r, 0), 0, 1)); expect(T.stylesOf(c.doc.nodeAt(posOf(c, 0))!)).toEqual(['col-9', 'col-3'])
    }
  })
  it('光标在挪的那一格里：跟着走', () => {
    let s = two(); const box = posOf(s, 0)
    s = at(s, T.cellPos(s.doc, { pos: box, row: 3, col: 0 }) + 3)
    const r = run(s, T.moveRow(s, box, 3, 1)); expect(r.selection.$from.parent.textContent).toBe('中间')
    expect(T.moveRow(s, box, 0, 2)).toBeNull(); expect(T.moveRow(s, box, 2, 2)).toBeNull()
  })
})
