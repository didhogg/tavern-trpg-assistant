// 本身就是 JSON 的格式（P8-F F1）：GeoJSON（RFC 7946）、UVTT 一家（atlas-vtt 校验）。读法就是 JSON 本身，不另写解析。
//   对象 = 原样的 JSON 片段；编号照格式自己的：GeoJSON 要素有 id 且不重复就用 id，否则用原顺序号「#序号」（原件不变，序号就稳）；
//   UVTT 每个数组字段一项，对象编号 = 原数组下标。顶层其余字段原样进 root。
import { toCurrentScene } from '../../content/foundry-migrate'
import type { CatalogItem, RecordExtra, What } from '../types'
import { parseUvtt } from '../../vendor/atlas-uvtt/parseUvtt'
import { ADVENTURE_COLLECTIONS, fvttKindOf, isBareGeometry, isFvttScene, isObj, withSceneIds } from '../formats'
import { sceneRectOf } from '../../scene-frame'
import { inDegrees } from './degrees'
import { flattenFields, guessedNaming } from './name-column'
import { authorMapKey } from '../../../../library/map-identity'
export { ADVENTURE_COLLECTIONS, fvttKindOf, fvttScenesOf, isGeoJson, isUvttName } from '../formats'


export interface JsonRead {
  items: CatalogItem[]
  objects: Map<string, Array<{ id: string | number; value: unknown; extra?: RecordExtra[] }>>
  root: Record<string, unknown>
  problems: string[]
}

/**
 * GeoJSON 自己写明的事实：有没有几何、按什么坐标系。没写 crs：规范（RFC 7946 §4）规定就是经纬度，但只要有一个数超出范围就说明没照规范，
 *   当平面坐标（城市生成器、游戏地图的像素）。frameBy = 'default'：是规范默认，不是文件写明的。
 */
function geoFacts(value: unknown, geometries: unknown[]): { geometryFields?: []; frame?: string; frameBy?: 'default' } {
  const has = (g: unknown): boolean => isObj(g) && ((Array.isArray(g.coordinates) && g.coordinates.length > 0) || (Array.isArray(g.geometries) && g.geometries.some(has)))
  if (!geometries.some(has)) return { geometryFields: [] }
  const crs = (value as { crs?: { properties?: { name?: unknown } } }).crs?.properties?.name
  if (typeof crs !== 'string') return inDegrees(geometries) ? { frame: 'EPSG:4326', frameBy: 'default' } : {}
  const epsg = /EPSG:[^:]*:?(\d+)$/i.exec(crs)
  return { frame: /CRS:?84$/i.test(crs) ? 'EPSG:4326' : epsg ? `EPSG:${epsg[1]}` : crs }
}

type Objs = Array<{ id: string | number; value: unknown; extra?: RecordExtra[] }>
const isEmptyGeometry = (g: Record<string, unknown>): boolean => !(Array.isArray(g.coordinates) ? g.coordinates : Array.isArray(g.geometries) ? g.geometries : []).length
/** 几何自己当要素写的 → 标准要素：几何以外的成员（id、name、width…）就是它的属性，原样留着。 */
function featureOfBare(g: Record<string, unknown>): Record<string, unknown> {
  const { type, coordinates, geometries, ...rest } = g
  return { type: 'Feature', ...(rest.id !== undefined ? { id: rest.id } : {}), properties: rest, geometry: geometries !== undefined ? { type, geometries } : { type, coordinates } }
}
/** 一组要素 → 一个子层（GeoJSON 文件自己，或工程文件里嵌的一份 GeoJSON 共用）。 */
export function featureLayer(key: string, name: string, features: unknown[], holder: unknown, extra: Record<string, unknown> = {}): { item: CatalogItem; objects: Objs } {
  const ids = features.map((f) => (f && typeof f === 'object' ? (f as { id?: unknown }).id : undefined))
  const own = ids.every((id) => (typeof id === 'string' && id !== '') || typeof id === 'number') && new Set(ids.map(String)).size === ids.length
  const keys = new Set<string>()
  for (const f of features) for (const k of Object.keys(((f as { properties?: object } | null)?.properties) ?? {})) keys.add(k)
  const props = features.map((f) => (f as { properties?: unknown } | null)?.properties)
  const flat = flattenFields(props)
  return {
    item: { key, name, kind: 'FeatureCollection', what: 'thing', count: features.length, detail: { idSource: own ? 'id' : 'index', propertyKeys: [...keys], ...guessedNaming(flat.fields, flat.nested, props), ...geoFacts(holder, features.map((f) => (f as { geometry?: unknown } | null)?.geometry)), ...extra } },
    objects: features.map((f, i) => ({ id: own ? ids[i] as string | number : `#${i}`, value: f })),
  }
}

