// 坐标系（P8-F B3：.prj / GeoPackage 坐标系定义 / EPSG / 自定义 GCS）：插件导入的所有 GIS 都在这里统一换算，读取器自己不换。
//   地理坐标系（WKT 以 GEOGCS 开头，含 Toril 这类自定义的 GCS）= 本来就是经纬度度数，原样用（显示不需要换椭球）；
//   投影坐标系（PROJCS，单位是米等）→ proj4（MIT）换成 WGS84 经纬度，坐标第三位（高度）原样留着；
//   认不出 / 'undefined' = 不换，留原坐标（界面「认出：」写明）。
import type { Geometry, Position } from 'geojson'
import type { ParsedTable } from './tavern-map/overlay-read'

export type CrsKind = 'geographic' | 'projected' | 'unknown'

/** WKT（.prj 原文 / gpkg_spatial_ref_sys.definition）是哪类。EPSG:xxxx 写法交 proj4 自己认。 */
export function crsKind(def: string | undefined | null): CrsKind {
  const t = (def ?? '').trim()
  if (/^(GEOGCS|GEOGCRS|GEODCRS)\[/i.test(t) || /^EPSG:4326$/i.test(t)) return 'geographic'
  if (/^(PROJCS|PROJCRS)\[/i.test(t) || /^EPSG:\d+$/i.test(t) || /^\+proj=/.test(t)) return 'projected'
  return 'unknown'
}

/** WKT 里写的名字（GEOGCS["Toril GCS", …] → Toril GCS）。 */
export const crsName = (def: string): string => /^[A-Z]+\["([^"]*)"/i.exec(def.trim())?.[1] ?? def.slice(0, 40)

function mapCoords(g: Geometry | null, f: (p: Position) => Position): Geometry | null {
  if (!g) return g
  const m1 = (ps: Position[]) => ps.map(f)
  switch (g.type) {
    case 'Point': return { ...g, coordinates: f(g.coordinates) }
    case 'MultiPoint': case 'LineString': return { ...g, coordinates: m1(g.coordinates) } as Geometry
    case 'MultiLineString': case 'Polygon': return { ...g, coordinates: g.coordinates.map(m1) } as Geometry
    case 'MultiPolygon': return { ...g, coordinates: g.coordinates.map((r) => r.map(m1)) }
    case 'GeometryCollection': return { ...g, geometries: g.geometries.map((x) => mapCoords(x, f)!) }
  }
}

/** 一张表按它的坐标系换到经纬度：投影的交 proj4 换；地理 / 认不出的原样。交回换好的表和一句说明。 */
export async function toLngLat(table: ParsedTable, def: string | undefined | null): Promise<{ table: ParsedTable; note: string | null }> {
  if (!def || !table.geometries) return { table, note: null }
  const kind = crsKind(def)
  if (kind === 'geographic') return { table, note: `坐标系 ${crsName(def)}（经纬度，原样用）` }
  if (kind === 'unknown') return { table, note: `坐标系 ${crsName(def)}（认不出，坐标原样留着）` }
  const { default: proj4 } = await import('proj4')
  let fwd: (p: number[]) => number[]
  try { fwd = proj4(def, 'WGS84').forward } catch (e) { return { table, note: `坐标系 ${crsName(def)}（proj4 读不了：${e instanceof Error ? e.message : String(e)}，坐标原样留着）` } }
  const f = (p: Position): Position => { const [x, y] = fwd([p[0]!, p[1]!]); return p.length > 2 ? [x!, y!, ...p.slice(2)] : [x!, y!] }
  return { table: { ...table, geometries: table.geometries.map((g) => mapCoords(g, f)) }, note: `坐标系 ${crsName(def)}（投影，已换成经纬度）` }
}
