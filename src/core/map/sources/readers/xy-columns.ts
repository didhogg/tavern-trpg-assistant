// 坐标列叫什么：QGIS trySetXYField（qgsdelimitedtextsourceselect.cpp，GPL-2.0-or-later）和 kepler.gl TRIP_POINT_FIELDS（default-settings.ts，MIT）两份列名合用；degrees = 列名就是经纬度。
//   分隔表（delimited.ts）、GDAL 的分隔表、一组带名字和坐标的记录（places.ts）用同一份。
export interface XyNames { x: string; y: string; degrees?: true }
export const XY_NAMES: readonly XyNames[] = [
  { x: 'longitude', y: 'latitude', degrees: true }, { x: 'lon', y: 'lat', degrees: true }, { x: 'lng', y: 'lat', degrees: true }, { x: 'long', y: 'lat', degrees: true },
  { x: 'east', y: 'north' }, { x: 'x', y: 'y' }, { x: 'e', y: 'n' },
]
/** 列名里有没有一对坐标列；number = 这一列是不是都是数字。大小写不计较，交回原来的写法。 */
export function xyColumns(fields: readonly string[], number: (field: string) => boolean, names: readonly XyNames[] = XY_NAMES): { x: string; y: string; degrees: boolean } | null {
  const at = (n: string): string | undefined => fields.find((f) => f.toLowerCase() === n && number(f))
  for (const n of names) { const x = at(n.x), y = at(n.y); if (x && y) return { x, y, degrees: !!n.degrees } }
  return null
}
