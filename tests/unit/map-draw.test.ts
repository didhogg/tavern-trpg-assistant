// UNIT 4 画图数据：要素加 / 换形状 / 原形状与恢复原位 / 整条换回；墙门、模板（官方字段）；撤销 10 步。
import { describe, expect, it } from 'vitest'
import { addFeatures, featureOrigin, putRawFeature, rawFeature, readLayers, restoreFeature, setFeatureGeometry } from '../../src/core/map/layers'
import { CONE_ANGLE, embeddedOf, templateOutline, templateRegion, templateShape, templatesOf, wallsOf, withEmbedded } from '../../src/core/map/objects'
import { emptyHistory, pushStep, redoStep, undoStep } from '../../src/core/map/draw-history'

const map = () => ({ layers: [{ id: 'L', scene: 'S', name: '区块', kind: 'region', space: 'px', fields: {}, data: { type: 'FeatureCollection', features: [
  { type: 'Feature', id: 'a', geometry: { type: 'Point', coordinates: [1, 2] }, properties: { name: 'A', keep: 1 } },
] } }], other: 'x' })
const feature = (raw: unknown, id: string) => readLayers(raw).layers[0]!.features.find((f) => f.id === id)!

describe('要素加 / 改 / 恢复', () => {
  it('加一条，别的原样', () => {
    const next = addFeatures(map(), 'L', [{ type: 'Feature', id: 'b', geometry: { type: 'Point', coordinates: [5, 6] }, properties: {} }])
    expect(readLayers(next).layers[0]!.features.map((f) => f.id)).toEqual(['a', 'b'])
    expect(next.other).toBe('x')
  })
  it('第一次改记原形状，第二次不覆盖；恢复原位换回并删掉记录', () => {
    let raw: Record<string, unknown> = setFeatureGeometry(map(), 'L', 'a', { type: 'Point', coordinates: [9, 9] }, true)
    expect(featureOrigin(feature(raw, 'a'))).toEqual({ type: 'Point', coordinates: [1, 2] })
    raw = setFeatureGeometry(raw, 'L', 'a', { type: 'Point', coordinates: [7, 7] }, true)
    expect(featureOrigin(feature(raw, 'a'))).toEqual({ type: 'Point', coordinates: [1, 2] })
    raw = restoreFeature(raw, 'L', 'a')
    expect(feature(raw, 'a').geometry).toEqual({ type: 'Point', coordinates: [1, 2] })
    expect(feature(raw, 'a').properties).toEqual({ name: 'A', keep: 1 })
  })
  it('自己画的层不记原形状', () => {
    const raw = setFeatureGeometry(map(), 'L', 'a', { type: 'Point', coordinates: [9, 9] }, false)
    expect(featureOrigin(feature(raw, 'a'))).toBeNull()
  })
  it('撤销用的整条换回：换 / 删 / 加', () => {
    const before = rawFeature(map(), 'L', 'a')!
    let raw: Record<string, unknown> = setFeatureGeometry(map(), 'L', 'a', { type: 'Point', coordinates: [9, 9] }, true)
    raw = putRawFeature(raw, 'L', 'a', before)
    expect(feature(raw, 'a').geometry).toEqual({ type: 'Point', coordinates: [1, 2] })
    raw = putRawFeature(raw, 'L', 'a', null)
    expect(readLayers(raw).layers[0]!.features).toHaveLength(0)
    raw = putRawFeature(raw, 'L', 'a', before)
    expect(feature(raw, 'a').properties.name).toBe('A')
  })
})

describe('墙门、模板（官方字段）', () => {
  it('墙：读官方 Wall，坏的跳过', () => {
    const s = { walls: [{ _id: 'w1', c: [0, 0, 10, 0], door: 1, ds: 2, move: 20 }, { _id: 'bad', c: [1] }] }
    expect(wallsOf(s)).toEqual([{ id: 'w1', c: [0, 0, 10, 0], door: 1, ds: 2 }])
  })
  it('嵌入物换 / 加 / 删，别的原样', () => {
    const s = { _id: 'S', walls: [{ _id: 'w1', c: [0, 0, 1, 1], move: 20 }] }
    let n = withEmbedded(s, 'walls', 'w2', { _id: 'w2', c: [2, 2, 3, 3] })
    n = withEmbedded(n, 'walls', 'w1', { ...embeddedOf(n, 'walls', 'w1')!, door: 1 })
    expect(n.walls).toEqual([{ _id: 'w1', c: [0, 0, 1, 1], move: 20, door: 1 }, { _id: 'w2', c: [2, 2, 3, 3] }])
    expect(withEmbedded(n, 'walls', 'w1', null).walls).toHaveLength(1)
    expect(s.walls).toHaveLength(1)
  })
  it('模板 = 官方 Region（形状 + 插件标记）；没标记的区域不算模板', () => {
    const shape = templateShape('cone', { x: 0, y: 0 }, { x: 0, y: 10 }, 300, 100)
    expect(shape).toEqual({ type: 'cone', x: 0, y: 0, radius: 300, angle: CONE_ANGLE, rotation: 90, curvature: 'round' })
    const scene = { regions: [templateRegion('t1', '锥', shape), { _id: 'r', shapes: [{ type: 'circle', x: 0, y: 0, radius: 5 }] }] }
    expect(templatesOf(scene)).toEqual([{ id: 't1', name: '锥', color: null, shape, levels: [], locked: false, clipWalls: true }])
  })
  it('外形：方形旋转 90°、射线宽度', () => {
    const sq = templateOutline({ type: 'rectangle', x: 0, y: 0, width: 10, height: 10, rotation: 90 })
    expect(sq[1]!.x).toBeCloseTo(0, 6); expect(sq[1]!.y).toBeCloseTo(10, 6)
    const ray = templateOutline({ type: 'line', x: 0, y: 0, length: 100, width: 10, rotation: 0 })
    expect(ray).toEqual([{ x: 0, y: -5 }, { x: 100, y: -5 }, { x: 100, y: 5 }, { x: 0, y: 5 }])
  })
})

describe('撤销 / 重做（最多 10 步）', () => {
  const step = (n: number) => ({ target: { type: 'feature' as const, layer: 'L', id: String(n) }, before: null, after: { n } })
  it('超过 10 步丢最早的；新一步清掉重做', () => {
    let h = emptyHistory()
    for (let i = 0; i < 12; i++) h = pushStep(h, step(i))
    expect(h.past).toHaveLength(10)
    expect(h.past[0]!.target).toMatchObject({ id: '2' })
    const u = undoStep(h)!
    expect(u.step.target).toMatchObject({ id: '11' })
    const r = redoStep(u.history)!
    expect(r.step.target).toMatchObject({ id: '11' })
    expect(pushStep(u.history, step(99)).future).toEqual([])
    expect(undoStep(emptyHistory())).toBeNull()
  })
})
