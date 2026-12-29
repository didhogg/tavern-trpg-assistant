// 放门窗（墙门并进画图 §4.1-6/7、§4.3）：点一下、按住拖（两点）、拖门的圆点、选中几段合成一扇，共用这一个计算；预览和写入是同一个结果。
//   直墙上门落在哪的算法照 Atlas `wallEdits.ts` 的 doorSpan / placeDoor（AGPL-3.0-only，和本插件相同；
//   见 vendor/atlas-lighting/app/pixi/lighting/wallEdits.ts）；沿一串小短段量长度是本插件加的。
import { endsAt } from './vendor/atlas-lighting/app/pixi/lighting/wallEnds'
import type { WallSegment } from './vendor/atlas-lighting/app/types/wallTypes'
import { chainWalls, collinear, cutPoint, presetData, signature, type Opening, type Pt, type Wall, type WallEdit } from './wall-edits'
import { wallKind, wallProps, wallSegment } from './wall-props'

export type DoorWhy = 'junction' | 'opening' | 'noted' | 'differs' | 'apart' | 'unclear'
export const DOOR_WHY: Record<DoorWhy, string> = {
  junction: '这里有岔口，门要避开它',
  opening: '这里已经有门窗，用【选择】改',
  noted: '这段墙挂着笔记，先解除或换个地方',
  differs: '这几段墙的设置不一样',
  apart: '两头要在同一串墙上',
  unclear: '这样放会和墙叠在一起，沿着墙拖，或换个地方',
}
/** path = 会被拿掉的那一截墙（顺着走）；单独的门没有。 */
export type Doorway = { edit: WallEdit; door: { from: Pt; to: Pt }; path?: Pt[] } | { error: DoorWhy; ghost: { from: Pt; to: Pt } }
/** at = 点一下；from/to = 按住拖或两点；run = 选中的几段合成一扇。 */
export type DoorAsk = { at: Pt } | { from: Pt; to: Pt } | { run: readonly string[] }
export interface DoorOptions {
  /** 多近算贴着墙（场景像素）。 */ tolerance: number
  /** 点一下放的门多宽（默认一格）。 */ width: number
  /** 一格多远（窗的透光距离用）。 */ distance: number
  /** 挂着笔记或关联的墙。 */ noted: ReadonlySet<string>
  limited: boolean
  /** 开着吸附网格时：切口停在格线上。 */ grid: { type: number; size: number; x?: number; y?: number } | null
  newId: () => string
}

const dist = (a: Pt, b: Pt): number => Math.hypot(b.x - a.x, b.y - a.y)
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
const round = (p: Pt): Pt => ({ x: Math.round(p.x), y: Math.round(p.y) })
const record = (walls: readonly Wall[]): Record<string, WallSegment> => Object.fromEntries(walls.flatMap((w) => { const c = wallSegment(w); return c ? [[w._id, { id: w._id, kind: 'wall' as const, type: 'solid' as const, p1: { x: c[0], y: c[1] }, p2: { x: c[2], y: c[3] } }]] : [] }))
/** 点在线段上的投影。 */
const project = (a: Pt, b: Pt, p: Pt): { t: number; d: number } => {
  const dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy, t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0
  return { t, d: Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) }
}

/** 一串里的一段：顺着串走时从 from 到 to；s = 起点离串头多远。 */
interface Link { w: Wall; from: Pt; to: Pt; s: number; len: number }
interface Run { links: Link[]; total: number; closed: boolean; /** 两头是不是停在岔口（不是断头）。 */ head: boolean; tail: boolean }

