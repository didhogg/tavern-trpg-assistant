// T4 六边形校准的纯计算（设计 D03 T4「六边形和两种格子共用的改动」）。方格的那套在 tool-calibrate.ts，不动。
// 状态 = 一张带小数的格子（grid.ts ExactGrid）+ ⊕ 现在钉在哪（某个格角的画布位置）+ 每格距离、单位。
//   拖 ⊕ = 整张平移；改大小 = 以 ⊕ 为中心等比缩放（格子形状不变）；捏远处格角 ◉ = ⊕ 不动，锁着只改大小、不锁横竖各自变。
import { cellAt, cellBox, cellCorners, cellSizeOf, homeExact, normalExact, officialHexTopLeft, snapToGrid, turnIn, turnOut, type ExactGrid, type GridSpec, type GridType, type Pt } from '../../core/map/grid'

export interface HexCalib { exact: ExactGrid; ax: number; ay: number; distance: number; units: string; /** 参照层底图自己的偏移 O。 */ ox: number; oy: number }
export const HEX_SIZE_MIN = 10
export const HEX_SIZE_MAX = 2000
export const HEX_SPAN = 4
/** 横竖拉伸之比不许超过这个（印刷偏差只有百分之几；拖出格就不跟了）。 */
const MAX_SKEW = 1.5
const r2 = (v: number): number => Math.round(v * 100) / 100
const clampSize = (v: number): number => Math.min(HEX_SIZE_MAX, Math.max(HEX_SIZE_MIN, v))
/** 尖朝上（官方「行」）？ */
export const isRowsType = (t: GridType): boolean => t === 2 || t === 3

/** 画线、换算用的网格参数。 */
export function specOf(c: Pick<HexCalib, 'exact' | 'ox' | 'oy'> & { distance?: number; units?: string }): GridSpec {
  const e = c.exact
  return { type: e.type, size: Math.max(1, Math.round(e.size)), distance: c.distance ?? 5, units: c.units ?? '', shiftX: Math.round(e.x + c.ox), shiftY: Math.round(e.y + c.oy), baseX: c.ox, baseY: c.oy, visible: true, calibrated: true, exact: e }
}
/** ⊕ 所在的那个角在格子外框里的位置（尖顶 = 左上那个角、平顶 = 上边左端），正格子平面里。 */
function anchorLocal(e: ExactGrid, i: number, j: number): Pt {
  const g = specOf({ exact: e, ox: 0, oy: 0 }), tl = officialHexTopLeft(g, { i, j }), { w, h } = cellBox(g)
  return isRowsType(e.type) ? { x: tl.x, y: tl.y + h / 4 } : { x: tl.x + w / 4, y: tl.y }
}
const place = (e: ExactGrid, q: Pt): Pt => { const v = turnOut(e, q); return { x: v.x + e.x, y: v.y + e.y } }
/** 底图左上角那一带、落在图内的第一个能放 ⊕ 的角（标尺永远在地图左上角，12-18）。 */
export function cornerNearTopLeft(e: ExactGrid): Pt {
  const g = specOf({ exact: e, ox: 0, oy: 0 }), at = cellAt(g, { x: 0, y: 0 })
  let best: Pt | null = null, score = Infinity
  for (let i = at.i - 1; i <= at.i + 3; i++) for (let j = at.j - 1; j <= at.j + 3; j++) {
    const p = place(e, anchorLocal(e, i, j))
    if (p.x < -0.5 || p.y < -0.5) continue
    const s = p.x + p.y
    if (s < score) { score = s; best = p }
  }
  return best ?? place(e, anchorLocal(e, 0, 0))
}
/** 离 p 最近、能放 ⊕ 且落在图内的那个角。 */
export function cornerBy(c: Pick<HexCalib, 'exact' | 'ox' | 'oy'>, p: Pt): Pt {
  const g = specOf(c), at = cellAt(g, p)
  let best: Pt | null = null, d = Infinity
  for (let i = at.i - 2; i <= at.i + 2; i++) for (let j = at.j - 2; j <= at.j + 2; j++) {
    const q = place(c.exact, anchorLocal(c.exact, i, j))
    if (q.x < -0.5 || q.y < -0.5) continue
    const e = Math.hypot(q.x - p.x, q.y - p.y)
    if (e < d) { d = e; best = q }
  }
  return best ?? cornerNearTopLeft(c.exact)
}
/** ⊕ 放在 a：给一张摆好种类、大小、拉伸、角度的格子定原点。 */
export function exactAt(shape: Omit<ExactGrid, 'x' | 'y'>, a: Pt): ExactGrid {
  const zero = { ...shape, x: 0, y: 0 }, off = turnOut(zero, anchorLocal(zero, 1, 1))
  return { ...shape, x: a.x - off.x, y: a.y - off.y }
}

