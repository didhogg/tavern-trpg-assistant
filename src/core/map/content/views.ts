// 统一视图（P8-F F3，驾驶员 12-14 批）：旧导入、玩家手画、新来源三路合成同一种图层视图（MapLayer），地图其余功能只认这一种。
//   旧导入 / 手画 = 存档 map.layers[]（readLayers 原样读），这里补上「从哪来」「有没有原件」「空间计算设置」；
//   新来源 = map.sources[] 的子层：要素来自读取缓存（显示缓存，坐标可能丢末位——只给画和查用），叠上存档里对原对象的修改（edits），
//     删掉的不出；原件、原生几何另走 content/service.ts，不拿这里的要素当原值。
//   空间计算只看设置（参与附近 / 参与位置链），几何类型只决定能不能算，不给数据定业务类型。
import type { Geometry } from 'geojson'
import { clone, isObject, mergeDiff } from '../../saves/state'
import { collectAssetHashes } from '../../files/assets'
import { readLayers, type LayerOrigin, type LayerSpatial, type MapFeature, type MapLayer } from '../layers'
import { DELETED, editKey, settingOf, type Doc, type SourceDoc } from '../sources/records'
import type { CatalogItem, SourceObject } from '../sources/types'

// ───────── 新来源子层的编号（图层编号里不能有「/」：要素键 = 图层编号/要素编号） ─────────
const PREFIX = 'src.'
export const sourceLayerId = (source: string, item: string): string => `${PREFIX}${source}.${encodeURIComponent(item)}`
export function parseSourceLayerId(id: string): { source: string; item: string } | null {
  if (!id.startsWith(PREFIX)) return null
  const rest = id.slice(PREFIX.length)
  const dot = rest.indexOf('.')
  if (dot <= 0) return null
  try { return { source: rest.slice(0, dot), item: decodeURIComponent(rest.slice(dot + 1)) } } catch { return null }
}

// ───────── 旧导入 / 手画 ─────────
const DRAWN = 'drawn'
/** 存档里的旧图层（含手画）→ 统一视图。旧导入有没有原件按存档里真实的指向判断，判断不了 = unknown（保持原状，不乱标）。 */
export function legacyViews(block: unknown): { layers: MapLayer[]; problems: string[] } {
  const { layers, problems } = readLayers(block)
  const raw = isObject(block) && Array.isArray(block.layers) ? block.layers : []
  const docOf = new Map(raw.filter(isObject).map((l) => [String(l.id), l]))
  const scenes = new Map((isObject(block) && Array.isArray(block.scenes) ? block.scenes : []).filter(isObject).map((s) => [String(s._id), s]))
  return {
    problems,
    layers: layers.map((l) => {
      const doc = docOf.get(l.id) ?? {}
      const stored = isObject(doc.spatial) ? doc.spatial : {}
      const spatial: LayerSpatial = {
        nearby: typeof stored.nearby === 'boolean' ? stored.nearby : true,
        // 旧数据：存着的种类「区块」是当初导入 / 画的时候明确定下的范围层，照旧参与位置链；改过设置的按设置
        chain: typeof stored.chain === 'boolean' ? stored.chain : l.kind === 'region',
      }
      const origin: LayerOrigin = l.source?.kind === DRAWN ? { type: 'drawn' } : { type: 'legacy', original: originalOf(l, scenes.get(l.scene)) }
      return { ...l, origin, spatial }
    }),
  }
}
/** 旧导入的原件：图层出处或所在场景的出处指着资产库里的文件 = has；有出处但没指原件 = none；连出处都没有 = unknown。 */
function originalOf(l: MapLayer, scene: Doc | undefined): 'has' | 'none' | 'unknown' {
  const flags = scene && isObject(scene.flags) && isObject(scene.flags['trpg-assistant']) ? scene.flags['trpg-assistant'] : {}
  if (collectAssetHashes([l.source, l.source?.kind === 'qgis' ? flags.source : undefined]).size) return 'has'
  return l.source ? 'none' : 'unknown'
}

