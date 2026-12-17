// 对象详情里的只读属性清单（设计 M4 第 5 条）：剔除内部保留键（含手画外观 _style）、该层名称 / 类型字段（头栏已显示）、空值、嵌套对象 / 对象数组；
// 常见可读字段排前；单值超 120 字省略可展开；最多前 12 条。
import { FEATURE_STYLE_KEY, type MapFeature, type MapLayer } from '../../core/map/layers'

export const RESERVED = new Set(['name', 'title', 'id', '_id', 'to', 'note', 'notes', 'images', 'relatedPlaces', 'links', 'libRefs', 'icon', 'color', 'style', FEATURE_STYLE_KEY])
export const FIRST = ['category', 'type', 'description', 'summary']
export const LONG = 120
export const MAX_ROWS = 12
export interface DetailProp { key: string; text: string; short: string; long: boolean }

const isEmpty = (v: unknown): boolean => v === null || v === undefined || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && v.length === 0)
const isNested = (v: unknown): boolean => (!!v && typeof v === 'object' && !Array.isArray(v)) || (Array.isArray(v) && v.some((x) => !!x && typeof x === 'object'))
const show = (v: unknown): string => (Array.isArray(v) ? v.map(String).join('、') : String(v))

export function detailProps(layer: Pick<MapLayer, 'fields'>, feature: Pick<MapFeature, 'properties'>): DetailProp[] {
  const skip = new Set([...RESERVED, ...[layer.fields.name, layer.fields.category].filter((x): x is string => !!x)])
  const rows = Object.entries(feature.properties).filter(([k, v]) => !skip.has(k) && !k.startsWith('-=') && !isEmpty(v) && !isNested(v))
  rows.sort((a, b) => { const ia = FIRST.indexOf(a[0]), ib = FIRST.indexOf(b[0]); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) })
  return rows.slice(0, MAX_ROWS).map(([key, v]) => { const text = show(v); return { key, text, short: text.length > LONG ? `${text.slice(0, LONG)}…` : text, long: text.length > LONG } })
}
