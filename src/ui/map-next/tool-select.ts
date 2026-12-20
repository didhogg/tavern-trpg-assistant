// T2 [选择] 的纯计算（设计 D03 T2 分支 0、D03-M3 第 4 条）：点中哪条要素、它有哪些可拖顶点、拖完怎么换回图层自己的坐标。
// 要素的几何在「图层自己的坐标」里（导入的可能是经纬度），显示和命中都在场景像素里；两边靠 toPx / fromPx 互转。
import type { Geometry, Position } from 'geojson'
import type { DrawItems } from '../../core/map/layer-draw'
import type { Pt } from '../../core/map/grid'
import { iconHitRadius, iconPxOf } from '../../core/map/point-icon'

export type Ref = number[]
export interface Vtx { ref: Ref; pt: Pt }
type Conv = (x: number, y: number) => [number, number]

const isPos = (n: unknown): n is Position => Array.isArray(n) && typeof n[0] === 'number'
const ringy = (g: Geometry): boolean => g.type === 'Polygon' || g.type === 'MultiPolygon'
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T

/** 把几何里每个坐标走一遍（回调给坐标引用与「是否环的收尾点」）。GeometryCollection 不支持。 */
function walk(g: Geometry, fn: (pos: Position, ref: Ref, closing: boolean) => void): void {
  if (g.type === 'GeometryCollection') return
  const rec = (node: unknown, ref: Ref, parentLen: number, idx: number): void => {
    if (isPos(node)) { fn(node, ref, ringy(g) && parentLen >= 4 && idx === parentLen - 1); return }
    if (Array.isArray(node)) node.forEach((c, i) => rec(c, [...ref, i], node.length, i))
  }
  rec(g.coordinates, [], 0, 0)
}

/** 可拖的顶点（场景像素）；面的闭合收尾点不单列。 */
export function vertexList(g: Geometry, toPx: Conv): Vtx[] {
  const out: Vtx[] = []
  walk(g, (pos, ref, closing) => { if (closing) return; const [x, y] = toPx(pos[0]!, pos[1]!); out.push({ ref, pt: { x, y } }) })
  return out
}

function setAt(root: unknown, ref: Ref, pos: Position): unknown {
  if (!ref.length) return pos
  let node = root as unknown[]
  for (let i = 0; i < ref.length - 1; i++) node = node[ref[i]!] as unknown[]
  node[ref[ref.length - 1]!] = pos
  return root
}
const at = (root: unknown, ref: Ref): unknown => ref.reduce<unknown>((n, i) => (n as unknown[])[i], root)

/** 把某个顶点换成新位置（图层自己的坐标）；面的起点顺手把收尾点也换了。 */
export function withVertex(g: Geometry, ref: Ref, native: Position): Geometry {
  if (g.type === 'GeometryCollection') return g
  const out = clone(g)
  const next = [...native]
  // 点的坐标本身就是顶点（路径为空）：setAt 不能原地改，要用它的返回值，否则点拖了等于没拖
  const coords = setAt(out.coordinates as unknown, ref, next)
  if (ringy(g) && ref.length && ref[ref.length - 1] === 0) {
    const ring = at(coords, ref.slice(0, -1)) as Position[]
    if (ring.length >= 4) ring[ring.length - 1] = [...native]
  }
  return { ...out, coordinates: coords } as Geometry
}

/** 整体平移：dx、dy 是场景像素；每个坐标 → 像素 → 平移 → 换回图层坐标。 */
export function shifted(g: Geometry, dx: number, dy: number, toPx: Conv, fromPx: Conv): Geometry {
  // 集合几何（几种形状拼在一条里）不出顶点手柄，只能整体移动：每个成员各自平移，结构一点不变
  if (g.type === 'GeometryCollection') return { ...g, geometries: g.geometries.map((m) => shifted(m, dx, dy, toPx, fromPx)) }
  const out = clone(g)
  const root = out.coordinates as unknown
  const edits: Array<[Ref, Position]> = []
  walk(g, (pos, ref) => { const [x, y] = toPx(pos[0]!, pos[1]!); const [nx, ny] = fromPx(x + dx, y + dy); edits.push([ref, [nx, ny, ...pos.slice(2)]]) })
  let res: unknown = root
  for (const [ref, pos] of edits) res = setAt(res, ref, pos)
  return { ...out, coordinates: res } as Geometry
}

