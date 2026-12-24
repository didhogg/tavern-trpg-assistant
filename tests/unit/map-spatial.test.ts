// P8-1 架构 §3 第 10 条：附近、位置链、所属区域按要素原样几何算——多边形内环（洞）、多面、几何集合、多线不丢含义。
//   预期按图形手算（下面每个坐标都是手写的），不拿算法自己的输出当答案。
import { describe, expect, it } from 'vitest'
import { asRegions, placeChain, regionParents, readLayers, drawItems, type MapLayer } from '../../src/core/map/layers'
import { areaPathOf, containingRegions } from '../../src/core/map/relations'
import { buildNearby, landing, nearbyIndex } from '../../src/core/map/nearby'
import { areaIndex, areaNeighborhood, areasAt } from '../../src/core/map/spatial'

const ring = (x: number, y: number, w: number, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]
const f = (id: string, geometry: unknown, extra: Record<string, unknown> = {}) => ({ type: 'Feature', id, properties: { name: id, ...extra }, geometry })
const layersOf = (features: unknown[], kind = 'region'): MapLayer[] => readLayers({ layers: [{ id: kind, name: kind, kind, scene: 's', space: 'px', fields: { name: 'name', parent: 'parent' }, data: { type: 'FeatureCollection', features } }] }).layers

// 环湖城区：外框 0–100，中间 40–60 是湖（洞）；湖里有个小岛 45–55；城区外面还有一个大郡 -50–150
const city = f('环湖城区', { type: 'Polygon', coordinates: [ring(0, 0, 100), ring(40, 40, 20)] })
const isle = f('湖心岛', { type: 'Polygon', coordinates: [ring(45, 45, 10)] })
const shire = f('大郡', { type: 'Polygon', coordinates: [ring(-50, -50, 200)] })
const twin = f('双岛', { type: 'MultiPolygon', coordinates: [[ring(200, 0, 10)], [ring(300, 0, 10)]] })
const mixed = f('集合区', { type: 'GeometryCollection', geometries: [{ type: 'Point', coordinates: [0, 0] }, { type: 'Polygon', coordinates: [ring(400, 0, 10)] }] })

describe('洞、多面、几何集合', () => {
  const layers = layersOf([city, isle, shire, twin, mixed])
  it('湖心的点不在环湖城区里（只在大郡里）；城区的地在城区里', () => {
    expect(placeChain(layers, { x: 42, y: 50 })).toEqual(['大郡'])
    expect(placeChain(layers, { x: 10, y: 10 })).toEqual(['环湖城区', '大郡'])
  })
  it('岛在洞里：岛上的点 = 湖心岛 → 大郡（不经过城区，城区没有盖住岛）', () => {
    expect(placeChain(layers, { x: 50, y: 50 })).toEqual(['湖心岛', '大郡'])
    expect(regionParents(layers, '湖心岛', { x: 50, y: 50 })).toEqual(['大郡'])
  })
  it('多面：两块都算；几何集合里的面也算', () => {
    expect(placeChain(layers, { x: 205, y: 5 })).toEqual(['双岛'])
    expect(placeChain(layers, { x: 305, y: 5 })).toEqual(['双岛'])
    expect(placeChain(layers, { x: 250, y: 5 })).toEqual([])
    expect(placeChain(layers, { x: 405, y: 5 })).toEqual(['集合区'])
  })
  it('所属区域（关联用）同一套：湖心点只属于大郡', () => {
    expect(containingRegions(layers, { x: 42, y: 50 })).toEqual(['region/大郡'])
  })
  it('面积扣掉洞：大小排序按真实面积', () => {
    const ix = areaIndex([
      { key: 'a', name: '带大洞的大框', geometry: { type: 'Polygon', coordinates: [ring(0, 0, 100), ring(1, 1, 98)] } as never },
      { key: 'b', name: '实心小框', geometry: { type: 'Polygon', coordinates: [ring(0, 0, 30)] } as never },
    ])
    // 点 (0.5, 0.5) 两个都盖住；大框只剩一圈边（面积 396），比小框（900）小，排在前面
    expect(areasAt(ix, 0.5, 0.5).map((a) => a.key)).toEqual(['a', 'b'])
  })
})

