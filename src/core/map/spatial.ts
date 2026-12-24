// 基础空间查询（P8-1 架构 §3 第 10 条）：直接拿要素原样的 GeoJSON 几何算（平面坐标：场景像素 / 数据自己的坐标，不换投影），
//   用 JSTS（JTS 拓扑套件的 JavaScript 版，平面几何的成熟实现）判断点在面内、面包面、边界相接和距离——
//   多边形的内环（洞）、多面、几何集合里的面都照原含义算：湖心的点不在环湖的城区里，面积扣掉洞。
//   用途：位置链（所在范围）、附近、所属区域、道路最近点、落点。
import GeoJSONReader from 'jsts/org/locationtech/jts/io/GeoJSONReader.js'
import GeometryFactory from 'jsts/org/locationtech/jts/geom/GeometryFactory.js'
import DistanceOp from 'jsts/org/locationtech/jts/operation/distance/DistanceOp.js'
import RelateOp from 'jsts/org/locationtech/jts/operation/relate/RelateOp.js'
import IndexedPointInAreaLocator from 'jsts/org/locationtech/jts/algorithm/locate/IndexedPointInAreaLocator.js'
import InteriorPointArea from 'jsts/org/locationtech/jts/algorithm/InteriorPointArea.js'
import Coordinate from 'jsts/org/locationtech/jts/geom/Coordinate.js'
import Location from 'jsts/org/locationtech/jts/geom/Location.js'
import type { Geometry, MultiPolygon, Polygon, Position } from 'geojson'

/** JSTS 几何上用到的几个方法（几何自带的）；谓词和距离走 RelateOp / DistanceOp，不引整包。 */
interface JGeom {
  getArea(): number
  getBoundary(): JGeom
  isEmpty(): boolean
  getEnvelopeInternal(): { covers(...a: unknown[]): boolean; getMinX(): number; getMinY(): number; getMaxX(): number; getMaxY(): number }
}
const reader = new GeoJSONReader(new GeometryFactory())
const read = (g: Geometry): JGeom => reader.read(g) as unknown as JGeom
/** 同一份几何只交给 JSTS 读一次（要素几何是冻结的原对象）。 */
const parsed = new WeakMap<object, JGeom>()
const readCached = (key: object, g: Geometry): JGeom => { let j = parsed.get(key); if (!j) { j = read(g); parsed.set(key, j) } return j }
/** 两个形状的关系；作者的面自己压着自己、JSTS 算不了的 = null，这一对当没关系，别的照算。 */
const im = (a: JGeom, b: JGeom): { isCovers(): boolean; matches(p: string): boolean } | null => { try { return RelateOp.relate(a, b) } catch { return null } }
/** a 盖住 b（b 没有一点在 a 外面；边界上算盖住）。 */
const covers = (a: JGeom, b: JGeom): boolean => im(a, b)?.isCovers() ?? false
const distance = (a: JGeom, b: JGeom): number => DistanceOp.distance(a, b) as number
const pointOf = (x: number, y: number): JGeom => read({ type: 'Point', coordinates: [x, y] })

// ───────── 线（道路）：离一个点多远、最近的那一点 ─────────
export interface LineIndex { lines: Array<{ g: JGeom; env: ReturnType<JGeom['getEnvelopeInternal']> } | null> }
/** 位置 index = 交进来的第几条；两点以下的不是线，占位不参与。 */
export function lineIndex(lines: ReadonlyArray<{ points: ReadonlyArray<readonly [number, number]> }>): LineIndex {
  return { lines: lines.map((l) => { if (l.points.length < 2) return null; const g = readCached(l.points, { type: 'LineString', coordinates: l.points as unknown as Position[] }); return { g, env: g.getEnvelopeInternal() } }) }
}
/** 半径内的线，各带自己离得最近的那一点，近的在前（一样近按交进来的次序）。 */
export function linesNear(ix: LineIndex, x: number, y: number, radius: number): Array<{ index: number; x: number; y: number; distance: number }> {
  if (!(radius > 0)) return []
  const p = pointOf(x, y), out: Array<{ index: number; x: number; y: number; distance: number }> = []
  ix.lines.forEach((l, index) => {
    // 先用外框筛：外框都够不着的不用细算
    if (!l || Math.hypot(Math.max(l.env.getMinX() - x, 0, x - l.env.getMaxX()), Math.max(l.env.getMinY() - y, 0, y - l.env.getMaxY())) > radius) return
    const [c] = DistanceOp.nearestPoints(l.g, p) as Array<{ x: number; y: number }>, distance = c ? Math.hypot(c.x - x, c.y - y) : Infinity
    if (distance <= radius) out.push({ index, x: c!.x, y: c!.y, distance })
  })
  return out.sort((a, b) => a.distance - b.distance)
}

