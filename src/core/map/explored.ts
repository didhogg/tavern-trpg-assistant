// 探索记忆的纯数据和几何（6C-3 §2、§5）：一层一张单通道字节（255 = 探过），最长边 ≤ 2048，盖满整张图。
//   栅格化自己扫线（不靠浏览器画布，单测能逐字节对）；记什么照 Atlas exploredShapes.ts；手动笔画的几何照 exploredEdits.ts。
import type { ExploredShapes } from './vendor/atlas-lighting/app/vision/exploredShapes'
import { packCoverage, unpackCoverage, strokePolygons, editPolygons, type ExploredEdit } from './vendor/atlas-lighting/app/lighting/exploredEdits'

export const MAX_TEXELS = 2048
type Polygon = ReadonlyArray<{ x: number; y: number }>
export interface Memory { width: number; height: number; scale: number; bytes: Uint8Array }
export interface Rect { x: number; y: number; w: number; h: number }
/** 一步手动改动：只记受影响那块前后的字节（压过的）。 */
export interface MemoryDiff { rect: Rect; before: Uint8Array; after: Uint8Array }

/** 这么大的图，记忆是几乘几（只算大小，不占内存）。 */
export function memorySize(bounds: { width: number; height: number }): { width: number; height: number; scale: number } {
  const scale = Math.min(1, MAX_TEXELS / Math.max(bounds.width, bounds.height, 1))
  return { width: Math.max(1, Math.ceil(bounds.width * scale)), height: Math.max(1, Math.ceil(bounds.height * scale)), scale }
}
export function memoryOf(bounds: { width: number; height: number }): Memory {
  const size = memorySize(bounds)
  return { ...size, bytes: new Uint8Array(size.width * size.height) }
}
/** 这一点（画布坐标）探过没有。 */
export function isExploredAt(m: Memory, x: number, y: number): boolean {
  const tx = Math.floor(x * m.scale), ty = Math.floor(y * m.scale)
  return tx >= 0 && ty >= 0 && tx < m.width && ty < m.height && m.bytes[ty * m.width + tx]! >= 128
}

const BLOCK = 32
/** 粗格子：每 32×32 一块，里面有没有探过的。给“这一框有没有可能探到过”用。 */
export function blocksOf(m: Memory): (x0: number, y0: number, x1: number, y1: number) => boolean {
  const w = Math.ceil(m.width / BLOCK), h = Math.ceil(m.height / BLOCK), has = new Uint8Array(w * h)
  for (let by = 0; by < h; by++) for (let bx = 0; bx < w; bx++) {
    const x0 = bx * BLOCK, x1 = Math.min(m.width, x0 + BLOCK), y1 = Math.min(m.height, (by + 1) * BLOCK)
    found: for (let y = by * BLOCK; y < y1; y++) for (let i = y * m.width + x0, end = y * m.width + x1; i < end; i++) if (m.bytes[i]! >= 128) { has[by * w + bx] = 1; break found }
  }
  const block = (v: number, max: number): number => Math.min(max - 1, Math.max(0, Math.floor((v * m.scale) / BLOCK)))
  return (x0, y0, x1, y1) => {
    if (x1 < 0 || y1 < 0 || x0 * m.scale >= m.width || y0 * m.scale >= m.height) return false
    for (let y = block(y0, h); y <= block(y1, h); y++) for (let x = block(x0, w); x <= block(x1, w); x++) if (has[y * w + x]) return true
    return false
  }
}

/** 只填这一块（记忆图里的一个方框），数组也只有这么大。 */
interface Patch extends Rect { bytes: Uint8Array }
const wholeOf = (m: Memory): Patch => ({ x: 0, y: 0, w: m.width, h: m.height, bytes: m.bytes })
/** 反复用的几张小图：走一步要填十几次，每次都新开几 MB 会让浏览器停下来收垃圾。 */
const spare: Uint8Array[] = []
const borrow = (r: Rect): Patch => { const n = r.w * r.h, i = spare.findIndex((b) => b.length >= n), got = i >= 0 ? spare.splice(i, 1)[0]!.fill(0, 0, n) : new Uint8Array(n); return { ...r, bytes: got } }
const giveBack = (...list: Array<Patch | null>): void => { for (const p of list) if (p && spare.length < 4) spare.push(p.bytes) }

let starts = new Int32Array(0), crossings = new Float64Array(0)
/**
 * 把一个多边形里的格子（按格子中心，奇偶规则）填成 value。
 * 每条边只碰它自己经过的那几行：视野有几千个角，每一行都把所有边问一遍最费时间。
 */
