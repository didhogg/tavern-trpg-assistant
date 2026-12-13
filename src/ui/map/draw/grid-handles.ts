// 网格校准的画布拉手（UNIT 4，骨架 §7.5.2；搬 tavern-map 0.4.5 网格面板的做法）：
//   「0,0」原点拉手 = 挪网格；「↘」角点（原点往右下 3 格）= 改格宽；Alt+滚轮 = 细调格宽（普通滚轮照常缩放地图）。
//   只在 [# 网格] 工作台开着时出现。拉手用 Leaflet 自带的可拖图钉（不自己写拖动）。
import L from 'leaflet'
import { effectScope, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { cellBox, gridOrigin, type GridSpec } from '../../../core/map/grid'
import type { MapCanvasCtx, MapCanvasHandle } from '../shell'

const handleIcon = (cls: string, text: string) => L.divIcon({ className: `map-grid-handle ${cls}`, html: `<span>${text}</span>`, iconSize: [26, 26], iconAnchor: [13, 13] })

export function mountGridHandles(ctx: MapCanvasCtx): MapCanvasHandle {
  const { map: lmap, proj } = ctx
  const store = useMapStore()
  const scope = effectScope()
  const on = () => store.ui?.workbench === 'grid' && !!store.gridOn
  const origin = L.marker([0, 0], { draggable: true, icon: handleIcon('map-grid-handle--origin', '0,0'), keyboard: false, zIndexOffset: 1000 })
  const scale = L.marker([0, 0], { draggable: true, icon: handleIcon('map-grid-handle--scale', '↘'), keyboard: false, zIndexOffset: 1000 })
  let dragging = false
  const corner = (g: GridSpec) => { const o = gridOrigin(g), b = cellBox(g); return { x: o.x + b.w * 3, y: o.y + b.h * 3 } }
  function place(): void {
    const g = store.gridOn
    if (!on() || !g) { origin.remove(); scale.remove(); return }
    if (!lmap.hasLayer(origin)) { origin.addTo(lmap); scale.addTo(lmap) }
    if (dragging) return
    const o = gridOrigin(g), c = corner(g)
    origin.setLatLng(proj.toLatLng(o.x, o.y))
    scale.setLatLng(proj.toLatLng(c.x, c.y))
  }
  origin.on('dragstart', () => { dragging = true })
  origin.on('drag', () => { const p = proj.toPixel(origin.getLatLng()); store.setGrid({ shiftX: -p.x, shiftY: -p.y }); const g = store.gridOn; if (g) { const c = corner(g); scale.setLatLng(proj.toLatLng(c.x, c.y)) } })
  origin.on('dragend', () => { dragging = false; place() })
  scale.on('dragstart', () => { dragging = true })
  scale.on('drag', () => {
    const g = store.gridOn
    if (!g) return
    const p = proj.toPixel(scale.getLatLng()), o = gridOrigin(g), b = cellBox(g)
    // 拉角点 = 原点到角点 3 格：格宽按横向算（六角按格子外框宽换回官方 size）
    const w = Math.max(4, (p.x - o.x) / 3)
    store.setGrid({ size: Math.round((w * (g.size / b.w)) * 100) / 100 })
  })
  scale.on('dragend', () => { dragging = false; place() })
  const container = lmap.getContainer()
  const onWheel = (e: WheelEvent) => {
    const g = store.gridOn
    if (!on() || !g || !e.altKey) return
    e.preventDefault()
    e.stopImmediatePropagation()
    store.setGrid({ size: Math.max(4, Math.round(g.size * Math.exp(-e.deltaY * 0.0015) * 100) / 100) })
  }
  container.addEventListener('wheel', onWheel, { capture: true, passive: false })
  scope.run(() => { watch(() => [on(), store.gridOn], place, { immediate: true }) })
  return { dispose: () => { scope.stop(); origin.remove(); scale.remove(); container.removeEventListener('wheel', onWheel, { capture: true }) } }
}
