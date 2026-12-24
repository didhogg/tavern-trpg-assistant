// P8-3 B1：地图树每一行的事实（core/map/tree-rows.ts）与批量内容目录（mapCatalogs）。预期按手写的存档样子写，不拿函数自己的输出当答案。
import { describe, expect, it } from 'vitest'
import { mapCatalog, mapCatalogs, type CatalogInput } from '../../src/core/map/content/catalog'
import { missingPlaceOf, sceneRowFacts } from '../../src/core/map/tree-rows'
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
