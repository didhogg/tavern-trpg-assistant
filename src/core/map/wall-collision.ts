// 撞墙（P8-6B §2.3、指令 §4）。纯函数。扫掠用 Atlas 的 wallCollision（整份搬用），这里只决定哪些墙算、停在哪、挡着的是哪一面。
//   永远不卡死：已经压着的那几段墙不算，走出来以后再算。单向墙只挡从挡的那一侧来的。限知暗门按实墙（asSeen）。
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
/** 从 from 起步时要算的墙。 */
function facing(blockers: readonly Blocker[], from: Point, radius: number): Blocker[] {
  return blockers.filter((b) => (!b.side || (from.x - b.seg[0]) * b.side.x + (from.y - b.seg[1]) * b.side.y > 0) && distanceTo(from, b.seg) >= radius - 0.01)
}
const lerp = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

/** 直线走一段：走得到 = by 空；撞上 = 停在墙前最远处，by 是挡着的那一面。 */
export function sweep(blockers: readonly Blocker[], from: Point, to: Point, radius: number): { at: Point; by: Blocker | null } {
  const active = facing(blockers, from, radius)
  const walls = moveWallsOf(active.map((b) => b.seg), radius)
  if (!active.length || reaches(walls, from, to)) return { at: to, by: null }
  let ok = 0, hit = 1
  for (let i = 0; i < 32; i++) { const mid = (ok + hit) / 2; if (reaches(walls, from, lerp(from, to, mid))) ok = mid; else hit = mid }
  const by = active.find((b) => !reaches(moveWallsOf([b.seg], radius), from, lerp(from, to, hit))) ?? active[0]!
  return { at: lerp(from, to, ok), by }
}
/** 走不走得到（整段直线）。 */
export const clearTo = (blockers: readonly Blocker[], from: Point, to: Point, radius: number): boolean => !sweep(blockers, from, to, radius).by
