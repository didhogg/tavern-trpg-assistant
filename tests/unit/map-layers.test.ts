// P8 UNIT 3 要素层（执行文档 P8-U3_要素层 §7）：图层读写清洗、底图 / 数据对不对得上、tavern-map 包 → 合同、GIS 表 → 合同、区块上级链。
import { describe, expect, it } from 'vitest'
import { categoriesOf, deleteFeatures, deleteLayer, featureName, featureTo, layersOn, placeChain, putLayers, readLayers, regionParents, setFeatureProps, type LayerInput } from '../../src/core/map/layers'
import { baseOf, drawState } from '../../src/core/map/base'
import { packageToMap, planTable, tableToLayers, defaultAlign } from '../../src/core/map/feature-import'
import { featuresTable, parseCsvText } from '../../src/core/map/tavern-map/overlay-read'
import { deleteScene } from '../../src/core/map/ops'
import { MAP_FLAG, type LevelData } from '../../src/core/map/data'
import { lngLatToWorld, mercatorFrame, pixelToWorld, worldToLngLat, worldToPixel } from '../../src/core/map/mercator'
import type { LayerMapPackage } from '../../src/core/map/tavern-map/layer-types'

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
    expect(categoriesOf(l).map((c) => [c.name, c.count])).toEqual([['神庙', 0], ['商店', 1], ['inn', 1]])
    expect(featureName(l, l.features[0]!)).toBe('酒馆甲')
  })
  it('删地图连它的图层一起删', () => {
    const raw = { scenes: [{ _id: 's1', name: '一' }, { _id: 's2', name: '二' }], layers: [layer('a'), layer('c', { scene: 's2' })], positions: [] }
    expect(readLayers(deleteScene(raw, 's1').map).layers.map((l) => l.id)).toEqual(['c'])
  })
})

describe('区块上级链（tavern-map regionChain 原规则）', () => {
  const regions = readLayers({ layers: [{ id: 'r', scene: 's1', name: '区块', kind: 'region', fields: { name: 'name', parent: 'parentId' }, data: { type: 'FeatureCollection', features: [
    { type: 'Feature', id: 'city', geometry: { type: 'Polygon', coordinates: sq(0, 0, 100) }, properties: { name: '深水城' } },
    { type: 'Feature', id: 'dock', geometry: { type: 'Polygon', coordinates: sq(10, 10, 30) }, properties: { name: '码头区' } },
    { type: 'Feature', id: 'inn', geometry: { type: 'Polygon', coordinates: sq(12, 12, 5) }, properties: { name: '酒馆街', parentId: 'city' } },
  ] } }] }).layers
  it('点在哪：小 → 大；写了上级列的按上级列', () => {
    expect(placeChain(regions, { x: 20, y: 20 })).toEqual(['码头区', '深水城'])
    expect(placeChain(regions, { x: 13, y: 13 })).toEqual(['酒馆街', '深水城'])
    expect(placeChain(regions, { x: 500, y: 500 })).toEqual([])
    expect(regionParents(regions, 'dock', { x: 20, y: 20 })).toEqual(['深水城'])
  })
})

