// 全知 / 限知下能看到什么：秘密只有用户能开能关的那一个记号；导入的日志也是用户自己的，不看从哪来、不看 Foundry 的 ownership（驾驶员 2026-12-24）。原文不动，限知输出从过滤后的结构生成。
import { describe, expect, it } from 'vitest'
import { readNotes } from '../../src/core/map/journal'
import { isSecret, visibleEntries } from '../../src/core/map/note-visibility'

const F = 'trpg-assistant'
type Row = Record<string, unknown>
const page = (id: string, text: string, extra: Row = {}): Row => ({ _id: id, name: id, type: 'text', sort: 0, ...extra, flags: { [F]: { entries: [text], ...((extra.flags as Row | undefined)?.[F] as Row | undefined) } } })
const mine = (id: string, pages: Row[], flags: Row = {}): Row => ({ _id: id, name: `自写${id}`, ownership: { default: 0 }, pages, flags: { [F]: { manual: true, ...flags } } })
const imported = (id: string, pages: Row[], raw: unknown | null, flags: Row = {}): Row => ({ _id: id, name: `导入${id}`, ownership: { default: 0 }, pages, flags: { [F]: { source: 'FVTT 日志', ...(raw ? { ownershipRaw: raw } : {}), ...flags } } })
const ids = (j: Row[], sight?: 'limited') => readNotes(j, { sight }).map((n) => n.id)

describe('篇页可见性', () => {
  it('自写公开笔记：内核补了 ownership 默认 0 也不会变秘密', () => {
    const j = [mine('A', [page('p1', '公开的话', { ownership: { default: -1 } })])]
    expect(ids(j, 'limited')).toEqual(['A'])
    expect(readNotes(j, { sight: 'limited' })[0]!.pages.map((p) => p.id)).toEqual(['p1'])
  })
  it('显式秘密：篇、页、段都只对全知可见；原文保留', () => {
    const j = [mine('A', [page('p1', '明', { flags: { [F]: {} } }), page('p2', '暗页', { flags: { [F]: { secret: true } } }), { _id: 'p3', name: 'p3', type: 'text', flags: { [F]: { entries: ['外', { type: 'trpgSecret', entries: ['段里的秘密'] }] } } }]), mine('B', [page('p1', '整篇秘密')], { secret: true })]
    expect(ids(j)).toEqual(['A', 'B'])
    expect(ids(j, 'limited')).toEqual(['A'])
    const n = readNotes(j, { sight: 'limited' })[0]!
    expect(n.pages.map((p) => p.id)).toEqual(['p1', 'p3'])
    expect(n.text).not.toContain('暗页')
    expect(n.text).not.toContain('段里的秘密')
    expect(readNotes(j)[0]!.text).toContain('段里的秘密')
  })
  it('秘密：整段的、几个字的、导入日志里的秘密区，限知都去掉（含嵌套 section），全知原样', () => {
    const html = '<p>外</p><section class="secret"><p>暗</p><section><p>里</p></section></section><p>末</p>'
    expect(visibleEntries(['外{@trpgSecret 暗 {@b 门}}末', { type: 'list', items: ['{@b 粗 {@trpgSecret x}}'] }, { type: 'trpgHtml', html: '<iframe></iframe>', secret: true }, { type: 'trpgText', runs: [{ t: '明' }, { t: '暗', m: ['secret'] }] }])).toEqual(['外末', { type: 'list', items: ['{@b 粗 }'] }, { type: 'trpgText', runs: [{ t: '明' }] }])
    const j = [imported('H', [{ _id: 'h', name: 'h', type: 'text', text: { content: html } }], { entry: 2, pages: { h: null } })]
    expect(readNotes(j, { sight: 'limited' })[0]!.text).not.toContain('暗')
    expect(readNotes(j)[0]!.text).toContain('暗')
  })
})

import { pageIdsOf, stabilizePages } from '../../src/core/map/journal'
import { linkTag, linksIn, mapLinks, parseTarget } from '../../src/core/map/note-tags'

