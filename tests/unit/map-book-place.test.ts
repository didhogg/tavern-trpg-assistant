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
const plan = (block: Record<string, unknown>, o: { full: boolean; pins: BookPin[]; fresh?: string[] }) => planBookPlace(block, { cut, full: o.full, pins: o.pins, maps: [], newScenes: new Set(o.fresh ?? ['S']), source: 'bk' })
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
  it('删掉的再导就回来；还在的不重建，没有新进来的图时解除过的不挂回去', () => {
    const gone = plan({ sources: [source({ [editKey('journal', hall)]: hall })] }, { full: true, pins: [pin('002')] })
    expect(ids(gone)).toContain(hall)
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

describe('整图说明（支线 BUG-3）：图直接在哪一节里，就把那一节挂到整张图上', () => {
  const pages = [{ type: 'section', id: '000', name: '章', entries: [{ type: 'entries', id: '001', name: '巢穴', entries: ['总览', { type: 'gallery', images: [
    { type: 'image', id: 'm1', imageType: 'map', href: { type: 'internal', path: 'a.webp' }, mapRegions: [{ area: '002' }] },
    { type: 'image', imageType: 'mapPlayer', href: { type: 'internal', path: 'a-player.webp' } }] }, { type: 'entries', id: '002', name: '1 洞口', entries: ['洞口'] }] }] }]
  const book = cutBook({ set: 's', prop: 'adventure', corpus: 'Y', name: '书', data: pages, contents: [{ name: '章', headers: ['巢穴'] }] })
  const home = book.noteOf.get('001')!
  const run = (block: Record<string, unknown>, maps: Array<{ map: string; scene: string }>, fresh: string[], full = false) => planBookPlace(block, { cut: book, full, pins: [], maps, newScenes: new Set(fresh), source: 'bk' })
  const at = [{ map: 'm1', scene: 'S' }, { map: 'href:a-player.webp', scene: 'P' }]
  const scenes = (s: Record<string, unknown> = {}) => ({ scenes: [{ _id: 'S', ...s }, { _id: 'P' }], sources: [source()] })

  it('DM 版和玩家版都挂；只挑单张图时那一节的笔记也进来', () => {
    const p = run(scenes(), at, ['S', 'P'])
    expect(p.notes.map((n) => n._id)).toEqual([home])
    expect(p.scenes).toEqual([{ scene: 'S', note: home }, { scene: 'P', note: home }])
  })
  it('已经有整图说明的不换；没有新放进来的图时不挂回去', () => {
    expect(run(scenes({ journal: 'mine' }), at.slice(0, 1), ['S']).scenes).toEqual([])
    const all = run({ sources: [source()] }, [], [], true)
    const kept = run({ ...scenes(), journal: all.notes, folders: all.folders }, at, [], true)
    expect(kept.scenes).toEqual([])
    const linked = { ...scenes(), journal: all.notes, folders: all.folders, noteLinks: [{ note: 'mine', holder: { kind: 'scene', scene: 'S' } }] }
    expect(run(linked, at.slice(0, 1), ['S']).scenes).toEqual([])
  })
  it('覆盖：挂过、现在没有 = 解除过，不挂回；没记过的旧图挂上；删图重导（不是覆盖）照挂', () => {
    const first = run(scenes(), at.slice(0, 1), ['S'])
    const record = first.record.filter((r) => r.key === editKey('mapnote', 'm1'))
    expect(record).toEqual([{ source: 'bk', key: editKey('mapnote', 'm1'), value: home }])
    const had = { scenes: [{ _id: 'S' }], journal: first.notes, folders: first.folders, sources: [source(Object.fromEntries(first.record.map((r) => [r.key, r.value])))] }
    const again = (block: Record<string, unknown>, over: string[]) => planBookPlace(block, { cut: book, full: false, pins: [], maps: at.slice(0, 1), newScenes: new Set(['S']), overwritten: new Set(over), source: 'bk' }).scenes
    expect(again(had, ['S'])).toEqual([])
    expect(again(scenes(), ['S'])).toEqual([{ scene: 'S', note: home }])
    expect(again(had, [])).toEqual([{ scene: 'S', note: home }])
  })
  it('认不出这张图的一节 = 不挂', () => {
    expect(run(scenes(), [{ map: 'other', scene: 'S' }], ['S']).scenes).toEqual([])
  })
})
