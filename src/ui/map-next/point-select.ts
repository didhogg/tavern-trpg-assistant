// 选中的点（12-18 驾驶员定）：本体轻微放大（×1.15）+ 外围两层低不透明度的主题色光晕（没有硬边、不套同心环、里面不嵌别的点）。
// 工具里的 [选择] 态（canvas/tools-draw.ts）和平时选中一个点（canvas/ 里的选中环）共用这一份。线 / 面的选中画法不变。
import L from 'leaflet'
import { POINT_EDGE, POINT_PX, pointScale } from './vector'

/** icon = 这个点画的是自定义图标（屏幕边长 px）：图标本体不变色、不加实心圆，只加外围两层光晕（设计 §10.14 缺口 3）。 */
export function softSelectLayers(center: L.LatLngExpression, color: string, size: keyof typeof POINT_PX | undefined, zoom: number, renderer: L.Renderer, pane?: string, icon?: number): L.Layer[] {
  const base = { renderer, interactive: false, ...(pane ? { pane } : {}) }
  if (icon) {
    const q = icon / 2 + 1
    return [L.circleMarker(center, { ...base, radius: q + 9, className: 'mn-sel-glow mn-sel-glow--out', stroke: false }), L.circleMarker(center, { ...base, radius: q + 5, className: 'mn-sel-glow', stroke: false })]
  }
  const r = POINT_PX[size ?? 'sm'] * pointScale(2 ** zoom) * 1.15
  return [
    L.circleMarker(center, { ...base, radius: r + 9, className: 'mn-sel-glow mn-sel-glow--out', stroke: false }),
    L.circleMarker(center, { ...base, radius: r + 5, className: 'mn-sel-glow', stroke: false }),
    L.circleMarker(center, { ...base, radius: r, className: 'mn-sel-body', color: POINT_EDGE, weight: 1.5, fillColor: color, fillOpacity: 1 }),
  ]
}

/** 点的「临时聚焦」（悬停画布 / 悬停列表 / 拖图钉吸中 / 画点命中已有点，全部共用）：本体 ×1.2 放大 + 贴身 2px 暖金细边（外边缘 = 本体边，零外扩）+ 加深投影；150ms 缩放进入。 */
export function focusLayers(center: L.LatLngExpression, color: string, size: keyof typeof POINT_PX | undefined, zoom: number, renderer: L.Renderer, pane?: string, icon?: number): L.Layer[] {
  const base = { renderer, interactive: false, ...(pane ? { pane } : {}) }
  if (icon) return [L.circleMarker(center, { ...base, radius: icon / 2 + 3, className: 'mn-focus-shadow', stroke: false })]
  const r = POINT_PX[size ?? 'sm'] * pointScale(2 ** zoom) * 1.2
  return [
    L.circleMarker(center, { ...base, radius: r + 1, className: 'mn-focus-shadow', stroke: false }),
    L.circleMarker(center, { ...base, radius: Math.max(1, r - 1), className: 'mn-focus-body', color: '#FFD36B', weight: 2, fillColor: color, fillOpacity: 1 }),
  ]
}
