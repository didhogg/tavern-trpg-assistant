// P8-5B2：同一位置命中的全部要素和要不要弹叠选卡（tool-select.ts hitStack / overlapTier，设计 §9.5、D22 第 2 条）。坐标和半径照屏幕半径 12px / 8px、scale = 1 手算。
import { describe, expect, it } from 'vitest'
import { hitFeature, hitStack, overlapTier } from '../../src/ui/map-next/tool-select'

const m = (key: string, x: number, y: number) => ({ key, x, y, name: key, color: '#000', layerId: 'L', id: key })
const street = (key: string, pts: Array<[number, number]>, name = '') => ({ key, name, points: pts })
const region = (key: string, ring: Array<[number, number]>) => ({ key, polygons: [ring], geometry: { type: 'Polygon' as const, coordinates: [ring] } })
const items = (o: Record<string, unknown>) => ({ markers: [], streets: [], regions: [], ...o }) as never
const P = { x: 50, y: 50 }

describe('同点叠放', () => {
  it('同坐标的两个点：都在命中半径里，离得近的在前；弹叠选卡（点这一档 ≥ 2）', () => {
    const h = hitStack(items({ markers: [m('far', 58, 50), m('near', 51, 50), m('out', 80, 50)] }), P, 1)
    expect(h.markers).toEqual(['near', 'far'])
    expect(overlapTier(h)).toEqual(['near', 'far'])
  })
  it('只有一个点：不弹；点优先于压在它下面的线和面', () => {
    const h = hitStack(items({ markers: [m('p', 50, 50)], regions: [region('R', [[0, 0], [100, 0], [100, 100], [0, 100]])] }), P, 1)
    expect(overlapTier(h)).toBeNull()
    expect(h.markers.concat(h.lines, h.regions)).toEqual(['p', 'R'])
  })
  it('路口两条线都在 8px 内：弹卡（线这一档 ≥ 2）；点在线上时点那一档只有 1 个，不因为压着线就弹', () => {
    const cross = items({ streets: [street('h', [[0, 50], [100, 50]]), street('v', [[50, 0], [50, 100]])] })
    expect(overlapTier(hitStack(cross, P, 1))).toEqual(['h', 'v'])
    const withPoint = items({ markers: [m('p', 50, 50)], streets: [street('h', [[0, 50], [100, 50]]), street('v', [[50, 0], [50, 100]])] })
    expect(overlapTier(hitStack(withPoint, P, 1))).toBeNull()
  })
  it('嵌套的面：小的在前，不弹卡（靠 Alt 点击选下一层）；孔里的点不算在面里', () => {
    const big = region('big', [[0, 0], [100, 0], [100, 100], [0, 100]]), small = region('small', [[40, 40], [60, 40], [60, 60], [40, 60]])
    const h = hitStack(items({ regions: [big, small] }), P, 1)
    expect(h.regions).toEqual(['small', 'big'])
    expect(overlapTier(h)).toBeNull()
    const holey = { key: 'ring', polygons: [[[0, 0], [100, 0], [100, 100], [0, 100]]], geometry: { type: 'Polygon' as const, coordinates: [[[0, 0], [100, 0], [100, 100], [0, 100]], [[40, 40], [60, 40], [60, 60], [40, 60]]] } }
    expect(hitStack(items({ regions: [holey] }), P, 1).regions).toEqual([])
  })
  it('有名字的房子旁边有几条没名字的边界线：选中房子，不弹卡；线自己有名字就还是线在前；都没名字照旧线在前、路口弹卡', () => {
    const box: Array<[number, number]> = [[46, 46], [60, 46], [60, 60], [46, 60]], edges = [street('e1', [[46, 0], [46, 100]]), street('e2', [[0, 46], [100, 46]])], house = region('house', box), yard = { ...region('yard', box), named: false }
    const h = hitStack(items({ streets: edges, regions: [house] }), P, 1)
    expect(h.order).toEqual(['house', 'e1', 'e2']); expect(overlapTier(h)).toBeNull(); expect(hitFeature(items({ streets: edges, regions: [house] }), P, 1)).toBe('house')
    expect(hitStack(items({ streets: [street('road', [[46, 0], [46, 100]], '大街'), edges[1]], regions: [house] }), P, 1).order).toEqual(['road', 'house', 'e2'])
    const bare = hitStack(items({ streets: edges, regions: [yard] }), P, 1); expect(bare.order).toEqual(['e1', 'e2', 'yard']); expect(overlapTier(bare)).toEqual(['e1', 'e2'])
  })
  it('一片区域分好多块，其中一小块比村庄还小：点村庄仍然先选村庄（比的是点中的那一块）', () => {
    const sq = (x: number, y: number, s: number): Array<[number, number]> => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]], parts = [sq(0, 0, 100), sq(200, 200, 2)]
    const forest = { key: 'forest', polygons: parts, geometry: { type: 'MultiPolygon' as const, coordinates: parts.map((r) => [r]) } }, village = region('village', sq(45, 45, 10))
    expect(hitStack(items({ regions: [forest, village] }), P, 1).order).toEqual(['village', 'forest'])
  })
  it('hitFeature 仍然给最上面那一个（和原来一致）', () => {
    expect(hitFeature(items({ markers: [m('a', 52, 50), m('b', 50, 50)] }), P, 1)).toBe('b')
  })
  it('放大后命中半径按屏幕像素算：scale = 4 时两个相距 5 个场景像素（= 20 屏幕像素）的点不再算叠在一起', () => {
    expect(overlapTier(hitStack(items({ markers: [m('a', 50, 50), m('b', 55, 50)] }), { x: 50.5, y: 50 }, 4))).toBeNull()
    expect(overlapTier(hitStack(items({ markers: [m('a', 50, 50), m('b', 55, 50)] }), { x: 52, y: 50 }, 1))).toEqual(['a', 'b'])
  })
})