export function readGeoJson(value: Record<string, unknown>): JsonRead {
  if (value.type !== 'FeatureCollection' && value.type !== 'Feature') {
    return { items: [{ key: 'geometry', name: String(value.type), kind: String(value.type), what: 'thing', count: 1, detail: geoFacts(value, [value]) }], objects: new Map([['geometry', [{ id: '#0', value: featureOfBare(value) }]]]), root: { type: value.type }, problems: [] }
  }
  const all: unknown[] = value.type === 'Feature' ? [value] : Array.isArray(value.features) ? value.features : []
  const { features: _f, ...root } = value
  const top: Record<string, unknown> = value.type === 'FeatureCollection' ? root : { type: value.type }
  const bare = all.filter(isBareGeometry)
  if (!bare.length) { const l = featureLayer('features', 'features', all, value); return { items: [l.item], objects: new Map([['features', l.objects]]), root: top, problems: [] } }
  // 省略外壳：一条带 id 的几何 = 作者的一层，id 就是层名；一层里的集合，成员里有写了名字、宽度这类内容的就各算一个对象（写的内容才看得到），一个都没写的整条是一个对象
  const items: CatalogItem[] = [], objects = new Map<string, Objs>(), rest: unknown[] = []
  const names = bare.map((g) => (typeof g.id === 'string' || typeof g.id === 'number' ? String(g.id) : '')), layered = names.every(Boolean) && new Set(names).size === names.length
  if (layered) for (const [i, g] of bare.entries()) {
    const kids = g.type === 'GeometryCollection' && Array.isArray(g.geometries) ? g.geometries.filter(isObj) : []
    const each = kids.some((k) => Object.keys(k).some((x) => !['type', 'coordinates', 'geometries', 'bbox'].includes(x)))
    const { type: _t, coordinates: _c, geometries: _g, id: _i, ...more } = g
    const l = featureLayer(names[i]!, names[i]!, each ? kids.map((k) => { const f = featureOfBare(k); return Object.keys(more).length ? { ...f, properties: { ...more, ...f.properties as object } } : f }) : isEmptyGeometry(g) ? [] : [featureOfBare(g)], value, each ? {} : { naming: { field: 'id', by: 'format' } })
    items.push(l.item); objects.set(l.item.key, l.objects)
  } else rest.push(...bare.map(featureOfBare))
  // 没有形状的条目是作者写的参数，不是地点：原样放进顶层结构
  for (const f of all) if (!isBareGeometry(f)) { if (isObj(f) && f.type === 'Feature' && !isObj(f.geometry) && layered) { const { type: _t, id, ...p } = f; top[typeof id === 'string' && id ? id : `#${all.indexOf(f)}`] = p } else rest.push(f) }
  if (rest.length) { const l = featureLayer('features', 'features', rest, value); items.push(l.item); objects.set('features', l.objects) }
  return { items, objects, root: top, problems: [] }
}

