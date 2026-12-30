// [测距] 范围模板的唯一计算入口（P8-6C 后 · 测距范围模板）：形状、填数、截断、盖住谁都在这里算；
//   临时的、留图的、画布、底栏、右键菜单全调它，界面里不写判断。纯函数，不碰 store、DOM、Pixi。
//   形状 = 官方 Region 形状（objects.ts 的 TemplateShape，坐标同调用方给的那套）；多边形、求交用仓内 region-shapes（官方同一份 Clipper）；
//   墙 = 视线同一批 WallSegment（sight-visibility 的 ViewCache.wallsFor 给，已按高度、地形墙处理），射线用仓内 Atlas computeVisibility 的 'sight' 通道，不另写。
import { CONE_ANGLE, type TemplateShape } from './objects'
import { areaPolygons, intersectPolygons, polygonsArea, type Polygons } from './region-shapes'
import { knownShape, type Known } from './fog-known'
import { computeVisibility } from './vendor/atlas-lighting/app/vision/visibility'
import type { WallSegment } from './vendor/atlas-lighting/app/types/wallTypes'

export interface Pt { x: number; y: number }
export type TemplateKind = TemplateShape['type']
type Ring = Array<[number, number]>

const rad = (deg: number): number => (deg * Math.PI) / 180
const round2 = (n: number): number => Math.round(n * 100) / 100
const degreesOf = (from: Pt, to: Pt): number => round2((Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI)

// ───────────────────────── 拖出来的形状 ─────────────────────────
export interface DragOptions {
  /** 线形的宽（像素）。 */
  widthPx: number
  /** 锥角（度），不给 = 官方默认 53.13°。 */
  angle?: number
  curvature?: 'round' | 'flat'
  /** 方形：true = 正方形（边长取拖出的长边），false = 任意矩形（起点和终点是对角）。 */
  square?: boolean
}

/** 从 from 拖到 to 得到的形状；拖得太短（没有大小）= null。圆形按中心拖半径，锥形、线形从起点往拖的方向，方形起点是一角。 */
export function dragShape(kind: TemplateKind, from: Pt, to: Pt, o: DragOptions): TemplateShape | null {
  const dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy)
  if (kind === 'circle') return len > 0 ? { type: 'circle', x: from.x, y: from.y, radius: len } : null
  if (kind === 'cone') return len > 0 ? { type: 'cone', x: from.x, y: from.y, radius: len, angle: o.angle ?? CONE_ANGLE, rotation: degreesOf(from, to), curvature: o.curvature ?? 'round' } : null
  if (kind === 'line') return len > 0 ? { type: 'line', x: from.x, y: from.y, length: len, width: o.widthPx, rotation: degreesOf(from, to) } : null
  const side = Math.max(Math.abs(dx), Math.abs(dy)), w = o.square === false ? Math.abs(dx) : side, h = o.square === false ? Math.abs(dy) : side
  if (!(w > 0 && h > 0)) return null
  return { type: 'rectangle', x: dx < 0 ? from.x - w : from.x, y: dy < 0 ? from.y - h : from.y, width: w, height: h, rotation: 0 }
}

/** 还没拖、只填了数时：下一次点一下就放下的形状（点是起点；朝向向右；方形以点为左上角）。 */
export function placedShape(kind: TemplateKind, at: Pt, sizePx: number, o: DragOptions & { height?: number }): TemplateShape {
  if (kind === 'circle') return { type: 'circle', x: at.x, y: at.y, radius: sizePx }
  if (kind === 'cone') return { type: 'cone', x: at.x, y: at.y, radius: sizePx, angle: o.angle ?? CONE_ANGLE, rotation: 0, curvature: o.curvature ?? 'round' }
  if (kind === 'line') return { type: 'line', x: at.x, y: at.y, length: sizePx, width: o.widthPx, rotation: 0 }
  return { type: 'rectangle', x: at.x, y: at.y, width: sizePx, height: o.square === false ? o.height ?? sizePx : sizePx, rotation: 0 }
}

