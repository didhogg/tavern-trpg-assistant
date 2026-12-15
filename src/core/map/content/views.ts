// 统一视图（P8-F F3，驾驶员 12-14 批）：旧导入、玩家手画、新来源三路合成同一种图层视图（MapLayer），地图其余功能只认这一种。
//   旧导入 / 手画 = 存档 map.layers[]（readLayers 原样读），这里补上「从哪来」「有没有原件」「空间计算设置」；
//   新来源 = map.sources[] 的子层：要素来自读取缓存（显示缓存，坐标可能丢末位——只给画和查用），叠上存档里对原对象的修改（edits），
//     删掉的不出；原件、原生几何另走 content/service.ts，不拿这里的要素当原值。
//   空间计算只看设置（参与附近 / 参与位置链），几何类型只决定能不能算，不给数据定业务类型。
import type { Geometry } from 'geojson'
import { clone, isObject, mergeDiff } from '../../saves/state'
import { collectAssetHashes } from '../../files/assets'
import { readLayers, type LayerMeta, type LayerOrigin, type LayerSpatial, type MapFeature, type MapLayer } from '../layers'
import { DELETED, editKey, parseEditKey, settingOf, useKeyOf, type Doc, type SourceDoc } from '../sources/records'
import type { CatalogItem, SourceObject } from '../sources/types'

// ───────── 新来源子层的编号（图层编号里不能有「/」：要素键 = 图层编号/要素编号） ─────────
// 编号带上用途（哪张图、哪一层、当底图还是数据）：同一来源挂在两张图上 = 两个图层，各管各的设置。
const PREFIX = 'src.'
export const sourceLayerId = (source: string, use: string, item: string): string => `${PREFIX}${source}.${encodeURIComponent(use)}.${encodeURIComponent(item)}`
export function parseSourceLayerId(id: string): { source: string; use: string; item: string } | null {
  if (!id.startsWith(PREFIX)) return null
  const rest = id.slice(PREFIX.length)
  const a = rest.indexOf('.')
  const b = a > 0 ? rest.indexOf('.', a + 1) : -1
  if (b <= a + 1) return null
  try { return { source: rest.slice(0, a), use: decodeURIComponent(rest.slice(a + 1, b)), item: decodeURIComponent(rest.slice(b + 1)) } } catch { return null }
}

// ───────── 旧导入 / 手画 ─────────
const DRAWN = 'drawn'
/**
 * 存档里的旧图层（含手画）→ 统一视图。旧导入有没有原件按存档里真实的指向判断，判断不了 = unknown（保持原状，不乱标）。
 * 移除 = 图层上的删除标记（要素、笔记挂接都还在，去掉标记 = 还原），移除的不进视图。
 */
export function legacyViews(block: unknown): { layers: MapLayer[]; removed: MapLayer[]; problems: string[] } {
  const { layers, problems } = readLayers(block)
  const raw = isObject(block) && Array.isArray(block.layers) ? block.layers : []
  const docOf = new Map(raw.filter(isObject).map((l) => [String(l.id), l]))
  const scenes = new Map((isObject(block) && Array.isArray(block.scenes) ? block.scenes : []).filter(isObject).map((s) => [String(s._id), s]))
  const shown: MapLayer[] = [], removed: MapLayer[] = []
  for (const l of layers) {
    const doc = docOf.get(l.id) ?? {}
    const stored = isObject(doc.spatial) ? doc.spatial : {}
    const set = { ...(typeof stored.nearby === 'boolean' ? { nearby: stored.nearby } : {}), ...(typeof stored.chain === 'boolean' ? { chain: stored.chain } : {}) }
    const spatial: LayerSpatial = {
      // 附近默认：初始显示的层都参与（旧数据都是初始显示）；位置链默认：存着的种类「区块」是当初明确定下的范围层
      nearby: set.nearby ?? true,
      chain: set.chain ?? l.kind === 'region',
      ...(Object.keys(set).length ? { set } : {}),
    }
    const origin: LayerOrigin = l.source?.kind === DRAWN ? { type: 'drawn' } : { type: 'legacy', original: originalOf(l, scenes.get(l.scene)) }
    const view: MapLayer = { ...l, origin, spatial, count: l.features.length, loaded: 'all', caps: { coords: false, geojson: true, original: origin.type === 'legacy' ? origin.original! : 'none' }, ...(typeof doc.visible === 'boolean' ? { visible: doc.visible } : {}) }
    if (doc.removed === true) removed.push(view); else shown.push(view)
  }
  return { problems, layers: shown, removed }
}
/** 旧导入的原件：图层出处或所在场景的出处指着资产库里的文件 = has；有出处但没指原件 = none；连出处都没有 = unknown。 */
function originalOf(l: MapLayer, scene: Doc | undefined): 'has' | 'none' | 'unknown' {
  const flags = scene && isObject(scene.flags) && isObject(scene.flags['trpg-assistant']) ? scene.flags['trpg-assistant'] : {}
  if (collectAssetHashes([l.source, l.source?.kind === 'qgis' ? flags.source : undefined]).size) return 'has'
  return l.source ? 'none' : 'unknown'
}

