// 一条路走了几格、花了多少（P8-6B §2.4）。纯函数。步数用 Atlas gridDistance（三种对角线）；逐格累加困难地形照 Atlas movementCost 的走法，倍率由区域给。
import { cellAt, cellCenter, cellSizeOf, isHex, pathCells, type GridSpec, type Pt } from './grid'
import { pathLengthInCells, type DiagonalRule } from './vendor/atlas-lighting/app/grid/gridDistance'

export type { DiagonalRule }
export interface PathCost { /** 走过的格数（按对角线规则）。 */ cells: number; /** 算上地形、翻墙和“没有专门速度”多花的。 */ cost: number; /** 其中困难地形多花的。 */ extra: number; /** 其中翻墙多花的（格）；没翻过不写。 */ vault?: number }
const UNIT = { type: 'square' as const, size: 1 }

/**
 * 一段立体距离的格数（指令 §3.1⑦）。a、b = 平面两个方向的格数（六角格时 a = 平面步数、b = 0），c = 高度格数；
 * walked = 这条路前面已经攒的“斜步数”（5-10-5 跨拐点接着数，照官方 SquareGrid._measurePath 的 ALTERNATING_1）。
 */
export function spaceCells(a: number, b: number, c: number, rule: DiagonalRule, walked = 0): { cells: number; walked: number } {
  if (rule === 'euclidean') return { cells: Math.hypot(a, b, c), walked }
  const [x, y, z] = [Math.abs(a), Math.abs(b), Math.abs(c)].sort((m, n) => n - m) as [number, number, number]
  if (rule === 'equidistant') return { cells: x, walked }
  const next = walked + y + z / 2
  return { cells: x + Math.floor(next / 2 + 1e-9) - Math.floor(walked / 2 + 1e-9), walked: next }
}
/**
 * points = 棋子中心依次经过的点。multiplierAt = 中心在那一点时脚下的倍率（整个占地取最大由调用方管）。
 * surcharge = 这种方式没有专门速度：每格多花一格。heights = 每个点的高度（格），不给 = 一直不变。
 */
export function pathCost(grid: GridSpec, points: readonly Pt[], rule: DiagonalRule, multiplierAt: (p: Pt) => number, surcharge = false, heights: readonly number[] = [], toll?: (a: Pt, b: Pt, k: number) => number): PathCost {
  let cells = 0, extra = 0, walked = 0, vault = 0
  const hex = isHex(grid), size = cellSizeOf(grid)
  let last = hex && points[0] ? cellAt(grid, points[0]) : null
  for (let k = 1; k < points.length; k++) {
    const a = points[k - 1]!, b = points[k]!, up = (heights[k] ?? 0) - (heights[k - 1] ?? 0)
    const along = (t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    /** 这一段脚下经过的各点的倍率。 */
    const under: number[] = []
    let planar: number[]
    if (hex) {
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (size / 4)))
      for (let s = 1; s <= n; s++) {
        const c = cellAt(grid, along(s / n))
        if (last && c.i === last.i && c.j === last.j) continue
        last = c
        under.push(multiplierAt(cellCenter(grid, c)))
      }
      planar = [under.length, 0]
    } else {
      const from = cellAt(grid, a), to = cellAt(grid, b)
      planar = [Math.abs(to.j - from.j), Math.abs(to.i - from.i)]
      const steps = Math.max(planar[0]!, planar[1]!)
      for (let s = 1; s <= steps; s++) under.push(multiplierAt(along(s / steps)))
    }
    const r = spaceCells(planar[0]!, planar[1]!, up, rule, walked)
    walked = r.walked
    cells += r.cells
    if (under.length) extra += r.cells * (under.reduce((n, m) => n + m - 1, 0) / under.length)
    else if (r.cells) extra += r.cells * (multiplierAt(b) - 1)
    if (toll) vault += toll(a, b, k)
  }
  return { cells, cost: cells + extra + vault + (surcharge ? cells : 0), extra, ...(vault ? { vault } : {}) }
}

/** 测距用：方格按对角线规则数，六角按直线。points = 画布坐标。 */
export function ruledCells(grid: GridSpec, points: readonly Pt[]): number {
  if (isHex(grid)) return pathCells(grid, points)
  const size = cellSizeOf(grid)
  return pathLengthInCells(UNIT, points.map((p) => ({ x: p.x / size, y: p.y / size })), grid.diagonals ?? 'equidistant')
}
