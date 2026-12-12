import { expect, it } from 'vitest'
import { drawItems, readLayers } from '../../src/core/map/layers'
import { MAP_FLAG, readMap } from '../../src/core/map/data'
import { positionChain } from '../../src/core/map/position-chain'
import { buildNearby, landing, nearbyIndex } from '../../src/core/map/nearby'
import { applyChange, expand, groupsOf, inverse, merge, split, subjectsOf } from '../../src/core/map/positions'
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
it('合队跟名单，展开间距，拆队、个人优先、合并与逆操作', () => {
  const team = subjectsOf(members,[],[party])[0]
  expect(subjectsOf(members.slice(1),[],[party])[0].members).toHaveLength(2)
  const expanded = expand(team,36,200,200)
  expect(expanded.positions[0].point?.y).toBe(14)
  const group = { id: 'b', name: 'B', members: ['甲','乙'] }
  const next = split(team, group, { scene:'室内' })
  const before = { positions: [party] }
  const raw = applyChange(before, next)
  expect(applyChange(raw, inverse(next, [party], [], before))).toEqual(before)
  const positions = readMap(raw).view.positions
  const subjects = subjectsOf(members,groupsOf(raw),[...positions, expanded.positions[0]])
  expect(subjects.map(s => s.members.map(m => m.id))).toEqual([['丙'],['甲'],['乙']])
  const join = merge(subjects,subjects.map(s => s.who),party)
  expect(groupsOf(applyChange(raw,join))).toEqual([])
  expect(readMap(applyChange(raw,inverse(next,[party],[]))).view.positions).toEqual([party])
})
it('本机坏值回退，撤销只留最近十步', () => {
  const entry = { focus: 'party', change: inverse(expand(subjectsOf(members,[],[party])[0],1,100,100),[party],[]) }
  const view = sanitizeMapView({ focus: 'x', snapPlaces: false, ringWhileAdjusting: 0, posHistory: [null,...Array(12).fill(entry)] })
  expect(view).toMatchObject({ focus: 'party', snapPlaces: false, ringWhileAdjusting: true })
  expect(view.posHistory).toHaveLength(10)
})
