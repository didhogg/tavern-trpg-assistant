// 两样东西同时在：两本书区域编号撞号、同一本的中英文、记出处的记录跟着图走。
import { describe, expect, it } from 'vitest'
import { cutBook } from '../../src/core/map/book-cut'
import { noteBooks, pickOfBook, type Book } from '../../src/core/map/book-origin'
import { planBookPlace, type BookPin } from '../../src/core/map/book-place'
import { docsOfMap, reIdDocs } from '../../src/core/map/library/docs'
import { installDocs } from '../../src/core/map/library/transfer'
import { linksOf, type LinksCtx } from '../../src/core/map/links-of'
import { editKey } from '../../src/core/map/sources/records'
import { refKey } from '../../src/core/map/refs'

const A: Book = { set: 'cn', prop: 'adventure', corpus: 'AA' }, B: Book = { set: 'cn', prop: 'adventure', corpus: 'BB' }, Aen: Book = { ...A, set: 'en' }
type C = { book: Book | null; name: string }
const named = (label: string) => (x: C): boolean => x.name.includes(label)

describe('区域编号撞号时取哪本', () => {
  const all: C[] = [{ book: A, name: '23. 喷水孔' }, { book: B, name: 'A4. 哨塔' }]
  it('认得出出处：只在那本书里找，名字对不上也不串到别的书', () => {
    expect(pickOfBook(all, B, named('区域A4'))?.name).toBe('A4. 哨塔')
    expect(pickOfBook(all, A, named('区域A4'))?.name).toBe('23. 喷水孔')
    expect(pickOfBook(all, { ...A, corpus: 'CC' }, named('A4'))).toBeNull()
    expect(pickOfBook([{ book: A, name: '甲' }, { book: Aen, name: 'x' }], Aen, () => false)?.name).toBe('x')
  })
  it('认不出出处：只有一本有就用；几本撞号时名字只对得上一本才用，否则不跳', () => {
    expect(pickOfBook([all[0]!], null, named('没有'))?.name).toBe('23. 喷水孔')
    expect(pickOfBook(all, null, named('哨塔'))?.name).toBe('A4. 哨塔')
    expect(pickOfBook(all, null, named('区域A4'))).toBeNull()
    expect(pickOfBook(all, null, () => true)).toBeNull()
  })
})

const link = '见{@area 区域A4|A4}。'
describe('关联：两个方向都按那句话在哪一篇里认', () => {
  const at = (book: Book): string => refKey({ kind: 'feature', layer: `L${book.corpus}`, feature: 'f' })
  const entryOf = (_tag: string, note?: string): string | null => (note === 'na' ? at(A) : note === 'nb' ? at(B) : null)
  const ctx: LinksCtx = { full: true, rels: () => [], bound: () => [], held: (h) => (h.kind === 'feature' && h.layer === 'LAA' ? [{ note: 'na' }] : []), pages: () => ['p'], entries: () => [link], mentioners: () => [], entryOf, visible: () => true }
  it('正向：A 书的图钉上那篇只提到 A 书的地点', () => {
    expect(linksOf({ kind: 'feature', layer: 'LBB', feature: 'f' }, ctx)).toEqual([])
    expect(linksOf({ kind: 'feature', layer: 'LAA', feature: 'f' }, { ...ctx, held: () => [{ note: 'nb' }] }).map((i) => i.key)).toEqual([at(B)])
  })
})

const data = [{ type: 'section', id: '000', name: '章', entries: [{ type: 'entries', id: '001', name: '村', entries: ['村子', { type: 'image', mapRegions: [{ area: '001' }] }] }] }]
const cut = cutBook({ set: 'cn', prop: 'adventure', corpus: 'AA', name: '书', data, contents: [{ name: '章', headers: ['村'] }] })
const village = cut.noteOf.get('001')!
const bookSource = (notes: Record<string, string>) => ({ id: 'bk', reader: 'json', entry: 'AA.book.json', deps: [], open: {}, uses: [{ as: 'notes' }], view: {}, name: 'AA', batch: 'b', location: { kind: 'library', pack: 'cn', ref: 'adventure:AA' }, files: [{ hash: 'h', name: 'AA.book.json', path: 'AA.book.json', size: 1, mime: 'application/json', asset: 'a' }], notes })
const block = () => ({
  scenes: [{ _id: 'S', name: '图', notes: [{ _id: 'pin', entryId: village }] }],
  journal: [{ _id: village, name: '村', pages: [] }, { _id: 'other', name: '别的', pages: [] }],
  sources: [bookSource({ [editKey('journal', village)]: village, [editKey('journal', 'gone')]: 'gone', [editKey('map', 'href:x.webp')]: 'S' })],
})

