// 撞墙（P8-6B §2.3、指令 §4）。纯函数。扫掠用 Atlas 的 wallCollision（整份搬用），这里只决定哪些墙算、停在哪、挡着的是哪一面。
//   多大的棋子都只看中心点（和 Foundry 一样）：中心离墙中线留 2 像素；起步时正压在线上的墙不算（永远走得出来）。
//   单向墙只挡从挡的那一侧来的。限知暗门按实墙（asSeen）。
import { moveWallsOf, reaches, type Point } from './vendor/atlas-lighting/app/online/movement/wallCollision'
import { asSeen, blockedSide, blocksMove, onLevel, wallKind, wallProps, wallSegment } from './wall-props'
import { bandOf, verdictOf, type Band, type Mover } from './wall-height'

type Row = Record<string, unknown>
export interface Blocker { id: string; seg: [number, number, number, number]; side: Point | null; door: 0 | 1 | 2; ds: 0 | 1 | 2; band?: Band; /** 能翻的那一类：不是门、窗、单向墙。 */ plain?: boolean }

/** 这一层挡路的墙（传进来的已经是画布坐标）。开着的门、能穿过的墙不在里面。 */
export function blockersOf(walls: ReadonlyArray<Row>, level: string | null | undefined, limited: boolean): Blocker[] {
  return walls.flatMap((raw): Blocker[] => {
    const w = asSeen(raw, limited), seg = wallSegment(w)
    if (!seg || !onLevel(w, level) || !blocksMove(w)) return []
    const p = wallProps(w), band = bandOf(w)
    return [{ id: String(raw._id), seg, side: blockedSide(w), door: p.door, ds: p.ds, ...(band ? { band, plain: !p.door && !p.dir && wallKind(w) === 'wall' } : {}) }]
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

/** 对这一位来说：hard = 挡他的墙；vaults = 能翻过去的（不挡路，走过去多花）。没有带高度的墙 = 原样交回。 */
export function forMover(blockers: readonly Blocker[], who: Mover): { hard: readonly Blocker[]; vaults: readonly Blocker[] } {
  if (!blockers.some((b) => b.band)) return { hard: blockers, vaults: NONE }
  let byWho = sorted.get(blockers)
  if (!byWho) sorted.set(blockers, (byWho = new Map()))
  const key = `${who.elevation}|${who.height}|${who.vault?.max}`
  let out = byWho.get(key)
  if (!out) {
    const hard: Blocker[] = [], vaults: Blocker[] = []
    for (const b of blockers) { const v = verdictOf(b.band, b.plain === true, who); if (v === 'block') hard.push(b); else if (v === 'vault') vaults.push(b) }
    byWho.set(key, (out = { hard, vaults }))
  }
  return out
}
const NONE: readonly Blocker[] = []
const sorted = new WeakMap<readonly Blocker[], Map<string, { hard: readonly Blocker[]; vaults: readonly Blocker[] }>>()

/** 这一段直线翻过几段墙。正好过拐角（两面墙同一个点）算一段。起点上的不算。 */
export function vaultCount(vaults: readonly Blocker[], from: Point, to: Point): number {
  const dx = to.x - from.x, dy = to.y - from.y, at: number[] = []
  for (const { seg: [x0, y0, x1, y1] } of vaults) {
    const ex = x1 - x0, ey = y1 - y0, den = dx * ey - dy * ex
    if (Math.abs(den) < 1e-9) continue
    const t = ((x0 - from.x) * ey - (y0 - from.y) * ex) / den, u = ((x0 - from.x) * dy - (y0 - from.y) * dx) / den
    if (t > 1e-9 && t <= 1 + 1e-9 && u >= -1e-9 && u <= 1 + 1e-9 && !at.some((s) => Math.abs(s - t) < 1e-6)) at.push(t)
  }
  return at.length
}

/** 这一条路线按顺序穿过了哪几扇挡路的门（去重；不含已经放行的墙和没算进 blockers 的门）。 */
export function crossedDoors(blockers: readonly Blocker[], path: readonly Point[]): Blocker[] {
  const doors = blockers.filter((b) => b.door !== 0)
  if (!doors.length || path.length < 2) return []
  const seen = new Set<string>(), out: Blocker[] = []
  for (let i = 0; i + 1 < path.length; i++) {
    const a = path[i]!, b = path[i + 1]!, dx = b.x - a.x, dy = b.y - a.y
    const hits: Array<{ t: number; door: Blocker }> = []
    for (const d of doors) {
      if (seen.has(d.id)) continue
      const [x0, y0, x1, y1] = d.seg, ex = x1 - x0, ey = y1 - y0, den = dx * ey - dy * ex
      if (Math.abs(den) < 1e-9) continue
      const t = ((x0 - a.x) * ey - (y0 - a.y) * ex) / den, u = ((x0 - a.x) * dy - (y0 - a.y) * dx) / den
      if (t > 1e-9 && t <= 1 + 1e-9 && u >= -1e-9 && u <= 1 + 1e-9) hits.push({ t, door: d })
    }
    hits.sort((x, y) => x.t - y.t)
    for (const h of hits) { if (!seen.has(h.door.id)) { seen.add(h.door.id); out.push(h.door) } }
  }
  return out
}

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

/**
 * 撞墙后停哪：at = 中心贴着墙的那一点。只看中心会让半个身子压在墙里，所以往回挪到身子不压墙的最近一处。
 * cells = 附近能吸的格子中心（按远近排好；不吸附就不给），有不压墙的优先用；洞太窄怎么都会压到时，用压得最少的那一处。
 */
export function restPoint(blockers: readonly Blocker[], from: Point, at: Point, radius: number, cells: readonly Point[] = []): Point {
  const reach = radius * 3, near = around(blockers, { x: at.x - reach, y: at.y - reach }, { x: at.x + reach, y: at.y + reach })
  const room = (p: Point): number => near.reduce((m, b) => Math.min(m, distanceTo(p, b.seg)), Infinity)
  const need = radius * 0.92, fits = (p: Point): boolean => room(p) >= need && clearTo(blockers, from, p)
  if (fits(at) && !cells.length) return at
  const cell = cells.find(fits)
  if (cell) return cell
  // 从墙边推开：每次离最近的那面墙退到够远，角落里几面墙轮着推几次
  const back = Math.hypot(from.x - at.x, from.y - at.y) || 1, tries: Point[] = [at]
  let p = at
  for (let i = 0; i < 8; i++) {
    let wall: Blocker | null = null, d = need
    for (const b of near) { const x = distanceTo(p, b.seg); if (x < d) { d = x; wall = b } }
    if (!wall) break
    const [x0, y0, x1, y1] = wall.seg, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy, t = len ? Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.y - y0) * dy) / len)) : 0
    const nx = p.x - x0 - dx * t, ny = p.y - y0 - dy * t, n = Math.hypot(nx, ny), push = need - n + 0.5
    p = n > 0.01 ? { x: p.x + nx / n * push, y: p.y + ny / n * push } : { x: p.x + (from.x - at.x) / back * push, y: p.y + (from.y - at.y) / back * push }
    tries.push(p)
  }
  // 沿来路退
  for (let s = radius / 4; s <= Math.min(back, reach); s += radius / 4) tries.push({ x: at.x + (from.x - at.x) * s / back, y: at.y + (from.y - at.y) * s / back })
  const good = tries.filter(fits).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))[0]
  if (good) return good
  let best = at, most = room(at)
  for (const q of [...cells, ...tries]) { const r = room(q); if (r > most + 0.5 && clearTo(blockers, from, q)) { best = q; most = r } }
  return best
}