/** 场景像素里的几何（画高亮用）：点 / 折线 / 面（环，含洞）。 */
export interface PxShape { kind: 'point' | 'line' | 'area'; parts: Pt[][] }
export function pxShape(g: Geometry, toPx: Conv): PxShape {
  const conv = (p: Position): Pt => { const [x, y] = toPx(p[0]!, p[1]!); return { x, y } }
  switch (g.type) {
    case 'Point': return { kind: 'point', parts: [[conv(g.coordinates)]] }
    case 'MultiPoint': return { kind: 'point', parts: g.coordinates.map((c) => [conv(c)]) }
    case 'LineString': return { kind: 'line', parts: [g.coordinates.map(conv)] }
    case 'MultiLineString': return { kind: 'line', parts: g.coordinates.map((l) => l.map(conv)) }
    case 'Polygon': return { kind: 'area', parts: g.coordinates.map((r) => r.map(conv)) }
    case 'MultiPolygon': return { kind: 'area', parts: g.coordinates.flatMap((p) => p.map((r) => r.map(conv))) }
    default: return { kind: 'point', parts: [] }
  }
}

const segDist = (p: Pt, a: [number, number], b: [number, number]): number => {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const l2 = dx * dx + dy * dy
  const t = l2 ? Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / l2)) : 0
  return Math.hypot(p.x - (a[0] + t * dx), p.y - (a[1] + t * dy))
}
const inRings = (p: Pt, rings: ReadonlyArray<ReadonlyArray<readonly [number, number]>>): boolean => {
  let inside = false // 奇偶规则：洞自然被排除
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i]!, [xj, yj] = r[j]!
    if ((yi > p.y) !== (yj > p.y) && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const areaOf = (r: ReadonlyArray<readonly [number, number]>): number => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j]![0] + r[i]![0]) * (r[j]![1] - r[i]![1]); return Math.abs(s / 2) }

/** 点中哪条要素：点标记 > 线 > 面（多个面取最小的）；scale = 屏幕像素 / 场景像素。 */
/** 只找点（可见的点；「点」落笔态判断「点下去是选中它，不是新建」用）。 */
export function hitMarker(items: Pick<DrawItems, 'markers'>, p: Pt, scale: number, touch = false): { key: string; x: number; y: number } | null {
  const rPoint = (touch ? 20 : 12) / (scale || 1)
  let best: { m: (typeof items.markers)[number]; d: number } | null = null
  // 自定义图标比圆点大（屏幕边长固定）：命中半径取图标半边 + 3px
  for (const m of items.markers) { const d = Math.hypot(m.x - p.x, m.y - p.y); const r = m.icon ? Math.max(rPoint, (iconHitRadius(iconPxOf(m.style, m.iconLevel)) + 3) / (scale || 1)) : rPoint; if (d <= r && (!best || d < best.d)) best = { m, d } }
  return best ? { key: best.m.key, x: best.m.x, y: best.m.y } : null
}


/**
 * 一个位置上命中的全部要素，按档位和先后排好（设计 §9.5 / D22 第 2 条）：点（离得近的在前）> 线（离得近的在前）> 面（小的在前，嵌套的区块先选里面的）。
 * 叠选卡只在「点」这一档里有 ≥ 2 个、或「线」这一档里有 ≥ 2 条（路口）时弹；面本来就是层层嵌套，不弹，靠 Alt 点击选下一层。
 */