/** 进入时：存档里是六边形就照它（带小数的优先，没有就照官方那几格）；不是六边形（从方格换过来）见 hexFrom。 */
export function hexOfGrid(g: GridSpec): HexCalib {
  const ox = g.baseX ?? 0, oy = g.baseY ?? 0
  const exact: ExactGrid = g.exact ?? { type: g.type, size: cellSizeOf(g), x: g.shiftX - ox, y: g.shiftY - oy, stretchX: 1, stretchY: 1, rotation: 0 }
  const a = cornerNearTopLeft(exact)
  return { exact, ax: a.x, ay: a.y, ox, oy, distance: g.distance, units: g.units.trim() }
}
/** 换种类（方格 ↔ 六边形、尖朝上 ↔ 平朝上）：格子大小和 ⊕ 的位置不变。 */
export function hexFrom(type: GridType, now: { size: number; a: Pt; distance: number; units: string; ox: number; oy: number; rotation?: number }): HexCalib {
  const exact = exactAt({ type, size: clampSize(now.size), stretchX: 1, stretchY: 1, rotation: now.rotation ?? 0 }, now.a)
  return { exact, ax: now.a.x, ay: now.a.y, ox: now.ox, oy: now.oy, distance: now.distance, units: now.units }
}

export const moveHex = (c: HexCalib, dx: number, dy: number): HexCalib => ({ ...c, ax: c.ax + dx, ay: c.ay + dy, exact: { ...c.exact, x: c.exact.x + dx, y: c.exact.y + dy } })
/** 改每格像素：⊕ 不动，整张等比。 */
export function resizeHex(c: HexCalib, size: number): HexCalib {
  const s = r2(clampSize(size)), k = s / c.exact.size
  return { ...c, exact: { ...c.exact, size: s, x: c.ax + (c.exact.x - c.ax) * k, y: c.ay + (c.exact.y - c.ay) * k } }
}
/** 标尺沿哪个方向走（单位向量）：尖朝上横排、平朝上竖排。 */
export function rulerDir(e: ExactGrid): Pt {
  const v = turnOut(e, isRowsType(e.type) ? { x: 1, y: 0 } : { x: 0, y: 1 }), n = Math.hypot(v.x, v.y)
  return { x: v.x / n, y: v.y / n }
}
/** 标尺末端（第 4 格的那个角）。 */
export function rulerEnd(c: HexCalib, n = HEX_SPAN): Pt {
  const { w, h } = cellBox(specOf(c)), v = turnOut(c.exact, isRowsType(c.exact.type) ? { x: n * w, y: 0 } : { x: 0, y: n * h })
  return { x: c.ax + v.x, y: c.ay + v.y }
}
/** 拖标尺末端到 p：按沿标尺方向的长度定大小。 */
export function dragEnd(c: HexCalib, p: Pt, n = HEX_SPAN): HexCalib {
  const d = rulerDir(c.exact), len = (p.x - c.ax) * d.x + (p.y - c.ay) * d.y, end = rulerEnd(c, n)
  const now = Math.hypot(end.x - c.ax, end.y - c.ay)
  return len > 0 && now > 0 ? resizeHex(c, (c.exact.size * len) / now) : c
}
/** 捏格角 ◉：原来在 from 的那个角拖到 to。锁 = 只改大小（现在的横竖比例不变）；不锁 = 横竖各自跟手。 */
export function dragCorner(c: HexCalib, from: Pt, to: Pt, locked: boolean): HexCalib {
  const d = { x: from.x - c.ax, y: from.y - c.ay }, t = { x: to.x - c.ax, y: to.y - c.ay }, L = d.x * d.x + d.y * d.y
  if (!(L > 0)) return c
  if (locked) return resizeHex(c, (c.exact.size * (t.x * d.x + t.y * d.y)) / L)
  const level = { stretchX: 1, stretchY: 1, rotation: c.exact.rotation }, q0 = turnIn(level, d), q = turnIn(level, t), near = c.exact.size / 2
  const kx = Math.abs(q0.x) > near ? q.x / q0.x : 1, ky = Math.abs(q0.y) > near ? q.y / q0.y : 1
  const rows = isRowsType(c.exact.type)
  if (!(kx > 0) || !(ky > 0)) return c
  const size = c.exact.size * (rows ? kx : ky)
  if (size < HEX_SIZE_MIN || size > HEX_SIZE_MAX) return c
  const skew = (c.exact.stretchX * kx) / (c.exact.stretchY * ky)
  if (skew > MAX_SKEW || skew < 1 / MAX_SKEW) return c
  // 原点照同一个变换跟着走：相对 ⊕ 的偏移在没转的平面里横竖各乘一下
  const o = turnIn(level, { x: c.exact.x - c.ax, y: c.exact.y - c.ay }), moved = turnOut(level, { x: o.x * kx, y: o.y * ky })
  return { ...c, exact: normalExact({ ...c.exact, stretchX: c.exact.stretchX * kx, stretchY: c.exact.stretchY * ky, x: c.ax + moved.x, y: c.ay + moved.y }) }
}
/** 这个角能不能亮 ◉：离 ⊕ 至少 2 格。 */
export const cornerFarEnough = (c: HexCalib, p: Pt): boolean => { const q = turnIn(c.exact, { x: p.x - c.ax, y: p.y - c.ay }); return Math.hypot(q.x, q.y) >= 2 * c.exact.size - 0.5 }
export const nearestCorner = (c: HexCalib, p: Pt): Pt => snapToGrid(specOf(c), p, 'vertex')
/** 从这个格角出去的几条边的方向（单位向量；放大镜的十字照它画）。 */
export function edgesAt(g: GridSpec, v: Pt): Pt[] {
  const out: Pt[] = [], eps = Math.max(1, cellSizeOf(g) / 20)
  const same = (a: Pt, b: Pt): boolean => Math.hypot(a.x - b.x, a.y - b.y) < eps
  for (let a = 0; a < 12; a++) {
    const t = (a * Math.PI) / 6, ring = cellCorners(g, cellAt(g, { x: v.x + Math.cos(t) * eps * 2, y: v.y + Math.sin(t) * eps * 2 }))
    const i = ring.findIndex((q) => same(q, v))
    if (i < 0) continue
    for (const q of [ring[(i + 1) % ring.length]!, ring[(i + ring.length - 1) % ring.length]!]) {
      const n = Math.hypot(q.x - v.x, q.y - v.y), d = { x: (q.x - v.x) / n, y: (q.y - v.y) / n }
      if (!out.some((u) => Math.hypot(u.x - d.x, u.y - d.y) < 0.2)) out.push(d)
    }
  }
  return out
}

