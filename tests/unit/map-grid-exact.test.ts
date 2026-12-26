// 带小数的六边形格子（单元 2 第三次交）：独立算法对照 = 官方排法的格心、格角按「拉伸 → 顺时针转 → 平移」在这里手算一遍。
import { describe, expect, it } from 'vitest'
import { cellAt, cellCenter, cellCorners, cellDistance, gridOf, gridState, hexCellsIn, homeExact, normalExact, officialHexTopLeft, officialOf, snapToGrid, withGrid, withGridState, type ExactGrid, type GridSpec, type GridType, type Pt } from '../../src/core/map/grid'
import { sceneRectOf } from '../../src/core/map/scene-frame'

const TYPES: GridType[] = [2, 3, 4, 5]
const SHAPES = [
  { name: '正的', stretchX: 1, stretchY: 1, rotation: 0 },
  { name: '拉扁', stretchX: 1, stretchY: 0.9884, rotation: 0 },
  { name: '斜的', stretchX: 1.0053, stretchY: 1, rotation: 1.37 },
]
const spec = (e: ExactGrid): GridSpec => ({ type: e.type, size: Math.round(e.size), distance: 5, units: 'mi', shiftX: Math.round(e.x), shiftY: Math.round(e.y), visible: true, calibrated: true, exact: e })
/** 手算：正格子平面里的点落到图上哪里。 */
function place(e: ExactGrid, q: Pt): Pt {
  const a = (e.rotation * Math.PI) / 180, x = q.x * e.stretchX, y = q.y * e.stretchY
  return { x: e.x + x * Math.cos(a) - y * Math.sin(a), y: e.y + x * Math.sin(a) + y * Math.cos(a) }
}
const close = (a: Pt, b: Pt): void => { expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.01) }

describe('带小数的六边形：格心、格角、点在哪格来回换算', () => {
  for (const type of TYPES) for (const shape of SHAPES) {
    it(`种类 ${type} ${shape.name}`, () => {
      const e: ExactGrid = { type, size: 94.63, x: 12.42, y: -3.17, stretchX: shape.stretchX, stretchY: shape.stretchY, rotation: shape.rotation }
      const g = spec(e), rows = type < 4, w = rows ? e.size : (2 * e.size) / Math.sqrt(3), h = rows ? (2 * e.size) / Math.sqrt(3) : e.size
      for (const i of [0, 1, 7, 40]) for (const j of [0, 1, 8, 55]) {
        const cell = { i, j }, tl = officialHexTopLeft(g, cell)
        const center = place(e, { x: tl.x + w / 2, y: tl.y + h / 2 })
        close(cellCenter(g, cell), center)
        expect(cellAt(g, center)).toEqual(cell)
        close(snapToGrid(g, { x: center.x + 9, y: center.y - 7 }, 'center'), center)
        const corners = cellCorners(g, cell)
        expect(corners).toHaveLength(6)
        for (const k of corners) {
          // 稍往格心挪一点：吸角回到原角
          const p = { x: k.x + (center.x - k.x) * 0.1, y: k.y + (center.y - k.y) * 0.1 }
          expect(cellAt(g, p)).toEqual(cell)
          close(snapToGrid(g, p, 'vertex'), k)
        }
        // 相邻两格心的距离 = 1 格（拉过、斜过也一样）
        const next = cellCenter(g, rows ? { i, j: j + 1 } : { i: i + 1, j })
        expect(cellDistance(g, center, next)).toBeCloseTo(1, 6)
      }
    })
  }
  it('斜着的格子：框里四个角那几格都在要画的格子里', () => {
    const g = spec({ type: 2, size: 50, x: 0, y: 0, stretchX: 1, stretchY: 1, rotation: 5 })
    const box = { minX: 0, minY: 0, maxX: 2000, maxY: 1500 }, cells = hexCellsIn(g, box)!
    const keys = new Set(cells.map((c) => `${c.i},${c.j}`))
    for (const p of [{ x: 0, y: 0 }, { x: 2000, y: 0 }, { x: 0, y: 1500 }, { x: 2000, y: 1500 }]) { const c = cellAt(g, p); expect(keys.has(`${c.i},${c.j}`)).toBe(true) }
  })
})

