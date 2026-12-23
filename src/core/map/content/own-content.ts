// 作者给一个对象写了它自己的内容没有（规划 §3「只看一个勾」第 4 条）。只看原件里的，用户改的、挂的笔记不算。
//   地图数据里有一大半是画图用的底子（地块边、草地、网格）：只有形状和一个种类。作者的底图上已经有它们的样子，再画一遍会盖住原图、抢走点击。
import type { RecordExtra } from '../sources/types'

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const filled = (v: unknown): boolean => (typeof v === 'string' ? !!v.trim() : isObj(v) ? Object.keys(v).length > 0 : false)
/** 说明：各家给一段文字起的通行列名。 */
const TEXTS = ['description', 'desc', 'summary', 'notes', 'text']
/** 外观：simplestyle（GeoJSON 的通行写法，KML 读出来也是它）、KML 的样式引用、插件读取器认出来的作者样式。 */
const LOOKS = ['_style', '_iconUrl', 'color', 'stroke', 'fill', 'marker-color', 'style', 'styleUrl']
export function hasOwnContent(o: { /** 名称列的值；没有 = null。 */ name: string | null; /** 这一层在原件里的名字：对象的名字就是层名的，不算它自己的名字。 */ layer: string; properties: Record<string, unknown>; note?: unknown; extra?: readonly RecordExtra[] | undefined }): boolean {
  const p = o.properties
  if (o.name !== null && o.name !== o.layer) return true
  if (o.extra?.length || filled(o.note) || isObj(p.libRef)) return true
  return TEXTS.some((k) => filled(p[k])) || LOOKS.some((k) => filled(p[k]))
}
