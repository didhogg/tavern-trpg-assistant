// 场景绘图（Foundry Drawing）照原件画：填充、边线（宽 0 不画）、多边形、手绘线、椭圆、文字（字号、颜色、透明度、随绘图旋转、按框换行）。
//   形状用 sceneView 算好的几何（旋转已经在点上）；这里只换算到屏幕。
import type { ViewItem } from '../../../core/map/scene-view'

export type DrawingCtx = Pick<CanvasRenderingContext2D, 'save' | 'restore' | 'beginPath' | 'moveTo' | 'lineTo' | 'closePath' | 'fill' | 'stroke' | 'translate' | 'rotate' | 'fillText' | 'strokeText' | 'measureText'
  | 'globalAlpha' | 'fillStyle' | 'strokeStyle' | 'lineWidth' | 'lineJoin' | 'lineCap' | 'font' | 'textAlign' | 'textBaseline'>

/** 描边按官方（Drawing._getTextStyle + PreciseText.getTextStyle）：宽 = max(字号/32, 2)，亮字描黑、暗字描白。 */
const outline = (color: string): string => { const n = Number.parseInt(color.slice(1), 16); return Math.max((n >> 16) & 255, (n >> 8) & 255, n & 255) > 0.6 * 255 ? '#000000' : '#ffffff' }

/** 按框宽换行：有空格的按词，没有空格的（中文、长串）按字。 */
function wrap(ctx: DrawingCtx, text: string, width: number): string[] {
  return text.split('\n').flatMap((line) => {
    const out: string[] = []
    let cur = ''
    for (const word of line.split(/(\s+)/)) {
      if (ctx.measureText(cur + word).width <= width) { cur += word; continue }
      if (cur.trim()) { out.push(cur.trimEnd()); cur = '' }
      for (const ch of word) { if (cur && ctx.measureText(cur + ch).width > width) { out.push(cur); cur = ch } else cur += ch }
    }
    return [...out, cur.trim()]
  })
}

export function paintDrawing(ctx: DrawingCtx, item: ViewItem, k: number, at: (x: number, y: number) => [number, number], picked: boolean): void {
  const d = item.drawing, s = item.shape
  if (!d) return
  const rings: Array<Array<[number, number]>> = s.type === 'area' ? s.polygons.flat() : s.type === 'path' ? [s.points] : []
  const closed = s.type === 'area', alpha = ctx.globalAlpha
  const trace = (): void => { ctx.beginPath(); for (const ring of rings) { ring.forEach(([x, y], n) => (n ? ctx.lineTo(...at(x, y)) : ctx.moveTo(...at(x, y)))); if (closed) ctx.closePath() } }
  ctx.save()
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'
  if (closed && d.fill && d.fillAlpha > 0) { trace(); ctx.globalAlpha = alpha * d.fillAlpha; ctx.fillStyle = d.fill; ctx.fill() }
  if (d.strokeWidth > 0 && d.strokeAlpha > 0) { trace(); ctx.globalAlpha = alpha * d.strokeAlpha; ctx.strokeStyle = d.stroke; ctx.lineWidth = d.strokeWidth * k; ctx.stroke() }
  if (picked) { trace(); ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke() }
  const px = d.size * k
  if (d.text && d.box && px >= 2 && d.textAlpha > 0) {
    ctx.translate(...at(d.box.x, d.box.y)); ctx.rotate((d.box.rotation * Math.PI) / 180)
    ctx.globalAlpha = alpha * d.textAlpha; ctx.fillStyle = d.textColor; ctx.font = `${px}px ${d.font ? `"${d.font.replace(/["\\]/g, '')}", ` : ''}sans-serif`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.strokeStyle = outline(d.textColor); ctx.lineWidth = Math.max(Math.round(d.size / 32), 2) * k
    const lines = wrap(ctx, d.text, Math.max(px, d.box.width * k)), step = px * 1.2
    lines.forEach((line, n) => { const y = (n - (lines.length - 1) / 2) * step; ctx.strokeText(line, 0, y); ctx.fillText(line, 0, y) })
  }
  ctx.restore()
}
