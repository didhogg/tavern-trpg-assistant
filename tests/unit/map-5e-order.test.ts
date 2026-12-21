// P8-5E R2：笔记树整理——位置、页排序、拆成独立笔记、并入、复制；访问限制和挂接一路保留。
import { describe, expect, it } from 'vitest'
import { duplicateNoteIn, duplicatePageIn, folderOrderIn, mergeImpact, mergeNotesIn, noteOrderIn, pageOrderIn, placeFolder, placeNote, placePage, splitPageIn } from '../../src/core/map/note-order'
import { readNotes } from '../../src/core/map/journal'
import { linkTag } from '../../src/core/map/note-tags'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const page = (id: string, text: string, flags: Row = {}, sort = 0): Row => ({ _id: id, name: id, type: 'text', sort, flags: { [F]: { entries: [text], ...flags } } })
const note = (id: string, pages: Row[], extra: Row = {}, flags: Row = {}): Row => ({ _id: id, name: id, folder: null, sort: 0, pages, flags: { [F]: { manual: true, ...flags } }, ...extra })
let n = 0
const newId = (): string => `NEW${++n}`.padEnd(16, 'x')
const folder = (id: string, parent: string | null = null, sort = 0): Row => ({ _id: id, name: id, type: 'JournalEntry', folder: parent, sort })

describe('位置调整（同一个动作：调序 / 换文件夹）', () => {
  const raw = (): Row => ({ folders: [folder('F1', null, 100), folder('F2', null, 200), folder('F3', 'F1', 100)], journal: [note('A', [page('a', '')], { folder: 'F1', sort: 100 }), note('B', [page('b', '')], { folder: 'F1', sort: 200 }), note('C', [page('c', '')], { folder: 'F1', sort: 300 }), note('D', [page('d', '')], { sort: 100 })] })
  it('放到某篇前面 / 最后；换文件夹；只重排涉及的两组', () => {
    expect(noteOrderIn(raw(), 'F1')).toEqual(['A', 'B', 'C'])
    expect(noteOrderIn(placeNote(raw(), 'C', { folder: 'F1', before: 'A' }), 'F1')).toEqual(['C', 'A', 'B'])
    expect(noteOrderIn(placeNote(raw(), 'A', { folder: 'F1', before: null }), 'F1')).toEqual(['B', 'C', 'A'])
    const moved = placeNote(raw(), 'B', { folder: 'F2', before: null })
    expect(noteOrderIn(moved, 'F2')).toEqual(['B'])
    expect(noteOrderIn(moved, 'F1')).toEqual(['A', 'C'])
    expect(noteOrderIn(moved, null)).toEqual(['D'])
  })
  it('目标已经变了 / 文件夹不存在 = 拒绝，不写', () => {
    expect(() => placeNote(raw(), 'A', { folder: 'F1', before: 'GONE' })).toThrow(/已经变了/)
    expect(() => placeNote(raw(), 'A', { folder: 'NOPE', before: null })).toThrow(/文件夹不存在/)
  })
  it('文件夹：调序、挪到别的文件夹下；不能挪到自己或自己的下级里', () => {
    expect(folderOrderIn(placeFolder(raw(), 'F2', { parent: null, before: 'F1' }), null)).toEqual(['F2', 'F1'])
    expect(folderOrderIn(placeFolder(raw(), 'F2', { parent: 'F1', before: null }), 'F1')).toEqual(['F3', 'F2'])
    expect(() => placeFolder(raw(), 'F1', { parent: 'F3', before: null })).toThrow(/自己/)
  })
  it('页排序：页编号不变，只改 sort', () => {
    const r: Row = { journal: [note('A', [page('p1', '', {}, 100), page('p2', '', {}, 200), page('p3', '', {}, 300)])] }
    const got = placePage(r, 'A', 'p3', 'p1')
    expect(pageOrderIn((got.journal as Row[])[0]!)).toEqual(['p3', 'p1', 'p2'])
    expect(() => placePage(r, 'A', 'nope', null)).toThrow(/不存在/)
  })
})

