// 官方区域形状 → 一份多边形（单元 3A）：画、点选、量距离都读它。算法照官方 grid.getRectangle / getLine / getCone / getRing（按像素、不按格吸附）。
//   先把实心形状并起来，再减掉 hole（两个实形状叠着的地方仍是实的）。形状重叠、挖洞用项目已有的 JSTS。
import GeoJSONReader from 'jsts/org/locationtech/jts/io/GeoJSONReader.js'
import GeoJSONWriter from 'jsts/org/locationtech/jts/io/GeoJSONWriter.js'
import GeometryFactory from 'jsts/org/locationtech/jts/geom/GeometryFactory.js'
import OverlayOp from 'jsts/org/locationtech/jts/operation/overlay/OverlayOp.js'
import BufferOp from 'jsts/org/locationtech/jts/operation/buffer/BufferOp.js'

type Row = Record<string, unknown>
type Ring = Array<[number, number]>
/** 一组多边形；每个多边形第一圈是外圈，后面是洞。圈首尾相同。 */
export type Polygons = Ring[][]

const reader = new GeoJSONReader(new GeometryFactory()), writer = new GeoJSONWriter()
const num = (v: unknown, d = 0): number => (Number.isFinite(Number(v)) ? Number(v) : d)
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const SEGMENTS = 64
const rad = (deg: number): number => (deg * Math.PI) / 180
const along = (x: number, y: number, deg: number, d: number): [number, number] => [x + Math.cos(rad(deg)) * d, y + Math.sin(rad(deg)) * d]
const closed = (r: Ring): Ring => (r.length && (r[0]![0] !== r.at(-1)![0] || r[0]![1] !== r.at(-1)![1]) ? [...r, r[0]!] : r)
const ellipse = (x: number, y: number, rx: number, ry: number, deg: number): Ring => {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg))
  return closed(Array.from({ length: SEGMENTS }, (_, i): [number, number] => { const a = (i / SEGMENTS) * Math.PI * 2, u = Math.cos(a) * rx, v = Math.sin(a) * ry; return [x + u * c - v * s, y + u * s + v * c] }))
}

/** 一个形状的圈（场景文件里的坐标）。认不出、没面积 = 空。 */
function ringsOf(p: Row, cell: number): Polygons {
  const x = num(p.x), y = num(p.y), rotation = num(p.rotation), type = String(p.type ?? (Array.isArray(p.points) ? 'polygon' : typeof p.radius === 'number' ? 'circle' : 'rectangle'))
  const one = (r: Ring): Polygons => (r.length >= 4 ? [[r]] : [])
  if (type === 'polygon') { const v = Array.isArray(p.points) ? (p.points as number[]) : []; return one(closed(Array.from({ length: v.length >> 1 }, (_, i): [number, number] => [v[i * 2]!, v[i * 2 + 1]!]))) }
  if (type === 'rectangle' || type === 'token') {
    const w = type === 'token' ? num(p.width, 1) * cell : num(p.width), h = type === 'token' ? num(p.height, 1) * cell : num(p.height)
    if (!(w > 0 && h > 0)) return []
    // 有锚点（v14）：x y 是锚点，绕它转；没有（旧版）：x y 是左上角，绕中心转
    const anchored = typeof p.anchorX === 'number' || typeof p.anchorY === 'number', ax = anchored ? num(p.anchorX) : 0.5, ay = anchored ? num(p.anchorY) : 0.5
    const ox = anchored ? x : x + w / 2, oy = anchored ? y : y + h / 2
    const at = (u: number, v: number): [number, number] => { const [bx, by] = along(ox, oy, rotation, (u - ax) * w); return along(bx, by, rotation + 90, (v - ay) * h) }
    return one(closed([at(0, 0), at(1, 0), at(1, 1), at(0, 1)]))
  }
  if (type === 'circle') return num(p.radius) > 0 ? one(ellipse(x, y, num(p.radius), num(p.radius), 0)) : []
  if (type === 'ellipse') return num(p.radiusX) > 0 && num(p.radiusY) > 0 ? one(ellipse(x, y, num(p.radiusX), num(p.radiusY), rotation)) : []
  if (type === 'line') {
    const length = num(p.length), width = num(p.width)
    if (!(length > 0 && width > 0)) return []
    const [ex, ey] = along(x, y, rotation, length), [dx, dy] = along(0, 0, rotation + 90, width / 2)
    return one(closed([[x - dx, y - dy], [ex - dx, ey - dy], [ex + dx, ey + dy], [x + dx, y + dy]]))
  }
  if (type === 'cone') {
    const r = num(p.radius), angle = Math.min(360, num(p.angle))
    if (!(r > 0 && angle > 0)) return []
    if (angle >= 360) return one(ellipse(x, y, r, r, 0))
    if (p.curvature === 'flat') return one(closed([[x, y], along(x, y, rotation - angle / 2, r / Math.cos(rad(angle / 2))), along(x, y, rotation + angle / 2, r / Math.cos(rad(angle / 2)))]))
    const steps = Math.max(2, Math.ceil(angle / 6))
    return one(closed([[x, y], ...Array.from({ length: steps + 1 }, (_, i) => along(x, y, rotation - angle / 2 + (angle * i) / steps, r))]))
  }
  if (type === 'ring') {
    const outer = num(p.radius) + num(p.outerWidth), inner = num(p.radius) - num(p.innerWidth)
    return outer > 0 ? [[ellipse(x, y, outer, outer, 0), ...(inner > 0 ? [ellipse(x, y, inner, inner, 0)] : [])]] : []
  }
  if (type === 'grid' && Array.isArray(p.offsets)) return (p.offsets as Row[]).filter(isRow).map((o): Ring[] => { const cx = num(o.j) * cell, cy = num(o.i) * cell; return [closed([[cx, cy], [cx + cell, cy], [cx + cell, cy + cell], [cx, cy + cell]])] })
  return []
}

// JSTS 的类型声明不全：几何对象只在这个文件里当黑盒传
type Geom = any // eslint-disable-line @typescript-eslint/no-explicit-any
const geometryOf = (polygons: Polygons): Geom => reader.read({ type: 'MultiPolygon', coordinates: polygons })
const merge = (a: Geom, b: Geom): Geom => (a ? OverlayOp.union(a, b) : b)

function shapeGeometry(p: Row, cell: number): Geom {
  if (String(p.type) === 'emanation' && isRow(p.base)) { const base = shapeGeometry(p.base, cell); return base ? BufferOp.bufferOp(base, num(p.radius)) : null }
  // 自己交叉的手画多边形先整理成合法面，不然并、减会报错
  return ringsOf(p, cell).reduce<Geom>((g, polygon) => merge(g, BufferOp.bufferOp(geometryOf([polygon]), 0)), null)
}

export function areaPolygons(shapes: readonly unknown[], cell: number, to: (x: number, y: number) => [number, number]): Polygons {
  let solid: Geom = null, holes: Geom = null
  for (const s of shapes) {
    if (!isRow(s)) continue
    const g = shapeGeometry(s, cell)
    if (!g || g.isEmpty()) continue
    if (s.hole === true) holes = merge(holes, g); else solid = merge(solid, g)
  }
  if (!solid) return []
  const out = writer.write(holes ? OverlayOp.difference(solid, holes) : solid) as { type: string; coordinates: unknown }
  const polygons = (out.type === 'Polygon' ? [out.coordinates] : out.type === 'MultiPolygon' ? out.coordinates : []) as Polygons
  return polygons.filter((p) => p[0]?.length).map((p) => p.map((ring) => ring.map(([x, y]) => to(x, y))))
}