/** 填数：这一项（像素）换成新的，原点和朝向不动。认不得的项原样交回。square = 方形边长（宽高一起改）。 */
export type SizeField = 'radius' | 'length' | 'width' | 'height' | 'side' | 'angle'
export function withSize(shape: TemplateShape, field: SizeField, value: number): TemplateShape {
  if (!(value > 0)) return shape
  if (shape.type === 'circle') return field === 'radius' ? { ...shape, radius: value } : shape
  if (shape.type === 'cone') return field === 'radius' || field === 'length' ? { ...shape, radius: value } : field === 'angle' ? { ...shape, angle: Math.min(359, value) } : shape
  if (shape.type === 'line') return field === 'length' ? { ...shape, length: value } : field === 'width' ? { ...shape, width: value } : shape
  if (field === 'side') return { ...shape, width: value, height: value }
  return field === 'width' ? { ...shape, width: value } : field === 'height' ? { ...shape, height: value } : shape
}

/** 这个形状是不是正方形（方形宽高相等）。 */
export const isSquare = (s: TemplateShape): boolean => s.type === 'rectangle' && Math.abs(s.width - s.height) < 0.01

// ───────────────────────── 读数 ─────────────────────────
/** 一像素 = 几个单位。null = 没校准网格：只说占图宽的百分比，不编尺数。 */
export interface Scale { unitsPerPx: number; unit: string; cellPx: number }
const amount = (n: number): string => String(Math.round(n * 10) / 10)

export function lengthText(px: number, scale: Scale | null, sceneWidth: number): string {
  if (scale) return `${amount(px * scale.unitsPerPx)} ${scale.unit}`.trim()
  return `${amount(sceneWidth > 0 ? (px / sceneWidth) * 100 : 0)}% 图宽`
}
/** 尺数 ↔ 像素：没校准时填的数是图宽的百分比。 */
export const pxOf = (value: number, scale: Scale | null, sceneWidth: number): number => (scale ? value / scale.unitsPerPx : (sceneWidth * value) / 100)
export const valueOf = (px: number, scale: Scale | null, sceneWidth: number): number => (scale ? px * scale.unitsPerPx : sceneWidth > 0 ? (px / sceneWidth) * 100 : 0)

/** 底栏和气泡的读数：半径 20 尺 / 长 15 尺 · 53° / 长 30 尺 × 宽 5 尺 / 边长 15 尺 / 15 × 10 尺。 */
export function sizeText(shape: TemplateShape, scale: Scale | null, sceneWidth: number): string {
  const t = (px: number): string => lengthText(px, scale, sceneWidth)
  if (shape.type === 'circle') return `半径 ${t(shape.radius)}`
  if (shape.type === 'cone') return `长 ${t(shape.radius)} · ${amount(shape.angle)}°`
  if (shape.type === 'line') return `长 ${t(shape.length)} × 宽 ${t(shape.width)}`
  return isSquare(shape) ? `边长 ${t(shape.width)}` : `${t(shape.width)} × ${t(shape.height)}`
}

// ───────────────────────── 多边形、原点 ─────────────────────────
/** 这个形状铺出的多边形（和区域同一份算法）。cell = 一格多少像素（只有格子类形状用得到）。 */
export function templatePolygons(shape: TemplateShape, cell: number): Polygons {
  return areaPolygons([shape], cell, (x, y) => [x, y])
}

/** 墙裁剪从哪里出发：圆、锥、线是它的原点，方形是中心。 */
export function originOf(shape: TemplateShape): Pt {
  if (shape.type !== 'rectangle') return { x: shape.x, y: shape.y }
  const anchored = typeof shape.anchorX === 'number' || typeof shape.anchorY === 'number'
  const ax = anchored ? (shape.anchorX ?? 0) : 0.5, ay = anchored ? (shape.anchorY ?? 0) : 0.5
  const ox = anchored ? shape.x : shape.x + shape.width / 2, oy = anchored ? shape.y : shape.y + shape.height / 2
  const a = rad(shape.rotation), c = Math.cos(a), s = Math.sin(a)
  const dx = (0.5 - ax) * shape.width, dy = (0.5 - ay) * shape.height
  return { x: ox + dx * c - dy * s, y: oy + dx * s + dy * c }
}

