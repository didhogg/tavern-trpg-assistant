// P8 UNIT 3 要素层（执行文档 P8-U3_要素层 §7）：图层读写清洗、底图 / 数据对不对得上、区块上级链。
import { areaPathOf } from '../../src/core/map/relations'
import { describe, expect, it } from 'vitest'
import { foldersOf } from '../../src/core/map/folders'
import { deleteFeatures, deleteLayer, featureName, featureTo, layersOn, placeChain, putLayers, readLayers, setFeatureProps, type LayerInput } from '../../src/core/map/layers'
import { baseLabel, baseOf, drawState } from '../../src/core/map/base'
import { deleteScene } from '../../src/core/map/ops'
import { MAP_FLAG, type LevelData } from '../../src/core/map/data'
import { lngLatToWorld, mercatorFrame, pixelToWorld, worldToLngLat, worldToPixel } from '../../src/core/map/mercator'

const sq = (x: number, y: number, s: number) => [[[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]]]
const layer = (id: string, extra: Partial<LayerInput> = {}): LayerInput => ({
  id, scene: 's1', name: id, kind: 'place',
  data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'p1', geometry: { type: 'Point', coordinates: [10, 10] }, properties: { name: '酒馆甲', cat: 'inn' } }, { type: 'Feature', id: 'p2', geometry: { type: 'Point', coordinates: [20, 20] }, properties: { name: '商店乙', cat: 'shop' } }] },
  fields: { name: 'name', category: 'cat' }, ...extra,
})

describe('图层读写', () => {
  it('坏层不进视图、原样留着；坏要素跳过；编号统一成字符串', () => {
    const raw = { scenes: [], layers: [layer('a'), { id: 'bad' }, { ...layer('b'), data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 3, geometry: null, properties: null }, 'junk'] } }] }
    const { layers, problems } = readLayers(raw)
    expect(layers.map((l) => l.id)).toEqual(['a', 'b'])
    expect(problems).toEqual(['map.layers.1'])
    expect(layers[1]!.features.map((f) => f.id)).toEqual(['3'])
    expect(layers[0]!.space).toBe('px')
  })
  it('楼层：没填 = 每层都有；填了只在那层', () => {
    const { layers } = readLayers({ layers: [layer('a'), layer('b', { level: 'L2' }), layer('c', { scene: 's2' })] })
    expect(layersOn(layers, 's1', 'L1').map((l) => l.id)).toEqual(['a'])
    expect(layersOn(layers, 's1', 'L2').map((l) => l.id)).toEqual(['a', 'b'])
  })
  it('加 / 换 / 删层；批量改属性、删要素只动指定的', () => {
    let raw: Record<string, unknown> = putLayers({ scenes: ['x'] }, [layer('a'), layer('b')])
    raw = putLayers(raw, [{ ...layer('a'), name: '新名' }])
    expect(readLayers(raw).layers.map((l) => l.name)).toEqual(['新名', 'b'])
    expect(raw.scenes).toEqual(['x'])
    raw = setFeatureProps(raw, 'a', ['p2'], { cat: 'inn', to: ['m2'] })
    const a = readLayers(raw).layers[0]!
    expect(a.features[1]!.properties).toEqual({ name: '商店乙', cat: 'inn', to: ['m2'] })
    expect(featureTo(a.features[1]!)).toEqual(['m2'])
    expect(a.features[0]!.properties).toEqual({ name: '酒馆甲', cat: 'inn' })
    raw = setFeatureProps(raw, 'a', ['p2'], { to: undefined })
    expect('to' in readLayers(raw).layers[0]!.features[1]!.properties).toBe(false)
    raw = deleteFeatures(raw, 'a', ['p1'])
    expect(readLayers(raw).layers[0]!.features.map((f) => f.id)).toEqual(['p2'])
    raw = deleteLayer(raw, 'b')
    expect(readLayers(raw).layers.map((l) => l.id)).toEqual(['a'])
    expect(() => setFeatureProps(raw, 'gone', ['p1'], {})).toThrow()
  })
  it('分类表：样式里登记的照顺序在前，数据里多出来的补后面，带个数', () => {
    const l = readLayers({ layers: [layer('a', { style: { categories: [{ id: 'shop', name: '商店', color: '#111', order: 1 }, { id: 'temple', name: '神庙', color: '#222', order: 0 }] } })] }).layers[0]!
    expect(foldersOf(l).top.map((c) => [c.name, c.count])).toEqual([['神庙', 0], ['商店', 1], ['inn', 1]])
    expect(featureName(l, l.features[0]!)).toBe('酒馆甲')
  })
  it('删地图连它的图层一起删', () => {
    const raw = { scenes: [{ _id: 's1', name: '一' }, { _id: 's2', name: '二' }], layers: [layer('a'), layer('c', { scene: 's2' })], positions: [] }
    expect(readLayers(deleteScene(raw, 's1').map).layers.map((l) => l.id)).toEqual(['c'])
  })
})

