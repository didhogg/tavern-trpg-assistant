// 撞墙（P8-6B §2.3、指令 §4）。纯函数。扫掠用 Atlas 的 wallCollision（整份搬用），这里只决定哪些墙算、停在哪、挡着的是哪一面。
//   起步时按离每面墙多远分三种：正压在线上 = 这面不算（永远走得出来）；比身体半径近 = 只是中心不许越过它；够远 = 按半径挡。
//   单向墙只挡从挡的那一侧来的。限知暗门按实墙（asSeen）。
import { moveWallsOf, reaches, type Point } from './vendor/atlas-lighting/app/online/movement/wallCollision'
import { asSeen, blockedSide, blocksMove, onLevel, wallProps, wallSegment } from './wall-props'

type Row = Record<string, unknown>
export interface Blocker { id: string; seg: [number, number, number, number]; side: Point | null; door: 0 | 1 | 2; ds: 0 | 1 | 2 }

/** 这一层挡路的墙（传进来的已经是画布坐标）。开着的门、能穿过的墙不在里面。 */
export function blockersOf(walls: ReadonlyArray<Row>, level: string | null | undefined, limited: boolean): Blocker[] {
  return walls.flatMap((raw): Blocker[] => {
    const w = asSeen(raw, limited), seg = wallSegment(w)
    if (!seg || !onLevel(w, level) || !blocksMove(w)) return []
    const p = wallProps(w)
    return [{ id: String(raw._id), seg, side: blockedSide(w), door: p.door, ds: p.ds }]
  })
}
/** 棋子中心离墙中线最近能到多近：占地短边的四成（一格棋子过得了一格门，两格的过不了）。 */
export const bodyRadius = (footprint: { width: number; height: number }): number => Math.min(footprint.width, footprint.height) * 0.4

function distanceTo(p: Point, [x0, y0, x1, y1]: Blocker['seg']): number {
  const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.y - y0) * dy) / len)) : 0
  return Math.hypot(p.x - x0 - dx * t, p.y - y0 - dy * t)
}
/** 离墙中线不到这么远 = 正压在线上。 */
const ON_LINE = 1
/** 贴墙时中心最近到多近：停点写进存档要取整（最多偏 0.71 像素），偏完还得在线外、在原来那一边。 */
const KEEP_OFF = 2
/** 停在半径上的点取整后可能近不到 1 像素，仍算够远。 */
const ROUNDING = 1

/** 从 from 起步时要算的墙，按挡法分开：far 按身体半径挡，near 只挡中心越线。 */
function facing(blockers: readonly Blocker[], from: Point, radius: number): Array<{ list: Blocker[]; gap: number }> {
  const far: Blocker[] = [], near: Blocker[] = []
  for (const b of blockers) {
    if (b.side && (from.x - b.seg[0]) * b.side.x + (from.y - b.seg[1]) * b.side.y <= 0) continue
    const d = distanceTo(from, b.seg)
    if (d >= radius - ROUNDING) far.push(b)
    else if (d >= ON_LINE) near.push(b)
  }
  return [{ list: far, gap: radius }, { list: near, gap: KEEP_OFF }].filter((g) => g.list.length)
}
const lerp = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

/** 直线走一段：走得到 = by 空；撞上 = 停在墙前最远处，by 是挡着的那一面。 */
export function sweep(blockers: readonly Blocker[], from: Point, to: Point, radius: number): { at: Point; by: Blocker | null } {
  const groups = facing(blockers, from, radius).map((g) => ({ ...g, walls: moveWallsOf(g.list.map((b) => b.seg), g.gap) }))
  const clear = (p: Point): boolean => groups.every((g) => reaches(g.walls, from, p))
  if (clear(to)) return { at: to, by: null }
  let ok = 0, hit = 1
  for (let i = 0; i < 32; i++) { const mid = (ok + hit) / 2; if (clear(lerp(from, to, mid))) ok = mid; else hit = mid }
  const stop = lerp(from, to, hit)
  const by = groups.flatMap((g) => g.list.map((b) => ({ b, gap: g.gap }))).find((x) => !reaches(moveWallsOf([x.b.seg], x.gap), from, stop))?.b ?? groups[0]!.list[0]!
  return { at: lerp(from, to, ok), by }
}
/** 走不走得到（整段直线）。 */
export const clearTo = (blockers: readonly Blocker[], from: Point, to: Point, radius: number): boolean => !sweep(blockers, from, to, radius).by
