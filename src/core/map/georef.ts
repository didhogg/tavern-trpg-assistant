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

// ───────── 用户明确指定的配准（F3 收尾，驾驶员 12-14：不按数值大小猜坐标，不无依据地拉伸到图片） ─────────
export interface DataRect { minX: number; minY: number; maxX: number; maxY: number }
export interface PxRect { x: number; y: number; width: number; height: number }
/**
 * 「数据的这个范围 = 图上的这块像素」：用户指定的数据范围映射到用户指定的像素矩形（仿射、无旋转）。
 * yDown = 数据的 y 轴向下（和图片像素同向，例如 SVG 画布坐标）；false = y 向上（多数地理 / 平面坐标）。
 */
export function georefFromRanges(data: DataRect, px: PxRect, yDown: boolean, crs?: string): Georef {
  const w = data.maxX - data.minX, h = data.maxY - data.minY
  if (!(w > 0 && h > 0 && px.width > 0 && px.height > 0)) throw new Error('数据范围和像素范围都要有宽有高')
  const a = w / px.width, e = (yDown ? 1 : -1) * (h / px.height)
  return { kind: 'affine', a, b: 0, c: data.minX - px.x * a, d: 0, e, f: (yDown ? data.minY : data.maxY) - px.y * e, source: 'user-range', ...(crs ? { crs } : {}) }
}
/**
 * 控制点配准：几对「图上像素 ↔ 数据坐标」按最小二乘解仿射六参数（同 GDAL GDALGCPsToGeoTransform 的做法：
 * gcore/gdal_misc.cpp，以点的重心为原点解正规方程）。至少 3 对、不能共线；交回配准和每个点的残差（数据坐标单位）。
 */
export function georefFromPoints(pairs: ReadonlyArray<{ px: { x: number; y: number }; data: { x: number; y: number } }>, crs?: string): { georef: Georef; residuals: number[] } {
  const n = pairs.length
  if (n < 3) throw new Error('控制点至少要 3 对')
  const mx = pairs.reduce((s, p) => s + p.px.x, 0) / n, my = pairs.reduce((s, p) => s + p.px.y, 0) / n
  let sxx = 0, sxy = 0, syy = 0
  for (const p of pairs) { const dx = p.px.x - mx, dy = p.px.y - my; sxx += dx * dx; sxy += dx * dy; syy += dy * dy }
  const det = sxx * syy - sxy * sxy
  if (Math.abs(det) < 1e-12 * Math.max(1, sxx * syy)) throw new Error('控制点共线，解不出配准')
  const solve = (val: (p: (typeof pairs)[number]) => number): [number, number, number] => {
    const mv = pairs.reduce((s, p) => s + val(p), 0) / n
    let sxv = 0, syv = 0
    for (const p of pairs) { const dv = val(p) - mv; sxv += (p.px.x - mx) * dv; syv += (p.px.y - my) * dv }
    const ca = (sxv * syy - syv * sxy) / det, cb = (syv * sxx - sxv * sxy) / det
    return [ca, cb, mv - ca * mx - cb * my]
  }
  const [a, b, c] = solve((p) => p.data.x), [d, e, f] = solve((p) => p.data.y)
  const g: Georef = { kind: 'affine', a, b, c, d, e, f, source: 'user-points', ...(crs ? { crs } : {}) }
  const residuals = pairs.map((p) => Math.hypot(a * p.px.x + b * p.px.y + c - p.data.x, d * p.px.x + e * p.px.y + f - p.data.y))
  return { georef: g, residuals }
}
