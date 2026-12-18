// 书架放入 = 独立副本（P8-3 3A）：整份换新编号、来源引用跟着换、原件哈希和作者身份原样、原版不被改、放几次互不串。
import { describe, expect, it } from 'vitest'
import { instantiateDocs } from '../../src/core/map/library/docs'
import { sourceLayerId } from '../../src/core/map/content/views'
import type { BaseDocs } from '../../src/core/map/overlay'

const S = 'aaaaaaaa-1111-2222-3333-444444444444'
const layerId = sourceLayerId(S, 'data:A:N1', 'towns')
const docs = (): BaseDocs => ({
  scene: { _id: 'A', name: '酒馆', folder: 'F1', flags: { 'trpg-assistant': { libraryMap: { set: 'cn', prop: 'adventure', corpus: 'WDH', map: '525' } } }, levels: [{ _id: 'L1', background: { src: 'https://x/y.webp' } }] },
  layers: [{ id: 'hand', scene: 'A', level: 'L1', name: '手画', data: { features: [{ id: 'f1', properties: { note: 'n1' } }] } }, { id: layerId, scene: 'A', name: '来源层', data: { features: [] } }],
  notes: [{ _id: 'n1', folder: 'nf1', pages: [{ text: { content: `{@area 店|${layerId}/1}` } }] }],
  nfolders: [{ _id: 'nf1', name: '笔记夹', type: 'JournalEntry' }],
  sources: [{ id: S, name: 'towns.geojson', uses: [{ as: 'data', scene: 'A', level: 'L1' }], edits: { x: 1 }, files: [{ hash: 'abc123', name: 'towns.geojson' }] }],
})
let n = 0
const newId = () => `new${++n}`

describe('instantiateDocs（放入本战役 = 独立副本）', () => {
  it('场景、图层、笔记、笔记夹、来源记录全部换新编号，互相的指向跟着换', () => {
    const before = JSON.stringify(docs())
    const src = docs()
    const c = instantiateDocs(src, newId)
    expect(JSON.stringify(src)).toBe(before)
    expect(c.scene._id).not.toBe('A')
    expect(c.layers.every((l) => l.scene === c.scene._id)).toBe(true)
    const noteId = String(c.notes[0]!._id)
    expect(noteId).not.toBe('n1')
    expect((c.layers[0]!.data as { features: Array<{ properties: { note: string } }> }).features[0]!.properties.note).toBe(noteId)
    expect(c.notes[0]!.folder).toBe(c.nfolders[0]!._id)
    expect(c.sources[0]!.id).not.toBe(S)
    expect((c.sources[0]!.uses as Array<{ scene: string }>)[0]!.scene).toBe(c.scene._id)
  })
  it('凭来源编号写成的引用（来源图层编号、笔记里的区块链接）一并换成新来源编号', () => {
    const c = instantiateDocs(docs(), newId)
    const newS = String(c.sources[0]!.id)
    const json = JSON.stringify(c)
    expect(json).not.toContain(`src.${S}.`)
    expect(c.layers[1]!.id).toBe(layerId.replace(`src.${S}.`, `src.${newS}.`))
    expect(JSON.stringify(c.notes[0])).toContain(`src.${newS}.`)
  })
  it('作者原编号、图片地址、原件哈希、对来源对象的修改原样保留', () => {
    const c = instantiateDocs(docs(), newId)
    expect((c.scene.flags as { 'trpg-assistant': { libraryMap: { map: string } } })['trpg-assistant'].libraryMap.map).toBe('525')
    expect((c.scene.levels as Array<{ background: { src: string } }>)[0]!.background.src).toBe('https://x/y.webp')
    expect(c.sources[0]!.files).toEqual([{ hash: 'abc123', name: 'towns.geojson' }])
    expect(c.sources[0]!.edits).toEqual({ x: 1 })
  })
  it('同一份放两次：两份编号互不重叠（编辑一份不会动另一份）', () => {
    const a = instantiateDocs(docs(), newId), b = instantiateDocs(docs(), newId)
    const ids = (d: BaseDocs): string[] => [String(d.scene._id), ...d.layers.map((l) => String(l.id)), ...d.notes.map((x) => String(x._id)), ...d.nfolders.map((x) => String(x._id)), ...d.sources.map((x) => String(x.id))]
    const A = new Set(ids(a))
    expect(ids(b).some((x) => A.has(x))).toBe(false)
  })
})