describe('区块上级链', () => {
  const regions = readLayers({ layers: [{ id: 'r', scene: 's1', name: '区块', kind: 'region', fields: { name: 'name', parent: 'parentId' }, data: { type: 'FeatureCollection', features: [
    { type: 'Feature', id: 'city', geometry: { type: 'Polygon', coordinates: sq(0, 0, 100) }, properties: { name: '深水城' } },
    { type: 'Feature', id: 'dock', geometry: { type: 'Polygon', coordinates: sq(10, 10, 30) }, properties: { name: '码头区' } },
    { type: 'Feature', id: 'inn', geometry: { type: 'Polygon', coordinates: sq(12, 12, 5) }, properties: { name: '酒馆街', parentId: 'city' } },
  ] } }] }).layers
  it('点在哪：小 → 大；写了上级列的按上级列', () => {
    expect(placeChain(regions, { x: 20, y: 20 })).toEqual(['码头区', '深水城'])
    expect(placeChain(regions, { x: 13, y: 13 })).toEqual(['酒馆街', '深水城'])
    expect(placeChain(regions, { x: 500, y: 500 })).toEqual([])
    expect(areaPathOf(regions, { x: 20, y: 20 }, 'r/dock')).toEqual(['r/city'])
    expect(areaPathOf(regions, { x: 20, y: 20 })).toEqual(['r/city', 'r/dock'])
  })
})

describe('底图和数据对不对得上', () => {
  const lv = (extra: Record<string, unknown>): LevelData => ({ _id: 'L', name: '1', ...extra }) as LevelData
  it('没底图 = 不画不报错；图片画像素；网墨卡托瓦片画像素和经纬度；格子瓦片 = 对不上；动态底图和图片一样', () => {
    expect(drawState(baseOf(lv({})), { space: 'px' }).state).toBe('no-base')
    expect(drawState(baseOf(lv({ background: { src: 'trpg-asset/x' } })), { space: 'px' }).state).toBe('ok')
    expect(drawState(baseOf(lv({ background: { src: 'trpg-asset/x' } })), { space: 'lnglat' }).state).toBe('mismatch')
    // P8-F3 ②：读取器说没有几何的层（属性表）不画，也不算「对不上」
    expect(drawState(baseOf(lv({ background: { src: 'trpg-asset/x' } })), { space: 'lnglat', meta: { geometry: 'no' } }).state).toBe('no-geometry')
    expect(drawState(baseOf(lv({ background: { src: 'trpg-asset/x' } })), { space: 'lnglat', meta: { geometry: 'yes' } }).state).toBe('mismatch')
    const merc = lv({ flags: { [MAP_FLAG]: { tiles: { template: '', minZoom: 1, maxZoom: 3, xMin: 0, yMin: 0, count: 1, projection: 'webmercator', worldBounds: { minX: 0.1, maxX: 0.2, minY: 0.3, maxY: 0.4 } } } } })
    expect(drawState(baseOf(merc), { space: 'lnglat' }).state).toBe('ok')
    expect(drawState(baseOf(lv({ flags: { [MAP_FLAG]: { tiles: { projection: 'grid' } } } })), { space: 'px' }).state).toBe('mismatch')
    const video = baseOf(lv({ background: { src: 'https://x/a.webm' } }))
    expect([video, drawState(video, { space: 'px' }).state, baseLabel(video)]).toEqual([{ kind: 'image', src: 'https://x/a.webm', video: true }, 'ok', '视频底图'])
  })
  it('网墨卡托换算来回一致', () => {
    const f = mercatorFrame({ maxZoom: 12, worldBounds: { minX: 0.1579, minY: 0.3842 } })
    const p = worldToPixel(f, 0.158, 0.3845)
    const w = pixelToWorld(f, p.x, p.y)
    const ll = worldToLngLat(w.wx, w.wy)
    const w2 = lngLatToWorld(ll[0], ll[1])
    const back = worldToPixel(f, w2.wx, w2.wy)
    expect(Math.abs(back.x - p.x)).toBeLessThan(1e-3)
    expect(Math.abs(back.y - p.y)).toBeLessThan(1e-3)
  })
})
