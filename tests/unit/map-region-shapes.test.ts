// 区域形状：照官方的锚点和旋转；实形状重叠仍是实的；洞才是空的。画、点选、量距离读同一份多边形。
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { areaPolygons } from '../../src/core/map/region-shapes'
import { hitObjects, nearestPointOf, sceneView, type ViewItem } from '../../src/core/map/scene-view'

const item = (shapes: unknown[]): ViewItem => ({ key: 'regions:r', collection: 'regions', id: 'r', category: 'region', name: 'r', secret: false, checked: true, mark: 'regions:r', levels: [], shape: { type: 'area', polygons: areaPolygons(shapes, 100, (x, y) => [x, y]) } })
const hit = (i: ViewItem, x: number, y: number): boolean => hitObjects([i], x, y, 0.001).length > 0

describe('区域形状', () => {
  it('v14 矩形绕锚点转；旧版没锚点的绕中心转', () => {
    const anchored = item([{ type: 'rectangle', x: 100, y: 100, width: 200, height: 40, anchorX: 0, anchorY: 0, rotation: 90 }])
    expect([hit(anchored, 80, 250), hit(anchored, 250, 120)]).toEqual([true, false])
    const old = item([{ type: 'rectangle', x: 100, y: 100, width: 200, height: 40, rotation: 90 }])
    expect([hit(old, 200, 200), hit(old, 120, 120)]).toEqual([true, false])
  })
  it('椭圆按两个半径和旋转', () => {
    const e = item([{ type: 'ellipse', x: 0, y: 0, radiusX: 100, radiusY: 20, rotation: 90 }])
    expect([hit(e, 0, 90), hit(e, 90, 0), hit(e, 10, 0)]).toEqual([true, false, true])
  })
  it('两个实形状重叠处仍点得中；洞点不中，量距离量到洞边', () => {
    const two = item([{ type: 'circle', x: 0, y: 0, radius: 50 }, { type: 'circle', x: 40, y: 0, radius: 50 }])
    expect(hit(two, 20, 0)).toBe(true)
    const holed = item([{ type: 'rectangle', x: 0, y: 0, width: 100, height: 100, anchorX: 0, anchorY: 0 }, { type: 'rectangle', x: 40, y: 40, width: 20, height: 20, anchorX: 0, anchorY: 0, hole: true }])
    expect([hit(holed, 10, 10), hit(holed, 50, 50)]).toEqual([true, false])
    expect(nearestPointOf(holed, 50, 42)).toEqual({ x: 50, y: 40 })
  })
  it('圆环中间是空的；锥形只朝一边', () => {
    const ring = item([{ type: 'ring', x: 0, y: 0, radius: 100, innerWidth: 10, outerWidth: 10 }])
    expect([hit(ring, 100, 0), hit(ring, 0, 0)]).toEqual([true, false])
    const cone = item([{ type: 'cone', x: 0, y: 0, radius: 100, angle: 90, rotation: 0 }])
    expect([hit(cone, 50, 0), hit(cone, -50, 0)]).toEqual([true, false])
  })
})

describe('真图上浮点合并会冲突的区域', () => {
  // 两个区域取自手头的真实场景（几百个贴边多边形），只留形状坐标
  const cases = JSON.parse(readFileSync('tests/fixtures/regions-overlay-conflict.json', 'utf8')) as Array<{ cell: number; shapes: Array<{ points: number[]; hole?: boolean }> }>
  const inRing = (pts: number[][], x: number, y: number): boolean => pts.reduce((in_, a, i) => { const b = pts[(i + 1) % pts.length]!; return (a[1]! > y) !== (b[1]! > y) && x < ((b[0]! - a[0]!) * (y - a[1]!)) / (b[1]! - a[1]!) + a[0]! ? !in_ : in_ }, false)
  it.each(cases.map((c, i) => [i, c] as const))('区域 %i：合并结果和逐个形状按顺序叠出来的一样', (_i, { cell, shapes }) => {
    const rings = shapes.map((s) => ({ hole: s.hole === true, pts: Array.from({ length: s.points.length >> 1 }, (_, i) => [s.points[i * 2]!, s.points[i * 2 + 1]!]) }))
    const polygons = areaPolygons(shapes, cell, (x, y) => [x, y])
    const all = rings.flatMap((r) => r.pts), xs = all.map((p) => p[0]!), ys = all.map((p) => p[1]!)
    let same = 0, inside = 0, total = 0
    for (let x = Math.min(...xs) + 7.31; x < Math.max(...xs); x += 47) for (let y = Math.min(...ys) + 3.77; y < Math.max(...ys); y += 53) {
      const want = rings.reduce((in_, r) => (inRing(r.pts, x, y) ? !r.hole : in_), false)
      const got = polygons.some((p) => inRing(p[0]!, x, y) && !p.slice(1).some((h) => inRing(h, x, y)))
      total++; if (want) inside++; if (want === got) same++
    }
    expect(inside).toBeGreaterThan(50)
    expect(same).toBe(total)
  })
})

describe('顺序和坏区域', () => {
  const rect = (x: number, w: number, hole = false): unknown => ({ type: 'rectangle', x, y: 0, width: w, height: 100, anchorX: 0, anchorY: 0, hole })
  it('洞只减掉它前面的：开头的洞忽略，洞后面的实形状补得回来', () => {
    const area = item([rect(0, 1000, true), rect(0, 300), rect(0, 300, true), rect(100, 50)])
    expect([hit(area, 120, 50), hit(area, 250, 50), hit(area, 500, 50)]).toEqual([true, false, false])
  })
  it('一个区域算不出形状：照样列出并写明，同层别的区域和墙照常', () => {
    const scene = { width: 500, height: 500, padding: 0, grid: { size: 100 }, levels: [{ _id: 'a' }], walls: [{ _id: 'w', c: [0, 0, 100, 0] }], regions: [{ _id: 'bad', name: '坏的', shapes: [{ type: 'polygon', points: [0, 0, 1e300, 0, 0, 1e300] }] }, { _id: 'good', name: '好的', shapes: [rect(0, 100)] }] }
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const view = sceneView(scene, { level: 'a', limited: false, marks: new Set() })
    expect(view.items.map((i) => [i.key, i.name, i.shape.type === 'area' ? i.shape.polygons.length : null])).toEqual([['walls:w', '普通墙 1', null], ['regions:bad', '坏的（形状算不出）', 0], ['regions:good', '好的', 1]])
    expect(warn).toHaveBeenCalledOnce()
    warn.mockRestore()
  })
})
