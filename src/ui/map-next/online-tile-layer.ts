// 在线瓦片底图（P8-5B1，执行规划 §4.2「在线瓦片」）：XYZ / TMS / TileJSON 服务按视野一块一块取（Leaflet GridLayer 管取消和缓存），
//   取块走插件自己的读取缓存（content/service.ts serviceTiles：先看缓存、再联网、取到存缓存；缺的块如实列出原因，不拿别的块冒充）。
//   场景框架同本地瓦片（core/map/tile-frame.ts）：Leaflet 给的 z 是场景里的瓦片级别，真实级别 = z + zRef。署名（attribution）随图显示（设计 §7）。
import L from 'leaflet'
import { tileBox, type LngLatBox } from '../../core/map/content/tiles'
import { tileOrigin, type TileFrame } from '../../core/map/tile-frame'

export interface OnlineTileResult { state: 'cached' | 'fetched' | 'missing'; bytes?: Blob; reason?: string }
export interface OnlineLayerOpts {
  frame: TileFrame
  minzoom: number
  maxzoom: number
  pane: string
  bounds: L.LatLngBounds
  /** 取一块：真实瓦片 z/x/y 的经纬度范围（略向里缩，免得边上被算进邻块）和缩放级别。 */
  fetchTile: (box: LngLatBox, z: number, signal?: AbortSignal) => Promise<OnlineTileResult[]>
}
export interface OnlineLayer { layer: L.GridLayer; stats: { failed: number; shown: number; lastError: string }; destroy(): void }

export function createOnlineLayer(lf: L.Map, o: OnlineLayerOpts): OnlineLayer {
  const stats = { failed: 0, shown: 0, lastError: '' }
  const maxNative = Math.min(o.maxzoom, o.frame.zRef)
  const Cls = L.GridLayer.extend({
    createTile(coords: L.Coords, done: L.DoneCallback) {
      const img = document.createElement('img')
      img.alt = ''
      const zm = coords.z + o.frame.zRef
      const org = tileOrigin(o.frame, zm)
      if (!org || zm < o.minzoom || zm > o.maxzoom) { img.style.display = 'none'; setTimeout(() => done(undefined, img), 0); return img }
      const t = { z: zm, x: org.x + coords.x, y: org.y + coords.y }
      const b = tileBox(t), e = 1e-9
      const ctl = new AbortController()
      ;(img as unknown as { cancel?: () => void }).cancel = () => ctl.abort()
      o.fetchTile({ west: b.west + e, east: b.east - e, north: b.north - e, south: b.south + e }, zm, ctl.signal).then((rs) => {
        const r = rs[0]
        if (r?.bytes && r.state !== 'missing') { img.src = URL.createObjectURL(r.bytes); img.onload = () => URL.revokeObjectURL(img.src); stats.shown++ }
        else { img.style.display = 'none'; stats.failed++; stats.lastError = r?.reason ?? '没有这一块' }
        done(undefined, img)
      }).catch((err: unknown) => {
        if ((err as { name?: string })?.name !== 'AbortError') { stats.failed++; stats.lastError = err instanceof Error ? err.message : String(err) }
        img.style.display = 'none'; done(undefined, img)
      })
      return img
    },
  })
  const layer = new (Cls as unknown as new (opts: L.GridLayerOptions) => L.GridLayer)({ pane: o.pane, tileSize: 256, minNativeZoom: Math.min(o.minzoom, maxNative) - o.frame.zRef, maxNativeZoom: maxNative - o.frame.zRef, minZoom: -40, maxZoom: 40, bounds: o.bounds, keepBuffer: 1, updateWhenZooming: false, className: 'mn-tilelayer' })
  layer.addTo(lf)
  return { layer, stats, destroy: () => { layer.remove() } }
}
