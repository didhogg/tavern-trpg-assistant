// 地图库的图放进本战役的落点（P8-3 3A，设计 §5.4 M3）：父子关系、同名自动改名、重复放入互不串。
import { describe, expect, it } from 'vitest'
import { placeCopies, uniqueName, type PlaceItem } from '../../src/core/map/library/place'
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
