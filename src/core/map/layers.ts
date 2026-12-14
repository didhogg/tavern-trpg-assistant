// 要素图层（P8 UNIT 3；数据合同 P8-0 §3 layers[]，执行文档 P8-U3_要素层 §2）：存档 map.layers[] 每层一份 GeoJSON。
//   { id, scene, level?, name, kind, data: FeatureCollection（属性原样）, space?, fields, style?, source? }
//   要素编号 = feature.id（tavern-map 的地点 / 区块 / 道路编号原样）；④ 通往 = properties.to（地图编号列表）。
// 读：坏层不进视图、编号列进 problems，原样留在存档里；写：只改按编号找到的那一层，别的原样。
// 计算（所在链、上级推断）交给原样搬入的 tavern-map 函数（tavern-map/layer-regions.ts），这里只在内存里转成它要的形状。
import { z } from 'zod'
import type { Feature, FeatureCollection, Geometry, Position } from 'geojson'
import type { LayerCategory, LayerCategoryGroup, LayerRegion, LayerStreet } from './tavern-map/layer-types'
import { regionChain, regionsAtPoint } from './tavern-map/layer-regions'

export type LayerKind = 'region' | 'road' | 'river' | 'terrain' | 'place' | 'custom'
/** layers[] 里的栅格层（P8-F）：不是要素层，readLayers 跳过、交 rasters.ts。 */
export const RASTER_KIND = 'raster'
/** 种类登记（界面名 + 默认几何）。顺序 = 左栏显示顺序。 */
export const LAYER_KINDS: readonly { kind: LayerKind; label: string; icon: string }[] = [
  { kind: 'region', label: '区块', icon: 'squares-four' },
  { kind: 'road', label: '道路', icon: 'git-branch' },
  { kind: 'river', label: '河流', icon: 'drop' },
  { kind: 'terrain', label: '地势', icon: 'diamond' },
  { kind: 'place', label: '地点', icon: 'map-pin' },
  { kind: 'custom', label: '自定义', icon: 'stack' },
]
export const kindLabel = (k: string): string => LAYER_KINDS.find((x) => x.kind === k)?.label ?? k

/** 坐标是哪种：px = 场景像素（默认）；lnglat = 经纬度（只在网墨卡托瓦片底图上能画）。 */
export type LayerSpace = 'px' | 'lnglat'
export interface LayerFields { name?: string; parent?: string; category?: string }
export interface LayerStyle { color?: string; opacity?: number; categories?: LayerCategory[]; groups?: LayerCategoryGroup[]; icons?: { atlas?: string; frames?: Record<string, unknown>; font?: string; family?: string; glyphs?: Record<string, string> } }
export interface LayerSource { kind: string; key: string; label?: string; url?: string }

const featureSchema = z.looseObject({
  type: z.literal('Feature'),
  id: z.union([z.string(), z.number()]).optional(),
  geometry: z.looseObject({ type: z.string() }).nullable(),
  properties: z.record(z.string(), z.unknown()).nullable(),
})
const layerSchema = z.looseObject({
  id: z.string().min(1),
  scene: z.string().min(1),
  level: z.string().optional(),
  name: z.string(),
  kind: z.enum(['region', 'road', 'river', 'terrain', 'place', 'custom']),
  data: z.looseObject({ type: z.literal('FeatureCollection'), features: z.array(z.unknown()) }),
  space: z.enum(['px', 'lnglat']).optional(),
  fields: z.looseObject({ name: z.string().optional(), parent: z.string().optional(), category: z.string().optional() }).optional(),
  style: z.record(z.string(), z.unknown()).optional(),
  source: z.looseObject({ kind: z.string(), key: z.string(), label: z.string().optional(), url: z.string().optional() }).optional(),
})

