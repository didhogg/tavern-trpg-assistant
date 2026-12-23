// 附属资料里说同一个对象的内容 → 一行一行（详情、全部属性共用）：嵌套的字段展开（openingTimes.openHour → openingTimes_openHour），和 GeoJSON 嵌套字段同一种写法。
import type { MapFeature } from '../../core/map/layers'
import { flattenFields, withNestedName } from '../../core/map/sources/readers/name-column'

export interface ExtraRow { key: string; text: string; /** 图形自己也有这一项，但值不一样：两边都显示。 */ differs: boolean }
export interface ExtraBlock { title: string; rows: ExtraRow[] }
const empty = (v: unknown): boolean => v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length)
const show = (v: unknown): string => (typeof v === 'object' ? JSON.stringify(v) : String(v))
export function extraBlocks(f: Pick<MapFeature, 'extra' | 'properties'>): ExtraBlock[] {
  return (f.extra ?? []).map((x) => {
    const { fields, nested } = flattenFields([x.value])
    return { title: `来自 ${x.file} · ${x.list}`, rows: fields.flatMap((k) => {
      const v = withNestedName({ field: k, path: nested.get(k) }, x.value)[k], own = f.properties[k]
      return empty(v) ? [] : [{ key: k, text: show(v), differs: own !== undefined && !empty(own) && show(own) !== show(v) }]
    }) }
  }).filter((b) => b.rows.length)
}
