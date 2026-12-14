// 图片地图的坐标换算（P8-1；第 0 步验证过：执行文档 §7.1）。
// 场景像素：x 向右、y 向下、原点左上（FVTT 场景同样的约定）。Leaflet 简单坐标（CRS.Simple）：lat = -y，lng = x，缩放级 z = 原图的 2^z 倍。
// 全插件只在这里换算，界面和别的模块不自己算。
import L from 'leaflet'

export const toLatLng = (x: number, y: number): L.LatLng => L.latLng(-y, x)
export const toPixel = (ll: L.LatLng): { x: number; y: number } => ({ x: ll.lng, y: -ll.lat })
export const boundsOf = (width: number, height: number): L.LatLngBounds => L.latLngBounds(toLatLng(0, height), toLatLng(width, 0))
export const cameraOf = (center: L.LatLng, zoom: number): { x: number; y: number; zoom: number } => ({ ...toPixel(center), zoom })
export const centerOf = (map: L.Map): { x: number; y: number; zoom: number } => cameraOf(map.getCenter(), map.getZoom())

/** 场景像素 ↔ 地图坐标的一套换算（画布图层只经它换算；以后瓦片底图换一套，图层不用改）。 */
export interface MapProjection { toLatLng: (x: number, y: number) => L.LatLng; toPixel: (ll: L.LatLng) => { x: number; y: number } }
export const pixelProjection: MapProjection = { toLatLng, toPixel }

import { lngLatToWorld, pixelToWorld, worldToLngLat, worldToPixel, type MercatorFrame } from '../../core/map/mercator'
export { mercatorFrame, worldToPixel, pixelToWorld, worldToLngLat, lngLatToWorld, type MercatorFrame } from '../../core/map/mercator'

/** 网墨卡托瓦片底图的一套换算（Leaflet 地图用 CRS.EPSG3857）。 */
export function mercatorProjection(f: MercatorFrame): MapProjection {
  return {
    toLatLng: (x, y) => { const w = pixelToWorld(f, x, y); const [lng, lat] = worldToLngLat(w.wx, w.wy); return L.latLng(lat, lng) },
    toPixel: (ll) => { const w = lngLatToWorld(ll.lng, ll.lat); return worldToPixel(f, w.wx, w.wy) },
  }
}
