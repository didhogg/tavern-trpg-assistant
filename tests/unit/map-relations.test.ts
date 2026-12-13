// UNIT 7b [关联]：相关地点现算（来源合并去重）、{@area} 提及、所属区域、网页链接读法；维基接口地址；要素自己的链接不再被挪进来源笔记；tavern-map 个人笔记。
import { describe, expect, it } from 'vitest'
import { areaMentions, containingRegions, readLinks, relatedRows, type RelInput } from '../../src/core/map/relations'
import { mediaWikiApiUrl } from '../../src/core/map/tavern-map/link-text'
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
  const places = layer('p', 's1', 'place', [
    { id: 'inn', properties: { name: '呵欠门', relatedPlaces: ['p/tower'], note: ['n1'] } },
    { id: 'tower', properties: { name: '黑杖塔' } },
    { id: 'hall', properties: { name: '市政厅', relatedPlaces: ['p/inn'], note: ['n2'] } },
  ])
  const parent = layer('q', 's0', 'place', [{ id: 'gate', properties: { name: '深水城入口', to: ['s1'] } }])
  const base = (): RelInput => ({
    self: { kind: 'feature', key: 'p/inn' }, selfScene: 's1', layers: [regions, places, parent], scenes: [{ _id: 's0' }, { _id: 's1' }],
    mentions: new Map([['n1', ['p/tower']], ['n2', ['p/inn']]]),
    holders: new Map([['n1', [{ kind: 'feature', key: 'p/inn', layer: places, featureId: 'inn', scene: 's1' }]], ['n2', [{ kind: 'feature', key: 'p/hall', layer: places, featureId: 'hall', scene: 's1' }]]]) as never,
    regions: containingRegions([regions], { x: 20, y: 20 }),
  })
  it('所属区域按坐标从小到大；区块自己只取上级', () => {
    expect(containingRegions([regions], { x: 20, y: 20 })).toEqual(['r/dock', 'r/city'])
    expect(containingRegions([regions], { x: 20, y: 20 }, 'r/dock')).toEqual(['r/city'])
  })
  it('同一目标多来源合成一行；手动在前；被提及 / 被关联 / 父图入口反查', () => {
    const rows = relatedRows(base())
    const by = Object.fromEntries(rows.map((r) => [r.key, r.sources]))
    expect(by['p/tower']).toEqual(['manual', 'mention'])
    expect(rows[0]!.key).toBe('p/tower')
    expect(rows[0]!.manual).toBe(true)
    expect(by['r/dock']).toEqual(['region'])
    expect(by['p/hall']).toEqual(['mentioned', 'linked'])
    expect(by['q/gate']).toEqual(['entrance'])
    expect(rows.some((r) => r.key === 'p/inn')).toBe(false)
  })
  it('整张地图：手动关联存在 flags；父图入口 = 通往这张图的', () => {
    const rows = relatedRows({ ...base(), self: { kind: 'scene', id: 's1' }, regions: [], scenes: [{ _id: 's0' }, { _id: 's1', flags: { 'trpg-assistant': { relatedPlaces: ['p/tower'] } } }] })
    expect(Object.fromEntries(rows.map((r) => [r.key, r.sources]))).toEqual({ 'p/tower': ['manual'], 'q/gate': ['entrance'] })
  })
  it('{@area} 提及只认要素键', () => {
    expect(areaMentions([['看 {@area 码头|r/dock} 和 {@creature 地精|MM}'], { entries: ['{@area 塔|p/tower}'] }])).toEqual(['r/dock', 'p/tower'])
  })
})

describe('网页链接', () => {
  it('读 tavern-map LayerLink：坏的跳过，没标题用网址', () => {
    expect(readLinks([{ url: 'https://a.org' }, { title: 'x' }, 'bad', { id: 'l1', kind: 'wikipedia', title: '维基', url: 'https://b.org', text: '正文' }]))
      .toEqual([{ id: 'link:0', kind: 'custom', title: 'https://a.org', url: 'https://a.org' }, { id: 'l1', kind: 'wikipedia', title: '维基', url: 'https://b.org', text: '正文' }])
  })
  it('维基百科走 /w/api.php，Fandom 走 /api.php（tavern-map 原写法对维基百科是错的）', () => {
    expect(mediaWikiApiUrl('https://zh.wikipedia.org/wiki/%E6%B7%B1%E6%B0%B4%E5%9F%8E')).toMatch(/^https:\/\/zh\.wikipedia\.org\/w\/api\.php\?.*page=%E6%B7%B1%E6%B0%B4%E5%9F%8E/)
    expect(mediaWikiApiUrl('https://forgottenrealms.fandom.com/wiki/Yawning_Portal')).toMatch(/^https:\/\/forgottenrealms\.fandom\.com\/api\.php\?.*page=Yawning\+Portal/)
    expect(mediaWikiApiUrl('https://example.org/page')).toBeUndefined()
  })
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
