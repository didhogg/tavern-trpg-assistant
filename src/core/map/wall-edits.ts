// 画墙、抠门窗、删门、拖拐点（P8-6B §2.2）。纯函数：几何用 Atlas（vendor/atlas-lighting），官方墙的字段由这里原样带着走。
//   交回“要新建 / 要改 / 要删哪几段”，写入和撤销由 map store 一次办完。
import { doorSpan, shareAlong, simplifyStroke } from './vendor/atlas-lighting/app/pixi/lighting/wallEdits'
import { endsAt, sameJoint, wallEndNear } from './vendor/atlas-lighting/app/pixi/lighting/wallEnds'
import { removeDoor } from './vendor/atlas-lighting/app/pixi/lighting/wallJoints'
import type { WallSegment } from './vendor/atlas-lighting/app/types/wallTypes'
import { blockedSide, wallKind, wallProps, wallSegment, wallSub } from './wall-props'

export type Wall = Record<string, unknown> & { _id: string; c: number[] }
export interface WallEdit { create: Wall[]; update: Wall[]; remove: string[] }
export interface Pt { x: number; y: number }
const none = (): WallEdit => ({ create: [], update: [], remove: [] })

/** 七种画法：只是新建时填的初值（照 Foundry v14 墙工具的 createData），导入的墙想怎么组合都行。 */
export const WALL_PRESETS = [
  { id: 'wall', label: '实墙' }, { id: 'door', label: '门' }, { id: 'secret', label: '暗门' }, { id: 'window', label: '窗' },
  { id: 'terrain', label: '地形墙' }, { id: 'oneway', label: '单向墙' }, { id: 'ethereal', label: '可穿过的墙' },
] as const
export type WallPreset = (typeof WALL_PRESETS)[number]['id']
const BASE = { door: 0, ds: 0, move: 20, sight: 20, light: 20, sound: 20, dir: 0 }
/** cellDistance = 一格多远（场景自己的单位）：窗的透光距离是两格。 */
export function presetData(id: WallPreset, cellDistance: number): Record<string, unknown> {
  if (id === 'door') return { ...BASE, door: 1 }
  if (id === 'secret') return { ...BASE, door: 2 }
  if (id === 'window') return { ...BASE, sight: 30, light: 30, threshold: { light: 2 * cellDistance, sight: 2 * cellDistance, attenuation: true } }
  if (id === 'terrain') return { ...BASE, sight: 10, light: 10, sound: 10 }
  if (id === 'oneway') return { ...BASE, dir: 1 }
  if (id === 'ethereal') return { ...BASE, move: 0, sound: 0 }
  return { ...BASE }
}
const round = (p: Pt): Pt => ({ x: Math.round(p.x), y: Math.round(p.y) })
const cOf = (a: Pt, b: Pt): number[] => [a.x, a.y, b.x, b.y]
/** 一串点画成首尾相接的几段（缩成一点的段不要）。level = 只属于这层（多层图）。 */
export function chainWalls(points: readonly Pt[], preset: WallPreset, cellDistance: number, newId: () => string, level?: string): Wall[] {
  const at = points.map(round)
  return at.slice(1).flatMap((b, i): Wall[] => {
    const a = at[i]!
    return a.x === b.x && a.y === b.y ? [] : [{ _id: newId(), c: cOf(a, b), ...presetData(preset, cellDistance), ...(level ? { levels: [level] } : {}) }]
  })
}
/**
 * 单向墙画好时定挡哪边。线：按画的方向的左 / 右（屏幕上看）。面：这几段围成的圈，挡外面还是挡里面，和顺逆画无关。
 * 挡的一侧和画布、撞墙、光影用同一处算（wall-props.blockedSide）。
 */
