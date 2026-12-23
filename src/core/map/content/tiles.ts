// 按范围取在线瓦片（P8-2 第二步）：给一个经纬度范围和缩放等级，算出要哪些瓦片、地址是什么；只取这些，不整站抓。
//   瓦片编号照 OSM「Slippy map tilenames」约定（wiki.openstreetmap.org/wiki/Slippy_map_tilenames，Web 墨卡托，x 从西往东、y 从北往南）；
//   TMS 方案的 y 从南往北（TileJSON 规范 scheme = tms），地址里 {-y} 同样指翻过来的 y（Leaflet 的写法）。
import type { TileService } from '../sources/builders/tiles'

export interface TileId { z: number; x: number; y: number }
export interface LngLatBox { west: number; south: number; east: number; north: number }

/** 一次最多取多少块（防止一个没有视口的请求变成整站抓取）。 */
export const MAX_TILES = 256

const MERC_LAT = 85.0511287798066
const clampLat = (v: number): number => Math.max(-MERC_LAT, Math.min(MERC_LAT, v))
const fx = (lng: number, z: number): number => ((lng + 180) / 360) * 2 ** z
const fy = (lat: number, z: number): number => { const r = (clampLat(lat) * Math.PI) / 180; return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z }
export const lngToTileX = (lng: number, z: number): number => Math.floor(fx(lng, z))
export const latToTileY = (lat: number, z: number): number => Math.floor(fy(lat, z))
/** 范围的东 / 南边正好落在瓦片边上：那一块不算（只碰到边，不覆盖）。 */
const lastOf = (v: number): number => { const r = Math.round(v); return Math.abs(v - r) < 1e-9 ? r - 1 : Math.floor(v) }
/** 一块瓦片的经纬范围（西北角 = (x, y)，东南角 = (x + 1, y + 1)）。 */
export function tileBox(t: TileId): LngLatBox {
  const n = 2 ** t.z
  const lng = (x: number) => (x / n) * 360 - 180
  const lat = (y: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI
  return { west: lng(t.x), east: lng(t.x + 1), north: lat(t.y), south: lat(t.y + 1) }
}

/** 范围 ∩ 服务范围 在缩放 z 下覆盖的瓦片；缩放超出服务范围 / 范围不相交 = 空，写明原因；超过上限 = 报错（要缩小范围）。 */
export function tilesIn(s: TileService, view: LngLatBox, z: number, max = MAX_TILES): { tiles: TileId[]; problems: string[] } {
  if (!Number.isInteger(z) || z < s.minzoom || z > s.maxzoom) return { tiles: [], problems: [`缩放 ${z} 不在服务提供的 ${s.minzoom}–${s.maxzoom} 之内`] }
  const [bw, bs, be, bn] = s.bounds
  const west = Math.max(view.west, bw), east = Math.min(view.east, be), south = Math.max(view.south, bs), north = Math.min(view.north, bn)
  if (!(west < east && south < north)) return { tiles: [], problems: ['要的范围不在服务范围之内'] }
  const last = 2 ** z - 1
  const x0 = Math.max(0, lngToTileX(west, z)), x1 = Math.min(last, lastOf(fx(east, z)))
  const y0 = Math.max(0, latToTileY(north, z)), y1 = Math.min(last, lastOf(fy(south, z)))
  const count = (x1 - x0 + 1) * (y1 - y0 + 1)
  if (count > max) throw new Error(`这个范围在缩放 ${z} 要 ${count} 块瓦片，超过一次 ${max} 块的上限：请缩小范围或降低缩放`)
  const tiles: TileId[] = []
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) tiles.push({ z, x, y })
  return { tiles, problems: [] }
}

/** 瓦片地址：按 x + y 轮换子域名模板；TMS 的 y 翻过来。 */
export function tileUrl(s: TileService, t: TileId): string {
  const m = s.matrix?.[t.z]
  if (m) return s.tiles[(t.x + t.y) % s.tiles.length]!.replaceAll('{TileMatrix}', encodeURIComponent(m.id)).replaceAll('{TileCol}', String(t.x)).replaceAll('{TileRow}', String(t.y))
  const tpl = s.tiles[(t.x + t.y) % s.tiles.length]!
  const flipped = 2 ** t.z - 1 - t.y
  const y = s.scheme === 'tms' ? flipped : t.y
  return tpl.replaceAll('{z}', String(t.z)).replaceAll('{x}', String(t.x)).replaceAll('{-y}', String(flipped)).replaceAll('{y}', String(y))
}

export const tileKey = (t: TileId): string => `${t.z}/${t.x}/${t.y}`