/** 读出来的一层（坏要素已滤掉；编号统一成字符串）。 */
export interface MapLayer {
  id: string; scene: string; level?: string; name: string; kind: LayerKind; space: LayerSpace
  fields: LayerFields; style: LayerStyle; source?: LayerSource
  features: MapFeature[]
}
export interface MapFeature { id: string; geometry: Geometry | null; properties: Record<string, unknown> }
/** 要写进存档的一层（新建 / 整层换）。 */
export interface LayerInput {
  id: string; scene: string; level?: string; name: string; kind: LayerKind; space?: LayerSpace
  data: FeatureCollection; fields?: LayerFields; style?: LayerStyle; source?: LayerSource
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** 存档 map.layers → 视图。坏层不进来（编号列进 problems）；一层里坏的要素跳过（不改存档）。 */
export function readLayers(raw: unknown): { layers: MapLayer[]; problems: string[] } {
  const list = isObject(raw) && Array.isArray(raw.layers) ? raw.layers : []
  const layers: MapLayer[] = [], problems: string[] = []
  list.forEach((item, i) => {
    if (isObject(item) && item.kind === RASTER_KIND) return // 栅格层（高度 / 影像）另读：core/map/rasters.ts
    const p = layerSchema.safeParse(item)
    if (!p.success) { problems.push(`map.layers.${i}`); return }
    const d = p.data
    const features: MapFeature[] = []
    d.data.features.forEach((f, j) => {
      const q = featureSchema.safeParse(f)
      if (!q.success) return
      features.push({ id: q.data.id === undefined ? `#${j}` : String(q.data.id), geometry: (q.data.geometry as Geometry | null) ?? null, properties: q.data.properties ?? {} })
    })
    layers.push({ id: d.id, scene: d.scene, ...(d.level ? { level: d.level } : {}), name: d.name, kind: d.kind, space: d.space ?? 'px', fields: d.fields ?? {}, style: (d.style ?? {}) as LayerStyle, ...(d.source ? { source: d.source } : {}), features })
  })
  return { layers, problems }
}

/** 这张图这一层上的图层（level 没填 = 每层都有）。 */
export const layersOn = (layers: readonly MapLayer[], scene: string, level: string | null): MapLayer[] =>
  layers.filter((l) => l.scene === scene && (!l.level || l.level === level))

// ───────── 字段读取（按图层登记的列） ─────────
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : typeof v === 'number' ? String(v) : null)
export const featureName = (l: MapLayer, f: MapFeature): string => str(f.properties[l.fields.name ?? 'name']) ?? str(f.properties.name) ?? '（无名）'
export const featureParent = (l: MapLayer, f: MapFeature): string | null => (l.fields.parent ? str(f.properties[l.fields.parent]) : null)
export const featureCategory = (l: MapLayer, f: MapFeature): string | null => (l.fields.category ? str(f.properties[l.fields.category]) : null)
/** ④ 通往：地图编号列表。 */
export const featureTo = (f: MapFeature): string[] => (Array.isArray(f.properties.to) ? f.properties.to.filter((x): x is string => typeof x === 'string' && !!x) : [])
/** 分类名（按图层样式里的分类表；没登记 = 原值）。 */
export function categoryName(l: MapLayer, id: string | null): string | null {
  if (!id) return null
  return l.style.categories?.find((c) => c.id === id)?.name ?? id
}
/** 一层的分类表：样式里登记的在前（照顺序），数据里出现但没登记的补在后面；带每类要素数。 */
export function categoriesOf(l: MapLayer): { id: string; name: string; color?: string; groupId?: string; count: number }[] {
  if (!l.fields.category) return []
  const counts = new Map<string, number>()
  for (const f of l.features) { const c = featureCategory(l, f); if (c) counts.set(c, (counts.get(c) ?? 0) + 1) }
  const out: { id: string; name: string; color?: string; groupId?: string; count: number }[] = []
  const seen = new Set<string>()
  for (const c of [...(l.style.categories ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) {
    if (seen.has(c.id)) continue
    seen.add(c.id)
    out.push({ id: c.id, name: c.name, color: c.color, ...(c.groupId ? { groupId: c.groupId } : {}), count: counts.get(c.id) ?? 0 })
  }
  for (const [id, count] of counts) if (!seen.has(id)) out.push({ id, name: id, count })
  return out
}

// ───────── 几何小工具 ─────────
/** 一个要素的代表点（点 = 自己；线 = 中间那个顶点；面 = 外框中心；区块有 labelX/labelY 用它）。 */
export function anchorOf(f: MapFeature): { x: number; y: number } | null {
  const lx = f.properties.labelX, ly = f.properties.labelY
  if (typeof lx === 'number' && typeof ly === 'number') return { x: lx, y: ly }
  const g = f.geometry
  if (!g) return null
  if (g.type === 'Point') return { x: g.coordinates[0]!, y: g.coordinates[1]! }
  if (g.type === 'LineString' && g.coordinates.length) { const p = g.coordinates[Math.floor(g.coordinates.length / 2)]!; return { x: p[0]!, y: p[1]! } }
  const b = boundsOf([f])
  return b ? { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 } : null
}
function eachPosition(g: Geometry | null, fn: (p: Position) => void): void {
  if (!g) return
  switch (g.type) {
    case 'Point': fn(g.coordinates); break
    case 'MultiPoint': case 'LineString': g.coordinates.forEach(fn); break
    case 'MultiLineString': case 'Polygon': g.coordinates.forEach((r) => r.forEach(fn)); break
    case 'MultiPolygon': g.coordinates.forEach((p) => p.forEach((r) => r.forEach(fn))); break
    case 'GeometryCollection': g.geometries.forEach((x) => eachPosition(x, fn)); break
  }
}
export interface Bounds { minX: number; minY: number; maxX: number; maxY: number }
/** 一组要素的外框（没有坐标 = null）。 */
export function boundsOf(features: readonly { geometry: Geometry | null }[]): Bounds | null {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const f of features) eachPosition(f.geometry, (p) => { const x = p[0]!, y = p[1]!; if (!Number.isFinite(x) || !Number.isFinite(y)) return; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y) })
  return minX <= maxX ? { minX, minY, maxX, maxY } : null
}
/** 把每个坐标点换一下（对齐用）。 */
export function mapGeometry(g: Geometry | null, fn: (p: Position) => Position): Geometry | null {
  if (!g) return null
  switch (g.type) {
    case 'Point': return { ...g, coordinates: fn(g.coordinates) }
    case 'MultiPoint': case 'LineString': return { ...g, coordinates: g.coordinates.map(fn) }
    case 'MultiLineString': case 'Polygon': return { ...g, coordinates: g.coordinates.map((r) => r.map(fn)) }
    case 'MultiPolygon': return { ...g, coordinates: g.coordinates.map((p) => p.map((r) => r.map(fn))) }
    case 'GeometryCollection': return { ...g, geometries: g.geometries.map((x) => mapGeometry(x, fn)!) }
  }
}