export function orientOneway(walls: readonly Wall[], want: { line: 'left' | 'right' } | { area: 'out' | 'in' }): Wall[] {
  // 屏幕坐标（y 朝下）下鞋带公式为正 = 顺时针，外侧在画的方向的左边
  const area = walls.reduce((n, w) => n + w.c[0]! * w.c[3]! - w.c[2]! * w.c[1]!, 0)
  const side = 'line' in want ? want.line : (want.area === 'out') === area > 0 ? 'left' : 'right'
  return walls.map((w) => {
    const dx = w.c[2]! - w.c[0]!, dy = w.c[3]! - w.c[1]!, to = side === 'left' ? { x: dy, y: -dx } : { x: -dy, y: dx }
    const now = blockedSide({ ...w, dir: 1 })
    return { ...w, dir: now && now.x * to.x + now.y * to.y > 0 ? 1 : 2 }
  })
}
/** 手绘一笔抽稀成折线。tolerance = 场景像素。 */
export const strokePoints = (points: readonly Pt[], tolerance: number): Pt[] => simplifyStroke(points, tolerance)

const atlasOf = (w: Wall, type: WallSegment['type'] = 'solid'): WallSegment | null => {
  const c = wallSegment(w)
  return c ? { id: w._id, kind: 'wall', type, p1: { x: c[0], y: c[1] }, p2: { x: c[2], y: c[3] } } : null
}
const record = (walls: readonly Wall[], type: (w: Wall) => WallSegment['type'] = () => 'solid'): Record<string, WallSegment> =>
  Object.fromEntries(walls.flatMap((w) => { const a = atlasOf(w, type(w)); return a ? [[w._id, a]] : [] }))

/** 画墙时吸到已有端点上。zoom = 场景一像素在屏幕上几像素。also = 这一笔的起点（还没写进去）。 */
export const snapToEnd = (walls: readonly Wall[], p: Pt, zoom: number, also: readonly Pt[] = []): Pt | null => wallEndNear(p, record(walls), zoom, { also })
/** 离这一点最近的墙段（距离在 tolerance 场景像素内）。 */
export function nearestWall(walls: readonly Wall[], p: Pt, tolerance: number): { wall: Wall; at: Pt } | null {
  let found: { wall: Wall; at: Pt } | null = null, best = tolerance
  for (const wall of walls) {
    const a = atlasOf(wall)
    if (!a) continue
    const t = Math.max(0, Math.min(1, shareAlong(a, p) ?? 0)), at = { x: a.p1.x + t * (a.p2.x - a.p1.x), y: a.p1.y + t * (a.p2.y - a.p1.y) }, d = Math.hypot(p.x - at.x, p.y - at.y)
    if (d <= best) { best = d; found = { wall, at } }
  }
  return found
}

export type Opening = 'door' | 'secret' | 'window'
export const OPENINGS: ReadonlyArray<{ id: Opening; label: string }> = [{ id: 'door', label: '门' }, { id: 'secret', label: '暗门' }, { id: 'window', label: '窗' }]
/** 门洞会落在墙上的哪一段（悬停预览和真抠用同一个）；放不下 = null。 */
export function openingSpan(wall: Wall, at: Pt, width: number): { from: Pt; to: Pt; start: number; end: number } | null {
  const a = atlasOf(wall)
  if (!a) return null
  const length = Math.hypot(a.p2.x - a.p1.x, a.p2.y - a.p1.y)
  if (length < width * 0.5) return null
  const [start, end] = doorSpan(length, shareAlong(a, at) ?? 0.5, width)
  const on = (t: number): Pt => round({ x: a.p1.x + t * (a.p2.x - a.p1.x), y: a.p1.y + t * (a.p2.y - a.p1.y) })
  return { from: on(start), to: on(end), start, end }
}
/** 在墙上抠一个门洞 / 窗洞：两边和门窗都带着原墙的全部字段，只改门窗那几项和端点。原编号留给最长的那一截（挂着的笔记跟着它）。 */
export function cutOpening(wall: Wall, at: Pt, width: number, kind: Opening, cellDistance: number, newId: () => string): WallEdit | { error: string } {
  if (wallProps(wall).door) return { error: '这里已经是门了' }
  const span = openingSpan(wall, at, width)
  if (!span) return { error: '墙段太短，抠不下' }
  return replaceSpan(wall, span, kind, cellDistance, newId)
}
/** 把墙上 [start, end] 这一截换成门窗（端点 from / to）；两边还是原墙。 */
function replaceSpan(wall: Wall, span: { from: Pt; to: Pt; start: number; end: number }, kind: Opening, cellDistance: number, newId: () => string): WallEdit {
  const [x0, y0, x1, y1] = wall.c as [number, number, number, number]
  const change = kind === 'window'
    ? (({ sight, light, threshold }) => ({ sight, light, threshold }))(presetData('window', cellDistance))
    : { door: kind === 'door' ? 1 : 2, ds: 0 }
  const pieces: Array<{ c: number[]; more: Record<string, unknown> }> = [
    ...(span.start > 0 ? [{ c: [x0, y0, span.from.x, span.from.y], more: {} }] : []),
    { c: cOf(span.from, span.to), more: change },
    ...(span.end < 1 ? [{ c: [span.to.x, span.to.y, x1, y1], more: {} }] : []),
  ]
  const length = (c: number[]): number => Math.hypot(c[2]! - c[0]!, c[3]! - c[1]!)
  const walls = pieces.filter((p) => !Object.keys(p.more).length), keep = walls.length ? walls.reduce((a, b) => (length(b.c) > length(a.c) ? b : a)) : pieces[0]!
  const out = none()
  for (const p of pieces) {
    const made: Wall = { ...structuredClone(wall), ...p.more, c: p.c, _id: p === keep ? wall._id : newId() }
    ;(p === keep ? out.update : out.create).push(made)
  }
  return out
}

