// 「几何不在 geometry 字段、要从文档自己的写法算出来」的文档（读取器登记 detail.geometryFrom = 这里的键）：FVTT Drawings 等。纯函数，原文档不改。
//   和图钉 notes（pointFields：x / y 两个字段）是同一类事：读取器登记写法，显示时才换成几何；这里集中，views.ts 只按登记的键查，不为某个格式写分支。
//   FVTT Drawing 的几何（Foundry 文档 documents/drawings.html、DrawingData：shape.type r 矩形 / e 椭圆 / p 多边形 / f 手绘线 / 旧版 c 圆；x y = 外框左上角；
//   p / f 的 points 是相对 (x, y) 的 [x0, y0, x1, y1, …]；rotation = 绕外框中心顺时针的度数；有填充（fillType ≠ 0）的 p 是封闭面，没填充的是开口线）。
import type { Geometry, Position } from 'geojson'
import type { FeatureStyle } from '../layer-draw'
import { FILL_OPACITIES, STROKE_WIDTHS } from '../layer-draw'

type Doc = Record<string, unknown>
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)

export interface DocGeometrySpec {
  geometry(doc: unknown): Geometry | null
  /** 文档自己写的外观 → 插件的要素外观（颜色、线宽、填充、虚线）；没有可用的 = undefined。 */
  style?(doc: unknown): FeatureStyle | undefined
  /** 画在图上的文字（没有 = null）：文字、字号、颜色。 */
  text?(doc: unknown): { text: string; size: number; color: string | null } | null
}

const ELLIPSE_STEPS = 64
function rotate(pts: Position[], deg: number, cx: number, cy: number): Position[] {
  if (!deg) return pts
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a)
  return pts.map(([x, y]) => [cx + (x! - cx) * c - (y! - cy) * s, cy + (x! - cx) * s + (y! - cy) * c])
}

function drawingGeometry(raw: unknown): Geometry | null {
  if (!isObj(raw) || !isObj(raw.shape)) return null
  const sh = raw.shape, x = num(raw.x), y = num(raw.y), rot = num(raw.rotation), filled = num(raw.fillType) !== 0
  const type = String(sh.type)
  let w = num(sh.width), h = num(sh.height)
  if (type === 'r' || type === 'e' || type === 'c') {
    if (type === 'c') { const r = num(sh.radius); w = h = r * 2 }
    if (!(w > 0) || !(h > 0)) return null
    const cx = x + w / 2, cy = y + h / 2
    const ring: Position[] = type === 'r'
      ? [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]
      : Array.from({ length: ELLIPSE_STEPS + 1 }, (_, i) => { const t = (i % ELLIPSE_STEPS) / ELLIPSE_STEPS * Math.PI * 2; return [cx + (w / 2) * Math.cos(t), cy + (h / 2) * Math.sin(t)] as Position })
    return { type: 'Polygon', coordinates: [rotate(ring, rot, cx, cy)] }
  }
  if (type === 'p' || type === 'f') {
    const flat = Array.isArray(sh.points) ? sh.points.filter((n): n is number => typeof n === 'number' && Number.isFinite(n)) : []
    if (flat.length < 4) return null
    const rel: Position[] = []
    for (let i = 0; i + 1 < flat.length; i += 2) rel.push([flat[i]!, flat[i + 1]!])
    // 旋转中心 = 外框中心：shape 里写了宽高用它，没写（0）用点的外框
    const xs = rel.map((p) => p[0]!), ys = rel.map((p) => p[1]!)
    const bw = w > 0 ? w : Math.max(...xs) - Math.min(...xs), bh = h > 0 ? h : Math.max(...ys) - Math.min(...ys)
    const pts = rel.map(([px, py]) => [x + px!, y + py!] as Position)
    const cx = x + bw / 2, cy = y + bh / 2
    const placed = rotate(pts, rot, cx, cy)
    if (filled && placed.length >= 3) {
      const first = placed[0]!, last = placed[placed.length - 1]!
      return { type: 'Polygon', coordinates: [first[0] === last[0] && first[1] === last[1] ? placed : [...placed, first]] }
    }
    return { type: 'LineString', coordinates: placed }
  }
  return null
}

