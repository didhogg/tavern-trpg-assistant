// P8-5E 可见性：全知 / 限知下谁能看到什么（规划 §0.3 第 3 条）。原文不动，限知输出从过滤后的结构生成。
import { describe, expect, it } from 'vitest'
import { readNotes } from '../../src/core/map/journal'
import { entryAccess, pageAccess, rawOwnership, visibleEntries } from '../../src/core/map/note-visibility'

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
  it('导入笔记按原始访问解析：2 / 3 公开，0 / 1 受限；页 -1 继承篇；受限篇下的页一律受限；公开篇里显式受限的页受限', () => {
    const e = (n: number | null, pages: Record<string, number | null>) => ({ entry: n, pages })
    const pub = imported('P', [page('a', '页a'), page('b', '页b'), page('c', '页c')], e(2, { a: -1, b: 0, c: 3 }))
    const lim = imported('L', [page('a', 'x')], e(1, { a: 3 }))
    const none = imported('N', [page('a', 'x')], e(0, { a: -1 }))
    const owner = imported('O', [page('a', 'x')], e(3, { a: null }))
    const j = [pub, lim, none, owner]
    expect(ids(j, 'limited')).toEqual(['P', 'O'])
    expect(readNotes(j, { sight: 'limited' })[0]!.pages.map((p) => p.id)).toEqual(['a', 'c'])
    expect(pageAccess(lim, (lim.pages as Row[])[0]!)).toBe('restricted')
  })
  it('原文件没写访问（null）或旧档没有导入记录：限知隐藏，全知正常；不能因此改存档内容', () => {
    const noWord = imported('N1', [page('a', 'x')], { entry: null, pages: {} })
    const legacy = imported('N2', [page('a', 'x')], null)
    const before = JSON.stringify([noWord, legacy])
    expect(entryAccess(noWord)).toBe('unknown')
    expect(entryAccess(legacy)).toBe('unknown')
    expect(ids([noWord, legacy], 'limited')).toEqual([])
    expect(ids([noWord, legacy])).toEqual(['N1', 'N2'])
    expect(JSON.stringify([noWord, legacy])).toBe(before)
  })
  it('插件自己转出来的来源笔记（有 origin、没有导入记录）按公开处理', () => {
    expect(ids([{ _id: 'S', name: 's', pages: [page('a', 'x')], flags: { [F]: { origin: '["L","f"]', source: '地图包' } } }], 'limited')).toEqual(['S'])
  })
  it('秘密：整段的、几个字的、导入日志里的秘密区，限知都去掉（含嵌套 section），全知原样', () => {
    const html = '<p>外</p><section class="secret"><p>暗</p><section><p>里</p></section></section><p>末</p>'
    expect(visibleEntries(['外{@trpgSecret 暗 {@b 门}}末', { type: 'list', items: ['{@b 粗 {@trpgSecret x}}'] }, { type: 'trpgHtml', html: '<iframe></iframe>', secret: true }, { type: 'trpgText', runs: [{ t: '明' }, { t: '暗', m: ['secret'] }] }])).toEqual(['外末', { type: 'list', items: ['{@b 粗 }'] }, { type: 'trpgText', runs: [{ t: '明' }] }])
    const j = [imported('H', [{ _id: 'h', name: 'h', type: 'text', text: { content: html } }], { entry: 2, pages: { h: null } })]
    expect(readNotes(j, { sight: 'limited' })[0]!.text).not.toContain('暗')
    expect(readNotes(j)[0]!.text).toContain('暗')
  })
  it('导入时记下内核补默认值之前的原始访问值', () => {
    expect(rawOwnership({ ownership: { default: 2 }, pages: [{ _id: 'a', ownership: { default: -1 } }, { _id: 'b' }] })).toEqual({ entry: 2, pages: { a: -1, b: null } })
    expect(rawOwnership({ pages: [] })).toEqual({ entry: null, pages: {} })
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

import { setNoteFlags, setPageSecretIn } from '../../src/core/map/journal'
describe('标秘密', () => {
  it('整篇 / 一页标秘密后限知看不到、全知照常，取消后恢复；不改别的东西', () => {
    let j: unknown[] = [mine('A', [page('p1', 'a'), page('p2', 'b')]), mine('B', [page('q', 'c')])]
    j = setNoteFlags(j, 'B', { secret: true })
    j = setPageSecretIn(j, 'A', 'p2', true)
    expect(ids(j as Row[], 'limited')).toEqual(['A'])
    expect(readNotes(j, { sight: 'limited' })[0]!.pages.map((p) => p.id)).toEqual(['p1'])
    expect(readNotes(j)[1]!.secret).toBe(true)
    j = setNoteFlags(j, 'B', { secret: false }); j = setPageSecretIn(j, 'A', 'p2', false)
    expect(ids(j as Row[], 'limited')).toEqual(['A', 'B'])
    expect(readNotes(j, { sight: 'limited' })[0]!.pages).toHaveLength(2)
  })
})

describe('自己那格 ownership.default（读法，次序写死）', () => {
  const j = (own: number | undefined, flags: Row, pages: Row[] = [page('p', '字')]): Row => ({ _id: 'N', name: 'N', ...(own === undefined ? {} : { ownership: { default: own } }), pages, flags: { [F]: flags } })
  const seen = (e: Row): boolean => readNotes([e], { sight: 'limited' }).length === 1, raw = (entry: number | null, pages: Row = {}): Row => ({ source: 'FVTT 日志', ownershipRaw: { entry, pages } })
  it('秘密标记最先；然后 2 以上算公开；再照原来的：作者写 0、没写、-1 的都看不见', () => {
    expect([0, null, -1].map((x) => seen(j(0, raw(x))))).toEqual([false, false, false]); expect([0, null, -1].map((x) => seen(j(2, raw(x))))).toEqual([true, true, true])
    expect(seen(j(3, { ...raw(0), secret: true }))).toBe(false); expect(seen(j(0, { manual: true }))).toBe(true); expect(seen(j(1, raw(null)))).toBe(false)
  })
  it('页也一样：作者写 0 的页，自己那格写了 2 就看得见；页标了秘密照旧看不见', () => {
    const pages = (own: number, mine: Row = {}): Row[] => [page('p', '看得见'), { ...page('q', '页二'), ownership: { default: own }, flags: { [F]: { entries: ['页二'], ...mine } } }], n = (e: Row): number => readNotes([e], { sight: 'limited' })[0]!.pages.length
    expect(n(j(2, raw(2, { p: null, q: 0 }), pages(0)))).toBe(1); expect(n(j(2, raw(2, { p: null, q: 0 }), pages(2)))).toBe(2); expect(n(j(2, raw(2, { p: null, q: 0 }), pages(2, { secret: true })))).toBe(1)
  })
  it('锁：限知下看不见的都有锁；是作者没给看的另外说明', () => {
    const at = (e: Row) => { const n = readNotes([e])[0]!; return [n.secret, n.sealed] }
    expect([at(j(0, raw(0))), at(j(0, {})), at(j(0, { manual: true })), at(j(0, { manual: true, secret: true })), at(j(2, raw(0)))]).toEqual([[true, true], [true, true], [false, false], [true, false], [false, false]])
  })
})
