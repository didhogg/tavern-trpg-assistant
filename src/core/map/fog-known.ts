// “这东西探到过没有”（6C-3 §8）：画布、列表、附近、搜索、点选都问这一个。点、线、面：有任何一处探到过就算有，
//   没探到的那部分由画布上的黑幕盖住，不露整间房的轮廓。
type Pt = readonly [number, number]
export interface Known {
  (x: number, y: number): boolean
  /** 这一框里有没有可能探到过（粗格子，只用来先排除）；不给 = 不排除。 */
  any?(x0: number, y0: number, x1: number, y1: number): boolean
}
/** 整个形状都在没探过的地方：不用一点一点试（大城市图上千个要素，每记一次都要过一遍）。 */
function ruledOut(points: readonly Pt[], at: Known): boolean {
  if (!at.any || !points.length) return false
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of points) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  return !at.any(x0, y0, x1, y1)
}

/** 视图项和要素的几种几何。 */
export type AnyShape =
  | { type: 'point'; x: number; y: number }
  | { type: 'segment'; c: readonly number[] }
  | { type: 'rect'; x: number; y: number; width: number; height: number }
  | { type: 'path'; points: readonly Pt[] }
  | { type: 'area'; polygons: ReadonlyArray<ReadonlyArray<ReadonlyArray<Pt>>> }
  | { type: 'picture' }

const STEPS = 24
/** 沿折线取点。 */
function onLine(points: readonly Pt[], at: Known): boolean {
  if (ruledOut(points, at)) return false
  for (let i = 0; i < points.length; i++) {
    const a = points[i]!, b = points[i + 1] ?? a
    for (let k = 0; k <= STEPS; k++) if (at(a[0] + ((b[0] - a[0]) * k) / STEPS, a[1] + ((b[1] - a[1]) * k) / STEPS)) return true
  }
  return false
}
function inside(ring: readonly Pt[], x: number, y: number): boolean {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i]!, b = ring[j]!
    if (a[1] > y !== b[1] > y && x < a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])) hit = !hit
  }
  return hit
}
function inArea(rings: ReadonlyArray<ReadonlyArray<Pt>>, at: Known): boolean {
  const outer = rings[0]
  if (!outer?.length || ruledOut(outer, at)) return false
  if (onLine(outer, at)) return true
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of outer) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  // 探到的只在中间、没碰到边：里面撒一层点
  for (let i = 1; i < STEPS; i++) for (let j = 1; j < STEPS; j++) {
    const x = x0 + ((x1 - x0) * i) / STEPS, y = y0 + ((y1 - y0) * j) / STEPS
    if (rings.reduce((odd, ring) => odd !== inside(ring, x, y), false) && at(x, y)) return true
  }
  return false
}
export function knownShape(shape: AnyShape, at: Known): boolean {
  if (shape.type === 'picture') return true
  if (shape.type === 'point') return at(shape.x, shape.y)
  if (shape.type === 'segment') { const [ax, ay, bx, by] = shape.c as [number, number, number, number]; return onLine([[ax, ay], [bx, by]], at) }
  if (shape.type === 'rect') return inArea([[[shape.x, shape.y], [shape.x + shape.width, shape.y], [shape.x + shape.width, shape.y + shape.height], [shape.x, shape.y + shape.height]]], at)
  if (shape.type === 'path') return onLine(shape.points, at)
  return shape.polygons.some((rings) => inArea(rings, at))
}
/** GeoJSON 要素的几何。 */
export function knownGeometry(g: { type: string; coordinates?: unknown } | null | undefined, at: Known): boolean {
  if (!g) return false
  const c = g.coordinates as never
  if (g.type === 'Point') return at((c as number[])[0]!, (c as number[])[1]!)
  if (g.type === 'MultiPoint') return (c as number[][]).some((p) => at(p[0]!, p[1]!))
  if (g.type === 'LineString') return onLine(c, at)
  if (g.type === 'MultiLineString') return (c as Pt[][]).some((l) => onLine(l, at))
  if (g.type === 'Polygon') return inArea(c, at)
  if (g.type === 'MultiPolygon') return (c as Pt[][][]).some((p) => inArea(p, at))
  return false
}