/** 画一扇门窗：两点落在哪。opening = 那儿已经是门窗；unclear = 说不清落在哪一段（跨段、一头悬空、压着墙对不齐）——不写，绝不悄悄叠一层。tolerance = 场景像素。 */
export function placeOpening(walls: readonly Wall[], a: Pt, b: Pt, kind: Opening, tolerance: number, cellDistance: number, newId: () => string): WallEdit | { error: 'opening' | 'unclear' } {
  const lines = walls.flatMap((w) => { const x = atlasOf(w); return x ? [{ w, x, length: Math.hypot(x.p2.x - x.p1.x, x.p2.y - x.p1.y) }] : [] })
  /** 这一点在这段墙上的位置（0..1）和离它多远。 */
  const on = (l: (typeof lines)[number], p: Pt): { t: number; d: number } => {
    const t = Math.max(0, Math.min(1, shareAlong(l.x, p) ?? 0))
    return { t, d: Math.hypot(p.x - l.x.p1.x - t * (l.x.p2.x - l.x.p1.x), p.y - l.x.p1.y - t * (l.x.p2.y - l.x.p1.y)) }
  }
  const same = lines.map((l) => ({ l, p: on(l, a), q: on(l, b) })).filter((h) => h.p.d <= tolerance && h.q.d <= tolerance).sort((m, n) => Math.max(m.p.d, m.q.d) - Math.max(n.p.d, n.q.d))[0]
  if (same) {
    const { l } = same, near = tolerance / l.length
    const edge = (t: number): number => (t < near ? 0 : t > 1 - near ? 1 : t)
    const start = edge(Math.min(same.p.t, same.q.t)), end = edge(Math.max(same.p.t, same.q.t))
    if (end <= start) return { error: 'unclear' }
    if (wallKind(l.w) !== 'wall') return { error: 'opening' }
    const at = (t: number): Pt => round({ x: l.x.p1.x + t * (l.x.p2.x - l.x.p1.x), y: l.x.p1.y + t * (l.x.p2.y - l.x.p1.y) })
    return replaceSpan(l.w, { from: at(start), to: at(end), start, end }, kind, cellDistance, newId)
  }
  // 单独的一扇：接在墙端上算“接上”（补缺口、先接一头）；点在墙身上不行；中间不许压着、穿过任何墙
  const ends = lines.flatMap((l) => [l.x.p1, l.x.p2])
  const endAt = (p: Pt): Pt | null => ends.find((e) => Math.hypot(e.x - p.x, e.y - p.y) <= tolerance) ?? null
  const touches = (p: Pt): boolean => lines.some((l) => on(l, p).d <= tolerance)
  const from = endAt(a), to = endAt(b)
  if ((!from && touches(a)) || (!to && touches(b))) return { error: 'unclear' }
  const p1 = from ?? a, p2 = to ?? b, length = Math.hypot(p2.x - p1.x, p2.y - p1.y)
  if (length < 1) return { error: 'unclear' }
  const margin = (tolerance * 1.5) / length, step = Math.max(margin / 4, 0.001)
  for (let t = margin; t <= 1 - margin; t += step) if (touches({ x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) })) return { error: 'unclear' }
  return { ...none(), create: chainWalls([p1, p2], kind, cellDistance, newId) }
}