// ───────── 交给 tavern-map 计算的形状（只在内存） ─────────
const rings = (g: Geometry | null): Array<Array<[number, number]>> => {
  if (!g) return []
  const toRing = (r: Position[]) => r.map((p) => [p[0]!, p[1]!] as [number, number])
  if (g.type === 'Polygon') return g.coordinates.slice(0, 1).map(toRing)
  if (g.type === 'MultiPolygon') return g.coordinates.map((p) => toRing(p[0] ?? []))
  return []
}
/** 区块层 → tavern-map LayerRegion（场景像素；只取外环，同 tavern-map 原数据）。 */
export function regionsOf(l: MapLayer): LayerRegion[] {
  return l.features.flatMap((f) => {
    const polygons = rings(f.geometry)
    if (!polygons.length) return []
    const parentId = featureParent(l, f)
    return [{ id: f.id, name: featureName(l, f), ...(parentId ? { parentId } : {}), polygons }]
  })
}
/** 线状层 → tavern-map LayerStreet。 */
export function streetsOf(l: MapLayer): LayerStreet[] {
  return l.features.flatMap((f) => {
    const g = f.geometry
    const lines = g?.type === 'LineString' ? [g.coordinates] : g?.type === 'MultiLineString' ? g.coordinates : []
    return lines.map((line, i) => ({ id: lines.length > 1 ? `${f.id}#${i}` : f.id, name: str(f.properties[l.fields.name ?? 'name']) ?? '', ...(featureCategory(l, f) ? { type: featureCategory(l, f)! } : {}), points: line.map((p) => [p[0]!, p[1]!] as [number, number]) }))
  })
}
/** 一个点在哪些区块里，按上级排成链（小 → 大，例「码头区 · 深水城」），用 tavern-map 的 regionsAtPoint + regionChain。 */
export function placeChain(regionLayers: readonly MapLayer[], point: { x: number; y: number }): string[] {
  const regions = regionLayers.flatMap(regionsOf)
  const hit = regionsAtPoint(regions, point.x, point.y)[0]?.region
  if (!hit) return []
  return regionChain(regions, hit, point.x, point.y).map((r) => r.name)
}
/** 一个区块的上级链（不含自己，小 → 大）：写了上级列的按上级列，没写的按「大面包小面」（tavern-map regionChain 原规则）。 */
export function regionParents(regionLayers: readonly MapLayer[], regionId: string, at: { x: number; y: number }): string[] {
  const regions = regionLayers.flatMap(regionsOf)
  const self = regions.find((r) => r.id === regionId)
  return self ? regionChain(regions, self, at.x, at.y).slice(1).map((r) => r.name) : []
}

