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
  const list = Array.isArray(raw) ? raw : [raw]
  return list.length && list.every(isFvttScene) ? list : []
}
const isFvttScene = (v: unknown): v is Record<string, unknown> => isObj(v) && typeof v.name === 'string' && (Array.isArray(v.levels) || Array.isArray(v.walls) || (isObj(v.grid) && ('background' in v || 'img' in v || 'width' in v)))
/** FVTT 日志（JournalEntry）：有名字、有 pages 数组（v10 起的日志页）。 */
const isFvttJournal = (v: unknown): v is Record<string, unknown> => isObj(v) && typeof v.name === 'string' && typeof v._id === 'string' && Array.isArray(v.pages)
/** FVTT 冒险（Adventure 文档）：官方 Adventure 的嵌入集合字段（BaseAdventure 的 schema）。 */
export const ADVENTURE_COLLECTIONS = ['scenes', 'journal', 'actors', 'items', 'tables', 'macros', 'cards', 'playlists', 'combats', 'folders'] as const
const isFvttAdventure = (v: unknown): v is Record<string, unknown> => {
  if (!isObj(v) || typeof v.name !== 'string' || isFvttScene(v)) return false
  const d = v as Record<string, unknown>
  return Array.isArray(d.scenes) || Array.isArray(d.journal)
}

/** 这份 JSON 是哪种 FVTT 文档导出（单个或一组同类）；都不是 = null。 */
export function fvttKindOf(raw: unknown): 'Scene' | 'JournalEntry' | 'Adventure' | null {
  const list = Array.isArray(raw) ? raw : [raw]
  if (!list.length) return null
  if (list.every(isFvttScene)) return 'Scene'
  if (list.every(isFvttJournal)) return 'JournalEntry'
  if (!Array.isArray(raw) && isFvttAdventure(raw)) return 'Adventure'
  return null
}

/**
 * FVTT 场景自己写明的底图（每个 Level 的 background.src；没有 Level 时场景的 background.src）。
 * 认领时按这些引用把同批选进来的图片认成 FVTT 来源的依赖（同 QGIS 工程认它引用的文件）；落地时同一份引用给场景配底图。
 * 世界外的地址（http、data:、本插件资产地址）不是批内文件，不算。
 */
export function fvttBackgrounds(raw: unknown): Array<{ scene: string; level: string; src: string }> {
  const scenes = Array.isArray(raw) ? raw : isObj(raw) && Array.isArray(raw.scenes) ? raw.scenes : [raw]
  const out: Array<{ scene: string; level: string; src: string }> = []
  for (const s of scenes) {
    if (!isFvttScene(s)) continue
    const id = typeof s._id === 'string' ? s._id : ''
    const levels = Array.isArray(s.levels) ? s.levels.filter(isObj) : []
    for (const l of levels) { const src = isObj(l.background) ? l.background.src : undefined; if (typeof src === 'string' && src && typeof l._id === 'string') out.push({ scene: id, level: l._id, src }) }
    const top = isObj(s.background) ? s.background.src : undefined
    if (!levels.length && typeof top === 'string' && top) out.push({ scene: id, level: '', src: top })
  }
  return out.filter((x) => !/^(trpg-asset\/|https?:|data:)/.test(x.src))
}
/** 引用路径 → 文件名（Foundry 存的是世界里的路径，批内按文件名对上；大小写不敏感，同 Foundry 在大小写不敏感系统上的行为）。 */
export const refFileName = (p: string): string => (p.split(/[\\/]/).pop() ?? p).toLowerCase()

const withIds = (v: unknown): v is Array<{ _id: string }> => Array.isArray(v) && v.every((x) => isObj(x) && typeof x._id === 'string')
/** 一组文档的每个嵌入集合（墙、灯、日志页…有 _id 的数组）各一项，编号仍是 _id。 */
function embedded(docs: Array<Record<string, unknown>>, items: CatalogItem[], objects: JsonRead['objects']): void {
  for (const d of docs) {
    for (const [k, v] of Object.entries(d)) {
      if (!withIds(v) || !v.length) continue
      const item = `${String(d._id)}/${k}`
      items.push({ key: item, name: `${String(d.name)} · ${k}`, kind: k, family: 'data', count: v.length, detail: { parent: d._id } })
      objects.set(item, v.map((x) => ({ id: x._id, value: x })))
    }
  }
}

/**
 * FVTT 文档导出（场景 / 日志 / 冒险），按 Foundry 自己的文档结构分项：
 *   场景 → scenes（Scene 原样，编号 _id）；日志 → journal（JournalEntry 原样）；冒险 → 它的每个嵌入集合各一项（scenes、journal、actors…），冒险自己的字段进 root。
 *   每个场景 / 日志里带 _id 的内嵌集合（walls、lights、pages…）再各一项。名字字段 = Foundry 文档的 name（格式自己定义的名字）。
 */
export function readFvtt(raw: unknown): JsonRead {
  const kind = fvttKindOf(raw)
  const items: CatalogItem[] = []
  const objects: JsonRead['objects'] = new Map()
  const naming = { field: 'name', by: 'format' }
  const collection = (key: string, docKind: string, docs: Array<Record<string, unknown>>): void => {
    items.push({ key, name: key, kind: docKind, family: 'data', count: docs.length, detail: { naming } })
    objects.set(key, docs.map((d) => ({ id: d._id as string, value: d })))
  }
  const list = (Array.isArray(raw) ? raw : [raw]) as Array<Record<string, unknown>>
  if (kind === 'Scene') { collection('scenes', 'Scene', list); embedded(list, items, objects); return { items, objects, root: { documentName: 'Scene', ...(Array.isArray(raw) ? { list: true } : {}) }, problems: [] } }
  if (kind === 'JournalEntry') { collection('journal', 'JournalEntry', list); embedded(list, items, objects); return { items, objects, root: { documentName: 'JournalEntry', ...(Array.isArray(raw) ? { list: true } : {}) }, problems: [] } }
  if (kind === 'Adventure') {
    const adv = raw as Record<string, unknown>
    const problems: string[] = []
    const root: Record<string, unknown> = { documentName: 'Adventure' }
    for (const [k, v] of Object.entries(adv)) {
      if ((ADVENTURE_COLLECTIONS as readonly string[]).includes(k) && Array.isArray(v)) {
        if (!withIds(v)) { problems.push(`冒险的「${k}」里有没 _id 的文档，这一项原样留在原件里、没有分项`); root[k] = { count: v.length }; continue }
        const docKind = { scenes: 'Scene', journal: 'JournalEntry', actors: 'Actor', items: 'Item', tables: 'RollTable', macros: 'Macro', cards: 'Cards', playlists: 'Playlist', combats: 'Combat', folders: 'Folder' }[k as (typeof ADVENTURE_COLLECTIONS)[number]]
        collection(k, docKind, v as Array<Record<string, unknown>>)
        if (k === 'scenes' || k === 'journal') embedded(v as Array<Record<string, unknown>>, items, objects)
      } else root[k] = v
    }
    return { items, objects, root, problems }
  }
  return { items, objects, root: {}, problems: ['不是认得的 FVTT 文档导出（场景 / 日志 / 冒险）'] }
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