/** 一个面要素：key = 要素键；parent = 数据里写明的上级（要素键）。 */
export interface AreaInput { key: string; name: string; parent?: string; geometry: Geometry | null }
export interface Area { key: string; name: string; parent?: string; geometry: Polygon | MultiPolygon }

/** 要素几何里的面（多边形、多面、几何集合里的面）合成一个面；没有面 = null。点和线不是面。 */
export function areaGeometry(g: Geometry | null): Polygon | MultiPolygon | null {
  if (!g) return null
  if (g.type === 'Polygon') return g.coordinates.length && g.coordinates[0]!.length >= 4 ? g : null
  if (g.type === 'MultiPolygon') { const ps = g.coordinates.filter((p) => p.length && p[0]!.length >= 4); return ps.length ? { type: 'MultiPolygon', coordinates: ps } : null }
  if (g.type === 'GeometryCollection') {
    const ps = g.geometries.map(areaGeometry).filter((x): x is Polygon | MultiPolygon => !!x).flatMap((x) => (x.type === 'Polygon' ? [x.coordinates] : x.coordinates))
    return ps.length ? (ps.length === 1 ? { type: 'Polygon', coordinates: ps[0]! } : { type: 'MultiPolygon', coordinates: ps }) : null
  }
  return null
}
/** 坐标换算（例如数据坐标 → 场景像素）：面的每个环、每个点都换，洞和多面保留。 */
export function mapArea(g: Polygon | MultiPolygon, fn: (p: Position) => Position): Polygon | MultiPolygon {
  return g.type === 'Polygon' ? { type: 'Polygon', coordinates: g.coordinates.map((r) => r.map(fn)) } : { type: 'MultiPolygon', coordinates: g.coordinates.map((p) => p.map((r) => r.map(fn))) }
}

interface Shape { a: Area; g: JGeom; area: number; env: ReturnType<JGeom['getEnvelopeInternal']>; /** 点在不在面里：第一次问时建好边的索引，以后不用从头比整圈边界。 */ at?: { locate(c: unknown): number } }
/** 点在面里（边界上算，洞里不算）。 */
function holds(s: Shape, x: number, y: number): boolean {
  s.at ??= new IndexedPointInAreaLocator(s.g) as unknown as { locate(c: unknown): number }
  return s.at.locate(new Coordinate(x, y)) !== Location.EXTERIOR
}
export interface AreaIndex {
  areas: Area[]
  shapes: Map<string, Shape>
  /** 附近用的上级：数据写明的优先；没写的 = 包住它的面里最小的那个（面积严格更大、整块盖住它）。问到哪块算哪块，算过记下。 */
  covering: Map<string, string | null>
  /** 同层级里边界相接的邻居（按需算，算过记下）。 */
  borders: Map<string, string[]>
  /** 一块区域唯一的上级（regionParent，按需算，算过记下）。 */
  above: Map<string, string | null>
}

const indexes = new WeakMap<readonly AreaInput[], AreaIndex>()
/** 建索引（同一组输入只建一次）。几何坏的（自相交等 JSTS 读不了的）不进索引，不让整组算不了。 */
export function areaIndex(inputs: readonly AreaInput[]): AreaIndex {
  const hit = indexes.get(inputs)
  if (hit) return hit
  const shapes = new Map<string, Shape>()
  const areas: Area[] = []
  for (const x of inputs) {
    const geometry = areaGeometry(x.geometry)
    if (!geometry || shapes.has(x.key)) continue
    let g: JGeom
    try { g = x.geometry ? readCached(x.geometry, geometry) : read(geometry); if (g.isEmpty()) continue } catch { continue } // 读不了的几何不参与计算（不猜着修）
    const a: Area = { key: x.key, name: x.name, ...(x.parent ? { parent: x.parent } : {}), geometry }
    areas.push(a)
    shapes.set(a.key, { a, g, area: g.getArea(), env: g.getEnvelopeInternal() })
  }
  const ix = { areas, shapes, covering: new Map<string, string | null>(), borders: new Map<string, string[]>(), above: new Map<string, string | null>() }
  indexes.set(inputs, ix)
  return ix
}