describe('拆成独立笔记', () => {
  const raw = (): Row => ({
    scenes: [{ _id: 'S', journal: 'A', journalEntryPage: 'p2' }], journal: [note('A', [page('p1', `见 ${linkTag('第二页', { kind: 'note', note: 'A', page: 'p2' })}`), page('p2', '第二页正文')], { folder: 'F1' })],
    noteLinks: [{ holder: { kind: 'actor', actor: 'x' }, note: 'A', page: 'p2' }], folders: [folder('F1')],
  })
  it('页变成新笔记（同文件夹、用页名）；指向这一页的挂接 / 主槽 / 正文链接改指新笔记；原篇留着其余页', () => {
    const r = splitPageIn(raw(), { note: 'A', page: 'p2', newNote: 'NEWN', newId })
    const j = r.raw.journal as Row[]
    expect(j.find((x) => x._id === 'NEWN')).toMatchObject({ name: 'p2', folder: 'F1' })
    expect(((j.find((x) => x._id === 'A')!.pages) as Row[]).map((p) => p._id)).toEqual(['p1'])
    expect((r.raw.scenes as Row[])[0]).toMatchObject({ journal: 'NEWN', journalEntryPage: 'p2' })
    expect((r.raw.noteLinks as Row[])[0]).toMatchObject({ note: 'NEWN', page: 'p2' })
    expect(JSON.stringify(j.find((x) => x._id === 'A'))).toContain('trpg:note/NEWN/p2')
  })
  it('只有一页的笔记不用拆', () => {
    expect(() => splitPageIn({ journal: [note('A', [page('p1', '')])] }, { note: 'A', page: 'p1', newNote: 'N', newId })).toThrow(/只有一页/)
  })
  it('导入公开篇里单独受限的页拆出去后，限知读不到', () => {
    const imp: Row = { _id: 'I', name: 'I', folder: null, flags: { [F]: { ownershipRaw: { entry: 3, pages: { a: 3, b: 0 } } } }, pages: [page('a', '公开'), page('b', '受限正文')] }
    const r = splitPageIn({ journal: [imp] }, { note: 'I', page: 'b', newNote: 'NEWN', newId })
    const lim = readNotes(r.raw.journal, { sight: 'limited' })
    expect(lim.map((x) => x.id)).not.toContain('NEWN')
    expect(JSON.stringify(lim)).not.toContain('受限正文')
  })
})

describe('并入其他笔记作为页', () => {
  const raw = (): Row => ({
    scenes: [{ _id: 'S', journal: 'A', journalEntryPage: 'a1' }, { _id: 'T', journal: 'B' }], layers: [{ id: 'L', data: { features: [{ id: 'f', properties: { note: ['B'] } }] } }],
    journal: [note('A', [page('a1', '甲一'), page('a2', '甲二')]), note('B', [page('b1', '乙一')])],
    noteLinks: [{ holder: { kind: 'actor', actor: 'x' }, note: 'A', page: 'a2' }],
  })
  it('影响：目标上有整篇挂接的地方，并入后会多看到这些页——列出来', () => {
    expect(mergeImpact(raw(), 'A', 'B').expands.map((e) => e.kind).sort()).toEqual(['native', 'scene'])
    expect(mergeImpact(raw(), 'B', 'A').expands).toEqual([]) // A 上只有指定页挂接，不扩大
  })
  it('并入：全部页进目标，指定页挂接 / 主槽跟着改号，来源笔记留一页空白（由调用方删除）', () => {
    const r = mergeNotesIn(raw(), { from: 'A', to: 'B', newId })
    expect(r.moved).toEqual(['a1', 'a2'])
    expect(((r.raw.journal as Row[]).find((x) => x._id === 'B')!.pages as Row[]).map((p) => p._id)).toEqual(['b1', 'a1', 'a2'])
    expect((r.raw.scenes as Row[])[0]).toMatchObject({ journal: 'B', journalEntryPage: 'a1' })
    expect((r.raw.noteLinks as Row[])[0]).toMatchObject({ note: 'B', page: 'a2' })
  })
})