/** 从这段墙往两边走，直到岔口、断头或绕回自己。 */
function runThrough(walls: readonly Wall[], all: Record<string, WallSegment>, start: string): Run {
  const byId = new Map(walls.map((w) => [w._id, w])), self = all[start]!, seen = new Set([start])
  let closed = false
  const walk = (at: Pt, from: string): { steps: Array<{ w: Wall; from: Pt; to: Pt }>; junction: boolean } => {
    const steps: Array<{ w: Wall; from: Pt; to: Pt }> = []
    for (;;) {
      const ends = endsAt(at, all)
      if (ends.length !== 2) return { steps, junction: ends.length > 2 }
      const next = ends.find((e) => e.wallId !== from)
      if (!next) return { steps, junction: false }
      if (seen.has(next.wallId)) { closed = true; return { steps, junction: false } }
      seen.add(next.wallId)
      const seg = all[next.wallId]!, a = next.end === 'p1' ? seg.p1 : seg.p2, b = next.end === 'p1' ? seg.p2 : seg.p1
      steps.push({ w: byId.get(next.wallId)!, from: a, to: b })
      from = next.wallId; at = b
    }
  }
  const after = walk(self.p2, start), before = closed ? { steps: [], junction: false } : walk(self.p1, start)
  const ordered = [...before.steps.reverse().map((x) => ({ w: x.w, from: x.to, to: x.from })), { w: byId.get(start)!, from: self.p1, to: self.p2 }, ...after.steps]
  let s = 0
  const links = ordered.map((x) => { const len = dist(x.from, x.to), link = { ...x, s, len }; s += len; return link })
  return { links, total: s, closed, head: before.junction, tail: after.junction }
}
const pointAt = (run: Run, s: number): { p: Pt; link: Link } => {
  const at = run.closed ? ((s % run.total) + run.total) % run.total : Math.max(0, Math.min(run.total, s))
  const link = run.links.find((l) => at <= l.s + l.len) ?? run.links.at(-1)!
  return { p: lerp(link.from, link.to, link.len ? (at - link.s) / link.len : 0), link }
}
/** 串上离这一点最近的位置。 */
function locate(run: Run, p: Pt): { s: number; d: number } {
  let best = { s: 0, d: Infinity }
  for (const l of run.links) { const q = project(l.from, l.to, p); if (q.d < best.d) best = { s: l.s + q.t * l.len, d: q.d } }
  return best
}
const nearestOn = (walls: readonly Wall[], all: Record<string, WallSegment>, p: Pt, tolerance: number): Wall[] =>
  walls.flatMap((w) => { const a = all[w._id]; const d = a ? project(a.p1, a.p2, p).d : Infinity; return d <= tolerance ? [{ w, d }] : [] }).sort((a, b) => a.d - b.d).map((x) => x.w)

/** 把串上 [s0, s1] 这一截换成门窗。快照里没变的墙不动。 */
function replace(run: Run, s0: number, s1: number, kind: Opening, o: DoorOptions, exact: boolean): Doorway {
  const width = s1 - s0, tenth = width / 10
  /** 闭合的串：同一段墙在前后各摆一份，跨过接头的切口也量得到。 */
  const links = run.closed ? [-run.total, 0, run.total].flatMap((shift) => run.links.map((l) => ({ ...l, s: l.s + shift }))) : run.links
  const eps = 1e-6
  let covered = links.filter((l) => l.s + l.len > s0 + eps && l.s < s1 - eps)
  if (!covered.length) return { error: 'unclear', ghost: { from: pointAt(run, s0).p, to: pointAt(run, s1).p } }
  if (!exact) {
    // 两头剩下的一小截短于门宽的十分之一就并进门里
    const first = covered[0]!, last = covered.at(-1)!
    if (s0 - first.s < tenth) s0 = first.s
    if (last.s + last.len - s1 < tenth) s1 = last.s + last.len
  }
  covered = links.filter((l) => l.s + l.len > s0 + eps && l.s < s1 - eps)
  const from = round(pointAt(run, s0).p), to = round(pointAt(run, s1).p), ghost = { from, to }
  const no = (error: DoorWhy): Doorway => ({ error, ghost })
  if (covered.some((l) => wallProps(l.w).door || wallKind(l.w) === 'window')) return no(o.limited && covered.some((l) => wallProps(l.w).door === 2) ? 'differs' : 'opening')
  // 单向墙按顺着串走的方向比朝向
  const facing = (l: Link): Wall => { const c = l.w.c, forward = Math.hypot(c[0]! - l.from.x, c[1]! - l.from.y) < 1, d = wallProps(l.w).dir; return { ...l.w, dir: !d || forward ? d : 3 - d } }
  if (new Set(covered.map((l) => signature(facing(l)))).size > 1) return no('differs')
  if (from.x === to.x && from.y === to.y) return no('unclear')
  const whole = (l: Link): boolean => s0 <= l.s + 0.5 && s1 >= l.s + l.len - 0.5
  const single = covered.length === 1 && whole(covered[0]!)
  if (!single && covered.some((l) => whole(l) && o.noted.has(l.w._id))) return no('noted')

  const edit: WallEdit = { create: [], update: [], remove: [] }
  const middle = covered.reduce((best, l) => (Math.abs(l.s + l.len / 2 - (s0 + s1) / 2) < Math.abs(best.s + best.len / 2 - (s0 + s1) / 2) ? l : best))
  /** 保持原墙的走向：c 按它原来的头尾排。 */
  const along = (l: Link, a: Pt, b: Pt): number[] => (Math.hypot(l.w.c[0]! - l.from.x, l.w.c[1]! - l.from.y) < 1 ? [a.x, a.y, b.x, b.y] : [b.x, b.y, a.x, a.y])
  for (const l of covered) {
    const head = s0 - l.s > 0.5 ? [l.from, from] as const : null, tail = l.s + l.len - s1 > 0.5 ? [to, l.to] as const : null
    const pieces = [head, tail].filter((x): x is readonly [Pt, Pt] => !!x).filter(([a, b]) => a.x !== b.x || a.y !== b.y).sort((a, b) => dist(b[0], b[1]) - dist(a[0], a[1]))
    if (!pieces.length) { if (!single) edit.remove.push(l.w._id); continue }
    pieces.forEach(([a, b], i) => { const made = { ...structuredClone(l.w), c: along(l, a, b) }; if (i === 0) edit.update.push(made); else edit.create.push({ ...made, _id: o.newId() }) })
  }
  const preset = presetData(kind, o.distance)
  const change = kind === 'window' ? { sight: preset.sight, light: preset.light, threshold: preset.threshold } : { door: preset.door, ds: 0 }
  const door: Wall = { ...structuredClone(middle.w), ...change, c: along(middle, from, to), _id: single ? middle.w._id : o.newId() }
  ;(single ? edit.update : edit.create).push(door)
  return { edit, door: { from, to }, path: [from, ...covered.slice(1).map((l) => round(l.from)), to] }
}

