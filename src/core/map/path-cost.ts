// 一条路走了几格、花了多少（P8-6B §2.4）。纯函数。步数用 Atlas gridDistance（三种对角线）；逐格累加困难地形照 Atlas movementCost 的走法，倍率由区域给。
import { cellAt, cellCenter, cellSizeOf, isHex, pathCells, type GridSpec, type Pt } from './grid'
import { pathLengthInCells, type DiagonalRule } from './vendor/atlas-lighting/app/grid/gridDistance'

export type { DiagonalRule }
export interface PathCost { /** 走过的格数（按对角线规则）。 */ cells: number; /** 算上地形和“没有专门速度”多花的。 */ cost: number; /** 其中困难地形多花的。 */ extra: number }
const UNIT = { type: 'square' as const, size: 1 }

/**
 * points = 棋子中心依次经过的点。multiplierAt = 中心在那一点时脚下的倍率（整个占地取最大由调用方管）。
 * surcharge = 这种方式没有专门速度：每格多花一格。
 */
export function pathCost(grid: GridSpec, points: readonly Pt[], rule: DiagonalRule, multiplierAt: (p: Pt) => number, surcharge = false): PathCost {
  let cells = 0, extra = 0
  if (isHex(grid)) {
    const step = cellSizeOf(grid) / 4
    let last = points[0] ? cellAt(grid, points[0]) : null
    for (let k = 1; k < points.length; k++) {
      const a = points[k - 1]!, b = points[k]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step))
      for (let s = 1; s <= n; s++) {
        const c = cellAt(grid, { x: a.x + (b.x - a.x) * s / n, y: a.y + (b.y - a.y) * s / n })
        if (last && c.i === last.i && c.j === last.j) continue
        last = c
        cells += 1
        extra += multiplierAt(cellCenter(grid, c)) - 1
      }
    }
  } else {
    const walked = points.map((p) => { const c = cellAt(grid, p); return { x: c.j, y: c.i } })
    let before = 0, diagonals = 0
    for (let k = 1; k < walked.length; k++) {
      const a = walked[k - 1]!, b = walked[k]!, dx = b.x - a.x, dy = b.y - a.y, steps = Math.max(Math.abs(dx), Math.abs(dy))
      const total = pathLengthInCells(UNIT, walked.slice(0, k + 1), rule), share = total - before
      before = total
      if (!steps) continue
      let at = a
      for (let s = 1; s <= steps; s++) {
        const next = { x: a.x + Math.round(dx * s / steps), y: a.y + Math.round(dy * s / steps) }, diagonal = next.x !== at.x && next.y !== at.y
        const one = rule === 'alternating' ? (diagonal && diagonals % 2 === 1 ? 2 : 1) : share / steps
        if (diagonal) diagonals++
        at = next
        const from = points[k - 1]!, to = points[k]!
        extra += one * (multiplierAt({ x: from.x + (to.x - from.x) * s / steps, y: from.y + (to.y - from.y) * s / steps }) - 1)
      }
    }
    cells = before
  }
  return { cells, cost: cells + extra + (surcharge ? cells : 0), extra }
}

/** 测距用：方格按对角线规则数，六角按直线。points = 画布坐标。 */
export function ruledCells(grid: GridSpec, points: readonly Pt[]): number {
  if (isHex(grid)) return pathCells(grid, points)
  const size = cellSizeOf(grid)
  return pathLengthInCells(UNIT, points.map((p) => ({ x: p.x / size, y: p.y / size })), grid.diagonals ?? 'equidistant')
}
