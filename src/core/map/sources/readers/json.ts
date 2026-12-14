// 本身就是 JSON 的格式（P8-F F1）：GeoJSON（RFC 7946）、UVTT 一家（atlas-vtt 校验）。读法就是 JSON 本身，不另写解析。
//   对象 = 原样的 JSON 片段；编号照格式自己的：GeoJSON 要素有 id 且不重复就用 id，否则用原顺序号「#序号」（原件不变，序号就稳）；
//   UVTT 每个数组字段一项，对象编号 = 原数组下标。顶层其余字段原样进 root。
import type { CatalogItem } from '../types'
import { parseUvtt } from '../../vendor/atlas-uvtt/parseUvtt'
import { UVTT_EXTENSIONS } from '../../vendor/atlas-uvtt/uvttTypes'

const GEOJSON_TYPES = new Set(['FeatureCollection', 'Feature', 'Point', 'MultiPoint', 'LineString', 'MultiLineString', 'Polygon', 'MultiPolygon', 'GeometryCollection'])

export interface JsonRead {
  items: CatalogItem[]
  objects: Map<string, Array<{ id: string | number; value: unknown }>>
  root: Record<string, unknown>
  problems: string[]
}

export function isGeoJson(value: unknown): boolean {
  return !!value && typeof value === 'object' && !Array.isArray(value) && GEOJSON_TYPES.has((value as { type?: unknown }).type as string)
}

export function readGeoJson(value: Record<string, unknown>): JsonRead {
  const features: unknown[] = value.type === 'FeatureCollection' ? (Array.isArray(value.features) ? value.features : [])
    : value.type === 'Feature' ? [value] : []
  const ids = features.map((f) => (f && typeof f === 'object' ? (f as { id?: unknown }).id : undefined))
  const own = ids.every((id) => typeof id === 'string' || typeof id === 'number') && new Set(ids.map(String)).size === ids.length
  const keys = new Set<string>()
  for (const f of features) for (const k of Object.keys(((f as { properties?: object } | null)?.properties) ?? {})) keys.add(k)
  const { features: _f, ...root } = value
  const items: CatalogItem[] = []
  if (value.type === 'FeatureCollection' || value.type === 'Feature') {
    items.push({ key: 'features', name: 'features', kind: 'FeatureCollection', family: 'data', count: features.length, detail: { idSource: own ? 'id' : 'index', propertyKeys: [...keys] } })
  } else {
    items.push({ key: 'geometry', name: String(value.type), kind: String(value.type), family: 'data', count: 1, detail: {} })
  }
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>()
  objects.set(items[0]!.key, items[0]!.key === 'geometry' ? [{ id: '#0', value }] : features.map((f, i) => ({ id: own ? ids[i] as string | number : `#${i}`, value: f })))
  return { items, objects, root: value.type === 'FeatureCollection' ? root : { type: value.type }, problems: [] }
}

export const isUvttName = (name: string): boolean => (UVTT_EXTENSIONS as readonly string[]).includes(name.split('.').pop()?.toLowerCase() ?? '')

/** UVTT：顶层每个数组字段一项（line_of_sight、objects_line_of_sight、portals、lights…，有什么列什么）；内嵌图片 = 底图一项。 */
export function readUvttJson(text: string): JsonRead {
  const problems: string[] = []
  const checked = parseUvtt(text)
  if (!checked.ok) problems.push(`atlas-vtt 校验没通过：${checked.problem}`)
  const value = JSON.parse(text) as Record<string, unknown>
  const items: CatalogItem[] = []
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>()
  const root: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(value)) {
    if (k === 'image' && typeof v === 'string') {
      items.push({ key: 'image', name: 'image', kind: checked.ok ? checked.map.image.type : 'image', family: 'base', count: null, detail: { base64Length: v.length, ...(checked.ok ? { origin: checked.map.origin, size: checked.map.size } : {}) } })
      root.image = '（内嵌图片，原件里原样保存）'
    } else if (Array.isArray(v)) {
      items.push({ key: k, name: k, kind: 'array', family: 'data', count: v.length, detail: {} })
      objects.set(k, v.map((x, i) => ({ id: String(i), value: x })))
    } else root[k] = v
  }
  return { items, objects, root, problems }
}