// ───────── 新来源 ─────────
/**
 * 读取缓存里一条来源的内容（content/service.ts 交来）：目录 + 原样结构的顶层 + 已整层读出的子层的对象（objects）
 * + 按编号单独取出的对象（pins：被修改过、挂了笔记 / 关联、被位置指着的；整层没读时也能找到、查到）。
 */
export interface LoadedSource { key: string; items: CatalogItem[]; objects: ReadonlyMap<string, readonly SourceObject[]>; pins?: ReadonlyMap<string, readonly SourceObject[]>; root?: unknown; problems: string[] }

/** 读取器报的结构里有没有几何：GDAL 报了几何字段 = 有 / 没有；别的读取器报不出 = null。 */
export function declaredGeometry(it: CatalogItem): boolean | null {
  if (Array.isArray(it.detail.geometryFields)) return it.detail.geometryFields.length > 0
  if (it.kind === 'attributes') return false
  return null
}

/** 名称字段：用户指定 → 原格式明确名称 → 作者显示字段 → 可靠的读取器建议；都没有 = 不定（显示原对象编号）。不改原属性和字段名。 */
export function nameFieldOf(s: SourceDoc, item: CatalogItem, use?: string): string | undefined {
  const own = settingOf(s, item.key, use).name
  if (own) return own
  const n = isObject(item.detail.naming) ? item.detail.naming : null
  return n && typeof n.field === 'string' && ['format', 'author', 'reader'].includes(String(n.by)) ? n.field : undefined
}
/** 作者工程里的默认显示（没有 = 显示）。 */
export const authorVisible = (item: CatalogItem): boolean => (typeof item.detail.visible === 'boolean' ? item.detail.visible : true)
/** 显示：这张图的设置 → 作者默认 → 显示。 */
export const visibleOf = (s: SourceDoc, item: CatalogItem, use?: string): boolean => settingOf(s, item.key, use).visible ?? authorVisible(item)
/** 数据自己的坐标系原文（GDAL 报的坐标定义 / 读取器写明的）。读不到 = undefined（不猜）。 */
export function crsOf(item: CatalogItem): string | undefined {
  if (typeof item.detail.crs === 'string') return item.detail.crs
  const g = Array.isArray(item.detail.geometryFields) ? item.detail.geometryFields[0] : undefined
  const cs = isObject(g) && isObject(g.coordinateSystem) ? g.coordinateSystem : null
  return cs && typeof cs.wkt === 'string' ? cs.wkt : undefined
}

const GEOMETRY_TYPES = new Set(['Point', 'MultiPoint', 'LineString', 'MultiLineString', 'Polygon', 'MultiPolygon', 'GeometryCollection'])
/** 缓存对象 → 要素：GeoJSON 要素照原样取几何和属性；别的文档（FVTT 日志、UVTT 数组项…）没有几何，整份当资料（能查不能画）。 */
function featureOf(o: SourceObject): { geometry: Geometry | null; properties: Doc } {
  const v = o.value
  if (isObject(v) && v.type === 'Feature') {
    const g = isObject(v.geometry) && GEOMETRY_TYPES.has(String(v.geometry.type)) ? v.geometry as unknown as Geometry : null
    return { geometry: g, properties: isObject(v.properties) ? v.properties : {} }
  }
  return { geometry: null, properties: isObject(v) ? v : {} }
}

/** 子层显示名：用户起的 → 作者的原名 → 格式定死的容器名（features、placemarks…）时用文件名。 */
export function layerNameOf(s: SourceDoc, item: CatalogItem, fixed: readonly string[], use?: string): { name: string; fixedName: boolean } {
  const own = settingOf(s, item.key, use).label
  const fixedName = fixed.includes(item.key)
  return { name: own ?? (fixedName ? s.name : item.name), fixedName }
}
export const editIdsOf = (s: SourceDoc, item: string): string[] => Object.keys(s.edits ?? {}).map(parseEditKey).filter((k): k is { item: string; id: string } => !!k && k.item === item).map((k) => k.id)

