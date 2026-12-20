// 画布上的地理栅格（P8-5B1，执行规划 §4.2「地理栅格」）：按视野把原图分成 256 像素的块，一块一块向 GDAL 要（原图上的窗口缩放到 256×256，每个波段一份数值），
//   再按 core/map/raster-style.ts 的规则上色画出来。原图像素 = 场景像素（栅格自己的尺寸就是场景大小），所以块的窗口直接按场景像素算。
//   复用 Leaflet 的 GridLayer（取消、缓存、跟着缩放的块管理）；上色规则是设计 §8A.1 的产品规则，自写。
import L from 'leaflet'
import { bandsFor, paint, stretchOf, type RasterMode, type Stretch } from '../../core/map/raster-style'
import type { WindowData } from '../../core/map/sources/readers/gdal'

export interface RasterLayerOpts {
  width: number
  height: number
  mode: RasterMode
  pane: string
  /** 向后台要一块：原图窗口缩放到 out 大小，返回每个波段的数值。 */
  render: (win: { x: number; y: number; w: number; h: number }, out: { w: number; h: number }, bands: number[], nearest: boolean) => Promise<WindowData>
}
export interface RasterLayer { layer: L.GridLayer; stats: { failed: number; lastError: string }; destroy(): void }

const TILE = 256
export async function createRasterLayer(lf: L.Map, o: RasterLayerOpts): Promise<RasterLayer> {
  const stats = { failed: 0, lastError: '' }
  const bands = bandsFor(o.mode)
  const nearest = o.mode.kind === 'palette'
  // 拉伸范围：先看一张整图的缩略（一次），灰度才需要；彩色按原值 0–255
  let stretch: Stretch | null = null
  if (o.mode.kind === 'gray') {
    const s = Math.min(1, 512 / Math.max(o.width, o.height))
    const ow = Math.max(1, Math.round(o.width * s)), oh = Math.max(1, Math.round(o.height * s))
    stretch = stretchOf((await o.render({ x: 0, y: 0, w: o.width, h: o.height }, { w: ow, h: oh }, bands, false)).bands[0]!)
  }
  const Cls = L.GridLayer.extend({
    createTile(coords: L.Coords, done: L.DoneCallback) {
      const cv = document.createElement('canvas')
      cv.width = cv.height = TILE
      const unit = TILE / 2 ** coords.z // 这一块在场景里占多少像素（缩小时 > 256）
      const x0 = coords.x * unit, y0 = coords.y * unit
      const x1 = Math.min(o.width, x0 + unit), y1 = Math.min(o.height, y0 + unit)
      if (!(x1 > Math.max(0, x0)) || !(y1 > Math.max(0, y0))) { setTimeout(() => done(undefined, cv), 0); return cv }
      const sx = Math.max(0, x0), sy = Math.max(0, y0)
      const win = { x: Math.floor(sx), y: Math.floor(sy), w: Math.max(1, Math.ceil(x1) - Math.floor(sx)), h: Math.max(1, Math.ceil(y1) - Math.floor(sy)) }
      const k = TILE / unit // 场景像素 → 块像素
      const ow = Math.max(1, Math.min(TILE, Math.round(win.w * k))), oh = Math.max(1, Math.min(TILE, Math.round(win.h * k)))
      o.render(win, { w: ow, h: oh }, bands, nearest).then((data) => {
        const img = new ImageData(ow, oh)
        paint(o.mode, data.bands, stretch, img.data)
        const c2 = cv.getContext('2d')!
        c2.putImageData(img, Math.round((win.x - x0) * k), Math.round((win.y - y0) * k))
        done(undefined, cv)
      }).catch((e: unknown) => { stats.failed++; stats.lastError = e instanceof Error ? e.message : String(e); done(undefined, cv) })
      return cv
    },
  })
  const layer = new (Cls as unknown as new (opts: L.GridLayerOptions) => L.GridLayer)({ pane: o.pane, tileSize: TILE, maxNativeZoom: 0, minZoom: -40, maxZoom: 40, bounds: L.latLngBounds([-o.height, 0], [0, o.width]), keepBuffer: 1, updateWhenZooming: false, className: 'mn-rasterlayer' })
  layer.addTo(lf)
  return { layer, stats, destroy: () => { layer.remove() } }
}
