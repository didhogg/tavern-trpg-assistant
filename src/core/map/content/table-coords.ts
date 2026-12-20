// 坐标表的坐标列（设计 §9.3，驾驶员 12-20 批准的三项设置：横列、纵列、坐标类型）：只有「表、没有几何」的层才用。
//   用户明确选了横列、纵列和类型，才把每一行的两个数换成点；没选 = 只能查表，不上画布，不猜列名、不按数值大小猜。原件的行一个字都不改。
//   坐标类型三种：pixel（地图像素，横列 = x、纵列 = y）、lnglat（经纬度，横列 = 经度、纵列 = 纬度）、latlng（先纬度后经度：横列 = 纬度、纵列 = 经度，即轴序反过来）。
import type { Point } from 'geojson'

export type CoordType = 'pixel' | 'lnglat' | 'latlng'
export interface TableCoords { x: string; y: string; type: CoordType }
export const COORD_TYPES: ReadonlyArray<{ value: CoordType; label: string }> = [{ value: 'pixel', label: '地图像素' }, { value: 'lnglat', label: '经纬度（先经度后纬度）' }, { value: 'latlng', label: '经纬度（先纬度后经度）' }]

/** 三项设置齐了才算（缺一项 = null = 不上画布）。 */
export function tableCoordsOf(set: { xCol?: unknown; yCol?: unknown; coordType?: unknown }): TableCoords | null {
  const type = set.coordType === 'pixel' || set.coordType === 'lnglat' || set.coordType === 'latlng' ? set.coordType : null
  return typeof set.xCol === 'string' && set.xCol && typeof set.yCol === 'string' && set.yCol && type ? { x: set.xCol, y: set.yCol, type } : null
}

/** 一个格子里的数：整个格子就是一个有限数（去掉前后空白）才算；「12,5」「N 40」「」都不是数。 */
export function cellNumber(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v !== 'string') return null
  const t = v.trim()
  if (!t || !/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

/** 一行 → 点（经纬度范围外 = 不是合法位置）；不合法 = null。点的坐标顺序统一是 GeoJSON 的 [x 或经度, y 或纬度]。 */
export function rowPoint(row: unknown, c: TableCoords): Point | null {
  if (!row || typeof row !== 'object') return null
  const r = row as Record<string, unknown>
  const a = cellNumber(r[c.x]), b = cellNumber(r[c.y])
  if (a === null || b === null) return null
  if (c.type === 'pixel') return { type: 'Point', coordinates: [a, b] }
  const lng = c.type === 'lnglat' ? a : b, lat = c.type === 'lnglat' ? b : a
  if (Math.abs(lng) > 180 || Math.abs(lat) > 90) return null
  return { type: 'Point', coordinates: [lng, lat] }
}
