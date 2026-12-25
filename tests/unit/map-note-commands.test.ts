// 编辑动作（稿 §5.4.5～§5.4.9）：换样子、设秘密、挪、跳出块。用编辑器同一份规矩（schema.ts）建文档，做一步，看变成什么。
import { getSchema } from '@tiptap/core'
import { EditorState, NodeSelection, TextSelection, type Transaction } from '@tiptap/pm/state'
import type { Node as PMNode } from '@tiptap/pm/model'
import { describe, expect, it } from 'vitest'
import { docToEntries, entriesToDoc, readsBack } from '../../src/core/map/note-doc'
import { noteSchema } from '../../src/ui/map-next/notes/schema'
import * as C from '../../src/ui/map-next/notes/commands'

const schema = getSchema(noteSchema())
/** 从正文开一份，选中 from～to 这些字（找到第一处）；collapse = 光标停在 from 前面。 */
function open(entries: unknown[], from?: string, to?: string): EditorState {
  const doc = schema.nodeFromJSON(entriesToDoc(entries)); doc.check()
  const at = (s: string, end = false): number => { let p = -1; doc.descendants((n, pos) => { if (p < 0 && n.isText && n.text!.includes(s)) p = pos + n.text!.indexOf(s) + (end ? s.length : 0) }); if (p < 0) throw new Error(`没有「${s}」`); return p }
  const s = EditorState.create({ doc, schema })
  return from === undefined ? s : s.apply(s.tr.setSelection(TextSelection.create(doc, at(from), to === undefined ? at(from) : at(to, true))))
}
const run = (s: EditorState, f: (s: EditorState, d: (tr: Transaction) => void) => unknown): EditorState => { let out = s; f(s, (tr) => { out = s.apply(tr); out.doc.check() }); return out }
const entries = (s: EditorState): unknown[] => docToEntries(s.doc.toJSON() as never)
const caret = (s: EditorState): string => { const { $from } = s.selection; return `${$from.parent.textBetween(0, $from.parentOffset, '', '□')}|${$from.parent.textBetween($from.parentOffset, $from.parent.content.size, '', '□')}` }
const emptyAt = (s: EditorState, n: number): EditorState => { let k = 0, p = 0; s.doc.descendants((x: PMNode, pos) => { if (x.type.name === 'paragraph' && !x.content.size && k++ === n) p = pos + 1 }); return s.apply(s.tr.setSelection(TextSelection.create(s.doc, p))) }
const turn = (k: C.Kind) => (s: EditorState, d: (tr: Transaction) => void) => C.turnInto(s, d, k)

describe('换样子', () => {
  it('光标在哪一段就变哪一段，光标还在原来那个字上', () => {
    const s = run(open(['甲', '乙丙', '丁'], '丙'), turn('h1'))
    expect(entries(s)).toEqual(['甲', { type: 'entries', name: '乙丙', entries: ['丁'] }]); expect(caret(s)).toBe('乙|丙'); expect(C.kindAt(s)).toBe('h1')
  })
  it('选中几段一起变；全是这种列表再点一次变回正文', () => {
    const s = run(open(['甲', '乙', '丙'], '甲', '乙'), turn('ul'))
    expect(entries(s)).toEqual([{ type: 'list', items: ['甲', '乙'] }, '丙'])
    expect(entries(run(s, turn('ul')))).toEqual(['甲', '乙', '丙'])
    expect(entries(run(s, turn('task')))).toEqual([{ type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: '甲', checked: false }, { type: 'item', entry: '乙', checked: false }] }, '丙'])
  })
  it('列表中间一项变成标题：前后各自还是列表，它下面套着的往外提，字都在', () => {
    const s = run(open([{ type: 'list', items: ['一', '二', { type: 'list', items: ['二甲', '二乙'] }, '三'] }], '二'), turn('h2'))
    expect(entries(s)).toEqual([{ type: 'list', items: ['一'] }, { type: 'entries', entries: [{ type: 'entries', name: '二', entries: [{ type: 'list', items: ['二甲', '二乙', '三'] }] }] }])
  })
  it('引文、提示框：框起来；里面的标题变粗体；再点一次框没了字留着；引文换提示框，"谁说的"不丢', () => {
    const s = run(open([{ type: 'entries', name: '题', entries: ['字'] }], '题', '字'), turn('callout'))
    expect(entries(s)).toEqual([{ type: 'inset', entries: ['{@b 题}', '字'] }])
    expect(entries(run(s, turn('callout')))).toEqual(['{@b 题}', '字'])
    const q = open([{ type: 'quote', entries: ['引'], by: '杜兰' }], '引')
    expect(entries(run(q, turn('callout')))).toEqual([{ type: 'inset', entries: ['引', '—— 杜兰'] }])
    expect(entries(run(q, turn('quote')))).toEqual(['引', '—— 杜兰'])
  })
  it('放不了的说原因，不动', () => {
    const cell = open([{ type: 'table', colLabels: ['头'], rows: [['格']] }], '格')
    expect(C.whyNotKind(cell, 'h1')).toBe('格子里只能是一段字'); expect(C.turnInto(cell, undefined, 'ul')).toBe(false)
    expect(C.whyNotKind(open([{ type: 'inset', entries: ['字'] }], '字'), 'h1')).toContain('放不了标题')
    expect(C.whyNotKind(open([{ type: 'inset', entries: ['字'] }], '字'), 'ul')).toBeNull()
  })
  it('缩进：最多比上一项深一层、最多 5 层，套着的跟着走；第一层再往外变成正文', () => {
    const s = open([{ type: 'list', items: ['一', '二', { type: 'list', items: ['二甲'] }] }], '二')
    expect(entries(run(s, (a, d) => C.indent(a, d, 1)))).toEqual([{ type: 'list', items: ['一', { type: 'list', items: ['二', { type: 'list', items: ['二甲'] }] }] }])
    expect(entries(run(open([{ type: 'list', items: ['一'] }], '一'), (a, d) => C.indent(a, d, 1)))).toEqual([{ type: 'list', items: ['一'] }])
    expect(entries(run(s, (a, d) => C.indent(a, d, -1)))).toEqual([{ type: 'list', items: ['一'] }, '二', { type: 'list', items: ['二甲'] }])
  })
})