/** 模板在画布上的两个手柄：move（拖位置）、aim（拖大小/朝向）。 */
export function handlesOf(shape: TemplateShape): { move: Pt; aim: Pt } {
  if (shape.type === 'circle') return { move: { x: shape.x, y: shape.y }, aim: { x: shape.x + shape.radius, y: shape.y } }
  if (shape.type === 'cone') { const a = rad(shape.rotation); return { move: { x: shape.x, y: shape.y }, aim: { x: shape.x + Math.cos(a) * shape.radius, y: shape.y + Math.sin(a) * shape.radius } } }
  if (shape.type === 'line') { const a = rad(shape.rotation); return { move: { x: shape.x, y: shape.y }, aim: { x: shape.x + Math.cos(a) * shape.length, y: shape.y + Math.sin(a) * shape.length } } }
  const anchored = typeof shape.anchorX === 'number' || typeof shape.anchorY === 'number'
  const ax = anchored ? (shape.anchorX ?? 0) : 0.5, ay = anchored ? (shape.anchorY ?? 0) : 0.5
  const ox = anchored ? shape.x : shape.x + shape.width / 2, oy = anchored ? shape.y : shape.y + shape.height / 2
  const a = rad(shape.rotation), c = Math.cos(a), s = Math.sin(a)
  const at = (u: number, v: number): Pt => { const dx = (u - ax) * shape.width, dy = (v - ay) * shape.height; return { x: ox + dx * c - dy * s, y: oy + dx * s + dy * c } }
  return { move: at(0.5, 0.5), aim: at(1, 1) }
}

/** 平移形状（保持大小、朝向）。 */
export function shiftShape(shape: TemplateShape, dx: number, dy: number): TemplateShape {
  return { ...shape, x: shape.x + dx, y: shape.y + dy }
}

/** 拖 aim 手柄改大小/朝向（圆改半径；锥/线改长度和朝向；方改宽高）。 */
export function reshapeByAim(shape: TemplateShape, to: Pt, square = false): TemplateShape {
  if (shape.type === 'circle') return { ...shape, radius: Math.max(1, Math.hypot(to.x - shape.x, to.y - shape.y)) }
  if (shape.type === 'cone') {
    const len = Math.max(1, Math.hypot(to.x - shape.x, to.y - shape.y))
    return { ...shape, radius: len, rotation: degreesOf(shape, to) }
  }
  if (shape.type === 'line') {
    const len = Math.max(1, Math.hypot(to.x - shape.x, to.y - shape.y))
    return { ...shape, length: len, rotation: degreesOf(shape, to) }
  }
  const anchored = typeof shape.anchorX === 'number' || typeof shape.anchorY === 'number'
  const ax = anchored ? (shape.anchorX ?? 0) : 0.5, ay = anchored ? (shape.anchorY ?? 0) : 0.5
  const ox = anchored ? shape.x : shape.x + shape.width / 2, oy = anchored ? shape.y : shape.y + shape.height / 2
  const a = rad(shape.rotation), c = Math.cos(a), s = Math.sin(a)
  // 当前左上角（未旋转坐标系下 u=0, v=0）作为不动点
  const tlx = ox + (-ax * shape.width) * c - (-ay * shape.height) * s
  const tly = oy + (-ax * shape.width) * s + (-ay * shape.height) * c
  const vx = to.x - tlx, vy = to.y - tly
  const lw = Math.max(1, vx * c + vy * s), lh = Math.max(1, -vx * s + vy * c)
  const w = square ? Math.max(lw, lh) : lw, h = square ? Math.max(lw, lh) : lh
  if (anchored && shape.anchorX === 0 && shape.anchorY === 0) return { ...shape, x: tlx, y: tly, width: w, height: h }
  return { ...shape, x: tlx, y: tly, width: w, height: h, rotation: 0, anchorX: 0, anchorY: 0 }
}

const reachOf = (polygons: Polygons, o: Pt): number => polygons.reduce((m, p) => p[0]!.reduce((n, [x, y]) => Math.max(n, Math.hypot(x - o.x, y - o.y)), m), 0)