const shareLevel = (a: Wall, b: Wall): boolean => { const x = wallProps(a).levels, y = wallProps(b).levels; return !x.length || !y.length || x.some((l) => y.includes(l)) }
/** 两段墙除了端点和门窗状态以外是不是完全一样（一样才接回一段）。 */
function signature(w: Wall): string {
  const { _id: _i, c: _c, door: _d, ds: _s, animation: _a, doorSound: _o, ...rest } = w
  const { door: _pd, ds: _ps, levels, ...props } = wallProps(w)
  const stable = (v: unknown): unknown => (Array.isArray(v) ? v.map(stable) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stable((v as Record<string, unknown>)[k])])) : v)
  return JSON.stringify(stable({ ...rest, ...props, levels: [...levels].sort() }))
}
const along = (w: Wall): Pt => ({ x: w.c[2]! - w.c[0]!, y: w.c[3]! - w.c[1]! })
const collinear = (a: Wall, b: Wall): boolean => { const u = along(a), v = along(b), n = Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y); return n > 0 && Math.abs(u.x * v.y - u.y * v.x) / n < Math.sin(Math.PI / 180) }

/**
 * 删门：两边接着的同一直线上的墙，设置和门完全一样、又没挂笔记，才接回成一段；
 * 有接着的墙但对不上，门只变回普通墙；两头都没有同一直线的墙（单独的门）直接删。noted = 挂着笔记或关联的墙。
 */
export function deleteDoor(walls: readonly Wall[], id: string, noted: ReadonlySet<string>): WallEdit {
  const door = walls.find((w) => w._id === id), out = none()
  if (!door || !atlasOf(door)) return { ...out, remove: door ? [id] : [] }
  const here = walls.filter((w) => w._id === id || shareLevel(w, door)), all = record(here)
  const self = all[id]!
  const beside = [self.p1, self.p2].flatMap((end) => {
    const others = endsAt(end, all).filter((e) => e.wallId !== id).map((e) => here.find((w) => w._id === e.wallId)!).filter((w) => collinear(w, door))
    return others.length ? [others] : []
  })
  if (!beside.length) return { ...out, remove: [id] }
  const same = (w: Wall): boolean => !wallProps(w).door && !noted.has(w._id) && signature(w) === signature(door) && (!wallProps(door).dir || along(w).x * along(door).x + along(w).y * along(door).y > 0)
  const { animation: _a, doorSound: _o, ...rest } = door
  const plain: Wall = { ...rest, door: 0, ds: 0 }
  if (noted.has(id) || !beside.every((o) => o.length === 1 && same(o[0]!))) return { ...out, update: [plain] }
  // 对得上的才当“墙”交给 Atlas 接；别的当成门，它不会去接
  const joinable = new Set(beside.map((o) => o[0]!._id))
  const made = removeDoor(record(here, (w) => (joinable.has(w._id) ? 'solid' : 'door')), id)!
  const keep = here.find((w) => w._id === made.remove.find((r) => r !== id))!, line = made.add[0]!
  return { create: [], update: [{ ...keep, c: cOf(line.p1, line.p2) }], remove: made.remove.filter((r) => r !== keep._id) }
}

/** 拖一个拐点：接在这一点上的墙一起动（同层的）。会把某段墙缩成一个点 = null。 */
export function moveJoint(walls: readonly Wall[], from: Pt, to: Pt): WallEdit | null {
  const at = round(to), out = none()
  for (const { wallId, end } of endsAt(from, record(walls))) {
    const w = walls.find((x) => x._id === wallId)!, c = [...w.c]
    c.splice(end === 'p1' ? 0 : 2, 2, at.x, at.y)
    if (sameJoint({ x: c[0]!, y: c[1]! }, { x: c[2]!, y: c[3]! })) return null
    out.update.push({ ...w, c })
  }
  return out
}
/** 单向墙换一边。 */
export const flipped = (w: Wall): Wall => ({ ...w, dir: wallProps(w).dir === 1 ? 2 : 1 })

