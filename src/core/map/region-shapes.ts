// 官方区域形状 → 一份多边形（单元 3A）：画、点选、量距离都读它。单个形状照官方 grid.getRectangle / getLine / getCone / getRing（按像素、不按格吸附）。
//   合并照官方 RegionDocument：按文件里的顺序分批，实形状并上去、hole 从当时的结果里减掉（开头的洞忽略，洞后面再来的实形状补得回来）；
//   用官方同一份 Clipper（整数坐标 ×100、非零填充），不靠浮点容差。
import ClipperLib from '../../../vendor/foundry/scripts/clipper/clipper.js'

type Row = Record<string, unknown>
type Ring = Array<[number, number]>
/** 一组多边形；每个多边形第一圈是外圈，后面是洞。圈首尾相同。 */
export type Polygons = Ring[][]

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

const SCALE = 100 // 官方 CLIPPER_SCALING_FACTOR
type Path = Array<{ X: number; Y: number }>

/** 一圈换成整数路径，并统一朝向（非零填充下，朝向相反的两个形状叠着会互相抵消）。 */
function pathOf(ring: Ring, outer: boolean): Path {
  const path = ring.slice(0, -1).map(([x, y]) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('形状里有不是数字的坐标')
    return { X: Math.round(x * SCALE), Y: Math.round(y * SCALE) }
  })
  if (ClipperLib.Clipper.Orientation(path) !== outer) path.reverse()
  return path
}

function combine(type: number, subject: Path[], clip: Path[]): Path[] {
  const clipper = new ClipperLib.Clipper(), out: Path[] = []
  if (subject.length) clipper.AddPaths(subject, ClipperLib.PolyType.ptSubject, true)
  clipper.AddPaths(clip, ClipperLib.PolyType.ptClip, true)
  if (!clipper.Execute(type, out, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero)) throw new Error('形状合并没算出来')
  return out
}

function shapePaths(p: Row, cell: number): Path[] {
  if (String(p.type) === 'emanation' && isRow(p.base)) {
    const offset = new ClipperLib.ClipperOffset(2, SCALE / 4), out: Path[] = []
    offset.AddPaths(shapePaths(p.base, cell), ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon)
    offset.Execute(out, num(p.radius) * SCALE)
    return out
  }
  const rings = ringsOf(p, cell).flatMap((polygon) => polygon.map((ring, i) => pathOf(ring, i === 0)))
  return rings.length ? combine(ClipperLib.ClipType.ctUnion, [], rings) : [] // 自己交叉的手画多边形在这里整理干净
}

function solve(shapes: readonly unknown[], cell: number): Polygons {
  const list = shapes.filter(isRow)
  let result: Path[] = [], i = list.findIndex((s) => s.hole !== true)
  if (i < 0) return []
  while (i < list.length) {
    const hole = list[i]!.hole === true, batch: Path[] = []
    for (; i < list.length && (list[i]!.hole === true) === hole; i++) for (const path of shapePaths(list[i]!, cell)) batch.push(path)
    if (batch.length) result = combine(hole ? ClipperLib.ClipType.ctDifference : ClipperLib.ClipType.ctUnion, result, batch)
  }
  return polygonsOf(result)
}

/** 一批路径整理成「外圈带洞」的多边形（非零填充并一次）。 */
function polygonsOf(paths: Path[]): Polygons {
  if (!paths.length) return []
  const clipper = new ClipperLib.Clipper(), tree = new ClipperLib.PolyTree()
  clipper.AddPaths(paths, ClipperLib.PolyType.ptSubject, true)
  clipper.Execute(ClipperLib.ClipType.ctUnion, tree, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero)
  const ring = (path: Path): Ring => closed(path.map(({ X, Y }): [number, number] => [X / SCALE, Y / SCALE]))
  return (ClipperLib.JS.PolyTreeToExPolygons(tree) as Array<{ outer: Path; holes: Path[] }>).map((x) => [ring(x.outer), ...x.holes.map(ring)])
}

/** 一组多边形和一圈外框求交（同一份 Clipper）。clip 不用首尾相同；交不出东西 = 空。 */
export function intersectPolygons(subject: Polygons, clip: ReadonlyArray<readonly [number, number]>): Polygons {
  const paths = subject.flatMap((p) => p.map((ring, i) => pathOf(closed(ring as Ring), i === 0)))
  if (!paths.length || clip.length < 3) return []
  return polygonsOf(combine(ClipperLib.ClipType.ctIntersection, paths, [pathOf(closed(clip.map(([x, y]): [number, number] => [x, y])), true)]))
}

/** 多边形的面积（洞减掉；单位 = 坐标的平方）。 */
export function polygonsArea(polygons: Polygons): number {
  const area = (ring: Ring): number => Math.abs(ring.reduce((s, [x, y], i) => { const [nx, ny] = ring[(i + 1) % ring.length]!; return s + x * ny - nx * y }, 0)) / 2
  return polygons.reduce((sum, [outer, ...holes]) => sum + (outer ? area(outer) : 0) - holes.reduce((h, r) => h + area(r), 0), 0)
}

// 左栏勾一下就整层重算：同一份形状只合并一次
const solved = new WeakMap<object, { cell: number; polygons: Polygons }>()

export function areaPolygons(shapes: readonly unknown[], cell: number, to: (x: number, y: number) => [number, number]): Polygons {
  let hit = solved.get(shapes)
  if (hit?.cell !== cell) { hit = { cell, polygons: solve(shapes, cell) }; solved.set(shapes, hit) }
  return hit.polygons.map((p) => p.map((ring) => ring.map(([x, y]) => to(x, y))))
}