/** 一枚棋子占的地：外框 + 绕中心顺时针转的度数（和画布上棋子的 rect 一样）。 */
export interface Footprint { key: string; x: number; y: number; width: number; height: number; rotation: number }
const cornersOf = (f: Footprint): Ring => {
  const a = rad(f.rotation), c = Math.cos(a), s = Math.sin(a), cx = f.x + f.width / 2, cy = f.y + f.height / 2
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]): [number, number] => [cx + (i * f.width / 2) * c - (j * f.height / 2) * s, cy + (i * f.width / 2) * s + (j * f.height / 2) * c])
}

// ───────────────────────── 截断、盖住谁 ─────────────────────────
export interface MeasureInput {
  shape: TemplateShape
  cell: number
  /**
   * 受墙阻挡时给：和视线同一批墙（已按这个点的高度处理过）。不给 = 不截断（关了“受墙阻挡”，或没有墙）。
   * known = 限知下探过的地方（fog 的同一个判断）：没探过的墙不参与截断；给 null / 不给 = 全知，全部墙都算。
   */
  walls?: readonly WallSegment[] | null
  known?: Known | null
  /** 能计数的棋子：只给画布上现在画成“看得见的”那些（调用方按画布同一个判断凑），这里不再判断隐藏、迷雾。 */
  tokens: readonly Footprint[]
}
export interface Measured {
  /** 没截断的原范围。 */
  raw: Polygons
  /** 实际生效、画实心的部分（截断后；限知下没探过的那几块不在里面）。 */
  fill: Polygons
  /** 要画虚线轮廓的原范围：被墙截去一块，或限知下有一块没探过；都没有 = 空。 */
  dashed: Polygons
  /** 截去了东西。 */
  clipped: boolean
  /** 盖住的棋子（键）。 */
  covered: string[]
}

/** 这批墙里只留探过的（限知）。没有 known = 全部。 */
export function knownWalls(walls: readonly WallSegment[], known: Known | null | undefined): readonly WallSegment[] {
  if (!known) return walls
  return walls.filter((w) => knownShape({ type: 'segment', c: [w.p1.x, w.p1.y, w.p2.x, w.p2.y] }, known))
}

/** 从 origin 看得到的那一片（墙挡视线，开着的门放行）；原点压在墙上、算不出面 = null（不截断）。 */
export function visibleFrom(origin: Pt, radius: number, walls: readonly WallSegment[]): Ring | null {
  if (!(radius > 0) || !walls.length) return null
  const ring = computeVisibility(origin, radius + 1, walls, undefined, 'sight').map((p): [number, number] => [p.x, p.y])
  return ring.length >= 3 && polygonsArea([[[...ring, ring[0]!]]]) > 1 ? ring : null
}

/** 盖住谁：占地和范围相交的面积大于 0（只擦边不算）。 */
export function coveredBy(polygons: Polygons, tokens: readonly Footprint[]): string[] {
  if (!polygons.length) return []
  return tokens.filter((t) => polygonsArea(intersectPolygons(polygons, cornersOf(t))) > 0.5).map((t) => t.key)
}

export function measureTemplate(input: MeasureInput): Measured {
  const raw = templatePolygons(input.shape, input.cell)
  if (!raw.length) return { raw, fill: [], dashed: [], clipped: false, covered: [] }
  const origin = originOf(input.shape), walls = input.walls ? knownWalls(input.walls, input.known) : null
  const view = walls ? visibleFrom(origin, reachOf(raw, origin), walls) : null
  let fill = view ? intersectPolygons(raw, view) : raw
  const clipped = !!view && Math.abs(polygonsArea(fill) - polygonsArea(raw)) > 1
  // 限知：整块都在没探过的地方的，只留虚线，不画实心
  const hidden = input.known ? fill.filter((p) => !knownShape({ type: 'area', polygons: [p] }, input.known!)) : []
  if (hidden.length) fill = fill.filter((p) => !hidden.includes(p))
  return { raw, fill, dashed: clipped || hidden.length ? raw : [], clipped, covered: coveredBy(fill, input.tokens) }
}

/** 现成的几个坐标工具给界面用：外框（画布用）。 */
export function boundsOf(polygons: Polygons): { x: number; y: number; width: number; height: number } | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const p of polygons) for (const [x, y] of p[0] ?? []) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  return x0 <= x1 ? { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } : null
}
