// UNIT 7b [关联]：{@area} 提及、所属区域；维基接口地址；要素自己的链接不再被挪进来源笔记；tavern-map 个人笔记。
import { describe, expect, it } from 'vitest'
import { areaMentions, containingRegions } from '../../src/core/map/relations'
import { collectNotes } from '../../src/core/map/feature-notes'
import { readNotes } from '../../src/core/map/journal'
import type { MapLayer } from '../../src/core/map/layers'

const sq = (x: number, y: number, w: number) => [[[x, y], [x + w, y], [x + w, y + w], [x, y + w], [x, y]]]
const layer = (id: string, scene: string, kind: MapLayer['kind'], features: Array<{ id: string; properties: Record<string, unknown>; geometry?: unknown }>): MapLayer =>
  ({ id, scene, kind, name: id, space: 'px', level: null, fields: { name: 'name' }, features: features.map((f) => ({ geometry: null, ...f })) }) as unknown as MapLayer

describe('相关地点', () => {
  const regions = layer('r', 's1', 'region', [
    { id: 'city', properties: { name: '深水城' }, geometry: { type: 'Polygon', coordinates: sq(0, 0, 100) } },
    { id: 'dock', properties: { name: '码头区' }, geometry: { type: 'Polygon', coordinates: sq(10, 10, 30) } },
  ])
  it('所属区域按坐标从小到大；区块自己只取上级', () => {
    expect(containingRegions([regions], { x: 20, y: 20 })).toEqual(['r/dock', 'r/city'])
    expect(containingRegions([regions], { x: 20, y: 20 }, 'r/dock')).toEqual(['r/city'])
  })
  it('{@area} 提及只认要素键', () => {
    expect(areaMentions([['看 {@area 码头|r/dock} 和 {@creature 地精|MM}'], { entries: ['{@area 塔|p/tower}'] }])).toEqual(['r/dock', 'p/tower'])
  })
})

describe('网页链接', () => {
  it('要素自己的 links 留在要素上（[关联 → 网页链接]），只有导入来源进来源笔记；来源链接抓过的正文留着', () => {
    const r = collectNotes([{ id: 'l', data: { features: [{ id: 'x', properties: { name: '客栈', links: [{ title: '我的', url: 'https://mine.org' }], sourceText: '原文', sourceLinks: [{ title: '维基', url: 'https://w.org', text: '抓到的' }] } }] } }], [])
    const p = (r.layers[0] as { data: { features: Array<{ properties: Record<string, unknown> }> } }).data.features[0]!.properties
    expect(p.links).toEqual([{ title: '我的', url: 'https://mine.org' }])
    expect(p.sourceLinks).toBeUndefined()
    expect(readNotes(r.journal)[0]!.links).toEqual([{ url: 'https://w.org', title: '维基', text: '抓到的' }])
  })
  it('tavern-map 个人笔记 = 一条手写笔记挂上（不算来源），重导不重复', () => {
    const lay = () => [{ id: 'l', data: { features: [{ id: 'x', properties: { name: '客栈', personalNote: '我的备忘\n\n第二段' } }] } }]
    const a = collectNotes(lay(), [])
    const notes = readNotes(a.journal)
    expect(notes).toHaveLength(1)
    expect(notes[0]).toMatchObject({ name: '客栈 · 个人笔记', origin: null })
    expect(notes[0]!.pages[0]!.entries).toEqual(['我的备忘', '第二段'])
    const p = (a.layers[0] as { data: { features: Array<{ properties: Record<string, unknown> }> } }).data.features[0]!.properties
    expect(p.personalNote).toBeUndefined()
    expect(p.note).toEqual([notes[0]!.id])
    expect(readNotes(collectNotes(lay(), a.journal).journal)).toHaveLength(1)
  })
})