describe('附近与落点', () => {
  it('有一个面自己压着自己、算不了关系：只跳过它，别的照算，不让整张附近空掉', () => {
    // 8 字形：两瓣交叉，JSTS 算「盖没盖住」会抛错
    const bow = { type: 'MultiPolygon' as const, coordinates: [[[[0, 0], [10, 10], [10, 0], [0, 10], [0, 0]]], [[[2, 2], [12, 2], [12, 12], [2, 12], [2, 2]]]] }
    const town = { type: 'Polygon' as const, coordinates: [[[-20, -20], [40, -20], [40, 40], [-20, 40], [-20, -20]]] }
    const ix = areaIndex([{ key: 'bow', name: '坏', geometry: bow }, { key: 'town', name: '城', geometry: town }])
    expect(() => areaNeighborhood(ix, 5, 5, 50)).not.toThrow()
    expect(areasAt(ix, 30, 30).map((a) => a.name)).toEqual(['城'])
  })
  const regions = layersOf([city, isle])
  const roads = layersOf([f('环线', { type: 'MultiLineString', coordinates: [[[0, 120], [100, 120]], [[0, 140], [100, 140]]] })], 'road')
  const items = drawItems([...regions, ...roads].map((layer) => ({ layer, toPx: (x: number, y: number) => [x, y] as [number, number] })), new Set())
  it('湖里的点：到城区的距离 = 到湖岸（洞的边界），不是 0；到岛的距离按岛边', () => {
    const rows = buildNearby(nearbyIndex(items), { x: 42, y: 50 }, 100, 0.2)
    const cityRow = rows.find((r) => r.name === '环湖城区')!
    const isleRow = rows.find((r) => r.name === '湖心岛')!
    expect(cityRow.distancePercent).toBeCloseTo(2) // 离湖岸 x=40 两个单位，图宽 100 → 2%
    expect(isleRow.distancePercent).toBeCloseTo(3) // 离岛边 x=45 三个单位
  })
  it('多线的每一段都参与附近', () => {
    const rows = buildNearby(nearbyIndex(items), { x: 50, y: 141 }, 100, 0.05)
    expect(rows.filter((r) => r.kind === 'road').map((r) => r.distancePercent)).toEqual([1])
  })
  it('落点：点在洞里不能落在城区上，落在城区的地上可以', () => {
    expect(landing(items, 'region/环湖城区', { x: 50, y: 41 }, 1)).toBeNull()
    expect(landing(items, 'region/环湖城区', { x: 10, y: 10 }, 1)).toEqual({ x: 10, y: 10 })
  })
})

describe('一块区域只有一个上级（左栏【笔记】分组）', () => {
  const box = (x: number, y: number, w: number, h: number) => ({ type: 'Polygon' as const, coordinates: [[[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]] })
  const layer = (id: string, rows: Array<[string, ReturnType<typeof box>, string?]>): MapLayer => ({ id, scene: 'S', name: id, space: 'px', visible: true, fields: { name: 'name', parent: 'up' }, style: {}, spatial: { nearby: true, chain: true }, features: rows.map(([name, geometry, up], i) => ({ id: String(i), geometry, properties: { name, ...(up ? { up } : {}) } })) }) as unknown as MapLayer
  const path = (l: MapLayer[], x: number, y: number): string[] => { const k = l.flatMap((a) => { const r = asRegions(a); return r ? [r] : [] }); return areaPathOf(k, { x, y }).map((key) => { const [a, b] = key.split('/'); return String(l.find((q) => q.id === a)!.features.find((f) => f.id === b)!.properties.name) }) }
  it('分区和大区共用边线：在大区里面', () => {
    expect(path([layer('大', [['沃森', box(0, 0, 100, 100)], ['城心', box(100, 0, 100, 100)]]), layer('小', [['北边工业区', box(0, 0, 100, 40)], ['小中国', box(0, 40, 100, 60)]])], 50, 20)).toEqual(['沃森', '北边工业区'])
  })
  it('一块跨在两块上：谁的里面都不算，只在最外层出现一次；点在交叠处取套得最深的那条', () => {
    const l = [layer('a', [['左', box(0, 0, 100, 100)], ['右', box(100, 0, 100, 100)], ['山', box(60, 20, 80, 20)], ['村', box(65, 25, 5, 5)]])]
    expect(path(l, 120, 30)).toEqual(['山']); expect(path(l, 67, 27)).toEqual(['山', '村']); expect(path(l, 10, 90)).toEqual(['左'])
  })
  it('差一点没对齐（九成在里面）算在里面，差得多不算', () => {
    expect(path([layer('a', [['国', box(0, 0, 100, 100)], ['省', box(-4, 10, 80, 50)]])], 20, 20)).toEqual(['国', '省'])
    expect(path([layer('a', [['国', box(0, 0, 100, 100)], ['省', box(-20, 10, 80, 50)]])], 20, 20)).toEqual(['省'])
  })
  it('数据写明了上级：照写的，形状在不在里面都一样；写成一圈也不会转不出来', () => {
    expect(path([layer('a', [['飞地国', box(500, 500, 100, 100)], ['飞地', box(0, 0, 10, 10), '0']])], 5, 5)).toEqual(['飞地国', '飞地'])
    expect(path([layer('a', [['甲', box(0, 0, 10, 10), '1'], ['乙', box(0, 0, 20, 20), '0']])], 5, 5)).toEqual(['乙', '甲'])
  })
  it('没有名字的、同一层里用在 10 块以上的同一个名字，不当地名；正好 10 块的还算；跳完一块不剩，这层就没有', () => {
    const many = (n: number): MapLayer => layer('m', Array.from({ length: n }, (_, i) => ['unnamed', box(i * 10, 0, 10, 10)] as [string, ReturnType<typeof box>]))
    expect(asRegions(many(11))).toBeNull(); expect(path([many(10)], 5, 5)).toEqual(['unnamed'])
    expect(path([layer('a', [['', box(0, 0, 50, 50)], ['北地', box(0, 0, 100, 100)]])], 5, 5)).toEqual(['北地'])
  })
  it('一层不当作区域以后重排', () => {
    const zones = layer('z', [['时区', box(0, 0, 200, 200)]]), land = layer('l', [['北地', box(0, 0, 100, 100)]])
    expect(path([zones, land], 5, 5)).toEqual(['时区', '北地']); expect(path([land], 5, 5)).toEqual(['北地'])
  })
})
