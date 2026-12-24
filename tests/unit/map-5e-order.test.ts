// 左栏【笔记】的先后、页排序、复制；访问限制和挂接一路保留。文件夹那半在 map-note-moves。
import { describe, expect, it } from 'vitest'
import { duplicateNoteIn, noteOrderIn, pageOrderIn, placeNote, placePage } from '../../src/core/map/note-order'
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
  it('页排序：页编号不变，只改 sort', () => {
    const r: Row = { journal: [note('A', [page('p1', '', {}, 100), page('p2', '', {}, 200), page('p3', '', {}, 300)])] }
    const got = placePage(r, 'A', 'p3', 'p1')
    expect(pageOrderIn((got.journal as Row[])[0]!)).toEqual(['p3', 'p1', 'p2'])
    expect(() => placePage(r, 'A', 'nope', null)).toThrow(/不存在/)
  })
})

describe('复制', () => {
  it('复制一篇：新身份、内部指向本篇页的链接改指副本、指向别处的不变；设了秘密的页副本里也是秘密，别的原样', () => {
    const imp: Row = { _id: 'I', name: '导入', folder: null, ownership: { default: 0 }, flags: { [F]: { source: 'FVTT 日志' } }, pages: [page('a', `去 ${linkTag('乙', { kind: 'note', note: 'I', page: 'b' })} 和 ${linkTag('别处', { kind: 'note', note: 'Z' })}`), page('b', '秘密正文', { secret: true })] }
    const r = duplicateNoteIn({ journal: [imp, note('Z', [page('z', '')])] }, { note: 'I', newNote: 'COPY', newId })
    const copy = (r.raw.journal as Row[]).find((x) => x._id === 'COPY')!
    expect(copy.name).toBe('导入（副本）'); expect(copy.ownership).toEqual({ default: 0 })
    const text = JSON.stringify(copy)
    expect(text).toContain(`trpg:note/COPY/${r.pages.get('b')}`)
    expect(text).toContain('trpg:note/Z')
    expect(text).not.toContain('trpg:note/I/')
    const lim = readNotes(r.raw.journal, { sight: 'limited' }).find((x) => x.id === 'COPY')!
    expect(lim.text).not.toContain('秘密正文')
    expect(readNotes(r.raw.journal).find((x) => x.id === 'COPY')!.text).toContain('秘密正文') // 全知不丢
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