describe('复制', () => {
  it('复制一篇：新身份、内部指向本篇页的链接改指副本、指向别处的不变；导入的受限页折成秘密标记（限知读不到）', () => {
    const imp: Row = { _id: 'I', name: '导入', folder: null, flags: { [F]: { source: 'FVTT 日志', ownershipRaw: { entry: 3, pages: { a: 3, b: 0 } } } }, pages: [page('a', `去 ${linkTag('乙', { kind: 'note', note: 'I', page: 'b' })} 和 ${linkTag('别处', { kind: 'note', note: 'Z' })}`), page('b', '受限正文')] }
    const r = duplicateNoteIn({ journal: [imp, note('Z', [page('z', '')])] }, { note: 'I', newNote: 'COPY', newId })
    const copy = (r.raw.journal as Row[]).find((x) => x._id === 'COPY')!
    expect(copy.name).toBe('导入（副本）')
    const text = JSON.stringify(copy)
    expect(text).toContain(`trpg:note/COPY/${r.pages.get('b')}`)
    expect(text).toContain('trpg:note/Z')
    expect(text).not.toContain('trpg:note/I/')
    const lim = readNotes(r.raw.journal, { sight: 'limited' }).find((x) => x.id === 'COPY')!
    expect(lim.text).not.toContain('受限正文')
    expect(readNotes(r.raw.journal).find((x) => x.id === 'COPY')!.text).toContain('受限正文') // 全知不丢
  })
  it('复制一页：放在本篇最后、新页编号、秘密页仍然是秘密页', () => {
    const r = duplicatePageIn({ journal: [note('A', [page('p1', '正文', { secret: true })])] }, { note: 'A', page: 'p1', newId })
    const pages = ((r.raw.journal as Row[])[0]!.pages as Row[])
    expect(pages).toHaveLength(2)
    expect(pages[1]!._id).toBe(r.page)
    expect(readNotes(r.raw.journal, { sight: 'limited' })[0]!.pages).toHaveLength(0)
  })
})

// ───── 店面：撤销、并入的挂接改挂、复制只改发起的那一处 ─────
import { computed, shallowRef } from 'vue'
import { useMapNotes } from '../../src/stores/map-notes'
describe('店面：整理动作的撤销和挂接', () => {
  const actor = { kind: 'actor', actor: 'kernel0000000001' } as const
  const other = { kind: 'actor', actor: 'kernel0000000002' } as const
  const mk = (start: Row) => {
    const b = shallowRef<Row>(start)
    const deps = { raw: computed(() => b.value), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => (b.value.scenes ?? []) as never[]), write: (fn: (m: unknown) => Row) => { b.value = fn(b.value) }, edit: async () => undefined, kernelFolder: async (o: unknown) => o, kernelJournal: async (d: Row) => d, storeBytes: async () => null, sight: () => 'full' as const }
    return { api: useMapNotes(deps as never), b }
  }
  const base = (): Row => ({ scenes: [], layers: [], journal: [note('A', [page('a1', '甲一'), page('a2', '甲二')]), note('B', [page('b1', '乙一')])], noteLinks: [{ holder: actor, note: 'A' }] })
  it('并入：整篇挂在被并入那篇上的持有者改挂目标的这几页，原笔记删掉；撤销全部回来', () => {
    const { api, b } = mk(base())
    const r = api.mergeInto('A', 'B')
    expect((b.value.journal as Row[]).map((n) => n._id)).toEqual(['B'])
    expect(api.heldOf(actor)).toEqual([{ note: 'B', scope: ['a1', 'a2'] }])
    r.undo()
    expect((b.value.journal as Row[]).map((n) => n._id).sort()).toEqual(['A', 'B'])
    expect(api.heldOf(actor)).toEqual([{ note: 'A', scope: 'whole' }])
  })
  it('并入会让目标上整篇挂接多看到页：拒绝并说明，什么都不写', () => {
    const start = base(); start.noteLinks = [{ holder: other, note: 'B' }]
    const { api, b } = mk(start)
    const before = b.value
    expect(() => api.mergeInto('A', 'B')).toThrow(/整篇挂接/)
    expect(b.value).toBe(before)
  })
  it('撤销：之后又有别的改动就不整体撤销（不覆盖）', () => {
    const { api } = mk(base())
    const undo = api.placeNoteAt('A', { folder: null, before: null })
    api.renameNoteAt('B', '改名了')
    expect(() => undo()).toThrow(/别的改动/)
  })
  it('复制成独立一份只改发起的这一处挂接，别处仍挂原文', () => {
    const start = base(); start.noteLinks = [{ holder: actor, note: 'A' }, { holder: other, note: 'A' }]
    const { api } = mk(start)
    const r = api.duplicateNote('A', actor)
    expect(api.heldOf(actor)).toEqual([{ note: r.note, scope: 'whole' }])
    expect(api.heldOf(other)).toEqual([{ note: 'A', scope: 'whole' }])
  })
})