// ───── 【选择】里对墙做的事 ─────
const lengthOf = (w: Wall): number => Math.hypot(w.c[2]! - w.c[0]!, w.c[3]! - w.c[1]!)
/** 切口落在哪：指针在墙上的投影；给了方格网格 = 停在最近的格线上。 */
export function cutPoint(wall: Wall, p: Pt, grid: { type: number; size: number; x?: number; y?: number } | null): Pt | null {
  const a = atlasOf(wall)
  if (!a) return null
  const dx = a.p2.x - a.p1.x, dy = a.p2.y - a.p1.y
  const on = (t: number): Pt => round({ x: a.p1.x + t * dx, y: a.p1.y + t * dy })
  const t = Math.max(0, Math.min(1, shareAlong(a, p) ?? 0))
  if (!grid || grid.type !== 1 || !(grid.size > 0)) return on(t)
  const marks: number[] = []
  for (const [from, d, origin] of [[a.p1.x, dx, grid.x ?? 0], [a.p1.y, dy, grid.y ?? 0]] as const) {
    if (!d) continue
    const lo = Math.min(from, from + d), hi = Math.max(from, from + d)
    for (let v = origin + Math.ceil((lo - origin) / grid.size) * grid.size; v <= hi; v += grid.size) marks.push((v - from) / d)
  }
  const inner = marks.filter((m) => m > 0 && m < 1)
  return on(inner.length ? inner.reduce((best, m) => (Math.abs(m - t) < Math.abs(best - t) ? m : best)) : t)
}
/** 从这一点断成两段：两段都带着原墙的全部字段，长的那段留原编号（挂着的笔记跟它）。 */
export function splitWall(wall: Wall, at: Pt, newId: () => string): WallEdit | { error: 'end' } {
  const cut = cutPoint(wall, at, null)
  if (!cut) return { error: 'end' }
  const [x0, y0, x1, y1] = wall.c as [number, number, number, number]
  if ((cut.x === x0 && cut.y === y0) || (cut.x === x1 && cut.y === y1)) return { error: 'end' }
  const head = [x0, y0, cut.x, cut.y], tail = [cut.x, cut.y, x1, y1]
  const [keep, rest] = Math.hypot(x1 - cut.x, y1 - cut.y) > Math.hypot(cut.x - x0, cut.y - y0) ? [tail, head] : [head, tail]
  return { create: [{ ...structuredClone(wall), _id: newId(), c: rest }], update: [{ ...structuredClone(wall), c: keep }], remove: [] }
}
/**
 * 删一个圆点：两边并成一段。只在正好两段、设置和楼层完全一样、单向墙朝同一边、最多一边挂着笔记时并；
 * 不合并属性，不猜哪边重要。noted = 挂着笔记或关联的墙。
 */