export interface HitStack { markers: string[]; lines: string[]; regions: string[] }
export function hitStack(items: Pick<DrawItems, 'regions' | 'streets' | 'markers'>, p: Pt, scale: number, touch = false): HitStack {
  const k = scale || 1
  const rPoint = (touch ? 20 : 12) / k, rLine = (touch ? 14 : 8) / k
  const markers = items.markers.flatMap((m) => { const d = Math.hypot(m.x - p.x, m.y - p.y); const r = m.icon ? Math.max(rPoint, (iconHitRadius(iconPxOf(m.style, m.iconLevel)) + 3) / k) : rPoint; return d <= r ? [{ key: m.key, d }] : [] }).sort((a, b) => a.d - b.d).map((x) => x.key)
  const lineBest = new Map<string, number>()
  for (const s of items.streets) for (let i = 1; i < s.points.length; i++) { const d = segDist(p, s.points[i - 1]!, s.points[i]!); if (d <= rLine && d < (lineBest.get(s.key) ?? Infinity)) lineBest.set(s.key, d) }
  const lines = [...lineBest].sort((a, b) => a[1] - b[1]).map(([key]) => key)
  const regions: Array<{ key: string; a: number }> = []
  for (const r of items.regions) {
    const rings = r.geometry.type === 'Polygon' ? r.geometry.coordinates : r.geometry.coordinates.flat()
    if (!inRings(p, rings as Array<Array<[number, number]>>)) continue
    regions.push({ key: r.key, a: Math.min(...r.polygons.map((o) => areaOf(o)).filter((x) => x > 0), Infinity) })
  }
  regions.sort((a, b) => a.a - b.a)
  return { markers, lines, regions: regions.map((r) => r.key) }
}
/** 要弹叠选卡的那一档：这个位置有点就只看点（≥ 2 个才弹，点永远压过线和面）；没有点才看线（≥ 2 条才弹）；不用弹 = null。 */
export const overlapTier = (h: HitStack): string[] | null => (h.markers.length ? (h.markers.length >= 2 ? h.markers : null) : h.lines.length >= 2 ? h.lines : null)

export function hitFeature(items: Pick<DrawItems, 'regions' | 'streets' | 'markers'>, p: Pt, scale: number, touch = false): string | null {
  const k = scale || 1
  const rLine = (touch ? 14 : 8) / k
  let best: { key: string; d: number } | null = null
  const mk = hitMarker(items, p, scale, touch)
  if (mk) return mk.key
  for (const s of items.streets) for (let i = 1; i < s.points.length; i++) { const d = segDist(p, s.points[i - 1]!, s.points[i]!); if (d <= rLine && (!best || d < best.d)) best = { key: s.key, d } }
  if (best) return best.key
  let small: { key: string; a: number } | null = null
  for (const r of items.regions) {
    const rings = r.geometry.type === 'Polygon' ? r.geometry.coordinates : r.geometry.coordinates.flat()
    if (!inRings(p, rings as Array<Array<[number, number]>>)) continue
    const a = Math.min(...r.polygons.map((o) => areaOf(o)).filter((x) => x > 0), Infinity)
    if (!small || a < small.a) small = { key: r.key, a }
  }
  return small?.key ?? null
}

/** 离某点最近的可拖顶点（屏幕半径内）。 */
export function nearestVertex(vs: readonly Vtx[], p: Pt, scale: number, touch = false): Vtx | null {
  const r = (touch ? 18 : 12) / (scale || 1)
  let best: { v: Vtx; d: number } | null = null
  for (const v of vs) { const d = Math.hypot(v.pt.x - p.x, v.pt.y - p.y); if (d <= r && (!best || d < best.d)) best = { v, d } }
  return best?.v ?? null
}