function fill(out: Patch, m: Memory, polygon: Polygon, value: number): void {
  if (polygon.length < 3) return
  let top = Infinity, bottom = -Infinity, west = Infinity, east = -Infinity
  for (const p of polygon) { if (p.y < top) top = p.y; if (p.y > bottom) bottom = p.y; if (p.x < west) west = p.x; if (p.x > east) east = p.x }
  if (west * m.scale > out.x + out.w || east * m.scale < out.x) return
  const from = Math.max(out.y, Math.floor(top * m.scale)), to = Math.min(out.y + out.h - 1, Math.ceil(bottom * m.scale)), rows = to - from + 1
  if (rows <= 0) return
  if (starts.length < rows + 2) starts = new Int32Array(rows + 256)
  starts.fill(0, 0, rows + 2)
  const n = polygon.length, yOf = (row: number): number => (row + 0.5) / m.scale
  // 这条边穿过哪几行（多看一行，再照同一个条件判断，免得差在小数上）
  const first = (a: number, b: number): number => Math.max(from, Math.floor(Math.min(a, b) * m.scale - 0.5) - 1), last = (a: number, b: number): number => Math.min(to, Math.ceil(Math.max(a, b) * m.scale - 0.5) + 1)
  let total = 0
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const a = polygon[i]!, b = polygon[j]!
    if (a.y === b.y) continue
    for (let row = first(a.y, b.y), end = last(a.y, b.y); row <= end; row++) { const y = yOf(row); if (a.y > y !== b.y > y) { starts[row - from + 2]!++; total++ } }
  }
  if (!total) return
  for (let k = 2; k <= rows + 1; k++) starts[k] = starts[k]! + starts[k - 1]!
  if (crossings.length < total) crossings = new Float64Array(total + 1024)
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const a = polygon[i]!, b = polygon[j]!
    if (a.y === b.y) continue
    for (let row = first(a.y, b.y), end = last(a.y, b.y); row <= end; row++) { const y = yOf(row); if (a.y > y !== b.y > y) crossings[starts[row - from + 1]!++] = a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y) }
  }
  for (let r = 0; r < rows; r++) {
    const lo = starts[r]!, hi = starts[r + 1]!
    if (hi - lo < 2) continue
    if (hi - lo === 2) { if (crossings[lo]! > crossings[lo + 1]!) { const t = crossings[lo]!; crossings[lo] = crossings[lo + 1]!; crossings[lo + 1] = t } } else crossings.subarray(lo, hi).sort()
    const base = (r + from - out.y) * out.w - out.x
    for (let k = lo; k + 1 < hi; k += 2) {
      const left = Math.max(out.x, Math.ceil(crossings[k]! * m.scale - 0.5)), right = Math.min(out.x + out.w, Math.floor(crossings[k + 1]! * m.scale - 0.5) + 1)
      if (right > left) out.bytes.fill(value, base + left, base + right)
    }
  }
}
const union = (r: Rect, m: Memory, polygons: readonly Polygon[]): Patch => { const out = borrow(r); for (const p of polygons) fill(out, m, p, 1); return out }
/** 这些多边形一共占记忆图的哪一块。 */
function boxOf(m: Memory, polygons: readonly Polygon[]): Rect | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const polygon of polygons) for (const p of polygon) { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y }
  const x = Math.max(0, Math.floor(x0 * m.scale) - 1), y = Math.max(0, Math.floor(y0 * m.scale) - 1)
  const w = Math.min(m.width, Math.ceil(x1 * m.scale) + 1) - x, h = Math.min(m.height, Math.ceil(y1 * m.scale) + 1) - y
  return w > 0 && h > 0 ? { x, y, w, h } : null
}

/**
 * 把这次看见的记进去；返回有没有多记到东西。
 * 只碰视线够得着的那一块；那一块里再先看还有没有没探过的，没有就到此为止（重走老路不用再填几十盏灯）。
 */