// ───────── 写（纯函数：交回新的 map 段） ─────────
function layerList(raw: unknown): unknown[] { return isObject(raw) && Array.isArray(raw.layers) ? raw.layers : [] }
const withLayers = (raw: unknown, layers: unknown[]): Record<string, unknown> => ({ ...(isObject(raw) ? raw : {}), layers })
const idOf = (x: unknown): string | null => (isObject(x) && typeof x.id === 'string' ? x.id : null)

/** 加几层（同编号的整层换掉，位置不变）。 */
export function putLayers(raw: unknown, inputs: readonly LayerInput[]): Record<string, unknown> {
  const list = [...layerList(raw)]
  for (const input of inputs) {
    const obj: Record<string, unknown> = { ...input, space: input.space ?? 'px', fields: input.fields ?? {} }
    const i = list.findIndex((x) => idOf(x) === input.id)
    if (i >= 0) list[i] = obj; else list.push(obj)
  }
  return withLayers(raw, list)
}
/** 删一层。 */
export const deleteLayer = (raw: unknown, id: string): Record<string, unknown> => withLayers(raw, layerList(raw).filter((x) => idOf(x) !== id))
/** 删一张图的全部图层（删地图时）。 */
export const deleteSceneLayers = (raw: unknown, scene: string): Record<string, unknown> =>
  withLayers(raw, layerList(raw).filter((x) => !(isObject(x) && x.scene === scene)))
/** 改一层自己的字段（名字、样式……），数据不动。 */
export function patchLayer(raw: unknown, id: string, patch: { name?: string; style?: LayerStyle; level?: string | null }): Record<string, unknown> {
  return withLayers(raw, layerList(raw).map((x) => {
    if (idOf(x) !== id || !isObject(x)) return x
    const next: Record<string, unknown> = { ...x }
    if (patch.name !== undefined) next.name = patch.name
    if (patch.style !== undefined) next.style = patch.style
    if (patch.level !== undefined) { if (patch.level === null) delete next.level; else next.level = patch.level }
    return next
  }))
}
const rawFeatureId = (f: unknown, j: number): string => (isObject(f) && (typeof f.id === 'string' || typeof f.id === 'number') ? String(f.id) : `#${j}`)
function mapFeatures(raw: unknown, layerId: string, fn: (features: unknown[]) => unknown[]): Record<string, unknown> {
  let found = false
  const next = withLayers(raw, layerList(raw).map((x) => {
    if (idOf(x) !== layerId || !isObject(x) || !isObject(x.data) || !Array.isArray(x.data.features)) return x
    found = true
    return { ...x, data: { ...x.data, features: fn(x.data.features) } }
  }))
  if (!found) throw new Error(`找不到图层：${layerId}`)
  return next
}
/** 批量改要素属性（只改给的键；值 = undefined 删掉这个键）。 */
export function setFeatureProps(raw: unknown, layerId: string, ids: readonly string[], props: Record<string, unknown>): Record<string, unknown> {
  const want = new Set(ids)
  return mapFeatures(raw, layerId, (fs) => fs.map((f, j) => {
    if (!want.has(rawFeatureId(f, j)) || !isObject(f)) return f
    const p: Record<string, unknown> = { ...(isObject(f.properties) ? f.properties : {}) }
    for (const [k, v] of Object.entries(props)) { if (v === undefined) delete p[k]; else p[k] = v }
    return { ...f, properties: p }
  }))
}
// ───── 画图（UNIT 4，执行文档 P8-U4 §3）：加要素、换形状、恢复原位；撤销按「一条要素的原样」整条换回 ─────
/** 插件在要素属性里的那一格（第一次改形状前的原形状记在 origin，[恢复原位] 用）。 */
export const FEATURE_FLAG = 'trpg-assistant'
/** 要素第一次被改之前的形状（没改过 = null）。 */
export function featureOrigin(f: MapFeature): Geometry | null {
  const p = f.properties[FEATURE_FLAG]
  return isObject(p) && isObject(p.origin) && typeof p.origin.type === 'string' ? (p.origin as unknown as Geometry) : null
}
/** 加几条要素到一层（编号已由调用方给好）。 */
export const addFeatures = (raw: unknown, layerId: string, features: readonly Feature[]): Record<string, unknown> =>
  mapFeatures(raw, layerId, (fs) => [...fs, ...features.map((f) => structuredClone(f))])
