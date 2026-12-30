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

export function memoryOf(bounds: { width: number; height: number }): Memory {
  const scale = Math.min(1, MAX_TEXELS / Math.max(bounds.width, bounds.height, 1))
  const width = Math.max(1, Math.ceil(bounds.width * scale)), height = Math.max(1, Math.ceil(bounds.height * scale))
  return { width, height, scale, bytes: new Uint8Array(width * height) }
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
  for (let y = 0; y < m.height; y++) for (let x = 0, i = y * m.width, row = Math.floor(y / BLOCK) * w; x < m.width; x++, i++) if (m.bytes[i]! >= 128) has[row + Math.floor(x / BLOCK)] = 1
  const block = (v: number, max: number): number => Math.min(max - 1, Math.max(0, Math.floor((v * m.scale) / BLOCK)))
  return (x0, y0, x1, y1) => {
    if (x1 < 0 || y1 < 0 || x0 * m.scale >= m.width || y0 * m.scale >= m.height) return false
    for (let y = block(y0, h); y <= block(y1, h); y++) for (let x = block(x0, w); x <= block(x1, w); x++) if (has[y * w + x]) return true
    return false
  }
}

/** 把一个多边形里的格子（按格子中心，奇偶规则）填成 value。 */
function fill(out: Uint8Array, m: Memory, polygon: Polygon, value: number): void {
  if (polygon.length < 3) return
  let top = Infinity, bottom = -Infinity
  for (const p of polygon) { if (p.y < top) top = p.y; if (p.y > bottom) bottom = p.y }
  const from = Math.max(0, Math.floor(top * m.scale)), to = Math.min(m.height - 1, Math.ceil(bottom * m.scale))
  for (let row = from; row <= to; row++) {
    const y = (row + 0.5) / m.scale, xs: number[] = []
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[i]!, b = polygon[j]!
      if (a.y > y !== b.y > y) xs.push(a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y))
    }
    xs.sort((a, b) => a - b)
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const left = Math.max(0, Math.ceil(xs[k]! * m.scale - 0.5)), right = Math.min(m.width, Math.floor(xs[k + 1]! * m.scale - 0.5) + 1)
      if (right > left) out.fill(value, row * m.width + left, row * m.width + right)
    }
  }
}
const union = (m: Memory, polygons: readonly Polygon[]): Uint8Array => { const out = new Uint8Array(m.bytes.length); for (const p of polygons) fill(out, m, p, 1); return out }

/** 把这次看见的记进去；返回有没有多记到东西。 */
export function remember(m: Memory, shapes: ExploredShapes): boolean {
  const seen = new Uint8Array(m.bytes.length)
  if (shapes.ambient) {
    if (shapes.ambient.base) seen.fill(1)
    for (const z of shapes.ambient.zones) fill(seen, m, z.polygon, z.lit ? 1 : 0)
  }
  for (const p of shapes.polygons) fill(seen, m, p, 1)
  const clip = shapes.clip ? union(m, shapes.clip) : null
  const dark = shapes.except ? union(m, shapes.except.areas) : null, unless = shapes.except ? union(m, shapes.except.unless) : null
  let grew = false
  for (let i = 0; i < seen.length; i++) {
    if (!seen[i] || (clip && !clip[i]) || (dark?.[i] && !unless![i]) || m.bytes[i] === 255) continue
    m.bytes[i] = 255; grew = true
  }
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
/** 撤销（undone）/ 重做一步。 */
export function applyDiff(m: Memory, d: MemoryDiff, undone: boolean): void {
  paste(m, d.rect, unpackCoverage(undone ? d.before : d.after, d.rect.w * d.rect.h))
}
/** 手动揭开 / 遮盖 / 全部。 */
export function edit(m: Memory, what: ExploredEdit, bounds: { width: number; height: number }): MemoryDiff | null {
  const before = m.bytes.slice(), value = what.mode === 'reveal' ? 255 : 0
  if (what.area === 'everything') m.bytes.fill(value)
  else for (const p of editPolygons(what, bounds)) fill(m.bytes, m, p, value)
  return diffOf(m, before)
}
/** 按格：这些格子多边形揭开 / 遮盖。 */
export function editCells(m: Memory, cells: readonly Polygon[], mode: ExploredEdit['mode']): MemoryDiff | null {
  const before = m.bytes.slice()
  for (const p of cells) fill(m.bytes, m, p, mode === 'reveal' ? 255 : 0)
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
/** 离开本战役（存进地图库、从别的战役复制）时不带探索记录和门最后看见时的样子：那是这场游戏走出来的，不是地图本身。 */
export function withoutExplored<T extends Scene>(scene: T): T {
  const strip = (rows: unknown, key: string): unknown => (!Array.isArray(rows) ? rows : (rows as Array<Scene & { flags?: Record<string, Scene | undefined> }>).map((l) => {
    const mine = l.flags?.[FLAGS]
    if (!mine || !(key in mine)) return l
    const { [key]: _gone, ...rest } = mine
    return { ...l, flags: { ...l.flags, [FLAGS]: rest } }
  }))
  return { ...scene, ...(scene.levels ? { levels: strip(scene.levels, 'explored') } : {}), ...(scene.walls ? { walls: strip(scene.walls, 'seenAs') } : {}) }
}
