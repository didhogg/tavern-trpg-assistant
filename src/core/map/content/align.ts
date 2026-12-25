// 底图和数据都没写位置时，拿线条对位置（P8-5-R R1 第 2 步，规划 §4.5「散件配对」）。这里是界面线程这一半：
//   两边都画成白底黑线的线稿（SVG 只有界面线程的图片元素画得了；原件不改），交后台线程用 OpenCV 配（sources/align-match.ts），
//   配上的换成配准。数据正着、上下翻转各画一张：OpenCV 的 ORB 不认镜像，而数据的 y 轴常和图片相反。
import type { Geometry, Position } from 'geojson'
import { georefFromPoints, type Georef } from '../georef'
import type { Affine } from '../sources/align-check'
import type { Drawn, LineMatch, Lines } from '../sources/align-match'

export const DRAW = 1600
const STROKE = 1.5
/** 线条太少（几个形状）配不出可靠结果，不试。 */
const MIN_SHAPES = 8
/** 数据放到图上以后，宽和高至少占图的多少（规划 §4.5 第 6 条）。 */
const COVER = 0.25

export interface Matched { georef: Georef; match: LineMatch }
export type Matcher = (a: Drawn[], b: Lines, n: number, direct?: Affine) => Promise<LineMatch | null>
/** 一份数据的整个范围：[左, 上, 右, 下]，数据自己的坐标。 */
export type Range = readonly [number, number, number, number]
/** 图幅算不算一样大：宽、高都差不到 1%。 */
const SAME_SIZE = 0.01

function sheet(): CanvasRenderingContext2D {
  const c = document.createElement('canvas')
  c.width = c.height = DRAW
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.fillStyle = '#fff'; g.fillRect(0, 0, DRAW, DRAW)
  return g
}
function grey(g: CanvasRenderingContext2D, w: number, h: number): Lines {
  const d = g.getImageData(0, 0, DRAW, DRAW).data, px = new Uint8Array(DRAW * DRAW)
  for (let i = 0; i < px.length; i++) px[i] = (d[i * 4]! * 77 + d[i * 4 + 1]! * 150 + d[i * 4 + 2]! * 29) >> 8
  g.canvas.width = 0 // 立即还内存
  return { px, w, h }
}

/** 给 SVG 写上确定的宽高（没写宽高的，浏览器只给很小一块）；style = 临时加的样式。原件不改。 */
export function svgBlob(text: string, size: { width: number; height: number }, longest: number, style?: string): Blob {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml'), root = doc.documentElement
  if (root.localName !== 'svg') throw new Error('这份 SVG 解析不了')
  if (!root.getAttribute('viewBox')) root.setAttribute('viewBox', `0 0 ${size.width} ${size.height}`)
  const k = longest / Math.max(size.width, size.height)
  root.setAttribute('width', String(size.width * k)); root.setAttribute('height', String(size.height * k))
  if (style) {
    const el = doc.createElementNS('http://www.w3.org/2000/svg', 'style')
    el.textContent = style
    root.insertBefore(el, root.firstChild)
  }
  return new Blob([new XMLSerializer().serializeToString(doc)], { type: 'image/svg+xml' })
}
/** SVG → 线稿：不填色、统一黑色细线、藏掉文字和内嵌图片，由浏览器自己画（不解析路径）。线宽不跟着作者的分组放大（non-scaling-stroke）：作者常把整张图画在放大几倍的分组里，跟着放大就成了粗线，房子糊成一片。 */
export async function svgLines(text: string, size: { width: number; height: number }): Promise<Lines> {
  const k = DRAW / Math.max(size.width, size.height), w = size.width * k, h = size.height * k
  const url = URL.createObjectURL(svgBlob(text, size, DRAW, `*{fill:none!important;stroke:#000!important;stroke-opacity:1!important;opacity:1!important;stroke-dasharray:none!important;filter:none!important;mask:none!important;vector-effect:non-scaling-stroke!important;stroke-width:${STROKE}px!important}text,image,use,pattern{display:none!important}`))
  try {
    const img = new Image()
    await new Promise<void>((ok, no) => { img.onload = () => ok(); img.onerror = () => no(new Error('浏览器画不了这份 SVG')); img.src = url })
    const g = sheet()
    g.drawImage(img, 0, 0, w, h)
    return grey(g, w, h)
  } finally { URL.revokeObjectURL(url) }
}