/** 换一条要素的形状。keepOrigin = 第一次改时把原形状记下（新画的、自己画的层不记）。 */
export function setFeatureGeometry(raw: unknown, layerId: string, id: string, geometry: Geometry, keepOrigin: boolean): Record<string, unknown> {
  return mapFeatures(raw, layerId, (fs) => fs.map((f, j) => {
    if (rawFeatureId(f, j) !== id || !isObject(f)) return f
    const p: Record<string, unknown> = { ...(isObject(f.properties) ? f.properties : {}) }
    const mine: Record<string, unknown> = isObject(p[FEATURE_FLAG]) ? { ...(p[FEATURE_FLAG] as Record<string, unknown>) } : {}
    if (keepOrigin && !isObject(mine.origin) && isObject(f.geometry)) { mine.origin = structuredClone(f.geometry); p[FEATURE_FLAG] = mine }
    return { ...f, geometry: carryZ(isObject(f.geometry) ? (f.geometry as unknown as Geometry) : null, structuredClone(geometry)), properties: p }
  }))
}
/** 恢复原位：形状换回 origin，并删掉 origin。 */
export function restoreFeature(raw: unknown, layerId: string, id: string): Record<string, unknown> {
  return mapFeatures(raw, layerId, (fs) => fs.map((f, j) => {
    if (rawFeatureId(f, j) !== id || !isObject(f) || !isObject(f.properties)) return f
    const mine = f.properties[FEATURE_FLAG]
    if (!isObject(mine) || !isObject(mine.origin)) return f
    const { origin, ...rest } = mine
    const p: Record<string, unknown> = { ...f.properties }
    if (Object.keys(rest).length) p[FEATURE_FLAG] = rest; else delete p[FEATURE_FLAG]
    return { ...f, geometry: origin, properties: p }
  }))
}
/** 一条要素的原样（撤销记录用；没有 = null）。 */
export function rawFeature(raw: unknown, layerId: string, id: string): Record<string, unknown> | null {
  const l = layerList(raw).find((x) => idOf(x) === layerId)
  if (!isObject(l) || !isObject(l.data) || !Array.isArray(l.data.features)) return null
  const j = l.data.features.findIndex((f, k) => rawFeatureId(f, k) === id)
  return j >= 0 && isObject(l.data.features[j]) ? structuredClone(l.data.features[j] as Record<string, unknown>) : null
}
/** 撤销 / 重做：整条要素换成给的原样（null = 删掉；原来没有 = 加在最后）。 */
export function putRawFeature(raw: unknown, layerId: string, id: string, feature: Record<string, unknown> | null): Record<string, unknown> {
  return mapFeatures(raw, layerId, (fs) => {
    const j = fs.findIndex((f, k) => rawFeatureId(f, k) === id)
    const next = [...fs]
    if (feature === null) { if (j >= 0) next.splice(j, 1) } else if (j >= 0) next[j] = structuredClone(feature); else next.push(structuredClone(feature))
    return next
  })
}