/** UVTT 规范里带坐标的数组：墙线、物件墙线、门窗、灯。 */
const UVTT_PLACED = new Set(['line_of_sight', 'objects_line_of_sight', 'portals', 'lights'])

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
      items.push({ key: 'image', name: 'image', kind: checked.ok ? checked.map.image.type : 'image', what: 'picture', count: null, detail: { base64Length: v.length, ...(checked.ok ? { origin: checked.map.origin, size: checked.map.size } : {}) } })
      root.image = '（内嵌图片，原件里原样保存）'
    } else if (Array.isArray(v)) {
      items.push({ key: k, name: k, kind: 'array', what: 'thing', count: v.length, detail: UVTT_PLACED.has(k) ? { placed: true } : {} })
      objects.set(k, v.map((x, i) => ({ id: String(i), value: x })))
    } else root[k] = v
  }
  return { items, objects, root, problems }
}

/** 读场景的三处用同一份：补编号，旧版写法换成当前写法（content/foundry-migrate.ts）。 */
function current(input: unknown): { raw: unknown; problems: string[] } {
  const raw = withSceneIds(input), problems: string[] = []
  const scene = (s: unknown): unknown => {
    if (!isFvttScene(s)) return s
    const got = toCurrentScene(s)
    problems.push(...got.problems)
    return got.scene
  }
  if (Array.isArray(raw)) return { raw: raw.map(scene), problems }
  if (isObj(raw) && Array.isArray(raw.scenes)) return { raw: { ...raw, scenes: raw.scenes.map(scene) }, problems }
  return { raw: scene(raw), problems }
}

/**
 * FVTT 场景自己写明的底图（每个 Level 的 background.src；没有 Level 时场景的 background.src）。
 * 认领时按这些引用把同批选进来的图片认成 FVTT 来源的依赖（同 QGIS 工程认它引用的文件）；落地时同一份引用给场景配底图。
 * 世界外的地址（http、data:、本插件资产地址）不是批内文件，不算。
 */
export function fvttBackgrounds(input: unknown): Array<{ scene: string; level: string; src: string }> {
  const raw = current(input).raw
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
export type FvttRefWhere = 'background' | 'foreground' | 'note' | 'tile' | 'token' | 'door' | 'sound' | 'fog' | 'drawing'
/**
 * 一张场景里媒体字段的唯一清单：收集（认领、落地）和改指都走它。只认这里写明的字段，flags、插件参数、正文里同样的字符串不动。
 * fn 交回新地址就换掉，交回 undefined 就原样；返回一份新场景，不改入参。
 */
export function mapFvttRefs(scene: Record<string, unknown>, fn: (where: FvttRefWhere, src: string) => string | undefined): Record<string, unknown> {
  const out = structuredClone(scene)
  const at = (o: unknown, key: string, where: FvttRefWhere): void => {
    if (!isObj(o)) return
    const v = o[key]
    if (typeof v !== 'string' || !v) return
    const next = fn(where, v)
    if (next !== undefined) o[key] = next
  }
  const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter(isObj) : [])
  const levels = list(out.levels)
  for (const l of levels) { at(l.background, 'src', 'background'); at(l.foreground, 'src', 'foreground'); at(l.fog, 'src', 'fog') }
  if (!levels.length) at(out.background, 'src', 'background')
  // v13 及以前：前景是场景上的字符串，迷雾图在场景的 fog.overlay
  at(out, 'foreground', 'foreground'); at(out.fog, 'overlay', 'fog'); at(out.fog, 'src', 'fog')
  for (const [k, where] of [['notes', 'note'], ['tiles', 'tile'], ['tokens', 'token']] as const) for (const x of list(out[k])) at(x.texture, 'src', where)
  for (const x of list(out.drawings)) at(x, 'texture', 'drawing')
  for (const x of list(out.walls)) at(x.animation, 'texture', 'door')
  for (const x of list(out.sounds)) at(x, 'path', 'sound')
  return out
}
/**
 * FVTT 场景写明引用的全部文件：清单见 mapFvttRefs。认领时同批选进来的这些文件都算这条 FVTT 来源的依赖（不单独成一层），
 *   落地时场景里的引用改指存下的那份。世界外的地址（http、data:、本插件资产地址）和 Foundry 自带的图标（icons/…）不是批内文件，不算。
 */
