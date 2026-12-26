// 一份原件挂在几张图上（整本导入的图钉）：取一张图、算目录、算删除损失和地点数时都只按自己的 part 认，不按张数相乘。
import { describe, expect, it } from 'vitest'
import { docsOfMap } from '../../src/core/map/library/docs'
import { deleteAtlas } from '../../src/core/map/atlas'
import { deleteScene } from '../../src/core/map/ops'
import { lossOf } from '../../src/core/map/cut'
import { mapCatalogs } from '../../src/core/map/content/catalog'
import { shownUses } from '../../src/core/map/content/tables'
import { editKey, type SourceDoc } from '../../src/core/map/sources/records'

const scene = (id: string, folder?: string) => ({ _id: id, name: id, ...(folder ? { folder } : {}) })
const block = (uses: Array<[string, string]>) => ({
  scenes: uses.map(([id]) => scene(id)), layers: [], folders: [],
  journal: [{ _id: 'na', name: '甲', pages: [] }, { _id: 'nb', name: '乙', pages: [] }],
  sources: [{ id: 's', reader: 'fvtt', entry: 'book.scenes.json', deps: [], open: {}, view: {}, name: 'book', files: [], uses: uses.map(([id, part]) => ({ as: 'data', scene: id, part })), edits: { [editKey('a/notes', '1')]: { properties: { note: ['na'] } }, [editKey('b/notes', '1')]: { properties: { note: ['nb'] } } } }],
})
const notesOf = (uses: Array<[string, string]>, id: string) => docsOfMap(block(uses), id)!.notes.map((n) => n._id)

describe('几张图共用一份原件', () => {
  it('每张图只带自己的笔记', () => {
    expect(notesOf([['a', 'a'], ['b', 'b']], 'a')).toEqual(['na'])
    expect(notesOf([['a', 'a'], ['b', 'b']], 'b')).toEqual(['nb'])
  })
  it('战役图编号和原件里的编号不一样（放进过别的战役）：照原件里的认', () => {
    expect(notesOf([['x', 'a'], ['y', 'b']], 'x')).toEqual(['na'])
    expect(notesOf([['x', 'a'], ['y', 'b']], 'y')).toEqual(['nb'])
  })
  it('两张战役图用同一张原图：副本也带得上', () => {
    expect(notesOf([['a', 'a'], ['a2', 'a']], 'a2')).toEqual(['na'])
    expect(notesOf([['a', 'a'], ['a2', 'a']], 'a')).toEqual(['na'])
  })
  it('删其中一张图、算目录和算地点数时，不串到别的图上', () => {
    const raw = block([['a', 'a'], ['b', 'b']])
    const delA = deleteScene(raw, 'a')
    const lossA = lossOf(raw, delA.map)
    expect(lossA.notes).toEqual([{ note: 'na', page: null, name: '甲', elsewhere: false }])

    const cats = mapCatalogs({ scenes: raw.scenes as never, layers: [], sources: raw.sources as unknown as SourceDoc[], loaded: () => undefined, error: () => undefined, fixedOf: () => [] })
    expect(cats.get('a')?.notes.map((x) => x.note)).toEqual(['na'])
    expect(cats.get('b')?.notes.map((x) => x.note)).toEqual(['nb'])

    const s = raw.sources[0] as unknown as SourceDoc
    expect(shownUses(s, { key: 'a/notes', kind: 'notes', detail: { parent: 'a' } })).toHaveLength(1)
    expect(shownUses(s, { key: 'b/notes', kind: 'notes', detail: { parent: 'b' } })).toHaveLength(1)
  })
  it('整本多图（42 张图、840 条图钉修改）删地图集算损失与算目录都不卡死、数量准确', () => {
    const scenes = Array.from({ length: 42 }, (_, i) => scene(`s${i}`, 'atlas1'))
    const journal = Array.from({ length: 524 }, (_, i) => ({ _id: `n${i}`, name: `笔记 ${i}`, pages: [] }))
    const edits: Record<string, Record<string, unknown>> = {}
    for (let i = 0; i < 42; i++) {
      for (let j = 0; j < 20; j++) {
        edits[editKey(`p${i}/notes`, `f${j}`)] = { properties: { note: [`n${(i * 20 + j) % 524}`] } }
      }
    }
    const source: SourceDoc = {
      id: 'book-src', reader: 'fvtt', entry: 'CoS.scenes.json', deps: [], open: {}, view: {}, name: 'CoS', batch: 'b1', files: [],
      uses: scenes.map((sc, i) => ({ as: 'data', scene: sc._id, part: `p${i}` })),
      edits,
    }
    const raw = { scenes, layers: [], folders: [{ _id: 'atlas1', name: '施特拉德的诅咒', type: 'Scene' }], journal, sources: [source] }

    const t0 = performance.now()
    const del = deleteAtlas(raw, 'atlas1', null)
    const loss = lossOf(raw, del.map)
    const cats = mapCatalogs({ scenes: scenes as never, layers: [], sources: [source], loaded: () => undefined, error: () => undefined, fixedOf: () => [] })
    const elapsed = performance.now() - t0

    expect(loss.notes).toHaveLength(524)
    expect(loss.notes.every((n) => !n.elsewhere)).toBe(true)
    expect(cats.get('s0')?.notes).toHaveLength(20)
    expect(cats.get('s41')?.notes).toHaveLength(20)
    expect(elapsed).toBeLessThan(500)
  })
})
