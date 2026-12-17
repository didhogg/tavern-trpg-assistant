// 选中的点（12-18 驾驶员定）：本体轻微放大（×1.15）+ 外围两层低不透明度的主题色光晕（没有硬边、不套同心环、里面不嵌别的点）。
// 工具里的 [选择] 态（tool-canvas）和平时选中一个点（party-canvas 的选中环）共用这一份。线 / 面的选中画法不变。
import L from 'leaflet'
import { POINT_EDGE, POINT_PX, pointScale } from './vector'

export function softSelectLayers(center: L.LatLngExpression, color: string, size: keyof typeof POINT_PX | undefined, zoom: number, renderer: L.Renderer, pane?: string): L.Layer[] {
  const r = POINT_PX[size ?? 'sm'] * pointScale(2 ** zoom) * 1.15
  const base = { renderer, interactive: false, ...(pane ? { pane } : {}) }
  return [
    L.circleMarker(center, { ...base, radius: r + 9, className: 'mn-sel-glow mn-sel-glow--out', stroke: false }),
    L.circleMarker(center, { ...base, radius: r + 5, className: 'mn-sel-glow', stroke: false }),
    L.circleMarker(center, { ...base, radius: r, className: 'mn-sel-body', color: POINT_EDGE, weight: 1.5, fillColor: color, fillOpacity: 1 }),
  ]
}