export function fvttFileRefs(input: unknown): Array<{ scene: string; where: FvttRefWhere; src: string }> {
  const raw = current(input).raw
  const scenes = Array.isArray(raw) ? raw : isObj(raw) && Array.isArray(raw.scenes) ? raw.scenes : [raw]
  const out: Array<{ scene: string; where: FvttRefWhere; src: string }> = []
  for (const s of scenes) {
    if (!isFvttScene(s)) continue
    const id = typeof s._id === 'string' ? s._id : ''
    mapFvttRefs(s, (where, src) => { out.push({ scene: id, where, src }); return undefined })
  }
  return out.filter((x) => !/^(trpg-asset\/|https?:|data:|icons\/)/.test(x.src))
}
/** 引用路径 → 文件名（Foundry 存的是世界里的路径，批内按文件名对上；大小写不敏感，同 Foundry 在大小写不敏感系统上的行为）。 */
export const refFileName = (p: string): string => (p.split(/[\\/]/).pop() ?? p).toLowerCase()

const withIds = (v: unknown): v is Array<{ _id: string }> => Array.isArray(v) && v.every((x) => isObj(x) && typeof x._id === 'string')
/** 一组文档的每个嵌入集合（墙、灯、日志页…有 _id 的数组）各一项，编号仍是 _id。 */
/** FVTT 内嵌集合里「位置是一个点」的：集合名 → 位置字段、名字字段。要加灯、棋子等，在这里加一行（各自的单元再开）。 */
const FVTT_POINT_COLLECTIONS: Record<string, { fields: [string, string]; name: string }> = { notes: { fields: ['x', 'y'], name: 'text' } }

/** FVTT 内嵌集合里「几何要从文档自己的写法算出来」的：集合名 → doc-geometry.ts 的键（图形、文字绘图 drawings）；坐标和图钉一样是官方画布坐标。 */
/** 场景里这些集合不当「数据图层」列：画布和左栏有专门的场景物件画法（图块 = 场景图块行，scene-frame.ts）；目录里原样保留，只是不再出一条暂不画的重复数据层。 */
const SCENE_DRAWN: Record<string, string> = { tiles: 'scene-tiles', walls: 'scene-objects', lights: 'scene-objects', sounds: 'scene-objects', tokens: 'scene-objects', regions: 'scene-objects' }
/** 场景物件组里各类的显示名（左栏很窄时「Level 1-E · drawings」「Level 1-E · notes」会都被截成「Level 1-…」，分不清；组头已经是「场景物件」，行里只写类别）。 */
const SCENE_OBJECT_NAMES: Record<string, string> = { drawings: '绘图', notes: '图钉' }
const FVTT_DOC_COLLECTIONS: Record<string, { from: string; name: string }> = { drawings: { from: 'fvtt-drawing', name: 'text' } }

/** 场景里带坐标的内嵌集合（官方 Scene 的 PlaceableObject 各类）；levels = 楼层；其余的和地图无关。 */
const SCENE_THINGS = new Set(['notes', 'tiles', 'walls', 'lights', 'drawings', 'regions', 'tokens', 'sounds', 'templates'])
const sceneWhat = (k: string): What => (SCENE_THINGS.has(k) ? 'thing' : k === 'levels' ? 'structure' : 'foreign')
/** 冒险里的文档集合各是什么；没列的（角色、物品、宏、随机表…）和地图无关。 */
const COLLECTION_WHAT: Record<string, What> = { scenes: 'structure', folders: 'structure', journal: 'article' }