export function remember(m: Memory, shapes: ExploredShapes): boolean {
  const reach = shapes.clip ? boxOf(m, shapes.clip) : shapes.ambient ? { x: 0, y: 0, w: m.width, h: m.height } : boxOf(m, shapes.polygons)
  if (!reach) return false
  const clip = shapes.clip ? union(reach, m, shapes.clip) : null
  // 视线里还没探过的格子落在哪一块
  let x0 = reach.w, y0 = -1, x1 = -1, y1 = -1
  for (let y = 0; y < reach.h; y++) {
    const at = y * reach.w, mine = (reach.y + y) * m.width + reach.x
    let a = 0, b = reach.w - 1
    while (a < reach.w && (m.bytes[mine + a] === 255 || (clip && !clip.bytes[at + a]))) a++
    if (a === reach.w) continue
    while (m.bytes[mine + b] === 255 || (clip && !clip.bytes[at + b])) b--
    if (a < x0) x0 = a
    if (b > x1) x1 = b
    if (y0 < 0) y0 = y
    y1 = y
  }
  if (y0 < 0) { giveBack(clip); return false }
  const box: Rect = { x: reach.x + x0, y: reach.y + y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, seen = borrow(box)
  if (shapes.ambient) {
    if (shapes.ambient.base) seen.bytes.fill(1, 0, box.w * box.h)
    for (const z of shapes.ambient.zones) fill(seen, m, z.polygon, z.lit ? 1 : 0)
  }
  for (const p of shapes.polygons) fill(seen, m, p, 1)
  const dark = shapes.except ? union(box, m, shapes.except.areas) : null, unless = shapes.except ? union(box, m, shapes.except.unless) : null
  let grew = false
  for (let y = 0; y < box.h; y++) {
    const at = y * box.w, mine = (box.y + y) * m.width + box.x, cut = (y0 + y) * reach.w + x0
    for (let x = 0; x < box.w; x++) {
      if (!seen.bytes[at + x] || m.bytes[mine + x] === 255 || (clip && !clip.bytes[cut + x]) || (dark?.bytes[at + x] && !unless!.bytes[at + x])) continue
      m.bytes[mine + x] = 255; grew = true
    }
  }
  giveBack(clip, seen, dark, unless)
  return grew
}

function cut(bytes: Uint8Array, width: number, r: Rect): Uint8Array {
  const out = new Uint8Array(r.w * r.h)
  for (let y = 0; y < r.h; y++) out.set(bytes.subarray((r.y + y) * width + r.x, (r.y + y) * width + r.x + r.w), y * r.w)
  return out
}
function paste(m: Memory, r: Rect, piece: Uint8Array): void {
  for (let y = 0; y < r.h; y++) m.bytes.set(piece.subarray(y * r.w, (y + 1) * r.w), (r.y + y) * m.width + r.x)
}
/** 从 before 变成现在：改到的那一块，没改到 = null。 */
export function diffOf(m: Memory, before: Uint8Array): MemoryDiff | null {
  let left = m.width, top = m.height, right = -1, bottom = -1
  for (let i = 0; i < before.length; i++) {
    if (before[i] === m.bytes[i]) continue
    const x = i % m.width, y = (i - x) / m.width
    if (x < left) left = x
    if (x > right) right = x
    if (y < top) top = y
    if (y > bottom) bottom = y
  }
  if (right < 0) return null
  const rect = { x: left, y: top, w: right - left + 1, h: bottom - top + 1 }
  return { rect, before: packCoverage(cut(before, m.width, rect)), after: packCoverage(cut(m.bytes, m.width, rect)) }
}
/** 多探到的那一块：255 = 新探到的，别的格子不管。 */
export interface Growth { rect: Rect; bytes: Uint8Array }
export function growthOf(m: Memory, before: Uint8Array): Growth | null {
  let left = m.width, top = -1, right = -1, bottom = -1
  for (let y = 0; y < m.height; y++) {
    const at = y * m.width
    let a = 0, b = m.width - 1
    while (a < m.width && before[at + a] === m.bytes[at + a]) a++
    if (a === m.width) continue
    while (before[at + b] === m.bytes[at + b]) b--
    if (a < left) left = a
    if (b > right) right = b
    if (top < 0) top = y
    bottom = y
  }
  if (right < 0) return null
  const rect = { x: left, y: top, w: right - left + 1, h: bottom - top + 1 }
  return { rect, bytes: cut(m.bytes, m.width, rect) }
}
/** 并进去：只会多，不会少。交回有没有真的多出来。 */
export function mergeGrowth(m: Memory, g: Growth): boolean {
  let grew = false
  for (let y = 0; y < g.rect.h; y++) for (let x = 0, from = y * g.rect.w, to = (g.rect.y + y) * m.width + g.rect.x; x < g.rect.w; x++) if (g.bytes[from + x] === 255 && m.bytes[to + x] !== 255) { m.bytes[to + x] = 255; grew = true }
  return grew
}
/** 画成一张画布：白色，透明度 = 记忆。引擎读红通道（预乘后就是透明度），2D 兜底直接当蒙版。 */
export function paintMemory(canvas: HTMLCanvasElement | OffscreenCanvas, m: Memory): void {
  if (canvas.width !== m.width || canvas.height !== m.height) { canvas.width = m.width; canvas.height = m.height }
  const g = canvas.getContext('2d') as CanvasRenderingContext2D, image = g.createImageData(m.width, m.height), dots = new Uint32Array(image.data.buffer)
  for (let i = 0; i < m.bytes.length; i++) dots[i] = (m.bytes[i]! << 24) | 0xffffff // 一次写一整个像素（低位在前：红绿蓝 255、透明度 = 记忆）
  g.putImageData(image, 0, 0)
}
/** 撤销（undone）/ 重做一步。 */
export function applyDiff(m: Memory, d: MemoryDiff, undone: boolean): void {
  paste(m, d.rect, unpackCoverage(undone ? d.before : d.after, d.rect.w * d.rect.h))
}
/** 手动揭开 / 遮盖 / 全部。 */
export function edit(m: Memory, what: ExploredEdit, bounds: { width: number; height: number }): MemoryDiff | null {
  const before = m.bytes.slice(), value = what.mode === 'reveal' ? 255 : 0
  if (what.area === 'everything') m.bytes.fill(value)
  else for (const p of editPolygons(what, bounds)) fill(wholeOf(m), m, p, value)
  return diffOf(m, before)
}
/** 按格：这些格子多边形揭开 / 遮盖。 */
export function editCells(m: Memory, cells: readonly Polygon[], mode: ExploredEdit['mode']): MemoryDiff | null {
  const before = m.bytes.slice()
  for (const p of cells) fill(wholeOf(m), m, p, mode === 'reveal' ? 255 : 0)
  return diffOf(m, before)
}
export { strokePolygons }

/** 沿走过的折线取点，间隔不超过 step（含每个拐点，不含起点）。 */
export function alongPath(points: ReadonlyArray<{ x: number; y: number }>, step: number): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = []
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, step)))
    for (let k = 1; k <= n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n })
  }
  return out
}