const nearest = <T extends number>(list: readonly T[], v: number): T => list.reduce((best, c) => (Math.abs(c - v) < Math.abs(best - v) ? c : best), list[0]!)
function drawingStyle(raw: unknown): FeatureStyle | undefined {
  if (!isObj(raw)) return undefined
  const out: FeatureStyle = {}
  const filled = num(raw.fillType) !== 0
  const strokeA = num(raw.strokeAlpha, 1), strokeW = num(raw.strokeWidth, 8)
  const fillC = typeof raw.fillColor === 'string' ? raw.fillColor : null, strokeC = typeof raw.strokeColor === 'string' ? raw.strokeColor : null
  const color = filled && fillC ? fillC : strokeC ?? fillC
  if (color && /^#[0-9a-f]{6}$/i.test(color)) out.color = color
  out.fillOpacity = filled ? nearest(FILL_OPACITIES, num(raw.fillAlpha, 0.5)) : 0
  out.strokeWidth = strokeW <= 3 ? STROKE_WIDTHS[0] : strokeW <= 8 ? STROKE_WIDTHS[1] : STROKE_WIDTHS[2]
  if (strokeW <= 0 || strokeA <= 0) out.borderStyle = 'none'
  return out
}
function drawingText(raw: unknown): { text: string; size: number; color: string | null } | null {
  if (!isObj(raw) || typeof raw.text !== 'string' || !raw.text.trim()) return null
  return { text: raw.text, size: num(raw.fontSize, 48), color: typeof raw.textColor === 'string' ? raw.textColor : null }
}

/** 登记表：读取器在目录项 detail.geometryFrom 写这里的键。要支持别的「文档自己带几何写法」的格式，在这里加一行。 */
export const DOC_GEOMETRY: Readonly<Record<string, DocGeometrySpec>> = {
  'fvtt-drawing': { geometry: drawingGeometry, style: drawingStyle, text: drawingText },
}

/** 详情里「状态」那一行：是秘密才写。图块和绘图同一句。 */
export const SECRET_TEXT = '秘密，限知下看不到'
const SHAPE_NAMES: Record<string, string> = { r: '矩形', e: '椭圆', c: '圆', p: '多边形', f: '手绘线' }
const FILL_NAMES: Record<number, string> = { 0: '无填充', 1: '纯色填充', 2: '图案填充' }
const pct = (v: number): string => `${Math.round(v * 100)}%`
/**
 * 右栏详情要多出的行（设计 §9.6）：FVTT 绘图。不是绘图（没有 shape）= null。
 * 形状、线（颜色 / 宽 / 不透明度）、填充；有文字再加文字内容、字号、颜色；叠放（作者写的 sort）、状态（是秘密才有）。
 */
export function drawingFacts(raw: unknown): Array<{ key: string; label: string; text: string }> | null {
  if (!isObj(raw) || !isObj(raw.shape) || typeof raw.shape.type !== 'string') return null
  const rows: Array<{ key: string; label: string; text: string }> = []
  const text = drawingText(raw)
  rows.push({ key: 'shape', label: '形状', text: text ? `文字框（${SHAPE_NAMES[raw.shape.type] ?? raw.shape.type}）` : SHAPE_NAMES[raw.shape.type] ?? `未知（${raw.shape.type}）` })
  if (text) {
    rows.push({ key: 'text', label: '文字', text: text.text })
    rows.push({ key: 'font', label: '字号', text: `${text.size} 像素` })
    if (text.color) rows.push({ key: 'color', label: '颜色', text: text.color })
  }
  const w = num(raw.strokeWidth, 8), sc = typeof raw.strokeColor === 'string' ? raw.strokeColor : null
  rows.push({ key: 'stroke', label: '线', text: w <= 0 ? '无线' : `${sc ?? '默认色'} · ${w} 像素 · 不透明度 ${pct(num(raw.strokeAlpha, 1))}` })
  const ft = num(raw.fillType)
  rows.push({ key: 'fill', label: '填充', text: ft === 0 ? FILL_NAMES[0]! : `${FILL_NAMES[ft] ?? `类型 ${ft}`} · ${typeof raw.fillColor === 'string' ? raw.fillColor : '默认色'} · 不透明度 ${pct(num(raw.fillAlpha, 0.5))}` })
  if (typeof raw.sort === 'number') rows.push({ key: 'sort', label: '叠放', text: `层序值 ${raw.sort}（越大越靠上）` })
  if (raw.hidden === true) rows.push({ key: 'hidden', label: '状态', text: SECRET_TEXT })
  return rows
}