describe('秘密', () => {
  it('选中半句变黄，再点一次取消；一半黄一半不黄，点一次全变黄', () => {
    const s = run(open(['夜里只有他醒着'], '只有', '他'), C.toggleSecret)
    expect(entries(s)).toEqual(['夜里{@trpgSecret 只有他}醒着']); expect(C.secretAt(s)).toBe('text')
    expect(entries(run(s, C.toggleSecret))).toEqual(['夜里只有他醒着'])
    const half = s.apply(s.tr.setSelection(TextSelection.create(s.doc, 1, 8)))
    expect(entries(run(half, C.toggleSecret))).toEqual(['{@trpgSecret 夜里只有他醒着}'])
  })
  it('光标在黄底中间点一下：取消这一整片；在普通字里点一下：接着打的是黄底', () => {
    const s = open(['a{@trpgSecret bcd}e'], 'cd')
    expect(entries(run(s, C.toggleSecret))).toEqual(['abcde'])
    const t = run(open(['ab'], 'b'), C.toggleSecret), x = t.apply(t.tr.insertText('X'))
    expect(entries(x)).toEqual(['a{@trpgSecret X}b'])
    // 写完停在末尾再点一次：写好的还是秘密，接着打的是普通字；再点一次又是黄底
    const done = run(x, C.toggleSecret); expect(entries(done.apply(done.tr.insertText('Y')))).toEqual(['a{@trpgSecret X}Yb'])
    const again = run(done, C.toggleSecret); expect(entries(again.apply(again.tr.insertText('Z')))).toEqual(['a{@trpgSecret XZ}b'])
  })
  it('选中几段：整块；里面原来的秘密并成一层；取消以后一段不少。框里的几段也行', () => {
    const s = run(open(['甲', '乙', { type: 'hr' }, '丙'], '甲', '丙'), C.toggleSecret)
    expect(entries(s)).toEqual([{ type: 'trpgSecret', entries: ['甲', '乙', { type: 'hr' }, '丙'] }])
    expect(entries(run(s, C.toggleSecret))).toEqual(['甲', '乙', { type: 'hr' }, '丙'])
    expect(entries(run(open([{ type: 'trpgSecret', entries: ['甲'] }, '乙'], '甲', '乙'), C.toggleSecret))).toEqual([{ type: 'trpgSecret', entries: ['甲', '乙'] }])
    expect(entries(run(open([{ type: 'trpgSecret', entries: ['甲'] }, { type: 'trpgSecret', entries: ['乙'] }], '甲', '乙'), C.toggleSecret))).toEqual(['甲', '乙'])
    expect(entries(run(open([{ type: 'quote', entries: ['甲', '乙', '丙'] }], '甲', '乙'), C.toggleSecret))).toEqual([{ type: 'quote', entries: [{ type: 'trpgSecret', entries: ['甲', '乙'] }, '丙'] }])
  })
  it('列表里的几项、点中一张图', () => {
    expect(entries(run(open([{ type: 'list', items: ['一', '二'] }], '一', '二'), C.toggleSecret))).toEqual([{ type: 'list', items: ['{@trpgSecret 一}', '{@trpgSecret 二}'] }])
    const s = open(['x', { type: 'image', href: { type: 'external', url: 'a.png' } }]), img = s.apply(s.tr.setSelection(NodeSelection.create(s.doc, 3)))
    expect(entries(run(img, C.toggleSecret))).toEqual(['x', { type: 'trpgSecret', entries: [{ type: 'image', href: { type: 'external', url: 'a.png' } }] }])
  })
  it('停在最后面按 →：接着打的是普通字；清掉格式不清秘密', () => {
    const s = open(['a{@trpgSecret bc}'], 'bc'), end = s.apply(s.tr.setSelection(TextSelection.create(s.doc, 4))), out = run(end, C.leaveSecret)
    expect(entries(out.apply(out.tr.insertText('d')))).toEqual(['a{@trpgSecret bc}d'])
    expect(C.leaveSecret(out, undefined)).toBe(false)
    expect(entries(run(open(['{@b {@trpgSecret 甲乙}}'], '甲', '乙'), C.clearLook))).toEqual(['{@trpgSecret 甲乙}'])
  })
})