/** 批量删要素。 */
export const deleteFeatures = (raw: unknown, layerId: string, ids: readonly string[]): Record<string, unknown> => {
  const want = new Set(ids)
  return mapFeatures(raw, layerId, (fs) => fs.filter((f, j) => !want.has(rawFeatureId(f, j))))
}
/** 一张图上像素坐标的图层整体缩放（空白图第一次放底图、场景尺寸变了时：数据按整张图的范围跟着走）。 */
export function scaleSceneLayers(raw: unknown, scene: string, sx: number, sy: number): Record<string, unknown> {
  if (!Number.isFinite(sx) || !Number.isFinite(sy) || (sx === 1 && sy === 1)) return withLayers(raw, layerList(raw))
  const fn = (p: Position): Position => [p[0]! * sx, p[1]! * sy, ...p.slice(2)]
  return withLayers(raw, layerList(raw).map((x) => {
    if (!isObject(x) || x.scene !== scene || (x.space ?? 'px') !== 'px' || !isObject(x.data) || !Array.isArray(x.data.features)) return x
    return { ...x, data: { ...x.data, features: x.data.features.map((f) => {
      if (!isObject(f)) return f
      const p = isObject(f.properties) ? { ...f.properties } : f.properties
      if (isObject(p) && typeof p.labelX === 'number' && typeof p.labelY === 'number') { p.labelX *= sx; p.labelY *= sy }
      return { ...f, geometry: mapGeometry(f.geometry as Geometry | null, fn), properties: p }
    }) } }
  }))
}
/** 一层的 GeoJSON 原样（导出用；坐标原样，像素或经纬度看 space）。 */
export function layerGeoJson(raw: unknown, id: string): FeatureCollection | null {
  const x = layerList(raw).find((l) => idOf(l) === id)
  return isObject(x) && isObject(x.data) ? (structuredClone(x.data) as unknown as FeatureCollection) : null
}
/**
 * 改形状时保住坐标第三位高度（P8-F）：编辑器只给平面坐标。
 * 新顶点和旧顶点平面位置一样 → 用旧顶点的高度；结构（顶点数）没变 → 同位置序号的旧高度跟着走（拖动顶点）；新加的顶点没有高度。
 */
export function carryZ(old: Geometry | null, next: Geometry): Geometry {
  const olds: Position[] = []
  eachPosition(old, (p) => olds.push(p))
  if (!olds.some((p) => p.length > 2)) return next
  const byXY = new Map(olds.filter((p) => p.length > 2).map((p) => [`${p[0]},${p[1]}`, p.slice(2)]))
  const count = (() => { let n = 0; eachPosition(next, () => { n++ }); return n })()
  let i = 0
  return mapGeometry(next, (p) => {
    const same = byXY.get(`${p[0]},${p[1]}`)
    const byIndex = count === olds.length ? olds[i]?.slice(2) : undefined
    i++
    const z = same ?? byIndex
    return z?.length ? [p[0]!, p[1]!, ...z] : [p[0]!, p[1]!]
  })!
}
/** 一层数据换到场景像素（只在内存，算所在区块 / 附近用；坐标第三位高度跟着走）。 */
export function projectLayer(l: MapLayer, toPx: (x: number, y: number) => [number, number]): MapLayer {
  if (l.space === 'px') return l
  const fn = (p: Position): Position => [...toPx(p[0]!, p[1]!), ...p.slice(2)]
  const label = (props: Record<string, unknown>): Record<string, unknown> => {
    const { labelX: lx, labelY: ly } = props
    if (typeof lx !== 'number' || typeof ly !== 'number') return props
    const [x, y] = toPx(lx, ly)
    return { ...props, labelX: x, labelY: y }
  }
  return { ...l, space: 'px', features: l.features.map((f) => ({ ...f, geometry: mapGeometry(f.geometry, fn), properties: label(f.properties) })) }
}
/** 新要素集合（导入转换用）。 */
export const collection = (features: Feature[]): FeatureCollection => ({ type: 'FeatureCollection', features })

