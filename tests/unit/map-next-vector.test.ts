// 画布矢量绘制纯计算（P8-3 1B M1）。
import { describe, expect, it } from 'vitest'
import { DATA_PAD, PALETTE, colorMap, extentOf, layerColor, padExtent, ringsOf, thin } from '../../src/ui/map-next/vector'

describe('颜色', () => {
  it('图层自己有颜色用自己的，没有按顺序轮换色盘并循环', () => {
    expect(layerColor({ color: '#123456' }, 3)).toBe('#123456')
    expect(layerColor({}, 0)).toBe(PALETTE[0])
    expect(layerColor({}, 7)).toBe(PALETTE[1])
    expect(colorMap([{ id: 'a', style: {} }, { id: 'b', style: { color: '#fff' } }, { id: 'c', style: {} }]).get('c')).toBe(PALETTE[2])
  })
})
describe('数据范围', () => {
  const items = { regions: [{ polygons: [[[0, 0], [100, 0], [100, 50]]] }], streets: [{ points: [[-20, 10], [30, 80]] }], markers: [{ x: 60, y: -5 }] } as never
  it('三类要素合起来的外框；一样都没有 = null', () => {
    expect(extentOf(items)).toEqual({ minX: -20, minY: -5, maxX: 100, maxY: 80 })
    expect(extentOf({ regions: [], streets: [], markers: [] })).toBeNull()
  })
  it('四周各留 12%；单点撑成方块不缩成一点', () => {
    const e = padExtent({ minX: 0, minY: 0, maxX: 1000, maxY: 500 })
    expect(e.minX).toBeCloseTo(-1000 * DATA_PAD)
    expect(e.maxX).toBeCloseTo(1000 * (1 + DATA_PAD))
    const p = padExtent({ minX: 5, minY: 5, maxX: 5, maxY: 5 })
    expect(p.maxX - p.minX).toBeGreaterThan(200)
    expect(p.maxY - p.minY).toBeGreaterThan(200)
  })
})
describe('大数据抽稀', () => {
  const grid = (n: number) => Array.from({ length: n }, (_, i) => ({ x: (i % 100) * 0.5, y: Math.floor(i / 100) * 0.5, i }))
  it('没超过 2000 个原样返回', () => { const a = grid(1500); expect(thin(a, 1)).toBe(a) })
  it('超过后每个 8px 屏幕格只留第一个，放大后数量变多直至完整', () => {
    const a = grid(3000)
    const coarse = thin(a, 1), fine = thin(a, 40)
    expect(coarse.length).toBeLessThan(a.length)
    expect(coarse.length).toBeGreaterThan(0)
    expect(fine.length).toBeGreaterThan(coarse.length)
    expect(thin(a, 1000).length).toBe(a.length)
  })
})
describe('面转环', () => {
  it('Polygon → 一组环；MultiPolygon → 多组；别的几何 → 空', () => {
    const ring = [[0, 0], [1, 0], [1, 1]]
    expect(ringsOf({ type: 'Polygon', coordinates: [ring, ring] })).toHaveLength(1)
    expect(ringsOf({ type: 'MultiPolygon', coordinates: [[ring], [ring]] })).toHaveLength(2)
    expect(ringsOf({ type: 'Point', coordinates: [0, 0] })).toEqual([])
  })
})
