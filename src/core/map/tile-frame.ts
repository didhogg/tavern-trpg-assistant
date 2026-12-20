// 瓦片底图的坐标框架（P8-5B1，执行规划 §4.1）：场景像素 ↔ 网墨卡托米（EPSG:3857）↔ 瓦片 z/x/y ↔ 经纬度。纯函数，不碰 Leaflet。
//   存法没有新字段：这一层的配准（level.flags.georef，仿射六参数）用 EPSG:3857 的米：a = 每像素多少米（右为正），e = −a（下为正），c / f = 左上角的米。
//   场景像素 1 个 = 瓦片最细一级（zRef）的 1 个瓦片像素；左上角对齐到最低一级（zAlign）的瓦片格，这样所有级别的瓦片都对得上整数格。
//   换算按 OSM「Slippy map tilenames」约定（x 自西向东、y 自北向南）和 Web 墨卡托公式（pmtiles / Leaflet 同一套）。
import { readGeoref, type Georef } from './georef'
import { lngLatToWorld, worldToLngLat } from './mercator'

/** 网墨卡托一圈的米数（2π × 6378137）。 */
export const MERC_C = 2 * Math.PI * 6378137
export const TILE_PX = 256
const EPS = 1e-6

/** 一层瓦片底图的框架：zRef = 场景像素对应的瓦片级别；zAlign = 左上角对齐到哪一级的瓦片格；(ox, oy) = 左上角在 zAlign 级的瓦片格号。 */
export interface TileFrame { zRef: number; zAlign: number; ox: number; oy: number }

/** 网墨卡托世界坐标（0..1，y 向下）→ 米（y 向上）。 */
export const worldToMeters = (wx: number, wy: number): [number, number] => [(wx - 0.5) * MERC_C, (0.5 - wy) * MERC_C]
export const metersToWorld = (x: number, y: number): { wx: number; wy: number } => ({ wx: x / MERC_C + 0.5, wy: 0.5 - y / MERC_C })
export const lngLatToMeters = (lng: number, lat: number): [number, number] => { const w = lngLatToWorld(lng, lat); return worldToMeters(w.wx, w.wy) }
export const metersToLngLat = (x: number, y: number): [number, number] => { const w = metersToWorld(x, y); return worldToLngLat(w.wx, w.wy) }

/** 是不是网墨卡托的坐标系写法（EPSG:3857 / 900913 / 名字或 WKT 里写着 Mercator_Auxiliary_Sphere / Pseudo-Mercator）。 */
export const isWebMercatorCrs = (crs: string | undefined): boolean => !!crs && /(^|[^0-9])(3857|900913|3785)([^0-9]|$)|Pseudo[-_ ]?Mercator|Mercator_Auxiliary_Sphere|WebMercator|Web_Mercator/i.test(crs)

/** 一份瓦片来源在这个框架里要的信息（来自瓦片头里的真实字段）。 */
export interface TileRange { minZoom: number; maxZoom: number; /** 经纬度范围：西、南、东、北。 */ bounds: [number, number, number, number] }

/**
 * 这一层的框架和场景大小：zRef = 各份瓦片最高的级别，zAlign = 最低的级别；范围 = 各份瓦片头里范围的并集，向外扩到 zAlign 级的整格。
 * 范围不合理（东 ≤ 西、南 ≥ 北、超出网墨卡托）= null。
 */
export function frameForRanges(ranges: readonly TileRange[]): { frame: TileFrame; width: number; height: number; georef: Georef } | null {
  if (!ranges.length) return null
  const zRef = Math.max(...ranges.map((r) => r.maxZoom)), zAlign = Math.min(...ranges.map((r) => r.minZoom))
  if (!Number.isInteger(zRef) || !Number.isInteger(zAlign) || zAlign < 0 || zRef < zAlign || zRef > 30) return null
  let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity
  for (const r of ranges) {
    const [w, s, e, n] = r.bounds
    if (![w, s, e, n].every(Number.isFinite) || !(e > w) || !(n > s)) return null
    west = Math.min(west, w); south = Math.min(south, s); east = Math.max(east, e); north = Math.max(north, n)
  }
  const nw = lngLatToWorld(Math.max(-180, west), Math.min(85.0511287798066, north)), se = lngLatToWorld(Math.min(180, east), Math.max(-85.0511287798066, south))
  const n = 2 ** zAlign
  const ox = Math.max(0, Math.floor(nw.wx * n + EPS)), oy = Math.max(0, Math.floor(nw.wy * n + EPS))
  const ex = Math.min(n, Math.ceil(se.wx * n - EPS)), ey = Math.min(n, Math.ceil(se.wy * n - EPS))
  if (!(ex > ox && ey > oy)) return null
  const unit = TILE_PX * 2 ** (zRef - zAlign) // zAlign 级一格 = 多少场景像素
  const res = MERC_C / (TILE_PX * 2 ** zRef)
  const georef: Georef = { kind: 'affine', a: res, b: 0, c: (ox / n - 0.5) * MERC_C, d: 0, e: -res, f: (0.5 - oy / n) * MERC_C, source: 'tiles', crs: 'EPSG:3857' }
  return { frame: { zRef, zAlign, ox, oy }, width: (ex - ox) * unit, height: (ey - oy) * unit, georef }
}

/**
 * 从这一层已保存的配准读回框架。只认「3857 的米、不旋转、x y 同样大小、每像素米数正好是某一级瓦片像素、左上角落在整格上」的配准；
 * 别的（用户手动对齐改过、别的投影）= null：这一层按「瓦片对不齐」处理，不硬画。
 */
