// 再导一次的规矩（指令 §5）：只补缺、改过删过的不动、旧版空壳换掉。
import { describe, expect, it } from 'vitest'
import { cutBook } from '../../src/core/map/book-cut'
import { planBookPlace, type BookPin } from '../../src/core/map/book-place'
import { editKey } from '../../src/core/map/sources/records'

const data = [{ type: 'section', id: '000', name: '章', entries: [{ type: 'entries', id: '001', name: '村', entries: ['村子', { type: 'image', mapRegions: [{ area: '001' }, { area: '002' }] }, { type: 'entries', id: '002', name: '堂', entries: ['堂里'] }] }] }]
const cut = cutBook({ set: 's', prop: 'adventure', corpus: 'X', name: '书', data, contents: [{ name: '章', headers: ['村'] }] })
const village = cut.noteOf.get('001')!, hall = cut.noteOf.get('002')!
const source = (notes: Record<string, string> = {}) => ({ id: 'bk', reader: 'json', entry: 'X.book.json', deps: [], open: {}, uses: [{ as: 'notes' }], view: {}, name: 'X', batch: 'b', files: [{ hash: 'h', name: 'X.book.json', path: 'X.book.json', size: 1, mime: 'application/json', asset: 'a' }], notes })
const pin = (area: string, notes: string[] = [], scene = 'S'): BookPin => ({ scene, layer: 'L', feature: `f${area}`, area, notes })
const plan = (block: Record<string, unknown>, o: { full: boolean; pins: BookPin[]; fresh?: string[] }) => planBookPlace(block, { cut, full: o.full, pins: o.pins, newScenes: new Set(o.fresh ?? ['S']), source: 'bk' })
const ids = (p: ReturnType<typeof plan>) => p.notes.map((n) => n._id).sort()

describe('书放进战役', () => {
  it('只导一张图：只进图钉指的那几篇和上面的文件夹', () => {
    const p = plan({ sources: [source()] }, { full: false, pins: [pin('002')] })
    expect(ids(p)).toEqual([hall])
    expect(p.folders.map((f) => f.name)).toEqual(expect.arrayContaining(['书', '章']))
    expect(p.attaches).toEqual([{ layer: 'L', feature: 'f002', notes: [hall] }])
  })
  it('再导整本：同一节还是同一篇，只补缺', () => {
    const have = plan({ sources: [source()] }, { full: false, pins: [pin('002')] })
    const block = { journal: have.notes, folders: have.folders, sources: [source(Object.fromEntries(have.record.map((r) => [r.key, r.value])))] }
    const p = plan(block, { full: true, pins: [pin('002', [hall]), pin('001')], fresh: [] })
    expect(ids(p)).toEqual(cut.notes.map((n) => n.id).filter((id) => id !== hall).sort())
    expect(p.attaches).toEqual([{ layer: 'L', feature: 'f001', notes: [village] }])
  })
  it('下级先来、带下级的那篇后来：放进早就建好的那个文件夹，和一次导的一样', () => {
    const once = plan({ sources: [source()] }, { full: true, pins: [] }), first = plan({ sources: [source()] }, { full: false, pins: [pin('002')] })
    const rest = once.notes.filter((n) => n._id !== village)
    const p = plan({ journal: rest, folders: once.folders, sources: [source()] }, { full: true, pins: [] })
    expect(first.notes).toHaveLength(1)
    expect(p.notes.map((n) => [n._id, n.folder])).toEqual(once.notes.filter((n) => n._id === village).map((n) => [n._id, n.folder]))
  })
  it('删掉的不加回来；解除了挂接的不挂回去', () => {
    const gone = plan({ sources: [source({ [editKey('journal', hall)]: hall })] }, { full: true, pins: [pin('002')] })
    expect(ids(gone)).not.toContain(hall)
    expect(gone.attaches.filter((a) => a.feature === 'f002')).toEqual([])
    const all = plan({ sources: [source()] }, { full: true, pins: [] })
    const kept = plan({ journal: all.notes, folders: all.folders, sources: [source()] }, { full: true, pins: [pin('001')], fresh: [] })
    expect(kept.notes).toEqual([])
    expect(kept.attaches).toEqual([])
  })
  it('旧版正文只有图钉名的空壳换掉，改过的不动', () => {
    const shell = (edited: boolean) => ({ _id: 'old', name: '堂', flags: edited ? { 'trpg-assistant': { edited: true } } : {}, pages: [{ flags: { 'trpg-assistant': { entries: ['堂'] } } }] })
    const p = plan({ journal: [shell(false)], sources: [source()] }, { full: true, pins: [pin('002', ['old'])], fresh: [] })
    expect(p.drop).toEqual(['old'])
    expect(p.attaches).toEqual([{ layer: 'L', feature: 'f002', notes: [hall] }])
    expect(plan({ journal: [shell(true)], sources: [source()] }, { full: true, pins: [pin('002', ['old'])], fresh: [] }).drop).toEqual([])
  })
})