/** 几何里的线：线本身和面的每一圈。 */
export function linesOf(list: ReadonlyArray<Geometry | null>): Position[][] {
  const out: Position[][] = []
  const walk = (g: Geometry | null): void => {
    if (!g) return
    if (g.type === 'LineString') out.push(g.coordinates)
    else if (g.type === 'Polygon' || g.type === 'MultiLineString') out.push(...g.coordinates)
    else if (g.type === 'MultiPolygon') out.push(...g.coordinates.flat())
    else if (g.type === 'GeometryCollection') g.geometries.forEach(walk)
  }
  list.forEach(walk)
  return out
}

type Size = { width: number; height: number }
const rangeOf = (lines: readonly Position[][]): Range | null => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const l of lines) for (const p of l) { x0 = Math.min(x0, p[0]!); x1 = Math.max(x1, p[0]!); y0 = Math.min(y0, p[1]!); y1 = Math.max(y1, p[1]!) }
  return x1 > x0 && y1 > y0 ? [x0, y0, x1, y1] : null
}
/** 数据正着、上下翻各画一张线稿：frame 这么大的一片铺满。 */
function draw(lines: readonly Position[][], [x0, y0, x1, y1]: Range) {
  const k = DRAW / Math.max(x1 - x0, y1 - y0), w = (x1 - x0) * k, h = (y1 - y0) * k
  const at = [(p: readonly number[]): [number, number] => [(p[0]! - x0) * k, (p[1]! - y0) * k], (p: readonly number[]): [number, number] => [(p[0]! - x0) * k, (y1 - p[1]!) * k]]
  const drawn = at.map((to): Drawn => {
    const g = sheet()
    g.strokeStyle = '#000'; g.lineWidth = STROKE
    for (const l of lines) { g.beginPath(); l.forEach((p, i) => { const [x, y] = to(p); if (i) g.lineTo(x, y); else g.moveTo(x, y) }); g.stroke() }
    return { ...grey(g, w, h), strokes: lines.map((l) => Float32Array.from(l.flatMap((p) => to(p)))) }
  })
  return { at, w, h, drawn }
}
/** 线稿上的变换 → 配准。数据放到图上，宽和高都要占到图的 25%：整份数据缩成一个点也能骗过前面几项。 */
function matched(r: LineMatch, at: ReturnType<typeof draw>['at'], [x0, y0, x1, y1]: Range, size: Size): Matched | null {
  const s = Math.max(size.width, size.height) / DRAW
  const pairs = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map((p) => {
    const [u, v] = at[r.pick]!(p)
    return { px: { x: (r.m[0] * u + r.m[1] * v + r.m[2]) * s, y: (r.m[3] * u + r.m[4] * v + r.m[5]) * s }, data: { x: p[0]!, y: p[1]! } }
  })
  const xs = pairs.map((p) => p.px.x), ys = pairs.map((p) => p.px.y)
  if ((Math.max(...xs) - Math.min(...xs)) / size.width < COVER || (Math.max(...ys) - Math.min(...ys)) / size.height < COVER) return null
  return { georef: { ...georefFromPoints(pairs).georef, source: 'computed' }, match: r }
}

/** 数据整份的范围和图是不是一样大。 */
export const sameSize = ([x0, y0, x1, y1]: Range, size: Size): boolean => Math.abs(x1 - x0 - size.width) <= size.width * SAME_SIZE && Math.abs(y1 - y0 - size.height) <= size.height * SAME_SIZE
/** 图幅一样大：位置是写明的，一对一放上去，正着、上下翻各核对一次。frame = 数据整份的范围（geometries 可以只是其中一类）。核对不过 = null。 */
export async function placeLines(match: Matcher, svg: Lines, size: Size, geometries: ReadonlyArray<Geometry | null>, frame: Range): Promise<Matched | null> {
  const lines = linesOf(geometries), own = rangeOf(lines)
  if (lines.length < MIN_SHAPES || !own || own[0] < frame[0] || own[1] < frame[1] || own[2] > frame[2] || own[3] > frame[3]) return null
  const d = draw(lines, frame), r = await match(d.drawn, svg, DRAW, [svg.w / d.w, 0, 0, 0, svg.h / d.h, 0])
  return r?.ok ? matched(r, d.at, own, size) : null
}
/** 拿一张 SVG 和一份数据对位置；对不上 = null。交回的配准是「图片像素 ↔ 数据坐标」。 */
export async function alignLines(match: Matcher, svg: Lines, size: Size, geometries: ReadonlyArray<Geometry | null>): Promise<Matched | null> {
  const lines = linesOf(geometries), own = rangeOf(lines)
  if (lines.length < MIN_SHAPES || !own) return null
  const d = draw(lines, own), r = await match(d.drawn, svg, DRAW)
  return r?.ok ? matched(r, d.at, own, size) : null
}
