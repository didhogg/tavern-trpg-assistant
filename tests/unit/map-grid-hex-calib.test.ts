// 六边形校准的几种拖法：⊕ 不动的要真不动，锁着的格子形状不变，不锁的那个角跟手。
import { describe, expect, it } from 'vitest'
import { cellCorners, cellAt, snapToGrid, type GridType, type Pt } from '../../src/core/map/grid'
import { cornerNearTopLeft, dragCorner, dragEnd, edgesAt, hexFrom, hexOfGrid, hexTextOf, moveHex, nearestCorner, nudgeHex, resizeHex, rulerEnd, sameHex, specOf, withHexField, type HexCalib } from '../../src/ui/map-next/tool-calibrate-hex'

const start = (type: GridType, rotation = 0): HexCalib => {
  const c = hexFrom(type, { size: 80, a: { x: 100, y: 120 }, distance: 5, units: 'mi', ox: 0, oy: 0, rotation })
  return c
}
const isCorner = (c: HexCalib, p: Pt): void => { const v = snapToGrid(specOf(c), p, 'vertex'); expect(Math.hypot(v.x - p.x, v.y - p.y)).toBeLessThan(0.01) }

describe('六边形校准', () => {
  for (const type of [2, 3, 4, 5] as GridType[]) for (const rot of [0, 1.4]) {
    it(`种类 ${type} 转 ${rot}：⊕ 和标尺末端都在格角上`, () => {
      const c = start(type, rot)
      isCorner(c, { x: c.ax, y: c.ay })
      isCorner(c, rulerEnd(c))
      const moved = moveHex(c, 13.3, -4)
      isCorner(moved, { x: moved.ax, y: moved.ay })
      const bigger = resizeHex(c, 91.5)
      isCorner(bigger, { x: c.ax, y: c.ay })
      expect([bigger.ax, bigger.ay]).toEqual([c.ax, c.ay])
      const end = rulerEnd(c), longer = dragEnd(c, { x: c.ax + (end.x - c.ax) * 1.25, y: c.ay + (end.y - c.ay) * 1.25 })
      expect(longer.exact.size).toBeCloseTo(100, 1)
      const near = nearestCorner(c, { x: c.ax + 400, y: c.ay + 300 }), to = { x: near.x + 4, y: near.y + 2 }
      const locked = dragCorner(c, near, to, true)
      expect([locked.exact.stretchX, locked.exact.stretchY]).toEqual([c.exact.stretchX, c.exact.stretchY])
      isCorner(locked, { x: c.ax, y: c.ay })
      const free = dragCorner(c, near, to, false)
      isCorner(free, { x: c.ax, y: c.ay })
      isCorner(free, to)
      // 锁上以后再拖，不弹回正的
      const again = dragCorner(free, to, { x: to.x + 3, y: to.y + 3 }, true)
      expect([again.exact.stretchX, again.exact.stretchY]).toEqual([free.exact.stretchX, free.exact.stretchY])
    })
  }
  it('⊕ 在图左上角里面；换种类时大小和 ⊕ 不变', () => {
    const c = start(4)
    const a = cornerNearTopLeft(c.exact)
    expect(a.x).toBeGreaterThanOrEqual(-0.5); expect(a.y).toBeGreaterThanOrEqual(-0.5); expect(a.x + a.y).toBeLessThan(320)
    const p = hexFrom(2, { size: c.exact.size, a: { x: c.ax, y: c.ay }, distance: 5, units: 'mi', ox: 0, oy: 0 })
    expect([p.exact.size, p.ax, p.ay]).toEqual([80, 100, 120])
    isCorner(p, { x: 100, y: 120 })
  })
  it('填数、微调、比较', () => {
    const c = start(2)
    expect(withHexField(c, 'shiftX', '12.4').exact).not.toEqual(c.exact)
    expect(hexTextOf(withHexField(c, 'shiftX', '12.4')).shiftX).toBe('12.4')
    expect(withHexField(c, 'size', '94.6').exact.size).toBe(94.6)
    expect(nudgeHex(c, '≠', 'Equal', false, true)!.exact.size).toBeCloseTo(80.1, 6)
    expect(nudgeHex(c, '+', 'Equal', true, false)!.exact.size).toBe(81)
    expect(sameHex(c, moveHex(c, 80, 0))).toBe(true) // 挪一整格 = 同一张网格
    expect(sameHex(c, moveHex(c, 1, 0))).toBe(false)
  })
  it('从存档进来；格角出去三条边', () => {
    const g = specOf(start(4))
    const c = hexOfGrid({ ...g, exact: undefined, size: 80, shiftX: 3, shiftY: 5 })
    expect(c.exact).toMatchObject({ x: 3, y: 5, size: 80, type: 4 })
    const v = cellCorners(g, cellAt(g, { x: 300, y: 300 }))[0]!
    expect(edgesAt(g, v)).toHaveLength(3)
  })
})