export interface HexText { size: string; shiftX: string; shiftY: string; distance: string; units: string }
const one = (v: number): string => String(Math.round(v * 10) / 10 || 0)
/** 偏移显示官方的那种数（网格原点 + 底图偏移，挪到最近的一个周期里）。 */
export function hexTextOf(c: HexCalib): HexText {
  const h = homeExact(c.exact)
  return { size: one(c.exact.size), shiftX: one(h.x + c.ox), shiftY: one(h.y + c.oy), distance: String(c.distance), units: c.units }
}
export function validateHex(t: HexText, errs: { distance: string; units: string }, unitsMax: number): Partial<Record<keyof HexText, string>> {
  const e: Partial<Record<keyof HexText, string>> = {}
  const dec = /^-?\d+(\.\d)?$/
  const n = Number(t.size)
  if (!dec.test(t.size.trim()) || n < HEX_SIZE_MIN || n > HEX_SIZE_MAX) e.size = '请输入 10 到 2000 之间的数（最多一位小数）'
  for (const k of ['shiftX', 'shiftY'] as const) if (!dec.test(t[k].trim())) e[k] = '偏移量最多一位小数（单位：像素）'
  const d = Number(t.distance)
  if (!t.distance.trim() || !Number.isFinite(d) || d <= 0 || Math.abs(d * 100 - Math.round(d * 100)) > 1e-6) e.distance = errs.distance
  const u = t.units.trim()
  if (!u || u.length > unitsMax) e.units = errs.units
  return e
}
export function withHexField(c: HexCalib, key: keyof HexText, raw: string): HexCalib {
  const v = Number(raw)
  if (key === 'size') return resizeHex(c, v)
  if (key === 'shiftX' || key === 'shiftY') {
    const h = homeExact(c.exact), d = key === 'shiftX' ? { x: v - c.ox - h.x, y: 0 } : { x: 0, y: v - c.oy - h.y }
    return moveHex(c, d.x, d.y)
  }
  if (key === 'distance') return { ...c, distance: v }
  return { ...c, units: raw }
}
/** 方向键 1px（Shift 5px）；+ − 改每格 1px，Alt + − 改 0.1px。code = 键盘上的物理键（按着 Alt 时 key 会变成别的符号）。 */
export function nudgeHex(c: HexCalib, key: string, code: string, shift: boolean, alt: boolean): HexCalib | null {
  const step = shift ? 5 : 1
  if (!alt && key === 'ArrowLeft') return moveHex(c, -step, 0)
  if (!alt && key === 'ArrowRight') return moveHex(c, step, 0)
  if (!alt && key === 'ArrowUp') return moveHex(c, 0, -step)
  if (!alt && key === 'ArrowDown') return moveHex(c, 0, step)
  const d = alt ? 0.1 : 1
  if (code === 'Equal' || code === 'NumpadAdd' || key === '+' || key === '=') return resizeHex(c, c.exact.size + d)
  if (code === 'Minus' || code === 'NumpadSubtract' || key === '-' || key === '_') return resizeHex(c, c.exact.size - d)
  return null
}
/** 要写进存档的那张格子（⊕ 挪了但格线没变 = 同一张）。 */
export const hexResult = (c: HexCalib): ExactGrid => homeExact(normalExact(c.exact))
export function sameHex(a: HexCalib, b: HexCalib): boolean {
  const x = hexResult(a), y = hexResult(b), near = (p: number, q: number): boolean => Math.abs(p - q) < 0.005
  return x.type === y.type && near(x.size, y.size) && near(x.x, y.x) && near(x.y, y.y) && Math.abs(x.stretchX - y.stretchX) < 1e-5 && Math.abs(x.stretchY - y.stretchY) < 1e-5 && Math.abs(x.rotation - y.rotation) < 1e-4 && a.distance === b.distance && a.units === b.units
}