/** 盖住这个点的面，真实面积小的在前（洞里的点不算在面里；边界上的算）。 */
export function areasAt(ix: AreaIndex, x: number, y: number): Area[] {
  if (asked?.ix === ix && asked.x === x && asked.y === y) return asked.out
  const out = [...ix.shapes.values()].filter((s) => s.env.covers(x, y) && holds(s, x, y)).sort((a, b) => a.area - b.area).map((s) => s.a)
  asked = { ix, x, y, out }
  return out
}
/** 同一个点接着就会再问一次（先问最小的那块，再问往上的链）。 */
let asked: { ix: AreaIndex; x: number; y: number; out: Area[] } | null = null

/**
 * 从一个面往上的链（自己 → 上级 → …，小 → 大）：数据写明了上级的按写明的走；没写的取盖住这个点、面积更大的下一个面。
 * 名字不参与比较。
 */
export function areaChain(ix: AreaIndex, start: Area | undefined, x: number, y: number): Area[] {
  if (!start) return []
  const containing = areasAt(ix, x, y)
  const chain: Area[] = []
  const seen = new Set<string>()
  let cur: Area | undefined = start
  while (cur && !seen.has(cur.key)) {
    chain.push(cur)
    seen.add(cur.key)
    const declared: Area | undefined = cur.parent && cur.parent !== cur.key ? ix.shapes.get(cur.parent)?.a : undefined
    if (declared) { cur = declared; continue }
    const own: number = ix.shapes.get(cur.key)!.area
    cur = containing.find((a): boolean => !seen.has(a.key) && ix.shapes.get(a.key)!.area > own)
  }
  return chain
}

// ───── 一块区域只有一个上级（左栏【笔记】分组用；右栏「所在」照旧写出盖住这个点的全部，走 areaChain） ─────
/** 面里均匀的点：外框打格子，留落在里面的，至少 40 个；太细长、格子落不进去的取一个内点。不用边线上的点：两块共用边线时会算错。 */
const ENOUGH = 40
function insidePoints(s: Shape): Array<[number, number]> {
  const x0 = s.env.getMinX(), y0 = s.env.getMinY(), w = s.env.getMaxX() - x0, h = s.env.getMaxY() - y0
  let out: Array<[number, number]> = []
  for (let n = 10; n <= 160; n *= 2) {
    out = []
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const x = x0 + ((i + 0.5) / n) * w, y = y0 + ((k + 0.5) / n) * h; if (holds(s, x, y)) out.push([x, y]) }
    if (out.length >= ENOUGH) return out
  }
  if (out.length) return out
  const p = InteriorPointArea.getInteriorPoint(s.g) as { x: number; y: number } | null
  return p ? [[p.x, p.y]] : []
}
/** 九成在里面就算在里面：手画的边线对不齐，差一点不算出界。 */
const MOSTLY = 0.9
/** 数据写明的上级一路往上（不含自己）；绕回自己 = 写错了，当没写。 */
function declared(ix: AreaIndex, key: string): string[] {
  const out: string[] = []
  for (let up = ix.shapes.get(key)?.a.parent; up && ix.shapes.has(up) && !out.includes(up); up = ix.shapes.get(up)?.a.parent) out.push(up)
  return out.includes(key) ? [] : out
}
/** 一块区域的上级：数据写明的照写的（写成一圈的不算）；没写的，里面九成以上的点落在另一块更大的面里才算，好几块都装得下取最小的那块。没有 = null。 */
export function regionParent(ix: AreaIndex, key: string): string | null {
  const known = ix.above.get(key)
  if (known !== undefined) return known
  const s = ix.shapes.get(key)
  let up: string | null = null
  const said = declared(ix, key)
  if (said.length) up = said[0]!
  else if (s) {
    const near = [...ix.shapes.values()].filter((o) => o.area > s.area && touches(o, s) && !declared(ix, o.a.key).includes(key)).sort((a, b) => a.area - b.area)
    const pts = near.length ? insidePoints(s) : [], miss = pts.length - Math.ceil(pts.length * MOSTLY)
    if (pts.length) up = near.find((o) => { let out = 0; for (const [x, y] of pts) if (!holds(o, x, y) && ++out > miss) return false; return true })?.a.key ?? null
  }
  ix.above.set(key, up)
  return up
}
/** 一块区域往上走到头（自己在最后，大的在外）。 */
export function regionPath(ix: AreaIndex, key: string): string[] {
  const out: string[] = []
  for (let k: string | null = key; k && !out.includes(k); k = regionParent(ix, k)) out.unshift(k)
  return out
}
/** 一个点在哪几层里（大的在外）：盖住它的每一块各自往上走到头，取最长的一条；一样长取最里面那块最小的。 */
export function placePath(ix: AreaIndex, x: number, y: number): string[] {
  let best: string[] = []
  for (const a of areasAt(ix, x, y)) { const p = regionPath(ix, a.key); if (p.length > best.length) best = p } // areasAt 小的在前
  return best
}