export function frameFromGeoref(raw: unknown): TileFrame | null {
  const g = readGeoref(raw)
  if (!g || !isWebMercatorCrs(g.crs)) return null
  const scale = Math.max(Math.abs(g.a), Math.abs(g.e))
  if (Math.abs(g.b) > scale * 1e-9 || Math.abs(g.d) > scale * 1e-9 || !(g.a > 0) || !(g.e < 0) || Math.abs(g.a + g.e) > scale * 1e-9) return null
  const z = Math.log2(MERC_C / (TILE_PX * g.a))
  const zRef = Math.round(z)
  if (Math.abs(z - zRef) > EPS || zRef < 0 || zRef > 30) return null
  const wx = g.c / MERC_C + 0.5, wy = 0.5 - g.f / MERC_C
  for (let zAlign = 0; zAlign <= zRef; zAlign++) {
    const n = 2 ** zAlign
    const x = wx * n, y = wy * n
    const tol = 0.01 / (TILE_PX * 2 ** (zRef - zAlign)) // 容差 = 最细一级的 0.01 个像素（折成这一级的瓦片格数）
    if (Math.abs(x - Math.round(x)) < tol && Math.abs(y - Math.round(y)) < tol) return { zRef, zAlign, ox: Math.round(x), oy: Math.round(y) }
  }
  return null
}

/** 瓦片级别 zm（≥ zAlign）下，场景左上角那一格的瓦片编号（场景里第 (cx, cy) 格 = 瓦片 (ox2 + cx, oy2 + cy)）。 */
export function tileOrigin(f: TileFrame, zm: number): { x: number; y: number } | null {
  if (!Number.isInteger(zm) || zm < f.zAlign) return null
  const k = 2 ** (zm - f.zAlign)
  return { x: f.ox * k, y: f.oy * k }
}
/** 场景里一格（在 zm 级，从场景左上角数起 cx, cy）→ 真实的瓦片 z/x/y。 */
export function sceneTileToXyz(f: TileFrame, zm: number, cx: number, cy: number): { z: number; x: number; y: number } | null {
  const o = tileOrigin(f, zm)
  return o ? { z: zm, x: o.x + cx, y: o.y + cy } : null
}

/** 场景像素 → 经纬度 / 反过来（按这一层的框架；和 georef 算的是同一个仿射，这里只给瓦片代码用，免得每次读配准）。 */
export function pixelToLngLat(f: TileFrame, px: number, py: number): [number, number] {
  const res = MERC_C / (TILE_PX * 2 ** f.zRef)
  const n = 2 ** f.zAlign
  return metersToLngLat((f.ox / n - 0.5) * MERC_C + px * res, (0.5 - f.oy / n) * MERC_C - py * res)
}
export function lngLatToPixel(f: TileFrame, lng: number, lat: number): [number, number] {
  const res = MERC_C / (TILE_PX * 2 ** f.zRef)
  const n = 2 ** f.zAlign
  const [mx, my] = lngLatToMeters(lng, lat)
  return [(mx - (f.ox / n - 0.5) * MERC_C) / res, ((0.5 - f.oy / n) * MERC_C - my) / res]
}

/**
 * 同一层几份瓦片底图在缩放级别 z（真实瓦片级别）的显示规则（设计 §4.6，规划裁决）：
 *   真实级别优先：这一级有真实瓦片的几份（native）排在没有的上面，各自按用户的顺序（order 小的在上）；
 *   这一级谁都没有真实瓦片：超过所有最高级 = 最高级的几份放大着画；低于所有最低级 = 最低级的几份缩小着画；夹在中间的空档 = 取级别最近的那些；
 *   不是 native 的几份仍留在下面当「缺块补位」（上面的缺块就露出下面放大的），但永远不盖住有真实瓦片的。
 * 交回每份的显示状态和叠放序（数字大 = 在上面）。
 */
export interface TileSourceRange { id: string; minZoom: number; maxZoom: number; /** 用户设的顺序，0 = 最上面。 */ order: number }
export interface TileLayerState { id: string; /** 这一级它有真实瓦片。 */ native: boolean; /** 要不要画（false = 隐藏）。 */ show: boolean; /** 叠放序，大的在上。 */ z: number }
export function layerStatesAt(sources: readonly TileSourceRange[], zm: number): TileLayerState[] {
  const nativeIds = new Set(sources.filter((s) => zm >= s.minZoom && zm <= s.maxZoom).map((s) => s.id))
  let near: Set<string> = nativeIds
  if (!nativeIds.size && sources.length) {
    const dist = (s: TileSourceRange): number => (zm < s.minZoom ? s.minZoom - zm : zm - s.maxZoom)
    const best = Math.min(...sources.map(dist))
    near = new Set(sources.filter((s) => dist(s) === best).map((s) => s.id))
  }
  const sorted = [...sources].sort((a, b) => a.order - b.order)
  const total = sorted.length
  return sorted.map((s, i) => {
    const native = nativeIds.has(s.id)
    // 没有真实瓦片的：只有「放大着补位」的（这一级高于它的最高级）才继续画；低于它最低级的缩小着画只在谁都没有真实瓦片时才画
    const fill = !native && zm > s.maxZoom
    const show = native || near.has(s.id) || fill
    return { id: s.id, native: native || (near.has(s.id) && !nativeIds.size), show, z: (native || (near.has(s.id) && !nativeIds.size) ? 1000 : 0) + (total - i) }
  })
}
