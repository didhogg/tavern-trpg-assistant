// 要素画布里的点：在 Leaflet 自带的画布渲染器上多做两件事（12-18 驾驶员定点的新样子）：
//   ① 底部柔和投影——用「向下偏 1.5px 的半透明深色圆片」模拟，不用 shadowBlur（模糊阴影 1500 个点会卡）；
//   ② 低缩放倍率（< 0.6×）时点按 pointScale 等比缩小。命中判定仍用 Leaflet 自带的半径 + 容差，不受影响。
import L from 'leaflet'
import { pointScale } from './vector'

interface DotLayer { _point: L.Point; _radius: number; _empty(): boolean; options: L.CircleMarkerOptions }
interface CanvasInternals { _drawing: boolean; _ctx: CanvasRenderingContext2D; _map: L.Map; _fillStroke(ctx: CanvasRenderingContext2D, layer: unknown): void }

export class DotCanvas extends L.Canvas {
  _updateCircle(layer: L.CircleMarker): void {
    const me = this as unknown as CanvasInternals, l = layer as unknown as DotLayer
    if (!me._drawing || l._empty()) return
    const ctx = me._ctx, p = l._point
    const r = Math.max(l._radius * pointScale(2 ** me._map.getZoom()), 1)
    ctx.beginPath(); ctx.arc(p.x, p.y + 1.5, r + 0.5, 0, Math.PI * 2, false)
    ctx.fillStyle = `rgba(0, 0, 0, ${0.34 * (l.options.opacity ?? 1)})`
    ctx.fill()
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2, false)
    me._fillStroke(ctx, layer)
  }
}
