import { expect, it } from 'vitest'
import { drawItems, readLayers } from '../../src/core/map/layers'
import { MAP_FLAG, readMap } from '../../src/core/map/data'
import { positionChain } from '../../src/core/map/position-chain'
import { buildNearby, landing, nearbyIndex } from '../../src/core/map/nearby'
import { subjectsOf } from '../../src/core/map/positions'
import { sanitizeMapView } from '../../src/stores/map-view'

const point = { x: 50, y: 50 }
const party = { who: 'party', scene: '城', point, radius: 0.08, at: 'place/客栈' }
const members = ['甲', '乙', '丙'].map(id => ({ id, name: id, img: null }))
const scene = (name: string, parent?: string) => ({ _id: name, name, flags: { [MAP_FLAG]: { parent } }, levels: [{ _id: 'L', name: '层', background: { src: 'image' } }] })
const feature = (name: string, type: string, coordinates: unknown, to?: string[]) =>
  ({ type: 'Feature', id: name, properties: { name, to, category: name }, geometry: { type, coordinates } })
const layer = (kind: string, features: unknown[]) => ({ id: kind, name: kind, kind, scene: '城', fields: { category: 'category' }, data: { type: 'FeatureCollection', features } })
const square = (name: string, x: number) => feature(name, 'Polygon', [[[x,0],[x+60,0],[x+60,60],[x,60],[x,0]]])
const layers = readLayers({ layers: [
  layer('place', [feature('客栈','Point',[50,50],['室内']),feature('塔','Point',[55,45]),feature('藏','Point',[52,50])]),
  layer('road', [feature('路','LineString',[[0,54],[90,54]])]),
  layer('region', [square('港区',0),square('东区',60),square('远区',130)]),
] }).layers
const items = drawItems(layers.map(layer => ({ layer, toPx: (x,y) => [x,y] })), new Set(['place|藏']))

it('半径按图宽、距离升序、八方位、隐藏分类、相邻与半径内区块', () => {
  const index = nearbyIndex(items)
  const found = buildNearby(index, point, 100)
  expect(found.map(r => r.name)).toEqual(['客栈','路','塔','东区'])
  expect(found[1]).toMatchObject({ distancePercent: 4, direction: '南' })
  expect(found[2]).toMatchObject({ direction: '东北', areas: ['港区'] })
  expect(found[3].adjacent).toBe(true)
  expect(buildNearby(index,point,200,0.5).at(-1)?.name).toBe('远区')
  expect(landing(items,'road/路',point,5)).toEqual({ x: 50, y: 54 })
  expect(landing(items,'region/东区',point,5)).toBeNull()
})
it('位置链只顺上级和父图中指向本图的落点，缺失时停在父图', () => {
  const scenes = readMap({ scenes: [scene('室内','城'), scene('城','大陆'), scene('大陆','世界'), scene('世界')] }).view.scenes
  expect(positionChain(scenes,layers,party)).toEqual(['客栈','港区','城','大陆'])
  expect(positionChain(scenes,layers,{ who:'party',scene:'室内' })).toEqual(['室内','港区','城','大陆'])
})
it('名单分队：小队没有自己的标记时看主队的，主队在前', () => {
  const group = { id: 'b', name: 'B', members: ['乙'] }
  expect(subjectsOf(members, [group], [party]).map(s => [s.who, s.members.map(m => m.id), s.position?.scene])).toEqual([['party', ['甲', '丙'], '城'], ['group:b', ['乙'], '城']])
})
it('本机坏值回退', () => {
  const view = sanitizeMapView({ focus: 'x', snapPlaces: false, ringWhileAdjusting: 0, partyMode: { 城: 'mark', 坏: 'x' }, partyFolded: 1 })
  expect(view).toMatchObject({ focus: 'party', snapPlaces: false, ringWhileAdjusting: true, partyMode: { 城: 'mark' }, partyFolded: false })
})
