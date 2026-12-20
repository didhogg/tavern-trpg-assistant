// 坐标系换算（P8-5B1，执行规划 §4.1）：数据是经纬度（WGS84），底图的配准写的是别的坐标系（GeoTIFF 的投影米、网墨卡托…）时，两边靠 proj4（成熟开源库，MIT，已装）换算。
//   坐标系写法认 EPSG 编号 / WKT1（GDAL 报的 coordinateSystem.wkt）；认不出的 = 'unknown'：不猜、不硬画，由界面写「认不出用的是哪种投影」（设计 §6）。
//   经纬度坐标系（WGS84 / NAD83 等 longlat）之间不做基准面平移（差在米级以内，地图尺度可忽略）。
import proj4 from 'proj4'
import { isWebMercatorCrs, lngLatToMeters, metersToLngLat } from './tile-frame'

export type CrsConverter =
  | { kind: 'degrees' }
  | { kind: 'projected'; toCrs: (lng: number, lat: number) => [number, number]; fromCrs: (x: number, y: number) => [number, number] }
  | { kind: 'unknown' }

const cache = new Map<string, CrsConverter>()
/** 配准的坐标系 → 怎么和经纬度互换。没写坐标系 = 度数（原来的做法）。 */
export function crsConverter(crs: string | undefined): CrsConverter {
  if (!crs || !crs.trim()) return { kind: 'degrees' }
  const hit = cache.get(crs)
  if (hit) return hit
  const got = build(crs)
  cache.set(crs, got)
  return got
}
function build(crs: string): CrsConverter {
  if (isWebMercatorCrs(crs)) return { kind: 'projected', toCrs: lngLatToMeters, fromCrs: metersToLngLat }
  if (/^(EPSG:)?(4326|4269|4979|CRS:?84)$/i.test(crs.trim())) return { kind: 'degrees' }
  // 纯经纬度坐标系的 WKT（GEOGCS / GEOGCRS，自定义星球的也算）：度数，不需要换算（WKT2 写法 proj4 不一定认得，但意思很清楚）
  if (/^\s*(GEOGCS|GEOGCRS|GEODCRS|GEOGRAPHICCRS)\s*\[/i.test(crs)) return { kind: 'degrees' }
  try {
    const def = crs.trim()
    const name = (new proj4.Proj(def) as unknown as { projName?: string }).projName
    // 写明是投影坐标系（PROJCS / PROJCRS）、proj4 却没读出投影（WKT2 写法它不一定认得）：不猜，当认不出
    if (/^\s*(PROJCS|PROJCRS)\s*\[/i.test(def) && (!name || name === 'longlat')) return { kind: 'unknown' }
    if (name === 'longlat') return { kind: 'degrees' }
    const conv = proj4('EPSG:4326', def)
    return { kind: 'projected', toCrs: (lng, lat) => conv.forward([lng, lat]) as [number, number], fromCrs: (x, y) => conv.inverse([x, y]) as [number, number] }
  } catch {
    return { kind: 'unknown' }
  }
}
