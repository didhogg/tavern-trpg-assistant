// 图层设置「字段与信息」（P8-5A 设计 §4A）：名称列 / 分类列 / 图标列三行共用的候选列、样例值和统计。
//   候选列 = 读取器报的字段表 + 已读对象里出现过的属性名，按原文件顺序全部列出（不截断）；不列几何和插件内部字段。
//   统计只按「已读」的条数说，读不出总数时不编造。
import { FEATURE_STYLE_KEY } from './layer-draw'
import { DRAWN_KEY } from './move-cost'
import { featureCategory, type MapLayer } from './layers'
import { hasPointGeometry, originIcon } from './icon-resolve'

export interface FieldCandidate { name: string; /** 最多 3 个不同的非空样例值。 */ samples: string[]; /** 已读里有值的条数。 */ filled: number }
export type FieldRole = 'name' | 'category' | 'icon'

// 手画面的困难地形勾选在详情里有自己的开关，不当数据字段列
const INTERNAL = new Set([FEATURE_STYLE_KEY, DRAWN_KEY])
const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' || typeof v === 'boolean' ? String(v) : '')

/** 读取器报的字段名：GDAL 的字段表（[{name,type}]）/ GeoJSON 的属性名列表（string[]）。 */
function declared(meta: unknown): string[] {
  if (!Array.isArray(meta)) return []
  return meta.map((x) => (typeof x === 'string' ? x : x && typeof x === 'object' && typeof (x as { name?: unknown }).name === 'string' ? (x as { name: string }).name : '')).filter(Boolean)
}

export function fieldCandidates(layer: Pick<MapLayer, 'features' | 'meta'>): FieldCandidate[] {
  const order: string[] = []
  const seen = new Set<string>()
  const add = (k: string): void => { if (!seen.has(k) && !INTERNAL.has(k)) { seen.add(k); order.push(k) } }
  for (const k of declared(layer.meta?.fields)) add(k)
  for (const f of layer.features) for (const k of Object.keys(f.properties)) add(k)
  const samples = new Map<string, Set<string>>()
  const filled = new Map<string, number>()
  for (const f of layer.features) for (const k of order) {
    const t = text(f.properties[k])
    if (!t) continue
    filled.set(k, (filled.get(k) ?? 0) + 1)
    const set = samples.get(k) ?? new Set<string>()
    if (set.size < 3) set.add(t.length > 60 ? `${t.slice(0, 60)}…` : t)
    samples.set(k, set)
  }
  return order.map((name) => ({ name, samples: [...(samples.get(name) ?? [])], filled: filled.get(name) ?? 0 }))
}

export interface FieldStat { read: number; filled: number; empty: number; /** 分类：不同值的个数。 */ kinds?: number; /** 图标：能用 / 找不到。 */ usable?: number; missing?: Array<{ id: string; name: string; value: string }> }
/** 这一列现在的统计（按已读对象）。column = 当前选的列；没选 = null。 */
export function fieldStat(layer: MapLayer, role: FieldRole, column: string | null | undefined, nameOf: (f: MapLayer['features'][number]) => string = (f) => f.id): FieldStat | null {
  if (!column) return null
  const feats = layer.features
  const vals = feats.map((f) => text(f.properties[column]))
  const filled = vals.filter(Boolean).length
  const base: FieldStat = { read: feats.length, filled, empty: feats.length - filled }
  if (role === 'category') base.kinds = new Set(vals.filter(Boolean)).size
  if (role === 'icon') {
    const asIcon = { fields: { ...layer.fields, icon: column }, meta: layer.meta }
    let usable = 0
    const missing: NonNullable<FieldStat['missing']> = []
    feats.forEach((f, i) => {
      if (!vals[i] || !hasPointGeometry(f)) return
      const o = originIcon(asIcon, f)
      if (o?.ok) usable++
      else if (o) missing.push({ id: f.id, name: nameOf(f), value: o.href })
    })
    base.usable = usable
    base.missing = missing
  }
  return base
}

/** 这一列还在不在当前文件里（换过文件 / 作者改了字段）：不在 = 红字，效果按「不用」处理。 */
export const columnGone = (cands: readonly FieldCandidate[], column: string | undefined, loaded: boolean): boolean => !!column && loaded && !cands.some((c) => c.name === column)
/** 分类列选了以后，每条没有值的点的数量（「N 条没有值」）。 */
export const uncategorizedCount = (layer: MapLayer): number => layer.features.filter((f) => !featureCategory(layer, f)).length
