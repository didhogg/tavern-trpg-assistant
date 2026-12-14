// 地理配准（P8-F，执行文档 §3 / §4 A4）：一层楼的底图像素 ↔ 经纬度（或文件自己的地理坐标）。
//   存在 level.flags["trpg-assistant"].georef，一种形状：仿射六参数（同 world file 的写法，GDAL / QGIS 通用）：
//     地理 x = a·像素x + b·像素y + c ；地理 y = d·像素x + e·像素y + f      （像素 = 场景像素，左上角为原点、按格角算）
//   来源只记一笔（svg 根节点经纬范围 / world file / 以后的 GeoTIFF），不改原文件。crs 原样留着（.prj 文本或 EPSG 编号），换算投影是 F-B 的事。
// 有了它，经纬度的数据原样存（layer.space = 'lnglat'），画的时候再换成像素；不再「按外框铺满」去猜。
import { z } from 'zod'

export const georefSchema = z.looseObject({
  kind: z.literal('affine'),
  a: z.number(), b: z.number(), c: z.number(), d: z.number(), e: z.number(), f: z.number(),
  source: z.string().optional(),
  crs: z.string().optional(),
})
export type Georef = z.infer<typeof georefSchema>

/** 读一份配准（坏的 / 没有 = null；退化成一条线的也算坏）。 */
export function readGeoref(raw: unknown): Georef | null {
  const p = georefSchema.safeParse(raw)
  if (!p.success) return null
  return Math.abs(p.data.a * p.data.e - p.data.b * p.data.d) > 1e-15 ? p.data : null
}

/** 经纬范围（西南东北）铺满 width×height 的底图（等距圆柱 / 简单经纬度图）。 */
export function boundsGeoref(b: { west: number; south: number; east: number; north: number }, width: number, height: number, source: string): Georef | null {
  if (!(width > 0 && height > 0) || !(b.east > b.west) || !(b.north > b.south)) return null
  return { kind: 'affine', a: (b.east - b.west) / width, b: 0, c: b.west, d: 0, e: -(b.north - b.south) / height, f: b.north, source }
}

/** 地理坐标 → 场景像素。 */
export function geoToPx(g: Georef): (x: number, y: number) => [number, number] {
  const det = g.a * g.e - g.b * g.d
  return (x, y) => { const dx = x - g.c, dy = y - g.f; return [(g.e * dx - g.b * dy) / det, (g.a * dy - g.d * dx) / det] }
}
/** 场景像素 → 地理坐标。 */
export const pxToGeo = (g: Georef) => (x: number, y: number): [number, number] => [g.a * x + g.b * y + g.c, g.d * x + g.e * y + g.f]

/** 底图缩放了（换了尺寸的图）：配准跟着缩。 */
export const scaleGeoref = (g: Georef, sx: number, sy: number): Georef => ({ ...g, a: g.a / sx, b: g.b / sy, d: g.d / sx, e: g.e / sy })

/**
 * world file（.pgw .jgw .tfw .wld …，六行：A D B E C F）。C、F 是左上角像素的「中心」，换成格角。
 * 不是六个数 = null。
 */
export function worldFileGeoref(text: string): Georef | null {
  const n = text.split(/\s+/).filter(Boolean).map(Number)
  if (n.length < 6 || n.slice(0, 6).some((v) => !Number.isFinite(v))) return null
  const [A, D, B, E, C, F] = n as [number, number, number, number, number, number]
  return readGeoref({ kind: 'affine', a: A, b: B, c: C - A / 2 - B / 2, d: D, e: E, f: F - D / 2 - E / 2, source: 'world-file' })
}

/** world file 的扩展名（图片扩展名的变体 + 通用的 wld）。 */
export const WORLD_FILE_EXT = ['wld', 'pgw', 'pngw', 'jgw', 'jpgw', 'jpegw', 'tfw', 'tifw', 'gfw', 'gifw', 'wpw', 'webpw', 'svgw']

/**
 * SVG 根节点上作者写的经纬范围（Toril GIS 导出：data-map-west / south / east / north + viewBox）。
 * 没写 = null。只认根节点属性，不猜。
 */
export function svgGeoref(svgText: string, width: number, height: number): Georef | null {
  const root = /<svg\b[^>]*>/i.exec(svgText)?.[0]
  if (!root) return null
  const attr = (k: string): number | null => { const m = new RegExp(`\\b${k}\\s*=\\s*"([^"]*)"`, 'i').exec(root); const v = m ? Number(m[1]) : NaN; return Number.isFinite(v) ? v : null }
  const west = attr('data-map-west'), south = attr('data-map-south'), east = attr('data-map-east'), north = attr('data-map-north')
  if (west === null || south === null || east === null || north === null) return null
  return boundsGeoref({ west, south, east, north }, width, height, 'svg-bounds')
}
