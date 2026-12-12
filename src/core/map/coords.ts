// 图片地图的坐标换算（P8-1；第 0 步验证过：执行文档 §7.1）。
// 场景像素：x 向右、y 向下、原点左上（FVTT 场景同样的约定）。Leaflet 简单坐标（CRS.Simple）：lat = -y，lng = x，缩放级 z = 原图的 2^z 倍。
// 全插件只在这里换算，界面和别的模块不自己算。
import L from 'leaflet'

export const toLatLng = (x: number, y: number): L.LatLng => L.latLng(-y, x)
export const toPixel = (ll: L.LatLng): { x: number; y: number } => ({ x: ll.lng, y: -ll.lat })
export const boundsOf = (width: number, height: number): L.LatLngBounds => L.latLngBounds(toLatLng(0, height), toLatLng(width, 0))
export const cameraOf = (center: L.LatLng, zoom: number): { x: number; y: number; zoom: number } => ({ ...toPixel(center), zoom })
export const centerOf = (map: L.Map): { x: number; y: number; zoom: number } => cameraOf(map.getCenter(), map.getZoom())
