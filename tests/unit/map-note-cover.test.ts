// 限知下盖着的秘密：换成占位、再换回来，一个字节不变；删不掉；露出来改过再盖回去，改的在（稿 §5.4.6，过关第 7、8 条）。
import { Editor, getSchema } from '@tiptap/core'
import { history, redo, undo } from '@tiptap/pm/history'
import { AllSelection, EditorState, TextSelection, type Transaction } from '@tiptap/pm/state'
import { describe, expect, it } from 'vitest'
import { coverDoc, holds, uncoverDoc, type Unit } from '../../src/core/map/note-cover'
import { docToEntries, entriesToDoc, type NoteDoc } from '../../src/core/map/note-doc'
import { NoteHoles, hide, holesIn, openIn, reveal } from '../../src/ui/map-next/notes/cover'
import { noteSchema } from '../../src/ui/map-next/notes/schema'
void Editor
const schema = getSchema(noteSchema()), keep = [...NoteHoles.config.addProseMirrorPlugins!.call({} as never), history()]
const E: unknown[] = [
  '夜里只有{@link 杜兰|trpg:person/p}醒着。{@trpgSecret 他就是给盗贼报信的人。}后半句。', '{@b 粗的{@trpgSecret 暗{@i 斜}的}字}和{@trpgSecret {@dice 2d6}}',
  { type: 'trpgSecret', entries: ['钥匙在他枕头底下。', { type: 'table', colLabels: ['d4', '甲'], rows: [['1', '乙']] }] },
  { type: 'list', items: ['一', '二{@trpgSecret 藏}', { type: 'list', items: ['{@trpgSecret 全藏}'] }] }, { type: 'table', colLabels: ['名', '底细'], rows: [['甲', '{@trpgSecret 卧底}'], ['乙', { type: 'cell', entry: { type: 'trpgText', runs: [{ t: '花{括}号' }, { t: '暗{号', m: ['b', 'secret'] }, { t: '尾' }] } }]] },
  { type: 'inset', name: '提示', entries: ['外面', { type: 'trpgSecret', entries: ['框里的'] }] }, { type: 'trpgHtml', html: '<section class="secret"><p>原样</p></section>', secret: true }, { type: 'entries', name: '标题{@trpgSecret 后半}', entries: ['正文', { type: 'trpgSecret', entries: [{ type: 'image', href: { type: 'external', url: 'x' } }] }] }, '最后一句。',
]
const SECRET = /报信|暗|斜|2d6|钥匙|枕头|藏|卧底|框里|原样|后半"|底下|乙"/
const start = (l: unknown[]): { s: EditorState; units: Unit[] } => { const c = coverDoc(entriesToDoc(l)); const doc = schema.nodeFromJSON(c.doc); doc.check(); return { s: EditorState.create({ doc, plugins: keep }), units: c.units } }
const save = (s: EditorState, units: Unit[], open = new Set<number>(), base = E): unknown[] => docToEntries(uncoverDoc(s.doc.toJSON() as NoteDoc, units, open), base)
const go = (s: EditorState, f: (tr: Transaction) => Transaction): EditorState => { const n = s.applyTransaction(f(s.tr)).state; n.doc.check(); return n }
const J = JSON.stringify