type Scene = Record<string, unknown>
const FLAGS = 'trpg-assistant'
type LevelRow = Scene & { _id?: string; flags?: Record<string, Scene | undefined> }
/** 整张图写回时，探索图的引用一律留现在存档里最新的：别的写入先拿旧样子去洗、洗完才写，中间刚存好的那份不能被旧的盖掉。 */
export function keepExplored(now: unknown, next: Scene): Scene {
  const old = new Map((((now as Scene | null)?.scenes ?? []) as Scene[]).map((s) => [s._id, s]))
  if (!Array.isArray(next.scenes) || !old.size) return next
  let hit = false
  const scenes = (next.scenes as Scene[]).map((s) => {
    const was = old.get(s._id)
    if (!was || was === s || !Array.isArray(s.levels)) return s
    const refs = new Map(((was.levels ?? []) as LevelRow[]).flatMap((l) => { const ref = l.flags?.[FLAGS]?.explored; return ref ? [[l._id, ref] as const] : [] }))
    if (!refs.size || !(s.levels as LevelRow[]).some((l) => refs.has(l._id) && l.flags?.[FLAGS]?.explored !== refs.get(l._id))) return s
    hit = true
    return { ...s, levels: (s.levels as LevelRow[]).map((l) => (refs.has(l._id) ? { ...l, flags: { ...l.flags, [FLAGS]: { ...l.flags?.[FLAGS], explored: refs.get(l._id) } } } : l)) }
  })
  return hit ? { ...next, scenes } : next
}
/** 离开本战役（存进地图库、从别的战役复制）时不带探索记录、门最后看见时的样子和范围模板：那是这场游戏里产生的，不是地图本身。 */
export function withoutPlayState<T extends Scene>(scene: T): T {
  const strip = (rows: unknown, key: string): unknown => (!Array.isArray(rows) ? rows : (rows as Array<Scene & { flags?: Record<string, Scene | undefined> }>).map((l) => {
    const mine = l.flags?.[FLAGS]
    if (!mine || !(key in mine)) return l
    const { [key]: _gone, ...rest } = mine
    return { ...l, flags: { ...l.flags, [FLAGS]: rest } }
  }))
  const regions = Array.isArray(scene.regions)
    ? (scene.regions as unknown[]).filter((r) => !(r && typeof r === 'object' && !Array.isArray(r) && ((r as Scene).flags as Record<string, Scene | undefined> | undefined)?.[FLAGS]?.template === true))
    : undefined
  return {
    ...scene,
    ...(scene.levels ? { levels: strip(scene.levels, 'explored') } : {}),
    ...(scene.walls ? { walls: strip(scene.walls, 'seenAs') } : {}),
    ...(regions ? { regions } : {}),
  }
}