// ───────── 新来源 ─────────
/** 读取缓存里一条来源的内容（content/service.ts 交来）：目录 + 已读出的子层的对象（没读的子层不在 objects 里）。 */
export interface LoadedSource { key: string; items: CatalogItem[]; objects: ReadonlyMap<string, readonly SourceObject[]>; problems: string[] }

/** 读取器报的结构里有没有几何：GDAL 报了几何字段 = 有 / 没有；别的读取器报不出 = null。 */
export function declaredGeometry(it: CatalogItem): boolean | null {
  if (Array.isArray(it.detail.geometryFields)) return it.detail.geometryFields.length > 0
  if (it.kind === 'attributes') return false
  return null
}

/** 名称字段：用户指定 → 原格式明确名称 → 作者显示字段 → 可靠的读取器建议；都没有 = 不定（显示原对象编号）。不改原属性和字段名。 */
export function nameFieldOf(s: SourceDoc, item: CatalogItem): string | undefined {
  const own = settingOf(s, item.key).name
  if (own) return own
  const n = isObject(item.detail.naming) ? item.detail.naming : null
  return n && typeof n.field === 'string' && ['format', 'author', 'reader'].includes(String(n.by)) ? n.field : undefined
}
/** 默认显示：用户开关 → 作者工程里的默认显示 → 显示。 */
export const visibleOf = (s: SourceDoc, item: CatalogItem): boolean => settingOf(s, item.key).visible ?? (typeof item.detail.visible === 'boolean' ? item.detail.visible : true)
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

/** 一条来源的数据子层 → 统一视图（每个用途各一份：挂在哪张图、哪一层）。 */
export function sourceViews(s: SourceDoc, loaded: LoadedSource): MapLayer[] {
  const out: MapLayer[] = []
  if (s.parent) return out // 工程引用的文件：图上只出工程自己的图层（指向这份文件的缓存），不重复出一份
  const edits = s.edits ?? {}
  for (const use of s.uses) {
    if (use.as !== 'data' || !use.scene) continue
    for (const item of loaded.items) {
      if (item.family !== 'data') continue
      const set = settingOf(s, item.key)
      if (set.removed) continue
      const features: MapFeature[] = []
      const objs = loaded.objects.get(item.key)
      // 没读出对象的子层（藏着、没参与位置链的）：只出图层本身，要素等显示时再读
      let hasGeometry = objs ? false : declaredGeometry(item) !== false
      for (const o of objs ?? []) {
        const e = edits[editKey(item.key, o.id)]
        if (e?.[DELETED]) continue
        let f = featureOf(o)
        if (e) { const c = clone(f) as unknown as Doc; mergeDiff(c, e); f = c as unknown as typeof f }
        if (f.geometry) hasGeometry = true
        features.push({ id: o.id, geometry: f.geometry, properties: f.properties, ...(e ? { edited: { geometry: 'geometry' in e } } : {}) })
      }
      const name = nameFieldOf(s, item)
      const crs = crsOf(item)
      out.push({
        id: sourceLayerId(s.id, item.key),
        scene: use.scene,
        ...(use.level ? { level: use.level } : {}),
        name: set.label ?? item.name,
        // 新来源的坐标 = 数据自己的地理坐标，画的时候经底图配准换成像素（底图 / 配准坐标系对不上的如实报，见 base.ts drawState）
        space: 'lnglat',
        fields: name ? { name } : {},
        style: (set.style ?? {}) as MapLayer['style'],
        source: { kind: s.reader, key: `${s.id}/${item.key}`, label: s.name },
        features,
        ...(objs ? {} : { pending: true }),
        visible: visibleOf(s, item),
        origin: { type: 'source', source: s.id, item: item.key },
        spatial: {
          nearby: set.nearby ?? (visibleOf(s, item) && hasGeometry),
          chain: set.chain ?? (item.detail.chain === true),
        },
        ...(crs ? { crs } : {}),
      })
    }
  }
  return out
}
