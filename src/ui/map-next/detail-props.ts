// 对象详情里的只读属性清单（设计 M4 第 5 条）：剔除内部保留键（含手画外观 _style）、该层名称 / 类型字段（头栏已显示）、空值、嵌套对象 / 对象数组；
// 常见可读字段排前；单值超 120 字省略可展开；全部列出。作者自带的 note 是普通字段，照样显示（插件的笔记挂接在 properties.note，不显示编号）。
import { FEATURE_STYLE_KEY, type MapFeature, type MapLayer } from '../../core/map/layers'

export const RESERVED = new Set(['name', 'title', 'id', '_id', 'to', 'note', 'notes', 'images', 'relatedPlaces', 'links', 'libRefs', 'icon', 'color', 'style', FEATURE_STYLE_KEY])
export const FIRST = ['category', 'type', 'description', 'summary']
export const LONG = 120
export interface DetailProp { key: string; text: string; short: string; long: boolean }

/** 插件自己记的（显示名、属于哪几个图形、作者外观的档位）：不是作者的属性。 */
const INNER = /^_(label|parts|path|drawnName|iconUrl|style|text)$/
const isEmpty = (v: unknown): boolean => v === null || v === undefined || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && v.length === 0)
const isNested = (v: unknown): boolean => (!!v && typeof v === 'object' && !Array.isArray(v)) || (Array.isArray(v) && v.some((x) => !!x && typeof x === 'object'))
const show = (v: unknown): string => (Array.isArray(v) ? v.map(String).join('、') : String(v))

export function detailProps(layer: Pick<MapLayer, 'fields'>, feature: Pick<MapFeature, 'properties' | 'authorNote'>): DetailProp[] {
  const skip = new Set([...RESERVED, ...[layer.fields.name, layer.fields.category].filter((x): x is string => !!x)])
  const rows = Object.entries(feature.properties).filter(([k, v]) => !skip.has(k) && !k.startsWith('-=') && !INNER.test(k) && !isEmpty(v) && !isNested(v))
  if (!isEmpty(feature.authorNote) && !isNested(feature.authorNote)) rows.push(['note', feature.authorNote])
  rows.sort((a, b) => { const ia = FIRST.indexOf(a[0]), ib = FIRST.indexOf(b[0]); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) })
  return rows.map(([key, v]) => { const text = show(v); return { key, text, short: text.length > LONG ? `${text.slice(0, LONG)}…` : text, long: text.length > LONG } })
}