describe('归整', () => {
  it('normalExact / homeExact 不改图上的格子', () => {
    for (const type of TYPES) {
      const e: ExactGrid = { type, size: 80, x: 1234.5, y: -777.25, stretchX: 1.02, stretchY: 0.99, rotation: 0.8 }
      const n = homeExact(normalExact(e)), g = spec(e), m = spec(n)
      expect(type < 4 ? n.stretchX : n.stretchY).toBe(1)
      for (const p of [{ x: 100, y: 100 }, { x: 900, y: 600 }, { x: 5, y: 1700 }]) {
        close(snapToGrid(g, p, 'center'), snapToGrid(m, p, 'center'))
        close(snapToGrid(g, p, 'vertex'), snapToGrid(m, p, 'vertex'))
      }
    }
  })
})

describe('存取：官方几格取整写，对不上就以官方为准', () => {
  const scene = (): Record<string, unknown> => ({ width: 1700, height: 2429, padding: 0.25, grid: { type: 1, size: 100 }, shiftX: 0, shiftY: 0, levels: [{ _id: 'l', textures: { offsetX: 10, offsetY: -4 } }], notes: [{ x: 700, y: 800 }], walls: [{ c: [500, 500, 600, 600] }], regions: [{ shapes: [{ type: 'polygon', points: [500, 500, 600, 500, 600, 600] }] }] })
  const exact: ExactGrid = { type: 4, size: 70.47, x: -37.81, y: -27.21, stretchX: 1.0116, stretchY: 1, rotation: 0.4 }
  const onPicture = (s: Record<string, unknown>): number[] => {
    const r = sceneRectOf(s as never), n = (s.notes as Pt[])[0]!, w = (s.walls as Array<{ c: number[] }>)[0]!.c, p = (s.regions as Array<{ shapes: Array<{ points: number[] }> }>)[0]!.shapes[0]!.points
    return [n.x - r.x, n.y - r.y, w[0]! - r.x, w[1]! - r.y, p[0]! - r.x, p[1]! - r.y]
  }
  it('写进去读得回来；图钉、墙、区块对着底图不动（有留边、方格改六边形）', () => {
    const before = scene(), after = withGrid(before, { exact, calibrated: true })
    expect(after.grid).toMatchObject({ type: 4, size: 70 })
    expect([after.shiftX, after.shiftY]).toEqual([Math.round(-37.81 + 10), Math.round(-27.21 - 4)])
    const g = gridOf(after)!
    expect(g.exact).toEqual(exact)
    expect(onPicture(after)).toEqual(onPicture(before))
    expect(JSON.parse(JSON.stringify(after)) && gridOf(JSON.parse(JSON.stringify(after)))!.exact).toEqual(exact)
  })
  it('官方那几格被别处改了（种类、大小、偏移任一）= 这一格作废', () => {
    const after = withGrid(scene(), { exact })
    const grid = after.grid as Record<string, unknown>
    for (const changed of [{ grid: { ...grid, type: 5 } }, { grid: { ...grid, size: 71 } }, { shiftX: (after.shiftX as number) + 1 }, { levels: [{ _id: 'l', textures: { offsetX: 40 } }] }]) {
      expect(gridOf({ ...after, ...changed })!.exact).toBeUndefined()
    }
    expect(gridOf({ ...after, grid: { ...grid, distance: 24 } })!.exact).toEqual(exact)
  })
  it('改成别的种类时去掉这一格；officialOf 就是写进官方的数', () => {
    const after = withGrid(scene(), { exact })
    const none = withGrid(after, { type: 0, calibrated: false, exact: null })
    expect((none.flags as Record<string, Record<string, unknown>>)['trpg-assistant']).not.toHaveProperty('exactGrid')
    expect(onPicture(none)).toEqual(onPicture(scene()))
    expect(officialOf(exact, { x: 10, y: -4 })).toEqual({ type: 4, size: 70, shiftX: -28, shiftY: -31 })
  })
  it('撤销应用：那几项换回去，挪过的官方对象推回原处，后来加的东西不丢', () => {
    const before = scene(), after = withGrid(before, { exact, calibrated: true })
    const later = { ...after, notes: [...(after.notes as unknown[]), { x: 1, y: 2, later: true }] }
    const back = withGridState(later, gridState(before))
    expect(back.grid).toEqual(before.grid)
    expect([back.shiftX, back.shiftY]).toEqual([0, 0])
    expect(gridOf(back)!.calibrated).toBe(false)
    expect(onPicture(back)).toEqual(onPicture(before))
    expect((back.notes as unknown[]).length).toBe(2)
    const again = withGridState(back, gridState(after))
    expect(gridOf(again)!.exact).toEqual(exact)
    expect(onPicture(again)).toEqual(onPicture(before))
  })
})
