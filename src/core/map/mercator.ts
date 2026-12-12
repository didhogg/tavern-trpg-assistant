// 网墨卡托瓦片的纯换算（不碰 Leaflet，单元测试能直接跑）。
// 瓦片底图（网墨卡托，P8 UNIT 3；P8-1 第 0 步验证：Leaflet CRS.EPSG3857 + 瓦片）：场景像素 = 世界坐标（0..1，tavern-map 原坐标）减去 worldBounds 左上角，
// 再乘「最高缩放级的世界像素」256 × 2^maxZoom。这样场景宽高就是最细一级瓦片拼起来的像素，和图片地图一个意思。
export interface MercatorFrame { minX: number; minY: number; scale: number }
export function mercatorFrame(tile: { maxZoom: number; worldBounds?: { minX: number; minY: number } }): MercatorFrame {
  return { minX: tile.worldBounds?.minX ?? 0, minY: tile.worldBounds?.minY ?? 0, scale: 256 * 2 ** tile.maxZoom }
}
/** 世界坐标（0..1）→ 场景像素。 */
export const worldToPixel = (f: MercatorFrame, wx: number, wy: number): { x: number; y: number } => ({ x: (wx - f.minX) * f.scale, y: (wy - f.minY) * f.scale })
export const pixelToWorld = (f: MercatorFrame, x: number, y: number): { wx: number; wy: number } => ({ wx: f.minX + x / f.scale, wy: f.minY + y / f.scale })
/** 世界坐标 ↔ 经纬度（网墨卡托）。 */
export const worldToLngLat = (wx: number, wy: number): [number, number] => [wx * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - 2 * wy))) * 180) / Math.PI]
export const lngLatToWorld = (lng: number, lat: number): { wx: number; wy: number } => {
  const r = (lat * Math.PI) / 180
  return { wx: (lng + 180) / 360, wy: (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 }
}