/** 这份场景的参照底图左上角在它自己的画布坐标里的位置：原件里的坐标都减它。 */
const originOf = (d: Record<string, unknown>): { x: number; y: number } => { const { x, y } = sceneRectOf(d); return { x, y } }
function embedded(docs: Array<Record<string, unknown>>, items: CatalogItem[], objects: JsonRead['objects'], whatOf: (key: string) => What): void {
  for (const d of docs) {
    for (const [k, v] of Object.entries(d)) {
      if (!withIds(v) || !v.length) continue
      const item = `${String(d._id)}/${k}`
      // 几何登记（FVTT 格式自己的）：图钉 notes 的位置在 x / y 两个字段里，坐标就是场景像素；和别的要素一样可以改名、移动、删除（改动记在这张图自己的来源修改里，原件不动）
      const geo = FVTT_POINT_COLLECTIONS[k]
      const dg = FVTT_DOC_COLLECTIONS[k]
      items.push({ key: item, name: `${String(d.name)} · ${k}`, kind: k, what: whatOf(k), count: v.length, detail: { parent: d._id, ...(whatOf(k) === 'thing' ? { placed: true, origin: originOf(d) } : {}), ...(geo || dg ? { group: ['场景物件'] } : {}), ...(SCENE_DRAWN[k] ? { drawnBy: SCENE_DRAWN[k] } : {}), ...((geo || dg) && SCENE_OBJECT_NAMES[k] ? { display: SCENE_OBJECT_NAMES[k] } : {}), ...(geo ? { pointFields: geo.fields, geometryFields: [{ name: geo.fields.join(','), type: 'Point' }], coords: 'pixel', levelField: 'levels', naming: { field: geo.name, by: 'format' }, iconPath: ['texture', 'src'] } : dg ? { geometryFrom: dg.from, geometryFields: [{ name: 'shape', type: 'Geometry' }], coords: 'pixel', levelField: 'levels', hiddenField: 'hidden', naming: { field: dg.name, by: 'format' } } : {}) } })
      objects.set(item, v.map((x) => ({ id: x._id, value: x })))
    }
  }
}

/**
 * FVTT 文档导出（场景 / 日志 / 冒险），按 Foundry 自己的文档结构分项：
 *   场景 → scenes（Scene 原样，编号 _id）；日志 → journal（JournalEntry 原样）；冒险 → 它的每个嵌入集合各一项（scenes、journal、actors…），冒险自己的字段进 root。
 *   每个场景 / 日志里带 _id 的内嵌集合（walls、lights、pages…）再各一项。名字字段 = Foundry 文档的 name（格式自己定义的名字）。
 */
export function readFvtt(input: unknown): JsonRead {
  const { raw, problems: converted } = current(input)
  const kind = fvttKindOf(raw)
  const items: CatalogItem[] = []
  const objects: JsonRead['objects'] = new Map()
  const naming = { field: 'name', by: 'format' }
  const collection = (key: string, docKind: string, docs: Array<Record<string, unknown>>): void => {
    items.push({ key, name: key, kind: docKind, what: COLLECTION_WHAT[key] ?? 'foreign', count: docs.length, detail: { naming } })
    objects.set(key, docs.map((d) => ({ id: d._id as string, value: d })))
  }
  const list = (Array.isArray(raw) ? raw : [raw]) as Array<Record<string, unknown>>
  if (kind === 'Scene') { collection('scenes', 'Scene', list); embedded(list, items, objects, sceneWhat); return { items, objects, root: { documentName: 'Scene', ...(Array.isArray(raw) ? { list: true } : {}) }, problems: converted } }
  if (kind === 'JournalEntry') { collection('journal', 'JournalEntry', list); embedded(list, items, objects, () => 'article'); return { items, objects, root: { documentName: 'JournalEntry', ...(Array.isArray(raw) ? { list: true } : {}) }, problems: [] } }
  if (kind === 'Adventure') {
    const adv = raw as Record<string, unknown>
    const problems: string[] = [...converted]
    const root: Record<string, unknown> = { documentName: 'Adventure' }
    for (const [k, v] of Object.entries(adv)) {
      if ((ADVENTURE_COLLECTIONS as readonly string[]).includes(k) && Array.isArray(v)) {
        if (!withIds(v)) { problems.push(`冒险的「${k}」里有没 _id 的文档，这一项原样留在原件里、没有分项`); root[k] = { count: v.length }; continue }
        const docKind = { scenes: 'Scene', journal: 'JournalEntry', actors: 'Actor', items: 'Item', tables: 'RollTable', macros: 'Macro', cards: 'Cards', playlists: 'Playlist', combats: 'Combat', folders: 'Folder' }[k as (typeof ADVENTURE_COLLECTIONS)[number]]
        collection(k, docKind, v as Array<Record<string, unknown>>)
        if (k === 'scenes' || k === 'journal') embedded(v as Array<Record<string, unknown>>, items, objects, k === 'scenes' ? sceneWhat : () => 'article')
      } else root[k] = v
    }
    return { items, objects, root, problems }
  }
  return { items, objects, root: {}, problems: ['不是认得的 FVTT 文档导出（场景 / 日志 / 冒险）'] }
}

