// 图层的只读信息（P8-F3 前端②，设计 P03「图层信息」）：全是读取器 / 存档里真实有的，不另编。
import type { MapLayer } from '../../../core/map/layers'
import { SOURCE_FEATURE, kindLabel } from '../../../core/map/layers'
import { formatOf } from '../import/import-tree'

/** 属性字段名（GDAL 字段表 = [{ name }]；GeoJSON = 出现过的属性名；旧数据 = 要素里出现过的键）。 */
export function fieldNames(l: MapLayer): string[] {
  const f = l.meta?.fields
  if (Array.isArray(f)) return f.map((x) => (typeof x === 'string' ? x : x && typeof x === 'object' && typeof (x as { name?: unknown }).name === 'string' ? (x as { name: string }).name : '')).filter(Boolean)
  if (f && typeof f === 'object') return Object.keys(f)
  return [...new Set(l.features.slice(0, 200).flatMap((x) => Object.keys(x.properties ?? {})))]
}
/** 格式的人话名：读取器登记的名字；手画；存档里直接存的图层用它存着的种类名（和「文件与数据」同一种说法）。 */
export function layerFormat(l: MapLayer): string {
  if (l.meta) return formatOf(l.meta.reader, l.meta.deps[0] ?? l.meta.originalName)
  if (l.origin?.type === 'drawn') return '手画'
  return l.kind ? kindLabel(l.kind) : SOURCE_FEATURE.label
}
/** 数量：读取器报不出 = 数量未知（不是 0）。 */
export const countText = (l: MapLayer): string => (l.count === null ? '数量未知' : `${l.count ?? l.features.length} 项`)
/** 能不能画在画布上：读取器明确说没有几何 = 不能（原位灰显）。 */
export const drawableLayer = (l: MapLayer): boolean => l.meta?.geometry !== 'no'
