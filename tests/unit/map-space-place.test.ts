// P8-6A 开发指令 §3.4：半格、多格、四种六角、无网格；贴图放大不改占地；开着的门不挡、关着的挡；展开不落到墙另一边。
import { describe, expect, it } from 'vitest'
import { cellCenter, gridOf, type GridSpec } from '../../src/core/map/grid'
import { clampPlacement, findPlacementCells, occupiedCells, snapPlacement, staticBlockingWalls, tokenFootprint } from '../../src/core/map/space-place'

const grid = (type: number, size = 100): GridSpec => gridOf({ grid: { type, size } })!
const square = grid(1)

describe('方格与无网格', () => {
  it('一格、大型、长条占的格数', () => {
    expect(occupiedCells({ x: 100, y: 200, width: 1, height: 1 }, square)).toEqual([{ i: 2, j: 1 }])
    expect(occupiedCells({ x: 0, y: 0, width: 3, height: 3 }, square)).toHaveLength(9)
    expect(occupiedCells({ x: 0, y: 0, width: 1, height: 2 }, square)).toEqual([{ i: 0, j: 0 }, { i: 1, j: 0 }])
  })
  it('半格棋子站在格子正中；一格的对齐格线', () => {
    expect(snapPlacement({ x: 130, y: 280 }, { width: 0.5, height: 0.5 }, square)).toEqual({ x: 125, y: 225 })
    expect(snapPlacement({ x: 130, y: 280 }, { width: 1, height: 1 }, square)).toEqual({ x: 100, y: 200 })
    expect(snapPlacement({ x: 290, y: 310 }, { width: 2, height: 2 }, square)).toEqual({ x: 200, y: 200 })
  })
  it('无网格按 width × grid.size，落点原样', () => {
    const none = grid(0, 70)
    expect(tokenFootprint({ x: 10, y: 20, width: 2, height: 1 }, none)).toMatchObject({ width: 140, height: 70, cx: 80, cy: 55 })
    expect(snapPlacement({ x: 133, y: 277 }, { width: 1, height: 1 }, none)).toEqual({ x: 98, y: 242 })
  })
  it('占地只看格数（贴图缩放不在参数里）；出图夹回来', () => {
    expect(tokenFootprint({ x: 0, y: 0, width: 1, height: 1 }, square)).toMatchObject({ width: 100, height: 100 })
    expect(clampPlacement({ x: -50, y: 990 }, { width: 2, height: 1 }, square, { width: 1000, height: 1000 })).toEqual({ x: 0, y: 900 })
  })
})

describe('四种六角', () => {
  it.each([2, 3, 4, 5])('type %i：1 格占 1 格、吸到格心；2×2 占 3 格、3×3 占 7 格', (type) => {
    const g = grid(type)
    const at = snapPlacement({ x: 431, y: 377 }, { width: 1, height: 1 }, g)
    const f = tokenFootprint({ ...at, width: 1, height: 1 }, g)
    const [cell] = occupiedCells({ ...at, width: 1, height: 1 }, g)
    expect(occupiedCells({ ...at, width: 1, height: 1 }, g)).toHaveLength(1)
    const c = cellCenter(g, cell!)
    expect([f.cx, f.cy]).toEqual([expect.closeTo(c.x, 4), expect.closeTo(c.y, 4)])
    for (const [n, cells] of [[2, 3], [3, 7]] as const) {
      const big = snapPlacement({ x: 600, y: 600 }, { width: n, height: n }, g)
      expect(occupiedCells({ ...big, width: n, height: n }, g)).toHaveLength(cells)
    }
  })
  it('矩形外形按行错开', () => {
    const at = snapPlacement({ x: 600, y: 600 }, { width: 3, height: 2, shape: 4 }, grid(2))
    expect(occupiedCells({ ...at, width: 3, height: 2, shape: 4 }, grid(2))).toHaveLength(5)
  })
})

const wall = (c: number[], more: object = {}) => ({ c, move: 20, ...more })
describe('墙与自动摆放', () => {
  const scene = { walls: [wall([200, 0, 200, 1000]), wall([0, 500, 100, 500], { door: 1, ds: 1 }), wall([0, 600, 100, 600], { door: 1, ds: 0 }), wall([0, 700, 100, 700], { move: 0 }), wall([0, 800, 9, 800], { levels: ['up'] })] }
  it('只挡 move = 20：开着的门不挡、关着的挡、别层的不算', () => {
    expect(staticBlockingWalls(scene, 'ground').map((w) => w.c[1])).toEqual([0, 600])
    expect(staticBlockingWalls(scene, 'ground', { x: 100, y: 0 })[0]!.c).toEqual([100, 0, 100, 1000])
  })
  it('展开：不落到墙另一边、不压墙、不重叠、不出图', () => {
    const walls = staticBlockingWalls({ walls: [wall([200, 0, 200, 1000])] }, null)
    const got = findPlacementCells({ x: 150, y: 150 }, 6, [{ width: 1, height: 1 }], walls, square, { width: 1000, height: 1000 })
    expect(got.every((p) => !p.crowded && p.x >= 0 && p.x + 100 <= 200 && p.y >= 0)).toBe(true)
    expect(new Set(got.map((p) => `${p.x},${p.y}`)).size).toBe(6)
  })
  it('已经有人的格子绕开；房间太窄就叠放并标记', () => {
    const one = findPlacementCells({ x: 50, y: 50 }, 1, [{ width: 1, height: 1 }], [], square, { width: 1000, height: 1000 }, [{ x: 0, y: 0, width: 1, height: 1 }])
    expect([one[0]!.x, one[0]!.y]).not.toEqual([0, 0])
    const tight = findPlacementCells({ x: 50, y: 50 }, 3, [{ width: 1, height: 1 }], [], square, { width: 100, height: 100 })
    expect(tight.map((p) => [p.x, p.y, p.crowded])).toEqual([[0, 0, false], [0, 0, true], [0, 0, true]])
  })
})