const touches = (a: Shape, b: Shape): boolean => a.env.getMinX() <= b.env.getMaxX() && a.env.getMaxX() >= b.env.getMinX() && a.env.getMinY() <= b.env.getMaxY() && a.env.getMaxY() >= b.env.getMinY()
function coveringOf(ix: AreaIndex, key: string): string | null {
  const known = ix.covering.get(key)
  if (known !== undefined) return known
  const s = ix.shapes.get(key)!
  const up = s.a.parent && s.a.parent !== key && ix.shapes.has(s.a.parent) ? s.a.parent
    : [...ix.shapes.values()].filter((o) => o.area > s.area && o.env.covers(s.env)).sort((a, b) => a.area - b.area).find((o) => covers(o.g, s.g))?.a.key ?? null
  ix.covering.set(key, up)
  return up
}
const enclosing = (ix: AreaIndex, key: string): string[] => {
  const out: string[] = []
  for (let k: string | null = key; k && !out.includes(k); k = coveringOf(ix, k)) out.push(k)
  return out
}
/** 两个面共用一段边界、内部不重叠（DE-9IM：内部不相交，边界相交成线）。 */
const sharesBorder = (a: JGeom, b: JGeom): boolean => im(a, b)?.matches('F***1****') ?? false

/** 到面的距离（在面里 = 0）；到面边界的最近点和距离（洞的边界也算边界）。 */
export function distanceTo(ix: AreaIndex, key: string, x: number, y: number): number {
  const s = ix.shapes.get(key)
  return s ? distance(s.g, pointOf(x, y)) : Infinity
}
export function nearestOnBoundary(ix: AreaIndex, key: string, x: number, y: number): { x: number; y: number; distance: number } | null {
  const s = ix.shapes.get(key)
  if (!s) return null
  const [c] = DistanceOp.nearestPoints(s.g.getBoundary(), pointOf(x, y)) as Array<{ x: number; y: number }>
  return c ? { x: c.x, y: c.y, distance: Math.hypot(c.x - x, c.y - y) } : null
}

/**
 * 一个点周围的面：所在的链、链上每一层同层级里边界相接的邻居、半径内的其他面、以及这些里离得最近的一个。
 * fallback：点不在任何面里时当「所在」的面（例如落在区块边界外的地点）。
 */
export function areaNeighborhood(ix: AreaIndex, x: number, y: number, radius: number, fallback?: Area) {
  const current = areasAt(ix, x, y)[0] ?? fallback
  const chain = current ? enclosing(ix, current.key).map((k) => ix.shapes.get(k)!.a) : []
  const seen = new Set(chain.map((a) => a.key))
  const adjacent = chain.map((area) => {
    if (!ix.borders.has(area.key)) {
      const depth = enclosing(ix, area.key).length
      const own = ix.shapes.get(area.key)!
      // 外框都碰不着的不用细比；先看边界接不接，接着的才去数它在第几层
      ix.borders.set(area.key, [...ix.shapes.values()].filter((o) => o !== own && touches(o, own) && sharesBorder(own.g, o.g) && enclosing(ix, o.a.key).length === depth).map((o) => o.a.key))
    }
    const neighbors = ix.borders.get(area.key)!.filter((k) => !seen.has(k)).map((k) => ix.shapes.get(k)!.a)
    for (const n of neighbors) seen.add(n.key)
    return { area, neighbors }
  })
  const p = pointOf(x, y)
  const nearby = [...ix.shapes.values()].filter((s) => !seen.has(s.a.key) && Math.hypot(Math.max(s.env.getMinX() - x, 0, x - s.env.getMaxX()), Math.max(s.env.getMinY() - y, 0, y - s.env.getMaxY())) <= radius && distance(s.g, p) <= radius).map((s) => s.a)
  let nearest: Area | undefined
  let best = Infinity
  for (const a of [...adjacent.flatMap((r) => r.neighbors), ...nearby]) {
    const d = nearestOnBoundary(ix, a.key, x, y)?.distance ?? Infinity
    if (d < best) { best = d; nearest = a }
  }
  return { chain, adjacent, nearby, nearest }
}