describe('稳定页编号和 trpg 链接', () => {
  const old = (): Row[] => [
    { _id: 'N', name: '旧笔记', pages: [{ name: '甲', flags: { [F]: { entries: ['x'] } } }, { _id: 'q', name: '乙', flags: { [F]: { entries: [] } } }, { name: '丙', flags: { [F]: { entries: ['x'] } } }], flags: { [F]: { manual: true } } },
    { _id: 'M', name: '别的', pages: [{ _id: 'm1', name: 'm', flags: { [F]: { entries: ['见 {@link 丙页|trpg:note/N/%232} 与 {@link 乙|trpg:note/N/q} {@link 陌生|trpg:wat/1/2}'] } } }], flags: { [F]: { manual: true } } },
  ]
  let n = 0
  const fresh = () => `id${++n}`
  it('首次需要稳定身份：缺号的页补真编号，别处写着旧 #序号 的链接同次换过去，其他页和未知标签原样', () => {
    const j = old()
    const before = JSON.stringify(j)
    const r = stabilizePages(j, 'N', pageIdsOf(j[0]), fresh)
    expect(JSON.stringify(j)).toBe(before)
    expect(Object.keys(r.map)).toEqual(['#0', '#2'])
    expect(pageIdsOf(r.journal[0])).toEqual([r.map['#0'], 'q', r.map['#2']])
    const m = (r.journal[1] as Row).pages as Row[]
    const text = ((m[0]!.flags as Row)[F] as { entries: string[] }).entries[0]!
    expect(text).toContain(`trpg:note/N/${r.map['#2']}`)
    expect(text).toContain('trpg:note/N/q')
    expect(text).toContain('{@link 陌生|trpg:wat/1/2}')
    expect(stabilizePages(r.journal, 'N', pageIdsOf(r.journal[0]), fresh).journal).toEqual(r.journal)
  })
  it('原页已变 / 有重复编号：拒绝，不改', () => {
    const j = old()
    expect(() => stabilizePages(j, 'N', ['#0', 'q'], fresh)).toThrow(/已经变了/)
    const dup: Row[] = [{ _id: 'D', name: 'd', pages: [{ _id: 'a' }, { _id: 'a' }, { name: 'z' }] }]
    expect(() => stabilizePages(dup, 'D', pageIdsOf(dup[0]), fresh)).toThrow(/重复/)
  })
  it('链接编码：编号里有 / | } 也能往返；读不懂的返回 null', () => {
    const t = { kind: 'note', note: 'a/b|c}', page: '页 1' } as const
    const tag = linkTag('去|看{看}', t)
    expect(tag).not.toMatch(/看\{/)
    const [one] = linksIn(['x ' + tag])
    expect(one!.target).toEqual(t)
    expect(parseTarget('trpg:note/')).toBeNull()
    expect(parseTarget('trpg:item/onlyone')).toBeNull()
    expect(parseTarget('trpg:note/%E0%A4%A')).toBeNull()
    expect(parseTarget('https://x')).toBeNull()
    const same = ['plain']
    expect(mapLinks(same, () => undefined)).toBe(same)
  })
})

import { setNoteSecretIn, setPageSecretIn } from '../../src/core/map/journal'
describe('标秘密', () => {
  it('整篇 / 一页标秘密后限知看不到、全知照常，取消后恢复；不改别的东西', () => {
    let j: unknown[] = [mine('A', [page('p1', 'a'), page('p2', 'b')]), mine('B', [page('q', 'c')])]
    j = setNoteSecretIn(j, 'B', true)
    j = setPageSecretIn(j, 'A', 'p2', true)
    expect(ids(j as Row[], 'limited')).toEqual(['A'])
    expect(readNotes(j, { sight: 'limited' })[0]!.pages.map((p) => p.id)).toEqual(['p1'])
    expect(readNotes(j)[1]!.secret).toBe(true)
    j = setNoteSecretIn(j, 'B', false); j = setPageSecretIn(j, 'A', 'p2', false)
    expect(ids(j as Row[], 'limited')).toEqual(['A', 'B'])
    expect(readNotes(j, { sight: 'limited' })[0]!.pages).toHaveLength(2)
  })
})

describe('导入的日志跟自己写的一样', () => {
  // ownership 写 0、写 1、写 2、-1、没写；页上写 0、没写；旧存档里还带着 ownershipRaw 的
  const cases: Array<[string, Row]> = [0, 1, 2, -1, undefined].flatMap((e) => [0, 3, undefined].flatMap((p) => [false, true].map((old): [string, Row] => {
    const own = (v: number | undefined): Row => (v === undefined ? {} : { ownership: { default: v } })
    return [`篇 ${e}，页 ${p}${old ? '，旧存档' : ''}`, { _id: 'N', name: '导入的', ...own(e), pages: [page('a', '甲'), { ...page('b', '乙'), ...own(p) }], flags: { [F]: { source: 'FVTT 日志', ...(old ? { ownershipRaw: { entry: e ?? null, pages: { a: null, b: p ?? null } } } : {}) } } }]
  })))
  it.each(cases)('%s：没有锁，限知下全看得见；设秘密有锁、看不见；取消就回来，别的一个字不改', (_n, e) => {
    const was = JSON.stringify(e), at = (j: unknown[]) => { const n = readNotes(j)[0]!, l = readNotes(j, { sight: 'limited' })[0]; return [n.secret, n.pages.map((p) => p.secret), l?.pages.map((p) => p.id) ?? '没有'] }
    expect(at([e])).toEqual([false, [false, false], ['a', 'b']])
    const on = setNoteSecretIn([e], 'N', true); expect(at(on)).toEqual([true, [true, true], '没有']); expect(at(setNoteSecretIn(on, 'N', false))).toEqual([false, [false, false], ['a', 'b']])
    const one = setPageSecretIn([e], 'N', 'b', true); expect(at(one)).toEqual([false, [false, true], ['a']]); expect(at(setPageSecretIn(one, 'N', 'b', false))).toEqual([false, [false, false], ['a', 'b']])
    for (const j of [on, one]) expect((j[0] as Row).ownership).toEqual(e.ownership); expect(JSON.stringify(e)).toBe(was)
  })
  it('只有一页的：以前标在页上的记号就是这一篇的；取消时两处一起去掉', () => {
    const e = mine('A', [page('p', '字', { flags: { [F]: { secret: true } } })]); expect([isSecret(e), readNotes([e])[0]!.secret, ids([e], 'limited')]).toEqual([true, true, []])
    const off = setNoteSecretIn([e], 'A', false); expect([isSecret(off[0] as Row), ids(off as Row[], 'limited')]).toEqual([false, ['A']])
  })
})
