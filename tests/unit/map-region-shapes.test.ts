// 区域形状：照官方的锚点和旋转；实形状重叠仍是实的；洞才是空的。画、点选、量距离读同一份多边形。
import { describe, expect, it } from 'vitest'
import { areaPolygons } from '../../src/core/map/region-shapes'
import { hitObjects, nearestPointOf, type ViewItem } from '../../src/core/map/scene-view'

const item = (shapes: unknown[]): ViewItem => ({ key: 'regions:r', collection: 'regions', id: 'r', category: 'region', name: 'r', secret: false, checked: true, shape: { type: 'area', polygons: areaPolygons(shapes, 100, (x, y) => [x, y]) } })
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