describe('出处记录跟着图走', () => {
  it('带走的只有「带走的笔记出自哪本」这几条', () => {
    const docs = docsOfMap(block(), 'S')!
    expect(docs.sources.map((s) => s.notes)).toEqual([{ [editKey('journal', village)]: village }])
    expect(noteBooks(docs.sources as never).get(village)).toEqual(A)
  })
  it('换了编号照样认得出；再导整本时图钉挂现在那一篇，不另建', () => {
    let n = 0
    const moved = reIdDocs(docsOfMap(block(), 'S')!, () => `new${++n}`)
    const landed = moved.notes[0]!._id as string
    expect(landed).not.toBe(village)
    expect(noteBooks(moved.sources as never).get(landed)).toEqual(A)
    const target = installDocs({}, moved)
    const pin: BookPin = { scene: String(moved.scene._id), layer: 'L', feature: 'f', area: '001', notes: [] }
    const plan = planBookPlace(target, { cut, full: true, pins: [pin], maps: [], newScenes: new Set([pin.scene]), source: 'bk2' })
    expect(plan.notes.map((x) => x._id)).not.toContain(village)
    expect(plan.attaches).toEqual([{ layer: 'L', feature: 'f', notes: [landed] }])
  })
  it('带过去以后再导整本：补的篇放回带来的那个文件夹，不另起同名的', () => {
    const more = [{ type: 'section', id: '000', name: '章', entries: [{ type: 'entries', id: '001', name: '村', entries: ['村子', { type: 'image', mapRegions: [{ area: '001' }, { area: '002' }, { area: '003' }] }, { type: 'entries', id: '002', name: '堂', entries: ['堂里'] }] }, { type: 'entries', id: '003', name: '井', entries: ['井里'] }] }]
    const big = cutBook({ set: 'cn', prop: 'adventure', corpus: 'AA', name: '书', data: more, contents: [{ name: '章', headers: ['村', '井'] }] })
    const once = planBookPlace({ sources: [] }, { cut: big, full: true, pins: [], maps: [], newScenes: new Set(), source: 'bk' }), path = (fs: Array<Record<string, unknown>>, id: unknown): string => { const f = fs.find((x) => x._id === id); return f ? `${path(fs, f.folder)}/${String(f.name)}` : '' }
    for (const kept of ['002', '003', '001']) {
      const id = big.noteOf.get(kept)!, part = planBookPlace({ sources: [] }, { cut: big, full: false, pins: [{ scene: 'S', layer: 'L', feature: 'f', area: kept, notes: [] }], maps: [], newScenes: new Set(['S']), source: 'bk' })
      const re = (x: unknown): string | null => (x ? `n-${String(x)}` : null)
      const here = { folders: part.folders.map((f) => ({ ...f, _id: re(f._id), folder: re(f.folder) })), journal: part.notes.map((n) => ({ ...n, _id: re(n._id), folder: re(n.folder) })), sources: [bookSource({ [editKey('journal', id)]: re(id)! })] }
      const p = planBookPlace(here, { cut: big, full: true, pins: [], maps: [], newScenes: new Set(), source: 'bk2' }), all = [...here.folders, ...p.folders], moved = new Map(p.moves.map((m) => [m.note, m.folder]))
      const got = [...here.journal, ...p.notes].map((n) => `${path(all, moved.get(String(n._id)) ?? n.folder)}/${String((n as { name?: unknown }).name)}`).sort()
      expect(got).toEqual(once.notes.map((n) => `${path(once.folders, n.folder)}/${String(n.name)}`).sort())
      expect(all.filter((f) => !f.folder)).toHaveLength(1)
    }
  })
  it('两张图各带一部分记录，合起来', () => {
    const docs = docsOfMap(block(), 'S')!, source = docs.sources[0]!
    const b = installDocs(installDocs({}, docs), { ...docs, scene: { _id: 'T' }, sources: [{ ...source, notes: { [editKey('journal', 'other')]: 'other' } }] })
    expect([...noteBooks(b.sources as never).keys()].sort()).toEqual([village, 'other'].sort())
  })
})