/**
 * 一条来源的数据子层 → 统一视图（每个数据用途各一份：挂在哪张图、哪一层，各自的设置）。
 * 没有几何的子层（表、FVTT 文档、UVTT 数组…）照样出，meta.geometry 写明，不在这里删。
 * fixed：读取器登记的格式定死容器名（registry.ts fixedItems）。
 */
export function sourceViews(s: SourceDoc, loaded: LoadedSource, fixed: readonly string[] = []): MapLayer[] {
  const out: MapLayer[] = []
  if (s.parent) return out // 工程引用的文件：图上只出工程自己的图层（指向这份文件的缓存），不重复出一份
  const edits = s.edits ?? {}
  const items = [...loaded.items].filter((it) => it.family === 'data')
    .map((it, i) => ({ it, i })).sort((a, b) => ((a.it.detail.treeOrder as number | undefined) ?? 1e9 + a.i) - ((b.it.detail.treeOrder as number | undefined) ?? 1e9 + b.i)).map((x) => x.it)
  for (const use of s.uses) {
    if (use.as !== 'data' || !use.scene) continue
    const uk = useKeyOf(use)
    for (const item of items) {
      const set = settingOf(s, item.key, uk)
      if (set.removed) continue
      const full = loaded.objects.get(item.key)
      const objs = full ?? loaded.pins?.get(item.key) ?? []
      const features: MapFeature[] = []
      let geo = false
      for (const o of objs) {
        const e = edits[editKey(item.key, o.id)]
        if (e?.[DELETED]) continue
        let f = featureOf(o)
        if (e) { const c = clone(f) as unknown as Doc; mergeDiff(c, e); f = c as unknown as typeof f }
        if (f.geometry) geo = true
        features.push({ id: o.id, geometry: f.geometry, properties: f.properties, ...(e ? { edited: { geometry: 'geometry' in e } } : {}) })
      }
      const declared = declaredGeometry(item)
      const geometry: LayerMeta['geometry'] = declared === true || geo ? 'yes' : declared === false || (full && !geo) ? 'no' : 'unknown'
      const name = nameFieldOf(s, item, uk)
      const crs = crsOf(item)
      const { name: label, fixedName } = layerNameOf(s, item, fixed, uk)
      const target = isObject(item.detail.target) ? item.detail : null
      const spatialSet = { ...(set.nearby !== undefined ? { nearby: set.nearby } : {}), ...(set.chain !== undefined ? { chain: set.chain } : {}) }
      out.push({
        id: sourceLayerId(s.id, uk, item.key),
        scene: use.scene,
        ...(use.level ? { level: use.level } : {}),
        name: label,
        // 坐标：默认 = 数据自己的坐标，经楼层配准换成像素；用户明确指定「就是像素」才按场景像素画（不按数值猜）
        space: set.coords === 'pixel' ? 'px' : 'lnglat',
        fields: name ? { name } : {},
        style: (set.style ?? {}) as MapLayer['style'],
        source: { kind: s.reader, key: `${s.id}/${item.key}`, label: s.name },
        features,
        ...(full ? {} : { pending: true }),
        count: typeof item.count === 'number' ? item.count : full ? full.length : null,
        loaded: full ? 'all' : objs.length ? 'some' : 'none',
        visible: visibleOf(s, item, uk),
        origin: { type: 'source', source: s.id, item: item.key },
        caps: { coords: true, geojson: false, original: s.files.length ? 'has' : 'none' },
        spatial: {
          // 附近默认：有可计算几何、且初始显示（作者默认）的层参与；之后隐藏不改变它（显示和附近各管各的）
          nearby: set.nearby ?? (authorVisible(item) && geometry !== 'no'),
          chain: set.chain ?? (item.detail.chain === true),
          ...(Object.keys(spatialSet).length ? { set: spatialSet } : {}),
        },
        meta: {
          reader: s.reader, readerKind: item.kind, originalName: item.name, fixedName,
          ...(Array.isArray(item.detail.group) ? { group: item.detail.group as string[] } : {}),
          ...(typeof item.detail.treeOrder === 'number' ? { order: item.detail.treeOrder } : {}),
          ...(typeof item.detail.exclusive === 'string' ? { exclusive: item.detail.exclusive } : {}),
          ...(item.detail.fields !== undefined ? { fields: item.detail.fields } : item.detail.propertyKeys !== undefined ? { fields: item.detail.propertyKeys } : {}),
          deps: target && typeof target.file === 'string' ? [target.file] : [s.entry, ...s.deps],
          geometry,
          problems: item.problems ?? [],
        },
        ...(crs ? { crs } : {}),
      })
    }
  }
  return out
}