describe('挪、复制、删、插', () => {
  it('往上往下挪：段落、列表里的一项（连套着的）、整块；到头不动', () => {
    expect(entries(run(open(['甲', '乙', '丙'], '乙'), (s, d) => C.moveUnit(s, d, 1)))).toEqual(['甲', '丙', '乙'])
    expect(entries(run(open([{ type: 'list', items: ['一', '二', { type: 'list', items: ['二甲'] }] }], '二'), (s, d) => C.moveUnit(s, d, -1)))).toEqual([{ type: 'list', items: ['二', { type: 'list', items: ['二甲'] }, '一'] }])
    expect(entries(run(open([{ type: 'inset', entries: ['框', '里'] }, '外'], '外'), (s, d) => C.moveUnit(s, d, -1)))).toEqual(['外', { type: 'inset', entries: ['框', '里'] }])
    expect(entries(run(open(['甲', '乙'], '甲'), (s, d) => C.moveUnit(s, d, -1)))).toEqual(['甲', '乙'])
    expect(caret(run(open(['甲', '乙丙'], '丙'), (s, d) => C.moveUnit(s, d, -1)))).toBe('乙|丙')
  })
  it('复制一份、删掉', () => {
    expect(entries(run(open(['甲', '乙'], '甲'), (s, d) => C.copyUnit(s, d)))).toEqual(['甲', '甲', '乙'])
    expect(entries(run(open([{ type: 'list', items: ['一', '二'] }], '一'), (s, d) => C.dropUnit(s, d)))).toEqual([{ type: 'list', items: ['二'] }])
    expect(entries(run(open(['只有一段'], '只'), (s, d) => C.dropUnit(s, d)))).toEqual([''])
  })
  it('放一块：空行就换掉，不是空行放下面；放不下的地方不放', () => {
    const hr = schema.nodes.horizontalRule!.create()
    expect(entries(run(emptyAt(open(['', '乙']), 0), (s, d) => C.putBlock(s, d, hr)))).toEqual([{ type: 'hr' }, '乙'])
    expect(entries(run(open(['甲', '乙'], '甲'), (s, d) => C.putBlock(s, d, hr)))).toEqual(['甲', { type: 'hr' }, '乙'])
    const inBox = open([{ type: 'inset', entries: ['字'] }], '字')
    expect(C.fits(inBox, 'callout')).toBe(false); expect(C.fits(inBox, 'table')).toBe(true); expect(C.putBlock(inBox, undefined, schema.nodes.callout!.create(null, schema.nodes.paragraph!.create()))).toBe(false)
  })
})