// ───────── 加点 / 删点（5D 步骤2，设计 §8.3）：全部按「图层自己的坐标」里的引用（ref）改，没动的顶点一个数字都不碰（高度 Z、第 4 位等额外维度原样在） ─────────
/** 一串坐标（线 / 环）和它在几何里的路径；rings 才有首尾重合的收尾点。 */
interface Run { path: Ref; pos: Position[]; ring: boolean }
function runsOf(g: Geometry): Run[] {
  if (g.type === 'GeometryCollection' || g.type === 'Point' || g.type === 'MultiPoint') return []
  const out: Run[] = []
  const rec = (node: unknown, path: Ref): void => {
    if (!Array.isArray(node)) return
    if (node.length && isPos(node[0])) { out.push({ path, pos: node as Position[], ring: ringy(g) }); return }
    node.forEach((c, i) => rec(c, [...path, i]))
  }
  rec(g.coordinates, [])
  return out
}
/** 边的中点手柄（场景像素）：ref = 这条边起点的引用，新顶点插在它后面。点没有边；面的最后一条边（回到起点）也有。 */
export interface Mid { ref: Ref; pt: Pt }
export function midList(g: Geometry, toPx: Conv): Mid[] {
  const out: Mid[] = []
  for (const r of runsOf(g)) for (let i = 0; i + 1 < r.pos.length; i++) {
    const a = toPx(r.pos[i]![0]!, r.pos[i]![1]!), b = toPx(r.pos[i + 1]![0]!, r.pos[i + 1]![1]!)
    out.push({ ref: [...r.path, i], pt: { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 } })
  }
  return out
}
/** 离某点最近的边中点（屏幕半径内）。 */
export function nearestMid(ms: readonly Mid[], p: Pt, scale: number, touch = false): Mid | null {
  const r = (touch ? 18 : 10) / (scale || 1)
  let best: { m: Mid; d: number } | null = null
  for (const m of ms) { const d = Math.hypot(m.pt.x - p.x, m.pt.y - p.y); if (d <= r && (!best || d < best.d)) best = { m, d } }
  return best?.m ?? null
}
/** 在 ref 这个顶点后面插一个新顶点（native = 图层自己的坐标，只有 x y）；交回新几何和新顶点的引用。 */
export function withInserted(g: Geometry, edgeStart: Ref, native: Position): { geometry: Geometry; ref: Ref } {
  if (g.type === 'GeometryCollection' || !edgeStart.length) return { geometry: g, ref: edgeStart }
  const out = clone(g)
  const parent = at(out.coordinates as unknown, edgeStart.slice(0, -1)) as Position[]
  const i = edgeStart[edgeStart.length - 1]! + 1
  parent.splice(i, 0, [...native])
  return { geometry: out, ref: [...edgeStart.slice(0, -1), i] }
}
/**
 * 删一个顶点。线至少留 2 个点，面（每个环，含洞）至少留 3 个点；点本身不能删顶点；多点（成员）至少留 1 个。
 * 删面的起点时，收尾点跟着换成新的起点，环仍然闭合。不够下限 = 交回原因（界面写灰字），不改。
 */
export function withoutVertex(g: Geometry, ref: Ref): { geometry: Geometry } | { refused: string } {
  if (g.type === 'GeometryCollection') return { refused: '这个形状比较复杂，只能整体移动' }
  if (g.type === 'Point') return { refused: '点没有顶点可删，要删整个点请用「删除」' }
  const out = clone(g)
  if (g.type === 'MultiPoint') {
    const list = out.coordinates as Position[]
    if (list.length < 2) return { refused: '多点至少要留 1 个，要删整个请用「删除」' }
    list.splice(ref[0]!, 1)
    return { geometry: out }
  }
  const arr = at(out.coordinates as unknown, ref.slice(0, -1)) as Position[]
  const k = ref[ref.length - 1]!
  if (ringy(g)) {
    if (arr.length <= 4) return { refused: '面至少要 3 个点，不能再删了' }
    arr.splice(k, 1)
    if (k === 0) arr[arr.length - 1] = [...arr[0]!]
  } else {
    if (arr.length <= 2) return { refused: '线至少要 2 个点，不能再删了' }
    arr.splice(k, 1)
  }
  return { geometry: out }
}