describe('底图和数据对不对得上', () => {
  const lv = (extra: Record<string, unknown>): LevelData => ({ _id: 'L', name: '1', ...extra }) as LevelData
  it('没底图 = 不画不报错；图片画像素；网墨卡托瓦片画像素和经纬度；视频 / 格子瓦片 = 对不上', () => {
    expect(drawState(baseOf(lv({})), { space: 'px' }).state).toBe('no-base')
    expect(drawState(baseOf(lv({ background: { src: 'trpg-asset/x' } })), { space: 'px' }).state).toBe('ok')
    expect(drawState(baseOf(lv({ background: { src: 'trpg-asset/x' } })), { space: 'lnglat' }).state).toBe('mismatch')
    // P8-F3 ②：读取器说没有几何的层（属性表）不画，也不算「对不上」
    expect(drawState(baseOf(lv({ background: { src: 'trpg-asset/x' } })), { space: 'lnglat', meta: { geometry: 'no' } }).state).toBe('no-geometry')
    expect(drawState(baseOf(lv({ background: { src: 'trpg-asset/x' } })), { space: 'lnglat', meta: { geometry: 'yes' } }).state).toBe('mismatch')
    const merc = lv({ flags: { [MAP_FLAG]: { tiles: { template: '', minZoom: 1, maxZoom: 3, xMin: 0, yMin: 0, count: 1, projection: 'webmercator', worldBounds: { minX: 0.1, maxX: 0.2, minY: 0.3, maxY: 0.4 } } } } })
    expect(drawState(baseOf(merc), { space: 'lnglat' }).state).toBe('ok')
    expect(drawState(baseOf(lv({ flags: { [MAP_FLAG]: { tiles: { projection: 'grid' } } } })), { space: 'px' }).state).toBe('mismatch')
    expect(drawState(baseOf(lv({ background: { src: 'https://x/a.webm' } })), { space: 'px' }).state).toBe('mismatch')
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

const basePkg = (extra: Partial<LayerMapPackage>): LayerMapPackage => ({
  id: 'pk', name: '测试包', kind: 'image', source: 'fandom', width: 1000, height: 2000, categories: [{ id: 'inn', name: '旅店', color: '#c00' }], groups: [],
  markers: [{ id: 'm1', name: '旅店甲', categoryId: 'inn', x: 0.5, y: 0.25, description: '说明' }],
  regions: [{ id: 'r1', name: '码头区', polygons: [[[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]]], labelX: 0.25, labelY: 0.25 }],
  streets: [{ id: 's1', name: '大街', type: 'main', points: [[0, 0], [1, 1]] }],
  createdAt: 0, updatedAt: 0, ...extra,
})

describe('tavern-map 包 → 合同', () => {
  it('图片包：0..1 × 图宽高；属性原样；区块封口；三层', () => {
    const m = packageToMap(basePkg({ image: new Blob(['x']), imageName: 'a.png' }))
    expect(m.base?.kind).toBe('image')
    expect(m.layers.map((l) => l.kind)).toEqual(['place', 'region', 'road'])
    const pt = m.layers[0]!.data.features[0]!
    expect(pt.geometry).toEqual({ type: 'Point', coordinates: [500, 500] })
    expect(pt.properties).toEqual({ name: '旅店甲', categoryId: 'inn', description: '说明' })
    const ring = (m.layers[1]!.data.features[0]!.geometry as { coordinates: number[][][] }).coordinates[0]!
    expect(ring[0]).toEqual(ring[ring.length - 1])
    expect(m.layers[1]!.data.features[0]!.properties).toMatchObject({ labelX: 250, labelY: 500 })
    expect(m.layers[0]!.style?.categories?.[0]?.name).toBe('旅店')
  })
  it('个人数据：挪过的图钉用新位置，自建图钉加进地点层，改过的来源文字跟着', () => {
    const m = packageToMap(basePkg({}), {
      pins: { version: 1, overrides: { m1: { x: 0.1, y: 0.1 } }, customPins: [{ id: 'c1', name: '自建', categoryId: 'x', x: 0.2, y: 0.2, custom: true, links: [], createdAt: 1, updatedAt: 1 }], history: {}, updatedAt: 0 },
      sources: { m1: '改过的说明' },
      links: { m1: [{ id: 'u1', kind: 'custom', title: '我补的', url: 'https://example.org/x' }] },
      notes: { m1: '笔记这次不进' },
    })
    const fs = m.layers[0]!.data.features
    expect(fs.map((f) => f.id)).toEqual(['m1', 'c1'])
    expect(fs[0]!.geometry).toEqual({ type: 'Point', coordinates: [100, 200] })
    expect(fs[0]!.properties?.sourceText).toBe('改过的说明')
    expect(fs[0]!.properties?.links).toEqual([{ id: 'u1', kind: 'custom', title: '我补的', url: 'https://example.org/x' }])
    // 7b ⑨：个人笔记跟着进来（personalNote，collectNotes 写成手写笔记）；UNIT 3 时这条是「这次不进」
    expect(fs[0]!.properties?.personalNote).toBe('笔记这次不进')
    expect(m.counts).toMatchObject({ customPins: 1, movedPins: 1 })
    expect(m.layers[0]!.style?.categories?.map((c) => c.name)).toEqual(['旅店', '我的图钉'])
  })
  it('网墨卡托瓦片包：世界坐标 → 场景像素，场景宽高 = 范围 × 最细一级像素', () => {
    const tile = { template: '', remoteTemplate: 'https://t/{z}/{x}/{y}.webp', minZoom: 10, maxZoom: 12, xMin: 0, yMin: 0, count: 1, projection: 'webmercator' as const, worldBounds: { minX: 0.5, maxX: 0.501, minY: 0.25, maxY: 0.252 } }
    const m = packageToMap(basePkg({ kind: 'tiles', width: 1, height: 1, tile, markers: [{ id: 'm1', name: 'a', categoryId: 'inn', x: 0.5005, y: 0.251 }] }))
    const s = 256 * 2 ** 12
    expect(m.base?.kind).toBe('tiles')
    expect(m.width).toBeCloseTo(0.001 * s)
    expect(m.height).toBeCloseTo(0.002 * s)
    const c = (m.layers[0]!.data.features[0]!.geometry as { coordinates: number[] }).coordinates
    expect(c[0]).toBeCloseTo(0.0005 * s, 3)
    expect(c[1]).toBeCloseTo(0.001 * s, 3)
  })
  it('不认得的瓦片：底图不进来、写明原因，数据照导', () => {
    const m = packageToMap(basePkg({ kind: 'tiles', tile: { template: 'x', minZoom: 0, maxZoom: 2, xMin: 0, yMin: 0, count: 1, projection: 'grid' } }))
    expect(m.base).toBeNull()
    expect(m.baseNote).toContain('还不能显示')
    expect(m.layers.length).toBe(3)
  })
})

describe('GIS 表 → 合同', () => {
  const geo = featuresTable([
    { type: 'Feature', geometry: { type: 'Polygon', coordinates: sq(10, 40, 1) }, properties: { name: '甲区', type: 'A' } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [12, 41] }, properties: { name: '乙点', type: 'B' } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [10.5, 40.5] }, properties: { name: '丙点', type: 'A' } },
  ], { format: 'geojson' })
  it('按几何分层；认出名字列；经纬度看得出来', () => {
    const plans = planTable(geo, '叠加')
    expect(plans.map((p) => [p.kind, p.count, p.name])).toEqual([['region', 1, '叠加 · 区块'], ['place', 2, '叠加 · 地点']])
    expect(plans[0]!.geographic).toBe(true)
    expect(plans[0]!.fields.name).toBe('name')
  })
  it('默认对齐：经纬度 + 图片底图 = 铺满；经纬度 + 网墨卡托 / 没底图 = 按经纬度；像素 = 原样', () => {
    expect(defaultAlign({ geographic: true }, { width: 100, height: 100, mercator: false })).toBe('fit')
    expect(defaultAlign({ geographic: true }, { width: 100, height: 100, mercator: true })).toBe('geo')
    expect(defaultAlign({ geographic: true }, null)).toBe('geo')
    expect(defaultAlign({ geographic: false }, { width: 100, height: 100, mercator: false })).toBe('raw')
  })
  it('铺满：等比、居中、经纬度默认上下翻（北在上）；按经纬度 = 坐标原样 + lnglat', () => {
    const [region, places] = tableToLayers(geo, '叠加', { align: 'fit', target: { width: 200, height: 100, mercator: false } })
    // 外框 10..12 × 40..41 → 等比 ×100，横向占满 200，纵向 100 刚好
    expect(region!.space).toBe('px')
    const pts = places!.data.features.map((f) => (f.geometry as { coordinates: number[] }).coordinates)
    expect(pts[0]).toEqual([200, 0])
    expect(pts[1]).toEqual([50, 50])
    const g = tableToLayers(geo, '叠加', { align: 'geo', target: null })
    expect(g[1]!.space).toBe('lnglat')
    expect((g[1]!.data.features[0]!.geometry as { coordinates: number[] }).coordinates).toEqual([12, 41])
    expect(g[1]!.data.features[0]!.properties).toEqual({ name: '乙点', type: 'B' })
  })
  it('CSV：没有经纬度就用 x / y 列当像素', async () => {
    const t = await parseCsvText('name,x,y\n甲,100,2000\n乙,300,4000\n')
    const plans = planTable(t, '点表')
    expect(plans[0]).toMatchObject({ kind: 'place', count: 2, geographic: false })
    const [l] = tableToLayers(t, '点表', { align: 'raw', target: null })
    expect((l!.data.features[1]!.geometry as { coordinates: number[] }).coordinates).toEqual([300, 4000])
  })
})
