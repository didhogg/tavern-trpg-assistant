// 画布 / 详情 / 清单共用（UNIT 3；从 layers.ts 原样挪出来，行数超限）：要素的键 = 「图层编号/要素编号」。
import type { MultiPolygon, Polygon, Position } from 'geojson'
import { areaGeometry, mapArea } from './spatial'
import { featureCategory, featureName, featureParent, nameValue, type MapFeature, type MapLayer } from './layers'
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
  /** polygons = 每个面的外环（现有画法用）；geometry = 完整的面（含洞、多面，场景像素；空间计算用）。 */
  regions: Array<{ key: string; layerId: string; id: string; name: string; parentId?: string; polygons: Array<Array<[number, number]>>; geometry: Polygon | MultiPolygon; labelX?: number; labelY?: number; color: string; opacity: number }>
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
      const area = areaGeometry(g)
      if (area) {
        const polys = area.type === 'Polygon' ? [area.coordinates[0] ?? []] : area.coordinates.map((p) => p[0] ?? [])
        const lx = f.properties.labelX, ly = f.properties.labelY
        const label = typeof lx === 'number' && typeof ly === 'number' ? toPx(lx, ly) : null
        const parentId = featureParent(l, f)
        out.regions.push({ key, layerId: l.id, id: f.id, name, ...(parentId ? { parentId } : {}), polygons: polys.map((r) => r.map(pt)), geometry: mapArea(area, (p) => pt(p)), ...(label ? { labelX: label[0], labelY: label[1] } : {}), color, opacity })
      } else if (g.type === 'LineString' || g.type === 'MultiLineString') {
        const lines = g.type === 'LineString' ? [g.coordinates] : g.coordinates
        const type = featureCategory(l, f) ?? undefined
        lines.forEach((line, i) => out.streets.push({ key, layerId: l.id, id: lines.length > 1 ? `${f.id}#${i}` : f.id, name: nameValue(l, f) ?? '', ...(type ? { type } : {}), points: line.map(pt), river: l.kind === 'river', opacity }))
      } else if (g.type === 'Point' || g.type === 'MultiPoint') {
        const pts = g.type === 'Point' ? [g.coordinates] : g.coordinates
        for (const p of pts) { const [x, y] = pt(p); out.markers.push({ key, layerId: l.id, id: f.id, name, categoryId: featureCategory(l, f) ?? '', x, y, ...(f.properties.custom === true ? { custom: true } : {}), opacity }) }
      }
    }
  }
  return out
}