describe('盖住、换回来', () => {
  it('打开就存：一个字节不变；盖着的文档里搜不到那些字，占位不进存档', () => {
    const { s, units } = start(E); expect(units).toHaveLength(12); expect(J(save(s, units))).toBe(J(E)); expect(J(s.doc.toJSON())).not.toMatch(/报信|枕头|卧底|框里的|暗/); expect(holds(save(s, units))).toBe(false); expect(holds(docToEntries(s.doc.toJSON() as NoteDoc))).toBe(true); expect(SECRET.test(s.doc.textContent)).toBe(false)
  })
  it('全选删除：公开的没了，秘密一块不少、次序不变、原文一字不差', () => {
    const { s, units } = start(E), gone = go(s, (tr) => tr.setSelection(new AllSelection(tr.doc)).deleteSelection()); expect(holesIn(gone.doc).map((h) => h.n)).toEqual(units.map((_, i) => i))
    const out = J(save(gone, units)); for (const w of ['他就是给盗贼报信的人。', '钥匙在他枕头底下。', '{@dice 2d6}', '全藏', '卧底', '暗{号', '框里的', '原样']) expect(out).toContain(w); for (const w of ['夜里只有', '后半句', '最后一句', '提示']) expect(out).not.toContain(w)
  })
  it('秘密前、后、中间各写一句：写的在，秘密原样', () => {
    const L = E.filter((x) => (x as { type?: string }).type !== 'entries'), { s, units } = start(L); let n = s; const put = (at: (d: EditorState) => number, t: string): void => { n = go(n, (tr) => tr.insertText(t, at(n))) }
    put(() => 1, '前'); put((d) => holesIn(d.doc)[0]!.pos + 1, '后'); put((d) => d.doc.content.size - 1, '尾')
    const out = save(n, units, new Set(), L); expect(out[0]).toBe('前夜里只有{@link 杜兰|trpg:person/p}醒着。{@trpgSecret 他就是给盗贼报信的人。}后后半句。'); expect(J(out.slice(1, -1))).toBe(J(L.slice(1, -1))); expect(out.at(-1)).toBe('最后一句。尾')
  })
  it('退格删不掉；复制出来的第二份不算', () => {
    const { s, units } = start(E), h = holesIn(s.doc)[0]!, a = go(s, (tr) => tr.delete(h.pos, h.pos + 1)); expect(J(save(a, units))).toBe(J(E))
    const b = go(s, (tr) => tr.insert(1, h.node)); expect(holesIn(b.doc).filter((x) => x.n === 0)).toHaveLength(1)
  })
})
describe('露出来、盖回去', () => {
  it('每一块露出来再盖回去，存的一个字节不变', () => {
    const { s, units } = start(E); let n = s; const open = new Set<number>()
    units.forEach((u, i) => { n = n.apply(reveal(n, i, u)!); open.add(i) }); n.doc.check(); expect(holesIn(n.doc)).toHaveLength(0); expect(J(save(n, units, open))).toBe(J(E))
    const back = [...units]; units.forEach((_, i) => { const r = hide(n, i, back.length)!; back[i] = r.units[0]!.unit; n = n.apply(r.tr); open.delete(i) }); n.doc.check(); expect(holesIn(n.doc)).toHaveLength(12); expect(J(save(n, back))).toBe(J(E))
  })
  it('露着时改了字，再盖回去，改的在；露着时删掉就是真删了', () => {
    const { s, units } = start(E), a = s.apply(reveal(s, 0, units[0]!)!); let at = 0; a.doc.descendants((x, p) => { if (x.text?.includes('报信')) at = p + 2 }); const b = go(a, (tr) => tr.insertText('改过', at)), h = hide(b, 0, units.length)!, c = b.apply(h.tr)
    expect((save(c, units.map((u, i) => (i ? u : h.units[0]!.unit)))[0] as string)).toContain('{@trpgSecret 他就改过是给盗贼报信的人。}'); let from = 0, to = 0; a.doc.descendants((x, p) => { if (x.text?.includes('报信')) { from = p; to = p + x.nodeSize } }); expect(J(save(go(a, (tr) => tr.delete(from, to)), units, new Set([0])))).not.toContain('报信')
    void TextSelection
  })
  it('边露边盖边删边撤销：每一块要么盖着、要么露着，不会变两份；撤销到底，存的一字不差', () => {
    for (let k = 1; k <= 12; k++) {
      let seed = k * 977; const rnd = (n: number): number => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % n }
      const first = start(E); let n = first.s, units = [...first.units]; const open = new Set<number>()
      const sync = (): void => { const h = holesIn(n.doc).map((x) => x.n), o = openIn(n.doc); expect(new Set(h).size).toBe(h.length); for (const i of h) { expect(o.has(i)).toBe(false); open.delete(i) } for (const i of o) open.add(i); const inside = new Set(h); for (const i of inside) for (const m of J(units[i]).matchAll(/"type":"hidden(?:Text|Block)","attrs":\{"n":(\d+)/g)) inside.add(Number(m[1])); units.forEach((_, i) => { if (!inside.has(i)) expect(open.has(i)).toBe(true) }); expect(holds(save(n, units, open))).toBe(false) }
      for (let i = 0; i < 120; i++) {
        const size = n.doc.content.size, a = rnd(size + 1), what = rnd(8), u = rnd(units.length)
        if (what === 0) { const r = reveal(n, u, units[u]!); if (r) { open.add(u); n = n.apply(r) } }
        else if (what === 1) { const r = hide(n, u, units.length); if (r) { expect(open.has(u)).toBe(true); units = [...units]; for (const x of r.units) units[x.n] = x.unit; open.delete(u); n = n.apply(r.tr) } }
        else if (what === 2) undo(n, (tr) => { n = n.applyTransaction(tr).state })
        else if (what === 3) redo(n, (tr) => { n = n.applyTransaction(tr).state })
        else n = go(n, (tr) => { const from = TextSelection.near(tr.doc.resolve(a)).from; return what < 6 ? tr.insertText('字', from) : tr.setSelection(TextSelection.between(tr.doc.resolve(a), tr.doc.resolve(Math.min(size, a + rnd(25))))).deleteSelection() })
        n.doc.check(); sync()
      }
    }
    const { s, units } = start(E); let n = go(s, (tr) => tr.setSelection(new AllSelection(tr.doc)).deleteSelection()); n = go(n, (tr) => tr.insertText('新写的', 1)); while (undo(n)) undo(n, (tr) => { n = n.applyTransaction(tr).state }); expect(J(save(n, units))).toBe(J(E))
  })
  it('露着时从中间分了段，再盖回去：两截都盖着，都在', () => {
    const { s, units } = start(E), a = s.apply(reveal(s, 0, units[0]!)!); let at = 0; a.doc.descendants((x, p) => { if (x.text?.includes('报信')) at = p + 3 })
    const b = go(a, (tr) => tr.split(at)), h = hide(b, 0, units.length)!, all = [...units]; for (const x of h.units) all[x.n] = x.unit; const c = go(b.apply(h.tr), (tr) => tr.insertText('新', 1))
    expect(h.units).toHaveLength(2); expect(holesIn(c.doc)).toHaveLength(13); expect(save(c, all).slice(0, 2)).toEqual(['新夜里只有{@link 杜兰|trpg:person/p}醒着。{@trpgSecret 他就是}', '{@trpgSecret 给盗贼报信的人。}后半句。'])
  })
  it('几种随手乱删，盖着的总在', () => {
    let seed = 7; const rnd = (n: number): number => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n }
    const { s, units } = start(E); let n = s
    for (let i = 0; i < 400; i++) { const size = n.doc.content.size, a = rnd(size + 1), b = Math.min(size, a + rnd(30)); n = go(n, (tr) => { try { return rnd(3) ? tr.setSelection(TextSelection.between(tr.doc.resolve(a), tr.doc.resolve(b))).deleteSelection() : tr.insertText('字', TextSelection.near(tr.doc.resolve(a)).from) } catch { return tr } }); expect(holesIn(n.doc).map((h) => h.n).sort((x, y) => x - y)).toEqual(units.map((_, k) => k)) }
    const out = J(save(n, units)); for (const w of ['他就是给盗贼报信的人。', '卧底', '暗{号', '框里的', '原样']) expect(out).toContain(w)
  })
})
