// 撞墙（P8-6B §2.3、指令 §4）。纯函数。扫掠用 Atlas 的 wallCollision（整份搬用），这里只决定哪些墙算、停在哪、挡着的是哪一面。
//   多大的棋子都只看中心点（和 Foundry 一样）：中心离墙中线留 2 像素；起步时正压在线上的墙不算（永远走得出来）。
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
function distanceTo(p: Point, [x0, y0, x1, y1]: Blocker['seg']): number {
  const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.y - y0) * dy) / len)) : 0
  return Math.hypot(p.x - x0 - dx * t, p.y - y0 - dy * t)
}
/** 离墙中线不到这么远 = 正压在线上。 */
const ON_LINE = 1
/** 中心最近到多近：停点写进存档要取整（最多偏 0.71 像素），偏完还得在线外、在原来那一边。 */
const KEEP_OFF = 2

const BUCKET = 256
const indexes = new WeakMap<readonly Blocker[], Map<string, Blocker[]>>()
/** 离这一段直线够近、可能挡着它的墙（按格子分桶；结果和查全部一样，找路时一秒要查几万次）。 */
function around(blockers: readonly Blocker[], from: Point, to: Point): readonly Blocker[] {
  if (blockers.length < 48) return blockers
  const span = (a: number, b: number): [number, number] => [Math.floor((Math.min(a, b) - KEEP_OFF) / BUCKET), Math.floor((Math.max(a, b) + KEEP_OFF) / BUCKET)]
  let index = indexes.get(blockers)
  if (!index) {
    index = new Map()
    for (const b of blockers) {
      const [x0, x1] = span(b.seg[0], b.seg[2]), [y0, y1] = span(b.seg[1], b.seg[3])
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const key = `${x},${y}`, list = index.get(key); if (list) list.push(b); else index.set(key, [b]) }
    }
    indexes.set(blockers, index)
  }
  const [x0, x1] = span(from.x, to.x), [y0, y1] = span(from.y, to.y), out = new Set<Blocker>()
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (const b of index.get(`${x},${y}`) ?? []) out.add(b)
  return [...out]
}
/** 从 from 起步时要算的墙。 */
function facing(blockers: readonly Blocker[], from: Point): Blocker[] {
  return blockers.filter((b) => (!b.side || (from.x - b.seg[0]) * b.side.x + (from.y - b.seg[1]) * b.side.y > 0) && distanceTo(from, b.seg) >= ON_LINE)
}
const lerp = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

/** 直线走一段：走得到 = by 空；撞上 = 停在墙前最远处，by 是挡着的那一面。 */
export function sweep(blockers: readonly Blocker[], from: Point, to: Point): { at: Point; by: Blocker | null } {
  const list = facing(around(blockers, from, to), from), walls = moveWallsOf(list.map((b) => b.seg), KEEP_OFF)
  if (!list.length || reaches(walls, from, to)) return { at: to, by: null }
  let ok = 0, hit = 1
  for (let i = 0; i < 32; i++) { const mid = (ok + hit) / 2; if (reaches(walls, from, lerp(from, to, mid))) ok = mid; else hit = mid }
  const stop = lerp(from, to, hit)
  return { at: lerp(from, to, ok), by: list.find((b) => !reaches(moveWallsOf([b.seg], KEEP_OFF), from, stop)) ?? list[0]! }
}
/** 走不走得到（整段直线）。 */
export const clearTo = (blockers: readonly Blocker[], from: Point, to: Point): boolean => reaches(moveWallsOf(facing(around(blockers, from, to), from).map((b) => b.seg), KEEP_OFF), from, to)
