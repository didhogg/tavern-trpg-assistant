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

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** FVTT 场景导出：有名字，且有场景才有的字段（楼层 / 墙 / 网格 + 底图）。单个或一组。 */
export function fvttScenesOf(raw: unknown): Record<string, unknown>[] {
  const isScene = (v: unknown): v is Record<string, unknown> => isObj(v) && typeof v.name === 'string' && (Array.isArray(v.levels) || Array.isArray(v.walls) || (isObj(v.grid) && ('background' in v || 'img' in v || 'width' in v)))
  const list = Array.isArray(raw) ? raw : [raw]
  return list.length && list.every(isScene) ? list : []
}

/** FVTT 场景：场景本身一项（编号 _id）；每个场景里带 _id 的内嵌集合（walls、lights、tokens、levels…有什么列什么）各一项，编号仍是 _id。 */
export function readFvtt(raw: unknown): JsonRead {
  const scenes = fvttScenesOf(raw)
  const items: CatalogItem[] = [{ key: 'scenes', name: 'scenes', kind: 'Scene', family: 'data', count: scenes.length, detail: {} }]
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>([['scenes', scenes.map((s) => ({ id: s._id as string, value: s }))]])
  for (const s of scenes) {
    for (const [k, v] of Object.entries(s)) {
      if (!Array.isArray(v) || !v.length || !v.every((x) => isObj(x) && typeof x._id === 'string')) continue
      const item = `${String(s._id)}/${k}`
      items.push({ key: item, name: `${String(s.name)} · ${k}`, kind: k, family: 'data', count: v.length, detail: { scene: s._id } })
      objects.set(item, v.map((x) => ({ id: (x as { _id: string })._id, value: x })))
    }
  }
  return { items, objects, root: Array.isArray(raw) ? { list: true } : {}, problems: [] }
}

/** TopoJSON（规范 1.0）：每个命名对象一项；几何对象编号有 id 且不重复用 id，否则原顺序号；arcs / transform / bbox 原样进 root（拓扑不展开）。 */
export function readTopoJson(raw: Record<string, unknown>): JsonRead {
  const items: CatalogItem[] = []
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>()
  for (const [name, obj] of Object.entries((raw.objects as Record<string, Record<string, unknown>>) ?? {})) {
    const geoms = obj.type === 'GeometryCollection' && Array.isArray(obj.geometries) ? obj.geometries as Array<Record<string, unknown>> : [obj]
    const ids = geoms.map((g) => g.id)
    const own = ids.every((id) => typeof id === 'string' || typeof id === 'number') && new Set(ids.map(String)).size === ids.length
    items.push({ key: name, name, kind: String(obj.type), family: 'data', count: geoms.length, detail: { idSource: own ? 'id' : 'index' } })
    objects.set(name, geoms.map((g, i) => ({ id: own ? g.id as string | number : `#${i}`, value: g })))
  }
  const { objects: _o, ...root } = raw
  return { items, objects, root: { ...root, arcs: Array.isArray(raw.arcs) ? { count: raw.arcs.length } : raw.arcs }, problems: [] }
}

/** CityJSON（cityjson.org 规范）：CityObjects 一项，编号 = 原键；vertices 原样（数量记进 root）；transform / metadata 等原样进 root。 */
export function readCityJson(raw: Record<string, unknown>): JsonRead {
  const cos = (raw.CityObjects as Record<string, unknown>) ?? {}
  const { CityObjects: _c, vertices, ...rest } = raw
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>([['CityObjects', Object.entries(cos).map(([id, v]) => ({ id, value: v }))]])
  objects.set('vertices', [{ id: 'all', value: vertices }])
  return {
    items: [
      { key: 'CityObjects', name: 'CityObjects', kind: 'CityObjects', family: 'base', count: Object.keys(cos).length, detail: { types: [...new Set(Object.values(cos).map((c) => (c as { type?: string }).type))] } },
      { key: 'vertices', name: 'vertices', kind: 'vertices', family: 'base', count: Array.isArray(vertices) ? vertices.length : null, detail: {} },
    ],
    objects, root: rest, problems: [],
  }
}

/** 3D Tiles 瓦片集（tileset.json，规范 1.0 / 1.1）：瓦片树逐个成对象（编号 = 树上的位置路径「0/1/2」），内容地址原样；引用的内容文件是依赖。 */
export function readTileset(raw: Record<string, unknown>): JsonRead {
  const tiles: Array<{ id: string; value: unknown }> = []
  const walk = (t: Record<string, unknown>, path: string): void => {
    const { children, ...self } = t
    tiles.push({ id: path, value: self })
    if (Array.isArray(children)) children.forEach((c, i) => walk(c as Record<string, unknown>, `${path}/${i}`))
  }
  if (isObj(raw.root)) walk(raw.root, '0')
  const { root: _r, ...rest } = raw
  return { items: [{ key: 'tiles', name: 'tiles', kind: '3DTiles', family: 'base', count: tiles.length, detail: {} }], objects: new Map([['tiles', tiles]]), root: rest, problems: [] }
}

/** 3D Tiles 瓦片树里引用的内容地址（content.uri / contents[].uri，旧版 content.url），给认领时找依赖。 */
export function tilesetUris(raw: Record<string, unknown>): string[] {
  const out: string[] = []
  const walk = (t: Record<string, unknown>): void => {
    const cs = [t.content, ...(Array.isArray(t.contents) ? t.contents : [])].filter(isObj)
    for (const c of cs) { const u = c.uri ?? c.url; if (typeof u === 'string') out.push(u) }
    if (Array.isArray(t.children)) t.children.forEach((c) => isObj(c) && walk(c))
  }
  if (isObj(raw.root)) walk(raw.root)
  return out
}
