// 地图库的图放进本战役的落点（P8-3 3A，设计 §5.4 M3）：父子关系、同名自动改名、重复放入互不串。
import { describe, expect, it } from 'vitest'
import { placeAtlases, placeCopies, uniqueName, type PlaceItem } from '../../src/core/map/library/place'
import type { BaseDocs } from '../../src/core/map/overlay'

const mk = (id: string, name: string, parent?: string): PlaceItem => ({
  map: id, version: `v-${id}`,
  docs: { scene: { _id: id, name, folder: 'SHELF', flags: { 'trpg-assistant': { ...(parent ? { parent } : {}), libraryMap: { corpus: 'X', map: id } } } }, layers: [{ id: `L-${id}`, scene: id, name: '层', data: { features: [] } }], notes: [], nfolders: [], sources: [] } as BaseDocs,
})
let n = 0
const newId = () => `n${++n}`
const flags = (d: BaseDocs): Record<string, unknown> => (d.scene.flags as Record<string, Record<string, unknown>>)['trpg-assistant']!

describe('uniqueName', () => {
  it('没重名原样；重名依次加（2）（3）', () => {
    expect(uniqueName('深水城', new Set())).toBe('深水城')
    expect(uniqueName('深水城', new Set(['深水城']))).toBe('深水城（2）')
    expect(uniqueName('深水城', new Set(['深水城', '深水城（2）']))).toBe('深水城（3）')
  })
})

describe('placeCopies', () => {
  it('批里的子图指向批里父图的新编号；批外的上级放到落点上级（没选 = 顶层）', () => {
    const out = placeCopies([mk('P', '北地全图'), mk('C', '深水城', 'P'), mk('X', '外来子图', 'OUTSIDE')], { atlas: 'A1', parent: null }, [], newId)
    const [p, c, x] = out.map((o) => o.docs)
    expect(flags(p!).parent).toBeUndefined()
    expect(flags(c!).parent).toBe(p!.scene._id)
    expect(flags(x!).parent).toBeUndefined()
    expect(out.every((o) => o.docs.scene.folder === 'A1')).toBe(true)
    const under = placeCopies([mk('C', '深水城', 'OUTSIDE')], { atlas: 'A1', parent: 'TARGET' }, [], newId)
    expect(flags(under[0]!.docs).parent).toBe('TARGET')
  })
  it('同一集同一上级下已有同名：自动改名；不同上级不算重名；作者身份原样', () => {
    const existing = [{ name: '深水城', atlas: 'A1', parent: null }, { name: '深水城', atlas: 'A1', parent: 'OTHER' }, { name: '失落矿坑', atlas: 'A2', parent: null }]
    const out = placeCopies([mk('C', '深水城'), mk('M', '失落矿坑')], { atlas: 'A1', parent: null }, existing, newId)
    expect(out.map((o) => o.docs.scene.name)).toEqual(['深水城（2）', '失落矿坑'])
    expect(flags(out[0]!.docs).libraryMap).toEqual({ corpus: 'X', map: 'C' })
  })
  it('同一张图放两次：编号不同、名字依次（2）（3）、互不影响原版', () => {
    const it = mk('C', '深水城')
    const before = JSON.stringify(it)
    const a = placeCopies([it], { atlas: 'A1', parent: null }, [], newId)
    const b = placeCopies([it], { atlas: 'A1', parent: null }, [{ name: String(a[0]!.docs.scene.name), atlas: 'A1', parent: null }], newId)
    expect(a[0]!.docs.scene._id).not.toBe(b[0]!.docs.scene._id)
    expect(a[0]!.docs.layers[0]!.id).not.toBe(b[0]!.docs.layers[0]!.id)
    expect([a[0]!.docs.scene.name, b[0]!.docs.scene.name]).toEqual(['深水城', '深水城（2）'])
    expect(JSON.stringify(it)).toBe(before)
  })
  it('批里重名也依次改名', () => {
    const out = placeCopies([mk('A', '同名'), mk('B', '同名')], { atlas: 'A1', parent: null }, [], newId)
    expect(out.map((o) => o.docs.scene.name)).toEqual(['同名', '同名（2）'])
  })
})

describe('placeAtlases：地图包默认按原来的地图集放入', () => {
  const pk = (id: string, atlas: string): PlaceItem => ({ map: id, version: 'package', docs: { scene: { _id: id, name: id, folder: atlas, flags: {} }, layers: [], notes: [], nfolders: [], sources: [] } as BaseDocs })
  const from = { folders: [{ _id: 'A1', name: '剑湾北地', type: 'Scene', folder: null, sort: 3, color: '#abc', flags: { x: 1 } }, { _id: 'A2', name: '冰风谷', type: 'Scene', folder: null }, { _id: 'N1', name: '笔记夹', type: 'JournalEntry' }] }
  it('每个用到的原集新建一个同名集：编号换新、其余字段原样；没用到的集不带；同一个集只建一次', () => {
    let n = 0
    const r = placeAtlases([pk('m1', 'A1'), pk('m2', 'A1'), pk('m3', 'A2')], from, [], () => `new${++n}`)
    expect(r.folders.map((f) => [f._id, f.name])).toEqual([['new1', '剑湾北地'], ['new2', '冰风谷']])
    expect(r.folders[0]).toMatchObject({ color: '#abc', sort: 3, folder: null, flags: { x: 1 } })
    expect([...r.renamed]).toEqual([['A1', 'new1'], ['A2', 'new2']])
  })
  it('本战役已有同名集（哪怕编号相同）：新建「名（2）」，不并进去', () => {
    const r = placeAtlases([pk('m1', 'A1')], from, [{ name: '剑湾北地' }, { name: '剑湾北地（2）' }], () => 'z')
    expect(r.folders[0]!.name).toBe('剑湾北地（3）')
    expect(r.folders[0]!._id).toBe('z')
  })
  it('图没写明集 / 集文件夹不在包里：不新建，仍放在未归类', () => {
    const r = placeAtlases([pk('m1', ''), pk('m2', 'GONE')], from, [], () => 'z')
    expect(r.folders).toEqual([])
    expect(r.renamed.size).toBe(0)
  })
})
