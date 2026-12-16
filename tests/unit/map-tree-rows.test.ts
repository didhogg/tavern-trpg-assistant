// P8-3 B1：地图树每一行的事实（core/map/tree-rows.ts）与批量内容目录（mapCatalogs）。预期按手写的存档样子写，不拿函数自己的输出当答案。
import { describe, expect, it } from 'vitest'
import { mapCatalog, mapCatalogs, type CatalogInput } from '../../src/core/map/content/catalog'
import { missingPlaceOf, sceneRowFacts, siblingParentOf, treeMatches } from '../../src/core/map/tree-rows'
import type { MapView, SceneData } from '../../src/core/map/data'
import type { SourceDoc } from '../../src/core/map/sources/records'

const pts = (n: number) => ({ type: 'FeatureCollection', features: Array.from({ length: n }, (_, i) => ({ type: 'Feature', id: `f${i}`, geometry: { type: 'Point', coordinates: [i, i] }, properties: {} })) })
const scene = (id: string, name: string, opts: { parent?: string; folder?: string; levels?: Array<{ id: string; bg?: string }> } = {}): SceneData => ({
  _id: id, name, folder: opts.folder ?? 'A1',
  levels: (opts.levels ?? [{ id: `${id}-L` }]).map((l, i) => ({ _id: l.id, name: `层${i}`, sort: i, background: l.bg ? { src: l.bg } : {} })),
  flags: opts.parent ? { 'trpg-assistant': { parent: opts.parent } } : {},
}) as unknown as SceneData
const input = (scenes: SceneData[], over: Partial<Omit<CatalogInput, 'scene'>> = {}): Omit<CatalogInput, 'scene'> => ({ scenes, layers: [], sources: [], loaded: () => undefined, error: () => undefined, fixedOf: () => [], ...over })

// 一张两层的城图：夜晚有底图 + 一份手画；白天有底图；整张图共用一份旧导入的地点层
const city = scene('C', '深水城', { levels: [{ id: 'DAY', bg: 'https://x/day.png' }, { id: 'NIGHT', bg: 'https://x/night.png' }] })
// 只有数据、没有底图：一份来源记录挂在它上面
const dataOnly = scene('D', '城邦地理数据')
// 真空白
const blank = scene('B', '旧仓库草图')
const layers = [
  { id: 'P', scene: 'C', name: '地点', kind: 'place', data: pts(3), source: { kind: 'mapgenie', key: 'wd' } },
  { id: 'N', scene: 'C', level: 'NIGHT', name: '我画的', kind: 'custom', data: pts(2), source: { kind: 'drawn', key: 'd' } },
]
const geo: SourceDoc = { id: 'S1', reader: 'geojson', entry: 'city.geojson', deps: [], open: {}, uses: [{ as: 'data', scene: 'D' }], view: {}, name: 'city.geojson', batch: 'B', files: [] }

describe('批量内容目录', () => {
  it('和逐张算的目录完全一样（左栏份数和「文件与数据」同一个来源）', () => {
    const inp = input([city, dataOnly, blank], { layers, sources: [geo] })
    const all = mapCatalogs(inp)
    for (const s of [city, dataOnly, blank]) expect(all.get(s._id)).toEqual(mapCatalog({ ...inp, scene: s }))
  })
})

describe('树行状态与份数', () => {
  const all = mapCatalogs(input([city, dataOnly, blank], { layers, sources: [geo] }))
  it('有底图的多层图：整图共用 1 份；夜晚 = 底图 + 手画 2 份，白天 = 底图 1 份', () => {
    const f = sceneRowFacts(city, all.get('C')!)
    expect(f.state).toBe('base')
    expect(f.whole).toBe(1)
    expect(Object.fromEntries(f.levels)).toEqual({ NIGHT: 2, DAY: 1 })
  })
  it('没有底图但有数据 = 仅数据（不再标空白）', () => {
    expect(sceneRowFacts(dataOnly, all.get('D')!).state).toBe('data')
  })
  it('底图和数据都没有 = 空白；目录还没有时也按空白算', () => {
    expect(sceneRowFacts(blank, all.get('B')!).state).toBe('blank')
    expect(sceneRowFacts(blank, null)).toEqual({ state: 'blank', whole: 0, levels: new Map() })
  })
})

describe('树里搜图名', () => {
  const tree = [scene('T', '托瑞尔'), scene('S', '剑湾', { parent: 'T' }), scene('W', '深水城', { parent: 'S' }), scene('X', '无冬城', { parent: 'S' }), scene('Y', '下水道', { parent: 'W' })]
  it('命中深层图：连同全部上级一起留下', () => {
    const r = treeMatches(tree, '水')!
    expect([...r.hits].sort()).toEqual(['W', 'Y'])
    expect([...r.keep].sort()).toEqual(['S', 'T', 'W', 'Y'])
  })
  it('大小写不敏感；空字不过滤；搜不到 = 空集', () => {
    expect(treeMatches([scene('E', 'Waterdeep')], 'WATER')!.hits.has('E')).toBe(true)
    expect(treeMatches(tree, '  ')).toBeNull()
    expect(treeMatches(tree, '博德之门')!.keep.size).toBe(0)
  })
})

describe('缺少原版的图排在哪', () => {
  const view = { scenes: [], positions: [], folders: [{ _id: 'A1', name: '剑湾', type: 'Scene', folder: null }, { _id: 'A1-sub', name: '子文件夹', type: 'Scene', folder: 'A1' }] } as unknown as MapView
  it('本战役改过它的集和上级 = 放回改过的地方（子文件夹按它的顶层集算）', () => {
    expect(missingPlaceOf(view, { folder: 'A1-sub', flags: { 'trpg-assistant': { parent: 'C' } } })).toEqual({ atlas: 'A1', parent: 'C' })
  })
  it('没改过（或改过的集已经没有了）= 不知道原来在哪个集', () => {
    expect(missingPlaceOf(view, undefined)).toEqual({ atlas: undefined, parent: null })
    expect(missingPlaceOf(view, { folder: 'gone' })).toEqual({ atlas: undefined, parent: null })
  })
  it('明确改成未归类 = 未归类', () => {
    expect(missingPlaceOf(view, { folder: null }).atlas).toBeNull()
  })
})

describe('拖到一行上方 / 下方 = 移到同一级', () => {
  const tree = [scene('T', '托瑞尔'), scene('S', '剑湾', { parent: 'T' }), scene('W', '深水城', { parent: 'S' }), scene('Y', '下水道', { parent: 'W' }), scene('Q', '博德之门')]
  it('交回目标的上级', () => {
    expect(siblingParentOf(tree, 'Y', 'S')).toEqual({ parent: 'T' })
    expect(siblingParentOf(tree, 'W', 'Q')).toEqual({ parent: null })
  })
  it('已经在这一级 / 自己 / 挂到自己的下级下面 = 不行', () => {
    expect(siblingParentOf(tree, 'T', 'Q')).toEqual({ why: '已经在这一级' })
    expect(siblingParentOf(tree, 'W', 'W')).toEqual({ why: '就是这张图自己' })
    expect(siblingParentOf(tree, 'S', 'Y')).toEqual({ why: '不能挂到自己的下级下面' })
  })
  it('不在同一个地图集的图 = 不行', () => {
    expect(siblingParentOf(tree, 'W', 'NOPE')).toEqual({ why: '不在同一个地图集' })
  })
})
