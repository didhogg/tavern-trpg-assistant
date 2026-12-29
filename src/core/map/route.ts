// 自动绕路（P8-6B §11.2）：找路用 routinglib 的方格找路，这里只给它“格子在哪、能不能走、走一步花多少”。
//   能不能走 = 撞墙那一个判断（wall-collision clearTo），步数 = 尺子那一个算法（path-cost）：画的路和走的路不会两样。
//   格子以落点为基准划（吸附时就是能停的位置；没网格、没吸附时是临时划的一层），起点不在格子上也能出发。
import { cellAt, cellCenter, cellSizeOf, isHex, type Cell, type GridSpec, type Pt } from './grid'
import { pathCost, type DiagonalRule } from './path-cost'
import { clearTo, type Blocker } from './wall-collision'
import { GriddedPathfinder, type RouteSpace } from './vendor/routinglib/pathfinder'

/** 最多展开这么多个点：走不到的地方不把整张大图搜一遍。 */
export const ROUTE_LIMIT = 8000

export interface RouteInput {
  from: Pt
  to: Pt
  /** 有网格给网格；没有 = null。 */
  grid: GridSpec | null
  /** 没网格时临时划的格子多大（棋子占地）。 */
  cell: number
  rule: DiagonalRule
  blockers: readonly Blocker[]
  /** 图的大小（画布坐标从 0 起）。 */
  width: number
  height: number
  /** 中心在这一点时脚下的倍率。 */
  multiplier: (p: Pt) => number
  /** 这一步另外要多花的格数（翻墙）。 */
  toll?: (a: Pt, b: Pt) => number
}
interface Node { id: string; i: number; j: number; at: Pt }

export interface RouteSearch {
  /** 找到 = 从起点到落点的点列；null = 走不到；undefined = 到 deadline 还没找完，再调一次接着找。 */
  run(deadline?: number): Pt[] | null | undefined
  readonly expanded: number
}

export function routeSearch(input: RouteInput): RouteSearch {
  const { from, to, grid, rule, blockers, multiplier } = input
  const hex = !!grid && isHex(grid), size = grid ? cellSizeOf(grid) : input.cell
  const goalCell = hex ? cellAt(grid!, to) : { i: 0, j: 0 }
  const shift = hex ? (() => { const c = cellCenter(grid!, goalCell); return { x: to.x - c.x, y: to.y - c.y } })() : { x: 0, y: 0 }
  const made = new Map<string, Node>(), under = new Map<string, number>()
  const node = (c: Cell): Node => {
    const id = `${c.i},${c.j}`
    let n = made.get(id)
    if (!n) {
      const centre = hex ? cellCenter(grid!, c) : { x: to.x + c.j * size, y: to.y + c.i * size }
      n = { id, i: c.i, j: c.j, at: { x: centre.x + shift.x, y: centre.y + shift.y } }
      made.set(id, n)
    }
    return n
  }
  const start: Node = { id: 'start', i: 0, j: 0, at: from }, goal = node(goalCell)
  const inside = (p: Pt): boolean => p.x >= 0 && p.y >= 0 && p.x <= input.width && p.y <= input.height
  /** 一格的邻居：方格 8 个；六角 = 周围 8 个里离得最近的 6 个。 */
  const around = (c: Cell): Node[] => {
    const all: Node[] = []
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i || j) all.push(node({ i: c.i + i, j: c.j + j }))
    if (!hex) return all
    const at = node(c).at, far = (n: Node): number => Math.hypot(n.at.x - at.x, n.at.y - at.y)
    return all.sort((a, b) => far(a) - far(b)).slice(0, 6)
  }
  const firstSteps = (): Node[] => {
    if (hex) { const c = cellAt(grid!, { x: from.x - shift.x, y: from.y - shift.y }); return [node(c), ...around(c)] }
    const i = Math.floor((from.y - to.y) / size), j = Math.floor((from.x - to.x) / size), out: Node[] = []
    for (let a = -1; a <= 2; a++) for (let b = -1; b <= 2; b++) {
      const n = node({ i: i + a, j: j + b })
      if (Math.max(Math.abs(n.at.x - from.x), Math.abs(n.at.y - from.y)) <= size * 1.5) out.push(n)
    }
    return out
  }
  const multiplied = (n: Node): number => { let m = under.get(n.id); if (m === undefined) under.set(n.id, m = multiplier(n.at)); return m }
  const measure = (points: Pt[]): number => (grid ? pathCost(grid, points, rule, multiplier, false, [], input.toll).cost : points.reduce((n, p, i) => (i ? n + Math.hypot(p.x - points[i - 1]!.x, p.y - points[i - 1]!.y) / size : 0), 0))
  const diagonal = rule === 'euclidean' ? Math.SQRT2 : rule === 'alternating' ? 1.5 : 1.0001
  const space: RouteSpace<Node> = {
    id: (n) => n.id,
    neighbors: (n, skip) => (n === start ? firstSteps() : around(n)).filter((m) => !skip(m.id) && inside(m.at) && clearTo(blockers, n.at, m.at)),
    cost: (a, b) => (a === start ? Math.hypot(b.at.x - a.at.x, b.at.y - a.at.y) / size : !hex && a.i !== b.i && a.j !== b.j ? diagonal : 1) * multiplied(b) + (input.toll?.(a.at, b.at) ?? 0),
    estimate: (n) => {
      const dx = Math.abs(n.at.x - to.x) / size, dy = Math.abs(n.at.y - to.y) / size
      return (hex || rule === 'euclidean' ? Math.hypot(dx, dy) : Math.max(dx, dy) + (rule === 'alternating' ? Math.min(dx, dy) * 0.5 : 0)) * 1.001
    },
    isTarget: (n) => n === goal,
    shortcut: (a, middle, b) => clearTo(blockers, a.at, b.at) && measure([a.at, b.at]) <= measure([a.at, middle.at, b.at]) + 1e-6,
  }
  const finder = new GriddedPathfinder(space, start)
  // 落点四周都进不去（在墙里、被围死）：不用搜
  const reachable = inside(to) && around(goalCell).some((n) => clearTo(blockers, n.at, to))
  let done: Pt[] | null | undefined = reachable ? undefined : null
  return {
    get expanded() { return finder.expanded },
    run(deadline) {
      while (done === undefined) {
        // 每展开几十个点看一次表
        for (let k = 0; k < 32 && done === undefined; k++) {
          const got = finder.step()
          if (got === null || finder.expanded >= ROUTE_LIMIT) done = null
          else if (got) done = finder.postProcessResult(got).map((n) => (n === goal ? to : n.at))
        }
        if (deadline !== undefined && performance.now() >= deadline) break
      }
      return done
    },
  }
}