/** 放一扇门窗。交回 null = 点的地方附近没有墙（空地：等第二点）。 */
export function doorway(walls: readonly Wall[], ask: DoorAsk, kind: Opening, o: DoorOptions): Doorway | null {
  const all = record(walls)
  if ('run' in ask) {
    const ids = ask.run.filter((x) => all[x])
    if (!ids.length) return null
    const run = runThrough(walls, all, ids[0]!), want = new Set(ids), at = run.links.flatMap((l, i) => (want.has(l.w._id) ? [i] : []))
    const first = run.links[at[0]!]!, last = run.links[at.at(-1)!]!, ghost = { from: round(first.from), to: round(last.to) }
    // 要连着：闭合串里允许跨过接头
    const gaps = at.filter((i, n) => n > 0 && i !== at[n - 1]! + 1).length
    const wraps = run.closed && gaps === 1 && at[0] === 0 && at.at(-1) === run.links.length - 1
    if (at.length !== want.size || (gaps && !wraps)) return { error: 'apart', ghost }
    if (!wraps) return replace(run, first.s, last.s + last.len, kind, o, true)
    const split = at.findIndex((i, n) => n > 0 && i !== at[n - 1]! + 1), head = run.links[at[split]!]!, tail = run.links[at[split - 1]!]!
    return replace(run, head.s - run.total, tail.s + tail.len, kind, o, true)
  }
  if ('at' in ask) {
    const wall = nearestOn(walls, all, ask.at, o.tolerance)[0]
    if (!wall) return null
    const run = runThrough(walls, all, wall._id), s = locate(run, ask.at).s, w = o.width
    let s0 = s - w / 2, s1 = s + w / 2
    if (o.grid) {
      // 切口停在格线上
      const snap = (v: number): number => { const { p, link } = pointAt(run, v), cut = cutPoint(link.w, p, o.grid); return cut ? link.s + dist(link.from, cut) : v }
      const a = snap(s0), b = snap(s1)
      // 弯墙上两个切口各停各的，直门会变得很窄：窄过原来的一大截就不吸附
      const straight = (x: number, y: number): number => dist(pointAt(run, x).p, pointAt(run, y).p)
      if (b - a > 1 && straight(a, b) >= Math.min(w, straight(s0, s1) * 1.2) * 0.75) [s0, s1] = [a, b]
    }
    if (run.total <= s1 - s0) return replace(run, 0, run.total, kind, o, true)
    if (!run.closed) {
      const len = s1 - s0, spare = len / 10
      if ((s0 < -spare && run.head) || (s1 > run.total + spare && run.tail)) return { error: 'junction', ghost: { from: round(pointAt(run, s0).p), to: round(pointAt(run, s1).p) } }
      if (s0 < 0) [s0, s1] = [0, len]
      if (s1 > run.total) [s0, s1] = [run.total - len, run.total]
    }
    // 急弯上量够一格路、直门却很窄：往两边多拿一点（不越过墙头和岔口）
    for (let i = 0; i < 12 && dist(pointAt(run, s0).p, pointAt(run, s1).p) < w * 0.6; i++) {
      const a = s0 - w * 0.05, b = s1 + w * 0.05
      if (run.closed ? b - a >= run.total / 2 : a < 0 || b > run.total) break
      s0 = a; s1 = b
    }
    return replace(run, s0, s1, kind, o, false)
  }
  return between(walls, all, ask.from, ask.to, kind, o)
}