/** 模组包的其余资料（content/foundry-inputs.ts 的 PackExtras）：每个合集一项，记录原样。 */
export function readFvttPack(input: unknown): JsonRead {
  const raw = input as { manifest?: unknown; packs?: Array<{ decl: { name?: unknown; label?: unknown; type?: unknown }; entries: Array<[string, unknown]> }> }
  const items: CatalogItem[] = [], objects: JsonRead['objects'] = new Map()
  for (const p of raw.packs ?? []) {
    const key = String(p.decl.name ?? '')
    items.push({ key, name: String(p.decl.label ?? key), kind: String(p.decl.type ?? ''), what: 'foreign', count: p.entries.length, detail: { naming: { field: 'label', by: 'format' } } })
    objects.set(key, p.entries.map(([id, value]) => ({ id, value })))
  }
  return { items, objects, root: { manifest: raw.manifest }, problems: [] }
}

/** TopoJSON（规范 1.0）：每个命名对象一项；几何对象编号有 id 且不重复用 id，否则原顺序号；arcs / transform / bbox 原样进 root（拓扑不展开）。 */
export function readTopoJson(raw: Record<string, unknown>): JsonRead {
  const items: CatalogItem[] = []
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>()
  for (const [name, obj] of Object.entries((raw.objects as Record<string, Record<string, unknown>>) ?? {})) {
    const geoms = obj.type === 'GeometryCollection' && Array.isArray(obj.geometries) ? obj.geometries as Array<Record<string, unknown>> : [obj]
    const ids = geoms.map((g) => g.id)
    const own = ids.every((id) => typeof id === 'string' || typeof id === 'number') && new Set(ids.map(String)).size === ids.length
    items.push({ key: name, name, kind: String(obj.type), what: 'thing', count: geoms.length, detail: { idSource: own ? 'id' : 'index' } })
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
      { key: 'CityObjects', name: 'CityObjects', kind: 'CityObjects', what: 'foreign', count: Object.keys(cos).length, detail: { types: [...new Set(Object.values(cos).map((c) => (c as { type?: string }).type))] } },
      { key: 'vertices', name: 'vertices', kind: 'vertices', what: 'foreign', count: Array.isArray(vertices) ? vertices.length : null, detail: {} },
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
  return { items: [{ key: 'tiles', name: 'tiles', kind: '3DTiles', what: 'foreign', count: tiles.length, detail: {} }], objects: new Map([['tiles', tiles]]), root: rest, problems: [] }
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

/**
 * 5etools 地图数据（作者 MapsUtil 的返回，原样）：
 *   · 每个作者图条目（map / mapPlayer）一项「条目」：作者条目整份原样（href、尺寸、grid、玩家版指向 mapParent、署名…），不画，只是原件的读出，身份 = authorMapKey；
 *   · 带区块（mapRegions）的 map 再多一项「区块」：每个区块一个面要素。对象编号 = 区块在作者 mapRegions 数组里的原位置「#序号」（技术定位，不是作者编号；
 *     作者的 area 不唯一——CoS 巴洛维亚 28 个区块只有 26 个不同的 area），属性 = 作者区块的原字段（area 照旧是属性，用来回正文）+ 指回库的 libRef，几何 = 作者的点串。
 *   作者的点串只在显示时补成闭合的面（GeoJSON 要求首尾相接），原件一个字不改；区块点数不够的不画、写进问题，但序号不顺延（不用过滤后的顺序改身份）。
 *   item.detail.pixelFrame = 这些坐标所在原图的宽高：画的时候要证明场景和原图是等比例、没有偏移，才换算（content/views.ts），证明不了就如实提示、不画。
 */
const imageOf = (href: unknown): string | undefined => (isObj(href) ? [href.path, href.url].find((x): x is string => typeof x === 'string') : undefined)
export function readFiveToolsMaps(raw: Record<string, unknown>): JsonRead {
  const items: CatalogItem[] = []
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>()
  const problems: string[] = []
  const root: Record<string, unknown> = {}
  for (const [corpus, entry] of Object.entries(raw)) {
    if (!isObj(entry)) continue
    root[corpus] = { id: entry.id, name: entry.name, source: entry.source, prop: entry.prop }
    for (const ch of Array.isArray(entry.chapters) ? entry.chapters : []) {
      const chapter = ch as { name?: unknown; ix?: unknown; images?: unknown }
      for (const [n, img] of (Array.isArray(chapter.images) ? chapter.images : []).entries()) {
        if (!isObj(img)) continue
        const key = authorMapKey(img as { id?: unknown; href?: unknown })
        if (!key) { problems.push(`第 ${String(chapter.ix)} 章第 ${n + 1} 张图既没有作者编号也没有图片引用，认不出是哪一张，没读`); continue }
        const base = { libraryMap: key, corpus: String(entry.id), corpusName: entry.name, prop: entry.prop, source: entry.source, chapterIx: chapter.ix, chapterName: chapter.name, image: imageOf(img.href) }
        const entryKey = `${String(entry.id)}/${key}/entry`
        items.push({ key: entryKey, name: String(img.title ?? key), kind: 'mapEntry', what: 'structure', count: 1, detail: { ...base, imageType: img.imageType, visible: false, geometryFields: [] } })
        objects.set(entryKey, [{ id: '#entry', value: img }])
        if (img.imageType !== 'map' || !Array.isArray(img.mapRegions) || !img.mapRegions.length) continue
        const regionKey = `${String(entry.id)}/${key}/mapRegions`
        const feats: Array<{ id: string | number; value: unknown }> = []
        for (const [i, r] of (img.mapRegions as unknown[]).entries()) {
          if (!isObj(r) || !Array.isArray(r.points) || r.points.length < 3) { problems.push(`「${String(img.title ?? key)}」第 ${i + 1} 个区块没有够三个点，没画（原件里还在）`); continue }
          const ring = (r.points as number[][]).map((p) => [p[0], p[1]])
          const [f, l] = [ring[0]!, ring[ring.length - 1]!]
          if (f[0] !== l[0] || f[1] !== l[1]) ring.push([f[0]!, f[1]!])
          const { points: _p, ...fields } = r
          const area = typeof r.area === 'string' ? r.area : ''
          const id = `#${i}`
          // 作者没给区块写名字就不写：area 是正文关联编号，不当名字（显示时用它查正文标题，content/views.ts）
          feats.push({ id, value: { type: 'Feature', id, geometry: { type: 'Polygon', coordinates: [ring] }, properties: { ...fields, libRef: { prop: entry.prop, corpus: String(entry.id), source: String(entry.source ?? ''), area, anchor: '' } } } })
        }
        if (!feats.length) continue
        const width = typeof img.width === 'number' ? img.width : null, height = typeof img.height === 'number' ? img.height : null
        items.push({
          key: regionKey, name: '区块', kind: 'mapRegions', what: 'thing', count: feats.length,
          detail: {
            ...base, idSource: 'index', regionCount: (img.mapRegions as unknown[]).length, geometryFields: [{ name: 'mapRegions', type: 'Polygon' }], naming: { field: 'name', by: 'format' }, coords: 'pixel',
            ...(width && height ? { pixelFrame: { width, height } } : {}), propertyKeys: ['area'],
          },
        })
        objects.set(regionKey, feats)
      }
    }
  }
  return { items, objects, root, problems }
}
