// 图钉带着自己的区块：按原件次序配对；个数不等不硬配；配过的区块不单列；点房间里面 = 点图钉；藏起、删除跟着走。
import { describe, expect, it } from 'vitest'
import { attachPinAreas, pinFaces } from '../../src/core/map/pin-areas'
import { drawItems, type LayerMeta, type MapFeature, type MapLayer } from '../../src/core/map/layers'
import { buildNearby, nearbyIndex } from '../../src/core/map/nearby'
import { hitStack } from '../../src/ui/map-next/tool-select'

const square = (x: number, y: number, s: number): MapFeature['geometry'] => ({ type: 'Polygon', coordinates: [[[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]]] })
const layer = (id: string, features: MapFeature[], meta: Partial<LayerMeta>): MapLayer => ({ id, scene: 'S', name: id, space: 'px', fields: { name: 'name' }, style: {}, features, meta: { problems: [], ...meta } as LayerMeta })
const pin = (id: string, x: number, y: number): MapFeature => ({ id, geometry: { type: 'Point', coordinates: [x, y] }, properties: { name: `房间${id}` } })
const room = (i: number, x: number, y: number, s: number): MapFeature => ({ id: `#${i}`, geometry: square(x, y, s), properties: { libRef: { area: `a${i}` } } })
const pins = (l: MapFeature[], ids = ['p0', 'p1', 'p2']): MapLayer => layer('pins', l, { pinOrder: { corpus: 'C', ids } })
const rooms = (l: MapFeature[], total = 3): MapLayer => layer('rooms', l, { regionOf: { corpus: 'C', total } })
const three = [room(0, 0, 0, 100), room(1, 200, 0, 100), room(2, 400, 0, 100)]
const items = (l: MapLayer[], hidden = new Set<string>()) => drawItems(l.map((x) => ({ layer: x, toPx: (a: number, b: number): [number, number] => [a, b] })), hidden)

describe('图钉配区块', () => {
  const got = attachPinAreas([pins([pin('p0', 50, 50), pin('p1', 250, 50), pin('p2', 450, 50)]), rooms(three)])
  it('第几个图钉就是第几个区块；出处跟着区块；区块层不再列；旧的区块键指到图钉', () => {
    expect(got.layers.map((l) => l.id)).toEqual(['pins'])
    expect(got.layers[0]!.features.map((f) => [f.area, f.properties.libRef])).toEqual(three.map((r) => [r.geometry, r.properties.libRef]))
    expect(got.alias.get('rooms/#1')).toBe('pins/p1')
  })
  it('个数不等不硬配，写进问题', () => {
    const bad = attachPinAreas([pins([pin('p0', 50, 50)], ['p0']), rooms(three)])
    expect(bad.layers[0]!.features[0]!.area).toBeUndefined()
    expect(bad.layers[0]!.meta!.problems.join()).toContain('对不上')
    expect(bad.layers[1]!.features).toHaveLength(3)
  })
  it('删掉的图钉，它的区块也没了；改过的区块照旧单独留着', () => {
    const left = attachPinAreas([pins([pin('p0', 50, 50), pin('p2', 450, 50)]), rooms([three[0]!, three[1]!, { ...three[2]!, edited: { geometry: false } }])])
    expect(left.layers[1]!.features.map((f) => f.id)).toEqual(['#2'])
    expect(left.layers[0]!.features[1]!.area).toBeUndefined()
  })
  it('点房间里面 = 点图钉，图钉和房间只算一个；藏起来就点不到', () => {
    const d = items(got.layers)
    expect(hitStack(d, { x: 90, y: 90 }, 1).order).toEqual(['pins/p0'])
    expect(hitStack(d, { x: 50, y: 50 }, 1).order).toEqual(['pins/p0'])
    expect(hitStack(items(got.layers, new Set(['pins/p0'])), { x: 90, y: 90 }, 1).order).toEqual([])
  })
  it('拖动图钉：图钉动，区块不动', () => {
    const moved = attachPinAreas([pins([pin('p0', 900, 900)], ['p0', 'p1', 'p2']), rooms(three)]).layers[0]!.features[0]!
    expect([moved.geometry, moved.area]).toEqual([{ type: 'Point', coordinates: [900, 900] }, three[0]!.geometry])
  })
  it('附近一个地点一行，在自己房间里不写自己', () => {
    const rows = buildNearby(nearbyIndex(items(got.layers)), { x: 50, y: 50 }, 1000, 0.5)
    expect(rows.map((r) => r.key).sort()).toEqual(['pins/p0', 'pins/p1', 'pins/p2'])
    expect(rows.find((r) => r.key === 'pins/p0')!.areas).toEqual([])
  })
  it('「所在」用的区域层：键是图钉的，名字是图钉的', () => {
    expect(pinFaces(got.layers[0]!)!.features.map((f) => [f.id, f.geometry!.type, f.properties.name])).toEqual([['p0', 'Polygon', '房间p0'], ['p1', 'Polygon', '房间p1'], ['p2', 'Polygon', '房间p2']])
  })
})

describe('书里没有小节的区块', () => {
  it('没有图钉的那几块名字写得出是哪一块；改过的、个数对不上的不这么说', async () => {
    const { featureName } = await import('../../src/core/map/layers')
    const bare = (i: number): MapFeature => ({ id: `#${i}`, geometry: square(i * 200, 0, 100), properties: { area: `17${'ABC'[i]}` } })
    const got = attachPinAreas([layer('pins', [{ ...pin('p0', 50, 50), properties: { libRef: { area: '17A' } } }], { pinOrder: { corpus: 'C', ids: ['p0'] } }), { ...rooms([bare(0), bare(1), bare(2)]), fields: {} }])
    const left = got.layers[1]!
    expect(left.features.map((f) => featureName(left, f))).toEqual(['区块 17B（书里没有这一节）', '区块 17C（书里没有这一节）'])
  })
})
