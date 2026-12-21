// P8-5E 搬页：按「笔记 + 页」身份改号，所有指向这一页的东西一起走；整篇挂接不跟页走；受限来源不因搬家变公开。
import { describe, expect, it } from 'vitest'
import { movePageIn, moveImpact } from '../../src/core/map/note-move'
import { linkTag } from '../../src/core/map/note-tags'
import { entryAccess } from '../../src/core/map/note-visibility'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const pg = (id: string, entries: unknown[], extra: Row = {}): Row => ({ _id: id, name: id, type: 'text', sort: 0, flags: { [F]: { entries, ...extra } } })
const note = (id: string, pages: Row[], flags: Row = { manual: true }): Row => ({ _id: id, name: id, pages, flags: { [F]: flags } })
const raw = (): Row => ({
  journal: [note('A', [pg('a1', ['x']), pg('a2', ['y'])]), note('B', [pg('b1', ['见 ' + linkTag('A的第二页', { kind: 'note', note: 'A', page: 'a2' }) + ' 和 ' + linkTag('A整篇', { kind: 'note', note: 'A' })]), pg('a2', ['撞号页'])]), note('S', [pg('s1', ['秘密页'])], { source: 'FVTT 日志', ownershipRaw: { entry: 0, pages: {} } })],
  scenes: [{ _id: 'M', journal: 'A', journalEntryPage: 'a2', notes: [{ _id: 'pin', entryId: 'A', pageId: 'a2' }] }, { _id: 'N', journal: 'A' }],
  noteLinks: [{ holder: { kind: 'actor', actor: 'p' }, note: 'A', page: 'a2' }, { holder: { kind: 'actor', actor: 'p' }, note: 'A', page: 'a1' }, { holder: { kind: 'actor', actor: 'q' }, note: 'B' }],
})
let n = 0
const newId = () => `new${++n}`

describe('搬页', () => {
  it('列出影响：指定页挂接、主槽 / 图钉、别处正文链接；目标篇的整篇挂接会包含这一页', () => {
    expect(moveImpact(raw(), 'A', 'a2', 'B')).toEqual({ links: 1, scenes: 2, text: 1, intoWhole: 1 })
  })
  it('页编号和目标篇里的撞了：分配新页编号；指向它的一切改到（新篇，新页号）；整篇挂接留在原篇；别的页不动', () => {
    const r = movePageIn(raw(), { from: 'A', page: 'a2', to: 'B', newId })
    const j = r.raw.journal as Row[]
    const a = j.find((x) => x._id === 'A')!, b = j.find((x) => x._id === 'B')!
    expect((a.pages as Row[]).map((p) => p._id)).toEqual(['a1'])
    expect((b.pages as Row[]).map((p) => p._id)).toEqual(['b1', 'a2', r.page])
    expect(r.page).not.toBe('a2')
    const links = r.raw.noteLinks as Row[]
    expect(links[0]).toMatchObject({ note: 'B', page: r.page }); expect(links[1]).toMatchObject({ note: 'A', page: 'a1' }); expect(links[2]).toMatchObject({ note: 'B' })
    const sc = (r.raw.scenes as Row[])[0]!
    expect(sc).toMatchObject({ journal: 'B', journalEntryPage: r.page }); expect(((sc.notes as Row[])[0])).toMatchObject({ entryId: 'B', pageId: r.page })
    expect((r.raw.scenes as Row[])[1]).toMatchObject({ journal: 'A' })
    const text = JSON.stringify((b.pages as Row[])[0])
    expect(text).toContain(`trpg:note/B/${r.page}`); expect(text).toContain('trpg:note/A}') // 整篇链接不动
    expect(r.moved).toEqual({ links: 1, scenes: 2, text: 1 })
  })
  it('搬走最后一页：原篇留一页空白页；受限来源的页搬进公开篇仍带秘密标记', () => {
    const r1 = movePageIn(raw(), { from: 'S', page: 's1', to: 'A', newId })
    const j = r1.raw.journal as Row[]
    expect((j.find((x) => x._id === 'S')!.pages as Row[]).length).toBe(1)
    const moved = (j.find((x) => x._id === 'A')!.pages as Row[]).find((p) => p._id === 's1')!
    expect((moved.flags as Row)[F]).toMatchObject({ secret: true })
    expect(entryAccess(j.find((x) => x._id === 'A')!)).toBe('public')
  })
  it('不存在 / 搬到自己：拒绝，不改', () => {
    expect(() => movePageIn(raw(), { from: 'A', page: 'zz', to: 'B', newId })).toThrow(/不存在/)
    expect(() => movePageIn(raw(), { from: 'A', page: 'a1', to: 'A', newId })).toThrow(/已经在/)
  })
})