export function mergeAt(walls: readonly Wall[], at: Pt, noted: ReadonlySet<string>): WallEdit | { error: 'junction' | 'differs' | 'noted' } {
  const ends = endsAt(at, record(walls))
  if (ends.length !== 2) return { error: 'junction' }
  const [a, b] = ends.map((e) => walls.find((w) => w._id === e.wallId)!) as [Wall, Wall]
  if (noted.has(a._id) && noted.has(b._id)) return { error: 'noted' }
  const keep = noted.has(a._id) ? a : noted.has(b._id) ? b : lengthOf(a) >= lengthOf(b) ? a : b, other = keep === a ? b : a
  const endOf = (w: Wall): 'p1' | 'p2' => ends.find((e) => e.wallId === w._id)!.end
  const far = (w: Wall): number[] => (endOf(w) === 'p1' ? [w.c[2]!, w.c[3]!] : [w.c[0]!, w.c[1]!])
  // 顺着“另一段远端 → 交点 → 这段远端”看时，各自朝哪边
  const along = endOf(keep) === 'p1'
  const c = along ? [...far(other), ...far(keep)] : [...far(keep), ...far(other)]
  const facing = (w: Wall, forward: boolean): number => { const d = wallProps(w).dir; return !d || forward ? d : 3 - d }
  const same = signature(a) === signature(b) && wallProps(a).door === wallProps(b).door && wallProps(a).ds === wallProps(b).ds
  // signature 里带着 dir：单向墙按走向对齐以后再比
  const aligned = (w: Wall, forward: boolean): Wall => ({ ...w, dir: facing(w, forward) })
  const x = aligned(keep, true), y = aligned(other, endOf(other) !== endOf(keep))
  if (!(signature(x) === signature(y) && wallProps(x).door === wallProps(y).door && wallProps(x).ds === wallProps(y).ds) && !(same && !wallProps(a).dir)) return { error: 'differs' }
  if (c[0] === c[2] && c[1] === c[3]) return { error: 'differs' }
  return { create: [], update: [{ ...keep, c }], remove: [other._id] }
}
/** 删窗：两边同一直线、设置一样 = 接回一整段；两边有墙对不上（或挂着笔记）= 换成实墙；两头都没接墙才删掉。 */
export function deleteWindow(walls: readonly Wall[], id: string, noted: ReadonlySet<string>): WallEdit {
  const win = walls.find((w) => w._id === id), out = none()
  if (!win || !atlasOf(win)) return { ...out, remove: win ? [id] : [] }
  const here = walls.filter((w) => w._id === id || shareLevel(w, win)), all = record(here), self = all[id]!
  const sides = [self.p1, self.p2].map((end) => endsAt(end, all).filter((e) => e.wallId !== id).map((e) => here.find((w) => w._id === e.wallId)!))
  if (!sides[0]!.length && !sides[1]!.length) return { ...out, remove: [id] }
  const [l, r] = sides.map((x) => (x.length === 1 && collinear(x[0]!, win) ? x[0]! : null)) as [Wall | null, Wall | null]
  const { threshold: _t, ...rest } = win
  const plain: Wall = { ...rest, ...presetData('wall', 0) }
  if (noted.has(id) || !l || !r || wallProps(l).door || wallProps(r).door || signature(l) !== signature(r) || (noted.has(l._id) && noted.has(r._id))) return { ...out, update: [plain] }
  const keep = noted.has(l._id) ? l : noted.has(r._id) ? r : lengthOf(l) >= lengthOf(r) ? l : r, other = keep === l ? r : l
  // 从另一段的远端接到这一段的远端，保持这一段原来的走向
  const farOf = (w: Wall, end: { x: number; y: number }): number[] => (Math.hypot(w.c[0]! - end.x, w.c[1]! - end.y) > Math.hypot(w.c[2]! - end.x, w.c[3]! - end.y) ? [w.c[0]!, w.c[1]!] : [w.c[2]!, w.c[3]!])
  const mine = keep === l ? self.p1 : self.p2, theirs = keep === l ? self.p2 : self.p1
  const a = farOf(keep, mine), b = farOf(other, theirs)
  const forward = a[0] === keep.c[0] && a[1] === keep.c[1]
  return { create: [], update: [{ ...keep, c: forward ? [...a, ...b] : [...b, ...a] }], remove: [id, other._id] }
}
/** 这段墙是七种里的哪一种（开关状态、换没换边不影响）；对不上 = null。 */
export function presetOf(w: Wall): WallPreset | null {
  const p = wallProps(w), key = (v: { door: number; move: number; sight: number; light: number; sound: number; dir: number }): string => [v.door, v.move, v.sight, v.light, v.sound, v.dir ? 1 : 0].join()
  return WALL_PRESETS.find((k) => key(wallProps(presetData(k.id, 0))) === key(p))?.id ?? null
}
/** 双击：连着的一串同一种墙；遇到岔口、断头、别的种类停，绕回自己也停。 */
export function chainOf(walls: readonly Wall[], id: string): string[] {
  const start = walls.find((w) => w._id === id), all = record(walls)
  if (!start || !all[id]) return start ? [id] : []
  const kind = (w: Wall): string => `${wallKind(w)}|${wallSub(w)}`, out = [id], seen = new Set(out)
  for (const first of [all[id]!.p1, all[id]!.p2]) {
    let from = id, at = first
    for (;;) {
      const ends = endsAt(at, all)
      if (ends.length !== 2) break
      const next = ends.find((e) => e.wallId !== from)
      const w = next && walls.find((x) => x._id === next.wallId)
      if (!w || seen.has(w._id) || kind(w) !== kind(start)) break
      seen.add(w._id); out.push(w._id)
      from = w._id; at = next.end === 'p1' ? all[w._id]!.p2 : all[w._id]!.p1
    }
  }
  return out
}