// ───────── 画布 / 详情 / 清单共用（UNIT 3）：要素的键 = 「图层编号/要素编号」 ─────────
export const featureKey = (layerId: string, featureId: string): string => `${layerId}/${featureId}`
/** 按键找要素（找不到 = null）。 */
export function findFeature(layers: readonly MapLayer[], key: string): { layer: MapLayer; feature: MapFeature } | null {
  const i = key.indexOf('/')
  if (i < 0) return null
  const layer = layers.find((l) => l.id === key.slice(0, i))
  const feature = layer?.features.find((f) => f.id === key.slice(i + 1))
  return layer && feature ? { layer, feature } : null
}
/** 藏起来的键：整层 = 图层编号；某分类 = 「图层编号|分类」。 */
export const hiddenKey = (layerId: string, category?: string | null): string => (category ? `${layerId}|${category}` : layerId)
export const isFeatureHidden = (hidden: ReadonlySet<string>, l: MapLayer, f: MapFeature): boolean => hidden.has(l.id) || (!!l.fields.category && hidden.has(hiddenKey(l.id, featureCategory(l, f))))

export interface DrawItems {
  regions: Array<{ key: string; layerId: string; id: string; name: string; parentId?: string; polygons: Array<Array<[number, number]>>; labelX?: number; labelY?: number; color: string; opacity: number }>
  streets: Array<{ key: string; layerId: string; id: string; name: string; type?: string; points: Array<[number, number]>; river: boolean; opacity: number }>
  markers: Array<{ key: string; layerId: string; id: string; name: string; categoryId: string; x: number; y: number; custom?: boolean; opacity: number }>
}
/** 要画的东西（场景像素）：藏起来的层 / 分类不出；toPx = 这一层的坐标换算（画不了的层调用方不传进来）。 */
export function drawItems(layers: ReadonlyArray<{ layer: MapLayer; toPx: (x: number, y: number) => [number, number] }>, hidden: ReadonlySet<string>): DrawItems {
  const out: DrawItems = { regions: [], streets: [], markers: [] }
  for (const { layer: l, toPx } of layers) {
    if (hidden.has(l.id)) continue
    const opacity = typeof l.style.opacity === 'number' ? Math.min(1, Math.max(0.05, l.style.opacity)) : 1
    const color = typeof l.style.color === 'string' ? l.style.color : ''
    const pt = (p: Position): [number, number] => toPx(p[0]!, p[1]!)
    for (const f of l.features) {
      if (isFeatureHidden(hidden, l, f)) continue
      const g = f.geometry
      if (!g) continue
      const key = featureKey(l.id, f.id)
      const name = featureName(l, f)
      if (g.type === 'Polygon' || g.type === 'MultiPolygon') {
        const polys = g.type === 'Polygon' ? [g.coordinates[0] ?? []] : g.coordinates.map((p) => p[0] ?? [])
        const lx = f.properties.labelX, ly = f.properties.labelY
        const label = typeof lx === 'number' && typeof ly === 'number' ? toPx(lx, ly) : null
        const parentId = featureParent(l, f)
        out.regions.push({ key, layerId: l.id, id: f.id, name, ...(parentId ? { parentId } : {}), polygons: polys.map((r) => r.map(pt)), ...(label ? { labelX: label[0], labelY: label[1] } : {}), color, opacity })
      } else if (g.type === 'LineString' || g.type === 'MultiLineString') {
        const lines = g.type === 'LineString' ? [g.coordinates] : g.coordinates
        const type = featureCategory(l, f) ?? undefined
        lines.forEach((line, i) => out.streets.push({ key, layerId: l.id, id: lines.length > 1 ? `${f.id}#${i}` : f.id, name: str(f.properties[l.fields.name ?? 'name']) ?? '', ...(type ? { type } : {}), points: line.map(pt), river: l.kind === 'river', opacity }))
      } else if (g.type === 'Point' || g.type === 'MultiPoint') {
        const pts = g.type === 'Point' ? [g.coordinates] : g.coordinates
        for (const p of pts) { const [x, y] = pt(p); out.markers.push({ key, layerId: l.id, id: f.id, name, categoryId: featureCategory(l, f) ?? '', x, y, ...(f.properties.custom === true ? { custom: true } : {}), opacity }) }
      }
    }
  }
  return out
}