describe('从块里出来', () => {
  const inBox = (e: unknown[], n = 0): EditorState => emptyAt(open(e), n)
  it('空的一行按回车：在最后 = 出到下面；在中间 = 框分成两个，名字那一行在上面那个、"谁说的"那一行在下面那个', () => {
    const s = run(inBox([{ type: 'inset', name: '名', entries: ['甲', ''] }]), C.enterOut)
    expect(s.doc.toJSON().content.map((n: { type: string }) => n.type)).toEqual(['callout', 'paragraph']); expect(s.selection.$from.depth).toBe(1)
    expect(entries(run(inBox([{ type: 'quote', entries: ['甲', '', '乙'], by: '谁' }]), C.enterOut))).toEqual([{ type: 'quote', entries: ['甲'] }, '', { type: 'quote', entries: ['乙', '—— 谁'] }])
    expect(entries(run(inBox([{ type: 'trpgSecret', entries: ['甲', ''] }, '乙']), C.enterOut))).toEqual([{ type: 'trpgSecret', entries: ['甲'] }, '', '乙'])
  })
  it('Ctrl+回车跳到下面，Ctrl+Shift+回车跳到上面；旁边已经空着一行就用它', () => {
    const e = [{ type: 'inset', entries: [{ type: 'table', colLabels: ['头'], rows: [['格']] }] }]
    const one = run(open(e, '格'), (s, d) => C.jumpOut(s, d)); expect(one.selection.$from.depth).toBe(2) // 先出表格，还在框里
    const two = run(one, (s, d) => C.jumpOut(s, d)); expect(two.selection.$from.depth).toBe(1); expect(two.doc.childCount).toBe(2)
    expect(run(open(e, '格'), (s, d) => C.jumpOut(s, d, true)).doc.firstChild!.firstChild!.type.name).toBe('paragraph')
    const list = run(open([{ type: 'list', items: ['一', { type: 'list', items: ['深'] }] }, ''], '深'), (s, d) => C.jumpOut(s, d)); expect(list.doc.childCount).toBe(2); expect(list.selection.$from.depth).toBe(1)
  })
  it('↓ 走到底再按一次、↑ 走到顶再按一次：外面空出一行；没到头不管', () => {
    const s = open([{ type: 'inset', entries: ['甲', '乙'] }], '乙')
    expect(run(s, (a, d) => C.walkOut(a, d, false)).doc.lastChild!.type.name).toBe('paragraph'); expect(C.walkOut(s, undefined, true)).toBe(false)
    expect(run(open([{ type: 'inset', entries: ['甲', '乙'] }], '甲'), (a, d) => C.walkOut(a, d, true)).doc.firstChild!.type.name).toBe('paragraph')
    expect(C.walkOut(open(['普通'], '普'), undefined, false)).toBe(false)
  })
  it('行首按退格：标题变正文；列表往外一层；框里第一行 = 框没了字留着；秘密不会因为退格变成公开的', () => {
    expect(entries(run(open([{ type: 'entries', name: '题', entries: ['字'] }], '题'), C.backspaceAtStart))).toEqual(['题', '字'])
    expect(entries(run(open([{ type: 'list', items: ['一'] }], '一'), C.backspaceAtStart))).toEqual(['一'])
    expect(entries(run(open([{ type: 'inset', name: '名', entries: ['甲', '乙'] }], '名'), C.backspaceAtStart))).toEqual(['{@b 名}', '甲', '乙'])
    const secret = open([{ type: 'trpgSecret', entries: ['暗'] }], '暗'); expect(C.backspaceAtStart(secret, undefined)).toBe(true); expect(entries(run(secret, C.backspaceAtStart))).toEqual([{ type: 'trpgSecret', entries: ['暗'] }])
  })
  it('前面是一整块：先选中，不一下子删；前面是框：光标退进去，这一行有字就不动它', () => {
    const s = run(open([{ type: 'hr' }, '字'], '字'), C.backspaceAtStart); expect(s.selection).toBeInstanceOf(NodeSelection); expect(entries(s)).toEqual([{ type: 'hr' }, '字'])
    const b = run(open([{ type: 'trpgSecret', entries: ['暗'] }, '明'], '明'), C.backspaceAtStart); expect(entries(b)).toEqual([{ type: 'trpgSecret', entries: ['暗'] }, '明']); expect(caret(b)).toBe('暗|')
  })
  it('加块、出来、再加，三十次：加不出套娃，随时合规矩', () => {
    let s = open([''])
    for (let i = 0; i < 30; i++) { s = run(s, turn(i % 2 ? 'quote' : 'callout')); s = s.apply(s.tr.insertText(String(i))); s = run(s, (a, d) => C.jumpOut(a, d)) }
    expect(entries(s)).toHaveLength(30); expect(JSON.stringify(entries(s))).not.toMatch(/"entries":\[\{"type":"(?:inset|quote)"/)
  })
})

describe('乱按两千次', () => {
  it.each([20261224, 7, 99])('种子 %i：每一步都合规矩；存一遍读一遍和屏幕上一样；只换样子不会少字', (from) => {
    let seed = from
    const rnd = (n: number): number => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) % n }, done: Record<number, number> = {}
    const words = ['甲', '乙丙', '{', '}', '|', '{@b 粗}', 'a b', '{@dice 2d6}', 'DC 15'], kinds: C.Kind[] = ['p', 'h1', 'h2', 'ul', 'ol', 'task', 'quote', 'callout']
    const start = ['开头', { type: 'list', items: ['一', { type: 'list', items: ['二'] }, '三'] }, { type: 'inset', name: '名', entries: ['框', { type: 'trpgSecret', entries: ['框里暗'] }] }, { type: 'table', colLabels: ['头', '头二'], rows: [['格', '{@trpgSecret 暗格}']] }, { type: 'quote', entries: ['引'], by: '谁' }, { type: 'trpgSecret', entries: ['暗', { type: 'hr' }, '更暗'] }, '收尾']
    let s = open(start)
    const text = (x: EditorState): string => x.doc.textContent.replace(/\s/g, '')
    /** 只比有哪些字，不比先后（挪会换先后；框的名字、谁说的变成正文是多出来，不算少）。 */
    const missing = (a: string, b: string): string => { const l = [...b]; return [...a].filter((c) => { const i = l.indexOf(c); if (i < 0) return true; l.splice(i, 1); return false }).join('') }
    for (let i = 0; i < 2000; i++) {
      const size = s.doc.content.size, a = rnd(size), b = rnd(3) ? a : rnd(size), sel = TextSelection.between(s.doc.resolve(a), s.doc.resolve(b)); s = s.apply(s.tr.setSelection(sel))
      const was = text(s), op = rnd(12), step = [
        turn(kinds[rnd(kinds.length)]!), turn(kinds[rnd(kinds.length)]!), C.toggleSecret, C.clearLook, (x: EditorState, d: (tr: Transaction) => void) => C.indent(x, d, rnd(2) ? 1 : -1), (x: EditorState, d: (tr: Transaction) => void) => C.moveUnit(x, d, rnd(2) ? 1 : -1),
        (x: EditorState, d: (tr: Transaction) => void) => C.jumpOut(x, d, !rnd(2)), C.enterOut, C.backspaceAtStart, (x: EditorState, d: (tr: Transaction) => void) => C.walkOut(x, d, !rnd(2)), C.leaveSecret, (x: EditorState, d: (tr: Transaction) => void) => d(x.tr.insertText(words[rnd(words.length)]!, x.selection.to)),
      ][op]!
      const before = s
      s = run(s, step)
      if (!before.doc.eq(s.doc)) done[op] = (done[op] ?? 0) + 1
      const lost = missing(was, text(s)); if (lost) throw new Error(`第 ${i} 步（${op}）少了「${lost}」`)
      const out = entries(s); if (!readsBack(s.doc.toJSON() as never, out)) throw new Error(`第 ${i} 步（${op}）存了读回来不一样\n屏幕 ${JSON.stringify(s.doc.toJSON().content)}\n读回 ${JSON.stringify(entriesToDoc(out).content)}`)
      if (size > 900) s = open(start)
    }
    // 真的都动过，不是空转（清掉格式这份里少有粗斜，不算；离开秘密不改字）
    for (const op of [0, 2, 4, 5, 6, 8, 11]) expect(done[op] ?? 0).toBeGreaterThan(5)
  })
})

describe('选中着一整块时打字', () => {
  it('在下面另起一行，那一块还在；下面本来就有空行就用它；选中的是字就不管', () => {
    const pick = (l: unknown[]): EditorState => { const s = open(l); return s.apply(s.tr.setSelection(NodeSelection.create(s.doc, 0))) }, hr = { type: 'hr' }
    const a = run(pick([hr, '后']), (s, d) => C.writeBelow(s, d)); expect(a.doc.childCount).toBe(3); expect(a.doc.child(0).type.name).toBe('horizontalRule'); expect(a.selection.$from.parent.content.size).toBe(0)
    const b = run(pick([hr, '', '后']), (s, d) => C.writeBelow(s, d)); expect(b.doc.childCount).toBe(3)
    expect(C.writeBelow(open(['字'], '字'), undefined)).toBe(false)
  })
})