/** 按住拖 / 两点：两头贴着同一串墙 = 换掉中间；否则是单独的一扇。绝不叠在墙上。 */
function between(walls: readonly Wall[], all: Record<string, WallSegment>, a: Pt, b: Pt, kind: Opening, o: DoorOptions): Doorway {
  const chord = dist(a, b), ghost = { from: round(a), to: round(b) }
  if (chord < 1) return { error: 'unclear', ghost }
  const touches = (p: Pt): boolean => nearestOn(walls, all, p, o.tolerance).length > 0
  const margin = (o.tolerance * 1.5) / chord
  let pressing = false
  for (let t = margin; t <= 1 - margin && !pressing; t += Math.max(margin / 4, 0.001)) pressing = touches(lerp(a, b, t))
  const onA = nearestOn(walls, all, a, o.tolerance), onB = nearestOn(walls, all, b, o.tolerance)
  const ends = Object.values(all).flatMap((s) => [s.p1, s.p2]), endAt = (p: Pt): Pt | null => ends.find((e) => dist(e, p) <= o.tolerance) ?? null
  // 同一串：找一段 a 贴着、顺着能走到 b 的
  for (const wall of onA) {
    const run = runThrough(walls, all, wall._id), p = locate(run, a), q = locate(run, b)
    if (p.d > o.tolerance || q.d > o.tolerance) continue
    let [s0, s1] = p.s <= q.s ? [p.s, q.s] : [q.s, p.s]
    if (run.closed && s1 - s0 > run.total / 2) [s0, s1] = [s1 - run.total, s0]
    // 两个墙头之间隔着缺口（要绕一大圈才连得上）= 补缺口，不是换掉整圈
    const gap = !pressing && (s1 - s0 > chord * 2 || (!!endAt(a) && !!endAt(b) && endsAt(endAt(a)!, all).length === 1 && endsAt(endAt(b)!, all).length === 1))
    if (gap || s1 - s0 < 1) continue
    const near = (v: number): number => { const { link } = pointAt(run, v), at = ((v - link.s) % run.total + run.total) % run.total; return at < o.tolerance ? v - at : link.len - at < o.tolerance ? v + link.len - at : v }
    return replace(run, near(s0), near(s1), kind, o, false)
  }
  if (pressing) return { error: onA.length && onB.length ? 'apart' : 'unclear', ghost }
  // 两头都落在墙身上（不是端点）、又连不成一串：不猜
  const onBody = (p: Pt, hit: Wall[]): boolean => hit.length > 0 && !endAt(p)
  const linked = onA.some((w) => { const run = runThrough(walls, all, w._id); return locate(run, b).d <= o.tolerance })
  if (!linked && onBody(a, onA) && onBody(b, onB)) return { error: 'apart', ghost }
  const from = endAt(a) ?? a, to = endAt(b) ?? b, made = chainWalls([from, to], kind, o.distance, o.newId)
  return made.length ? { edit: { create: made, update: [], remove: [] }, door: { from: round(from), to: round(to) } } : { error: 'unclear', ghost }
}

/**
 * 拖门的圆点：沿接着的墙变宽变窄，墙自动补上或让开。fixed = 不动的那一头，to = 拖到哪。
 * 交回 null = 离墙太远，当普通改形处理。门的编号、开关状态都留着。
 */
export function resizeDoorway(walls: readonly Wall[], id: string, fixed: Pt, to: Pt, o: DoorOptions): Doorway | null {
  const door = walls.find((w) => w._id === id)
  if (!door) return null
  const [x0, y0, x1, y1] = door.c as [number, number, number, number]
  const all = record(walls), beside = [{ x: x0, y: y0 }, { x: x1, y: y1 }].flatMap((end) => endsAt(end, all).filter((e) => e.wallId !== id).map((e) => walls.find((w) => w._id === e.wallId)!)).find((w) => !wallProps(w).door && wallKind(w) !== 'window')
  if (!beside) return null // 单独的门：照普通线拖
  const kind: Opening = wallProps(door).door === 2 ? 'secret' : wallProps(door).door === 1 ? 'door' : 'window'
  // 先当它是一段和旁边一样的墙，再在这一串上重新放
  const virtual = '\u0000door', plain: Wall = { ...structuredClone(beside), _id: virtual, c: [...door.c] }
  const now = walls.map((w) => (w._id === id ? plain : w)), known = record(now)
  if (!nearestOn(now, known, to, o.tolerance).length) return null
  const run = runThrough(now, known, virtual), own = run.links.find((l) => l.w._id === virtual)!
  // 只从不动的那一头往门这一侧量：墙绕一圈接回来时，不能反着走把整圈拿掉
  const ahead = dist(own.from, fixed) <= dist(own.to, fixed), base = ahead ? own.s : own.s + own.len
  const side = (ahead ? run.links.filter((l) => l.s >= own.s - 1e-6) : run.links.filter((l) => l.s <= own.s + 1e-6))
  const beyond = run.closed ? run.links.filter((l) => !side.includes(l)).map((l) => ({ ...l, s: l.s + (ahead ? run.total : -run.total) })) : []
  const q = locate({ ...run, links: [...side, ...beyond] }, to)
  if (q.d > o.tolerance) return null
  const s0 = Math.min(base, q.s), s1 = Math.max(base, q.s)
  // 沿墙要绕远路才到得了：不是在拉宽这扇门
  if (s1 - s0 > Math.max(own.len, dist(fixed, to)) * 2) return { error: 'unclear', ghost: { from: round(fixed), to: round(to) } }
  const made = replace(run, s0, s1, kind, o, true)
  if ('error' in made) return made
  const at = (w: Wall, p: Pt): boolean => (w.c[0] === p.x && w.c[1] === p.y) || (w.c[2] === p.x && w.c[3] === p.y)
  const written = [...made.edit.create, ...made.edit.update]
  const piece = written.find((w) => at(w, made.door.from) && at(w, made.door.to) && !!(wallProps(w).door || wallKind(w) === 'window'))!
  const kept: Wall = { ...structuredClone(door), c: piece.c }
  const fresh = new Set(walls.map((w) => w._id)), gone = new Set(made.edit.remove)
  let rest = written.filter((w) => w !== piece).map((w) => (w._id === virtual ? { ...w, _id: o.newId() } : w))
  // 拖短以后补出来的那一截和旁边的墙是一回事：并回去
  const remnant = rest.find((w) => !fresh.has(w._id) && signature(w) === signature(beside))
  if (remnant) {
    const after = [...walls.filter((w) => w._id !== id && !gone.has(w._id) && !rest.some((r) => r._id === w._id)), ...rest]
    const many = (x: number, y: number): boolean => after.filter((w) => at(w, { x, y })).length > 2 // 岔口：接头要留着
    const near = after.find((w) => w !== remnant && !wallProps(w).door && wallKind(w) !== 'window' && !o.noted.has(w._id) && signature(w) === signature(remnant) && collinear(w, remnant) && [0, 2].some((i) => at(remnant, { x: w.c[i]!, y: w.c[i + 1]! }) && !many(w.c[i]!, w.c[i + 1]!)))
    if (near) {
      const shared = [0, 2].find((i) => at(remnant, { x: near.c[i]!, y: near.c[i + 1]! }))!
      const far = remnant.c[0] === near.c[shared] && remnant.c[1] === near.c[shared + 1] ? [remnant.c[2]!, remnant.c[3]!] : [remnant.c[0]!, remnant.c[1]!]
      const grown = { ...near, c: shared === 0 ? [...far, near.c[2]!, near.c[3]!] : [near.c[0]!, near.c[1]!, ...far] }
      rest = [...rest.filter((w) => w !== remnant && w._id !== near._id), grown]
    }
  }
  return { door: made.door, path: made.path, edit: { update: [kept, ...rest.filter((w) => fresh.has(w._id))], create: rest.filter((w) => !fresh.has(w._id)), remove: made.edit.remove.filter((r) => r !== virtual && r !== id) } }
}
