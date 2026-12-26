// 统一视图（P8-F F3，驾驶员 12-14 批）：旧导入、玩家手画、新来源三路合成同一种图层视图（MapLayer），地图其余功能只认这一种。
//   旧导入 / 手画 = 存档 map.layers[]（readLayers 原样读），这里补上「从哪来」「有没有原件」「空间计算设置」；
//   新来源 = map.sources[] 的子层：要素来自读取缓存（显示缓存，坐标可能丢末位——只给画和查用），叠上存档里对原对象的修改（edits），
//     删掉的不出；原件、原生几何另走 content/service.ts，不拿这里的要素当原值。
//   空间计算只看设置（参与附近 / 参与位置链），几何类型只决定能不能算，不给数据定业务类型。
import type { Geometry, Position } from 'geojson'
import type { LevelPicture } from '../scene-frame'
import { usesShowItem } from './source-split'
import { sameImage } from '../sources/readers/fandom'
import { DOC_GEOMETRY } from './doc-geometry'
import { withNestedName } from '../sources/readers/name-column'
import { commonDepth } from '../folders'
import { folderSource } from './folder-source'
import { authorGroups, svgGroups } from './author-groups'
import { hasOwnContent } from './own-content'
import { declaredGeometry, homeOf } from './home'
export { declaredGeometry } from './home'
import { rowPoint, tableCoordsOf, type TableCoords } from './table-coords'
import { clone, isObject, mergeDiff } from '../../saves/state'
import { collectAssetHashes } from '../../files/assets'
import { readLayers, type IconSourceInfo, type LayerMeta, type LayerOrigin, type LayerSpatial, type MapFeature, type MapLayer, hasFaces } from '../layers'
import { DELETED, editKey, parseEditKey, settingOf, useKeyOf, type Doc, type SourceDoc } from '../sources/records'
import type { CatalogItem, RecordExtra, SourceObject } from '../sources/types'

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

/** 名称字段：用户指定 → 原格式明确名称 → 作者显示字段 → 可靠的读取器建议；都没有 = 不定（显示原对象编号）。不改原属性和字段名。 */
export function nameFieldOf(s: SourceDoc, item: CatalogItem, use?: string): string | undefined {
  const own = settingOf(s, item.key, use).name
  if (own !== undefined) return own || undefined // 空串 = 用户明确选了「不用」（不回到作者设定）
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

/** 来源自带图标的写法（读取器在目录项 detail 里声明的 iconStyles / iconInline / iconPath；没声明也要有文件表，GeoJSON 图标列要用）。 */
function iconInfoOf(s: SourceDoc, item: CatalogItem, root?: unknown): IconSourceInfo | null {
  const d = item.detail
  const styles = isObject(d.iconStyles) ? d.iconStyles as IconSourceInfo['styles'] : undefined
  const inline = isObject(d.iconInline) ? d.iconInline as IconSourceInfo['inline'] : undefined
  const path = Array.isArray(d.iconPath) ? d.iconPath.filter((x): x is string => typeof x === 'string') : undefined
  const pk = isObject(root) && Array.isArray(root.pack) ? root.pack : null
  const packNames = pk ? pk.map((x) => (isObject(x) && typeof x.name === 'string' ? x.name : '')).filter((n) => IMAGE_EXT.test(n)) : undefined
  const kmz = /\.kmz$/i.test(s.entry) ? s.files.find((f) => f.path === s.entry)?.asset : undefined
  return {
    dir: s.entry.split('/').slice(0, -1).join('/'),
    files: s.files.map((f) => ({ path: f.path, asset: f.asset })),
    ...(kmz ? { pack: kmz, ...(typeof d.iconPackDir === 'string' ? { packDir: d.iconPackDir } : {}), ...(packNames ? { packNames } : {}) } : {}), ...(styles ? { styles } : {}), ...(inline ? { inline } : {}), ...(path?.length ? { path } : {}), ...(d.iconPlate === true ? { plate: true as const } : {}),
  }
}

/** 作者没给颜色的几类轮着用的颜色（和图层的默认色盘同一套羊皮纸协调色，次序错开，免得第一类和图层同色）。 */
const CATEGORY_COLORS = ['#5B4B3E', '#8A3529', '#3E6B48', '#3A5A78', '#A6752B', '#6B4C7A'] as const
/** 作者写的分类表（读取器放在 detail.category：哪一列是分类、每一类的名字、颜色、图标文件或图钉上的字）。图标文件跟着来源一起存了才用，没有就用颜色。 */
function authorCategories(s: SourceDoc, item: CatalogItem): { field: string; list: NonNullable<MapLayer['style']['categories']>; icons: Record<string, unknown> } | null {
  const c = item.detail.category
  if (!isObject(c) || typeof c.field !== 'string' || !Array.isArray(c.list)) return null
  const rows = c.list.filter(isObject), icons: Record<string, unknown> = {}
  for (const r of rows) if (typeof r.icon === 'string' && r.icon) { const f = s.files.find((x) => sameImage(x.name, r.icon as string)); if (f) icons[String(r.id)] = { src: f.asset, name: String(r.name ?? '') } }
  return { field: c.field, icons, list: rows.map((r, i) => ({ id: String(r.id), name: String(r.name ?? r.id), color: typeof r.color === 'string' && r.color ? r.color : c.spread === true ? CATEGORY_COLORS[i % CATEGORY_COLORS.length]! : '', order: typeof r.order === 'number' ? r.order : i, ...(typeof r.symbol === 'string' && r.symbol ? { symbol: r.symbol, ...(typeof r.symbolColor === 'string' ? { symbolColor: r.symbolColor } : {}) } : {}) })) }
}
/** 作者 / 读取器写明的设定（不含用户改的）：名称列、图标写法、分类从哪来。 */
function authorOf(item: CatalogItem, category?: string): LayerMeta['author'] | null {
  const n = isObject(item.detail.naming) ? item.detail.naming : null
  const name = n && typeof n.field === 'string' && ['format', 'author', 'reader'].includes(String(n.by)) ? n.field : undefined
  const icon = isObject(item.detail.iconStyles) || isObject(item.detail.iconInline) ? 'kml' as const : Array.isArray(item.detail.iconPath) ? 'path' as const : undefined
  return name || icon || category ? { ...(name ? { name } : {}), ...(icon ? { icon } : {}), ...(category ? { category } : {}) } : null
}

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i

const GEOMETRY_TYPES = new Set(['Point', 'MultiPoint', 'LineString', 'MultiLineString', 'Polygon', 'MultiPolygon', 'GeometryCollection'])
/** 缓存对象 → 要素：GeoJSON 要素照原样取几何和属性；别的文档（FVTT 日志、UVTT 数组项…）没有几何，整份当资料（能查不能画）。 */
/** 读取器写明「几何在 x / y 两个字段里」的文档（FVTT 图钉 notes）：显示时取成点，文档本身原样不动。 */
function pointOf(v: unknown, fields: unknown): Geometry | null {
  if (!isObject(v) || !Array.isArray(fields) || fields.length !== 2) return null
  const x = v[String(fields[0])], y = v[String(fields[1])]
  return typeof x === 'number' && typeof y === 'number' ? { type: 'Point', coordinates: [x, y] } : null
}
/** 这张图的场景事实（换算坐标用）。origin = 参照底图左上角在官方画布里的位置；picture = 参照底图在插件画布上怎么摆（没写变换 = 铺满场景）。都由 scene-frame.ts 算。 */
export interface SceneFacts { width: number; height: number; origin?: { x: number; y: number }; picture?: LevelPicture }

/** 作者原图像素 → 画布：原图就是参照底图，左上角就是 (0, 0)，只要长宽等比、没有旋转镜像就能换（留边、偏移都不影响）。换不了 = 不画，写明原因。 */
export function pixelScale(frame: { width: number; height: number }, scene: SceneFacts | null, fill = false): { k: number; ky?: number; dx: number; dy: number } | { problem: string } {
  if (!scene) return { problem: '找不到这张图的场景尺寸，没法把作者原图像素换算到场景上，区块没画（原件还在）' }
  const p = scene.picture ?? { x: 0, y: 0, width: scene.width, height: scene.height, rotation: 0, mirrorX: false, mirrorY: false }
  const kx = p.width / frame.width, ky = p.height / frame.height
  if (!Number.isFinite(kx) || !Number.isFinite(ky) || kx <= 0 || ky <= 0) return { problem: '场景或原图的尺寸不对，区块没画（原件还在）' }
  // 作者写的是图幅（不是像素尺寸）：图幅铺满底图，横竖各算各的
  if (Math.abs(kx - ky) / kx > 0.002 && !fill) return { problem: `场景（${p.width}×${p.height}）和作者原图（${frame.width}×${frame.height}）不是等比例，区块没画（原件还在）` }
  if (p.rotation || p.mirrorX || p.mirrorY) return { problem: '底图在层级上转过或镜像过，作者坐标对不上，没画（原件还在）' }
  return { k: kx, ...(fill && ky !== kx ? { ky } : {}), dx: p.x, dy: p.y }
}
/** 官方画布坐标（图钉、绘图…）→ 画布：减去参照底图左上角。原件自己带着那个场景的原点就用它的（用户之后重新校准网格不影响原件坐标）。 */
const sceneOrigin = (own: unknown, scene: SceneFacts | null): { k: number; dx: number; dy: number } | { problem: string } => {
  const o = !scene ? null : isObject(own) && typeof own.x === 'number' && typeof own.y === 'number' ? { x: own.x, y: own.y } : scene.origin ?? { x: 0, y: 0 }
  return o ? { k: 1, dx: -o.x, dy: -o.y } : { problem: '找不到这张图的场景，没法确认图钉坐标的原点，没画（原件还在）' }
}

/** 几何整体乘一个比例再平移（作者原图像素 / 官方画布坐标 → 场景像素）。 */
function placed(g: Geometry | null, k: number, dx = 0, dy = 0, ky = k): Geometry | null {
  if (!g || (k === 1 && ky === 1 && !dx && !dy)) return g
  const walk = (c: unknown): unknown => (Array.isArray(c) ? (typeof c[0] === 'number' ? [c[0] * k + dx, (c[1] as number) * ky + dy, ...c.slice(2)] : c.map(walk)) : c)
  return 'coordinates' in g ? { ...g, coordinates: walk(g.coordinates) } as Geometry : g
}
/** 面的一圈首尾没接上的（有的软件不写最后那一点）：显示时补上首点；接好的原样交回，不另抄一份。只有三个点的三角形不补就会被当成坏形状丢掉。原件不动。 */
export function closeRings(g: Geometry | null): Geometry | null {
  if (!g) return g
  const ring = (r: Position[]): Position[] => { const a = r[0], b = r[r.length - 1]; return r.length >= 3 && a && b && (a[0] !== b[0] || a[1] !== b[1]) ? [...r, a] : r }
  const list = <T>(v: T[], fn: (x: T) => T): T[] => { const next = v.map(fn); return next.some((x, i) => x !== v[i]) ? next : v }
  if (g.type === 'Polygon') { const c = list(g.coordinates, ring); return c === g.coordinates ? g : { ...g, coordinates: c } }
  if (g.type === 'MultiPolygon') { const c = list(g.coordinates, (p) => list(p, ring)); return c === g.coordinates ? g : { ...g, coordinates: c } }
  if (g.type === 'GeometryCollection') { const c = list(g.geometries, (x) => closeRings(x)!); return c === g.geometries ? g : { ...g, geometries: c } }
  return g
}
function featureOf(o: SourceObject, item?: CatalogItem, tc?: TableCoords | null): { geometry: Geometry | null; properties: Doc } {
  const v = o.value
  // 用户给表指定了坐标列：每行的横列、纵列换成点（表没有自己的几何）；不是数字的行 = 没有位置，不上画布
  if (tc && isObject(v)) {
    const feat = v.type === 'Feature' && isObject(v.properties)
    const props = feat ? v.properties as Doc : v as Doc
    if (!feat || !isObject(v.geometry) || Array.isArray(item?.detail.coordColumns)) return { geometry: rowPoint(props, tc), properties: props }
  }
  const pt = item ? pointOf(v, item.detail.pointFields) : null
  if (pt) return { geometry: pt, properties: v as Doc }
  // 几何要从文档自己的写法算出来（FVTT Drawings）：按读取器登记的键查 doc-geometry.ts；文档里没写外观时，把文档自己的颜色 / 线宽 / 填充当这个要素的显示外观（原文档不改）
  const spec = item && typeof item.detail.geometryFrom === 'string' ? DOC_GEOMETRY[item.detail.geometryFrom] : undefined
  if (spec) {
    const style = spec.style?.(v), text = spec.text?.(v)
    const extra: Doc = { ...(style && isObject(v) && v._style === undefined ? { _style: style } : {}), ...(text && isObject(v) ? { _text: { size: text.size, color: text.color } } : {}) }
    return { geometry: spec.geometry(v), properties: Object.keys(extra).length ? { ...(v as Doc), ...extra } : (v as Doc) }
  }
  if (isObject(v) && v.type === 'Feature') {
    const g = isObject(v.geometry) && GEOMETRY_TYPES.has(String(v.geometry.type)) ? v.geometry as unknown as Geometry : null
    return { geometry: g, properties: isObject(v.properties) ? v.properties : {} }
  }
  return { geometry: null, properties: isObject(v) ? v : {} }
}

/** 子层显示名：用户起的 → 作者的原名 → 格式定死的容器名（features、placemarks…）时用文件名。SVG 里标出的地点：大家共同的那个分组叫什么就叫什么，没有共同的就用文件名（以前读好的也照这个来）。 */
export function layerNameOf(s: SourceDoc, item: CatalogItem, fixed: readonly string[], use?: string, objs: readonly SourceObject[] = []): { name: string; fixedName: boolean } {
  const own = settingOf(s, item.key, use).label
  const fixedName = fixed.includes(item.key)
  const chains = item.detail.paintedByBase === true && objs.length ? svgGroups(objs) : null
  if (chains) return { name: own ?? chains[0]![commonDepth(chains) - 1] ?? s.name, fixedName }
  return { name: own ?? (fixedName ? s.name : typeof item.detail.display === 'string' ? item.detail.display : item.name), fixedName }
}
/** 来源里的一个图层挂在哪张图上；不是来源图层、来源没了 = null。图层读没读进来都答得出。 */
export function sourceLayerScene(sources: readonly SourceDoc[], layerId: string): string | null {
  const p = parseSourceLayerId(layerId), s = p ? sources.find((x) => x.id === p.source) : undefined
  return s ? (s.uses.find((u) => sourceLayerId(s.id, useKeyOf(u), p!.item) === layerId) ?? s.uses[0])?.scene ?? null : null
}
const editIdsCache = new WeakMap<Record<string, Doc>, Map<string, string[]>>()
export function editIdsOf(s: SourceDoc, item: string): string[] {
  const edits = s.edits
  if (!edits) return []
  let byItem = editIdsCache.get(edits)
  if (!byItem) {
    byItem = new Map<string, string[]>()
    for (const k of Object.keys(edits)) {
      const at = parseEditKey(k)
      if (!at) continue
      const list = byItem.get(at.item)
      if (list) list.push(at.id); else byItem.set(at.item, [at.id])
    }
    editIdsCache.set(edits, byItem)
  }
  return byItem.get(item) ?? []
}

/**
 * 一条来源的数据子层 → 统一视图（每个数据用途各一份：挂在哪张图、哪一层，各自的设置）。
 * 没有几何的子层（表、FVTT 文档、UVTT 数组…）照样出，meta.geometry 写明，不在这里删。
 * fixed：读取器登记的格式定死容器名（registry.ts fixedItems）。extraOf：挂着的那一行资料现在的值（那张表里改过的算改过以后的；删了 = null）。
 * 当表用的（as = table）不在这里：画布和要素树不列表里的行，见 content/tables.ts。
 */
/** 图钉层记下原件次序和是哪本书的；区块层记下哪本书的、一共几个（pin-areas.ts 按次序配）。 */
function pairFacts(item: CatalogItem, objs: ReadonlyArray<{ id: string | number; value: unknown }>): { pinOrder?: { corpus: string; ids: string[] }; regionOf?: { corpus: string; total: number } } {
  if (item.kind === 'mapRegions' && typeof item.detail.corpus === 'string') return { regionOf: { corpus: item.detail.corpus, total: typeof item.detail.regionCount === 'number' ? item.detail.regionCount : Math.max(0, ...objs.map((o) => Number(String(o.id).slice(1)) + 1)) } }
  if (item.kind !== 'notes') return {}
  const corpora = new Set(objs.flatMap((o) => { const v = o.value as { flags?: { 'trpg-assistant'?: { libRef?: { corpus?: unknown } } } } | null, c = v?.flags?.['trpg-assistant']?.libRef?.corpus; return typeof c === 'string' ? [c] : [] }))
  return corpora.size === 1 ? { pinOrder: { corpus: [...corpora][0]!, ids: objs.map((o) => String(o.id)) } } : {}
}

const deletedByItemCache = new WeakMap<Record<string, Doc>, Map<string, number>>()
function deletedByItemOf(edits: Record<string, Doc> | undefined): Map<string, number> {
  if (!edits) return new Map()
  let byItem = deletedByItemCache.get(edits)
  if (!byItem) {
    byItem = new Map<string, number>()
    for (const [k, v] of Object.entries(edits)) {
      if (!v[DELETED]) continue
      const at = parseEditKey(k)
      if (at) byItem.set(at.item, (byItem.get(at.item) ?? 0) + 1)
    }
    deletedByItemCache.set(edits, byItem)
  }
  return byItem
}

export function sourceViews(s: SourceDoc, loaded: LoadedSource, fixed: readonly string[] = [], sceneOf: (scene: string) => SceneFacts | null = () => null, titleOf: (s: SourceDoc, ref: unknown) => string | undefined = () => undefined, extraOf: (s: SourceDoc, x: RecordExtra) => RecordExtra | null = (_s, x) => x): MapLayer[] {
  const out: MapLayer[] = []
  if (s.parent) return out // 工程引用的文件：图上只出工程自己的图层（指向这份文件的缓存），不重复出一份
  const edits = s.edits ?? {}
  const deletedByItem = deletedByItemOf(s.edits)
  const items = [...loaded.items].filter((it) => it.what === 'thing' && homeOf(it))
    .map((it, i) => ({ it, i })).sort((a, b) => ((a.it.detail.treeOrder as number | undefined) ?? 1e9 + a.i) - ((b.it.detail.treeOrder as number | undefined) ?? 1e9 + b.i)).map((x) => x.it)
  const parents = new Set(items.map((x) => (typeof x.detail.parent === 'string' ? x.detail.parent : '')).filter(Boolean))
  for (const use of s.uses) {
    if (use.as !== 'data' || !use.scene) continue
    const uk = useKeyOf(use)
    // 同一份 FVTT 来源挂到好几张图（一批导入多张）：各图只出自己场景名下的内嵌集合；没写 part（旧导入）= 照旧全出，但这时图钉不画（分不清是哪张图的）
    for (const raw of items) {
      if (!usesShowItem(use, { parent: raw.detail.parent as string | undefined, kind: raw.kind })) continue
      const blind = !use.part && parents.size > 1 && (Array.isArray(raw.detail.pointFields) || typeof raw.detail.geometryFrom === 'string')
      const picked: CatalogItem = blind ? { ...raw, detail: Object.fromEntries(Object.entries(raw.detail).filter(([k]) => !['pointFields', 'geometryFrom', 'geometryFields', 'coords'].includes(k))) } : raw
      // 0.6.76 以前读出来的缓存里，作者区块的名字字段登记成 area（正文关联编号）：改名会盖掉编号。这里统一当成显示名 name 处理（缓存不用重建，用户不用重新导入）
      const item: CatalogItem = picked.kind === 'mapRegions' && isObject(picked.detail.naming) && picked.detail.naming.field === 'area' ? { ...picked, detail: { ...picked.detail, naming: { ...picked.detail.naming, field: 'name' } } } : picked
      const set = settingOf(s, item.key, uk)
      if (set.removed) continue
      if (typeof item.detail.drawnBy === 'string') continue // 有专门的场景物件画法（FVTT 图块）：目录里保留，不再出一条重复的数据层
      // 读取器写明坐标是「某张原图的像素」（作者区块）：按场景宽 ÷ 原图宽换算成场景像素再画，原件坐标不改；作者放大过的图（2 倍 4 倍）自动对上
      const frame = isObject(item.detail.pixelFrame) && typeof item.detail.pixelFrame.width === 'number' && typeof item.detail.pixelFrame.height === 'number' ? { width: item.detail.pixelFrame.width, height: item.detail.pixelFrame.height } : null
      const sceneNow = sceneOf(use.scene)
      const official = item.detail.coords === 'pixel' && (Array.isArray(item.detail.pointFields) || typeof item.detail.geometryFrom === 'string')
      const proof: { k: number; ky?: number; dx?: number; dy?: number } | { problem: string } = frame ? pixelScale(frame, sceneNow, item.detail.frameFill === true) : official ? sceneOrigin(item.detail.origin, sceneNow) : { k: 1 }
      let k = 'k' in proof ? proof.k : 1, dx = 'dx' in proof ? proof.dx ?? 0 : 0, dy = 'dy' in proof ? proof.dy ?? 0 : 0, ky = 'ky' in proof ? proof.ky ?? k : k
      // 文件没写哪边朝上、用户挑了「上下翻过来」：这处用途记着自己的位置（图幅像素 ↔ 数据坐标），在换算图幅这一步反过来用；
      //   附近、搜索、对表拿到的已经是换算过的位置，别处不再翻。用户自己挪过的点记的是场景像素，不跟着翻。自动算出来的位置不归这里
      const p = item.detail.coords === 'pixel' && use.place?.source === 'user-range' ? use.place : null
      if (p) { dx -= (k * p.c) / p.a; k /= p.a; dy -= (ky * p.f) / p.e; ky /= p.e }
      const drawProblems = 'problem' in proof ? [proof.problem] : []
      const tc = tableCoordsOf(set)
      let coordRows = 0, coordOk = 0
      const coordBad: string[] = []
      const full = loaded.objects.get(item.key)
      const objs = full ?? loaded.pins?.get(item.key) ?? []
      const features: MapFeature[] = []
      const name = nameFieldOf(s, item, uk)
      /** 原件里的属性（没叠用户的修改）：分类列看它定，改了某一个对象不会让整层换一种分法。 */
      const secretField = typeof item.detail.hiddenField === 'string' ? item.detail.hiddenField : null
      const own: Doc[] = []
      /** 文件夹怎么来（folder-source.ts）：作者的分组、作者写的分类表；用户另选了列就不用分组。 */
      const table = authorCategories(s, item), groups = full ? authorGroups(item, loaded.root, objs) : null, grouped = !!groups && (set.category === undefined || set.category === table?.field)
      let geo = false
      for (const [nth, o] of objs.entries()) {
        const extra = o.extra?.flatMap((x) => extraOf(s, x) ?? [])
        const e = edits[editKey(item.key, o.id)]
        let f = featureOf(o, item, tc)
        if (tc) { coordRows++; if (f.geometry) coordOk++; else coordBad.push(o.id) }
        // 作者没给名字、写了对应正文的哪一节：用那一节的标题（资料库卸了、查不到 = 没有名字，不拿编号充数）
        if (item.kind === 'mapRegions' && !f.properties.name) { const title = titleOf(s, f.properties.libRef); if (title) f = { ...f, properties: { ...f.properties, name: title } } }
        // 原件坐标先换算成场景像素，再叠用户的修改：修改记的就是用户在地图上看到 / 拖出来的场景像素，读和写不再各换算一遍（1 倍 2 倍 4 倍的图都不会被重复缩放）
        f = { geometry: drawProblems.length ? null : closeRings(placed(f.geometry, k, dx, dy, ky)), properties: f.properties }
        f = { ...f, properties: withNestedName(item.detail.naming, f.properties) }
        // 作者自己的 note 字段是普通文字，插件的笔记挂接只认用户修改里的 note：两样分开放，不把作者的说明当笔记编号
        const authorNote = f.properties.note
        if (authorNote !== undefined) { const { note: _note, ...rest } = f.properties; f = { ...f, properties: rest } }
        own.push(f.properties)
        if (e?.[DELETED]) continue
        const title = name ? f.properties[name] : null, bare = !hasOwnContent({ name: (typeof title === 'string' && title.trim()) || typeof title === 'number' ? String(title) : null, layer: item.name, properties: f.properties, note: authorNote, extra: o.extra })
        if (e) { const c = clone(f) as unknown as Doc; mergeDiff(c, e); f = c as unknown as typeof f }
        // 0.6.93 挂笔记时把作者的说明也当编号写了进去：读到就去掉，不显示成「笔记不存在」
        const held = f.properties.note
        if (typeof authorNote === 'string' && Array.isArray(held) && held.includes(authorNote)) f = { ...f, properties: { ...f.properties, note: held.filter((x) => x !== authorNote) } }
        if (f.geometry) geo = true
        const lv = typeof item.detail.levelField === 'string' && isObject(o.value) && Array.isArray(o.value[item.detail.levelField]) ? (o.value[item.detail.levelField] as unknown[]).filter((x): x is string => typeof x === 'string') : []
        // 秘密 = 登记的那一格现在是不是真（改过的算改过以后的），不看原件
        const gm = secretField !== null && f.properties[secretField] === true
        features.push({ id: o.id, geometry: f.geometry, ...(lv.length ? { levels: lv } : {}), ...(gm ? { gm: true as const } : {}), ...(bare ? { bare: true as const } : {}), ...(grouped ? { folder: groups![nth]! } : {}), properties: f.properties, ...(extra?.length ? { extra } : {}), ...(authorNote !== undefined ? { authorNote } : {}), ...(e ? { edited: { geometry: 'geometry' in e } } : {}), ...(e && isObject(e.properties) ? { was: own.at(-1)! } : {}) })
      }
      const declared = declaredGeometry(item)
      const geometry: LayerMeta['geometry'] = declared === true || geo ? 'yes' : declared === false || (full && !geo) ? 'no' : 'unknown'
      const iconInfo = iconInfoOf(s, item, loaded.root)
      const crs = crsOf(item)
      const { name: label, fixedName } = layerNameOf(s, item, fixed, uk, objs)
      const from = folderSource({ own: full ? own : [], name, chosen: set.category, groups, table: table?.field })
      // 几类各给一个颜色，左栏和画布才分得清哪些是房子、哪些是边界；用户给整层定过颜色的、画面由底图自己出的不另给。用户自己选的列不给
      const plain = !!set.style?.color || item.detail.paintedByBase === true
      const cats = grouped || !table ? (from.kinds.length && (grouped || set.category === undefined) ? { icons: {}, list: from.kinds.map((c, order) => ({ ...c, color: plain ? '' : CATEGORY_COLORS[order % CATEGORY_COLORS.length]!, order })) } : null) : from.column === table.field ? table : null
      const author = authorOf(item, from.auto)
      const target = isObject(item.detail.target) ? item.detail : null
      const spatialSet = { ...(set.nearby !== undefined ? { nearby: set.nearby } : {}), ...(set.chain !== undefined ? { chain: set.chain } : {}) }
      out.push({
        id: sourceLayerId(s.id, uk, item.key),
        scene: use.scene,
        ...(use.level ? { level: use.level } : {}),
        name: label,
        // 坐标：默认 = 数据自己的坐标，经楼层配准换成像素；用户明确指定「就是像素」才按场景像素画（不按数值猜）
        space: tc ? (tc.type === 'pixel' ? 'px' : 'lnglat') : (set.coords ?? (item.detail.coords === 'pixel' ? 'pixel' : undefined)) === 'pixel' ? 'px' : 'lnglat',
        fields: { ...(name ? { name } : {}), ...(from.column ? { category: from.column } : {}), ...(set.icon !== undefined ? { icon: set.icon } : {}) },
        // 作者写的分类（名字、颜色、图标）打底，用户改过的盖上去；用户另选了分类列就不用作者那张表
        style: { ...(cats ? { categories: cats.list, ...(Object.keys(cats.icons).length ? { categoryIcons: cats.icons } : {}) } : {}), ...(set.style ?? {}) } as MapLayer['style'],
        source: { kind: s.reader, key: `${s.id}/${item.key}`, label: s.name },
        ...(secretField ? { secretField } : {}),
        features,
        ...(full ? {} : { pending: true }),
        // 删掉的不算（原件里还在）
        count: ((n) => (n === null ? null : n - (deletedByItem.get(item.key) ?? 0)))(typeof item.count === 'number' ? item.count : full ? full.length : null),
        loaded: full ? 'all' : objs.length ? 'some' : 'none',
        visible: visibleOf(s, item, uk),
        origin: { type: 'source', source: s.id, item: item.key },
        caps: { coords: true, geojson: false, original: s.files.length ? 'has' : 'none' },
        spatial: {
          // 附近默认：有可计算几何、且初始显示（作者默认）的层参与；之后隐藏不改变它（显示和附近各管各的）
          nearby: set.nearby ?? (authorVisible(item) && geometry !== 'no'),
          // 当作区域（笔记按它分组、右栏「所在」）默认：和附近一样看作者开没开着，并且里面有面；没读进来以前先当有，读完再看
          chain: set.chain ?? (authorVisible(item) && (full ? hasFaces(features) : geometry !== 'no')),
          ...(Object.keys(spatialSet).length ? { set: spatialSet } : {}),
        },
        meta: {
          reader: s.reader, readerKind: item.kind, originalName: item.name, fixedName,
          ...(full ? pairFacts(item, objs) : {}),
          ...(Array.isArray(item.detail.group) ? { group: item.detail.group as string[] } : {}),
          ...(typeof item.detail.treeOrder === 'number' ? { order: item.detail.treeOrder } : {}),
          ...(typeof item.detail.exclusive === 'string' ? { exclusive: item.detail.exclusive } : {}),
          ...(item.detail.fields !== undefined ? { fields: item.detail.fields } : item.detail.propertyKeys !== undefined ? { fields: item.detail.propertyKeys } : {}),
          deps: target && typeof target.file === 'string' ? [target.file] : [s.entry, ...s.deps],
          geometry,
          ...(item.detail.paintedByBase === true ? { paintedByBase: true as const } : {}),
          ...(Array.isArray(item.detail.records) ? { records: item.detail.records as string[] } : {}),
          problems: [...(item.problems ?? []), ...drawProblems],
          ...(iconInfo ? { icons: iconInfo } : {}),
          ...(set.name !== undefined || set.category !== undefined || set.icon !== undefined ? { fieldSet: { ...(set.name !== undefined ? { name: set.name } : {}), ...(set.category !== undefined ? { category: set.category } : {}), ...(set.icon !== undefined ? { icon: set.icon } : {}) } } : {}),
          ...(from.plan ? { folders: from.plan } : {}),
          ...(author ? { author } : {}),
          ...(set.xCol !== undefined || set.yCol !== undefined || set.coordType !== undefined ? { coordSet: { ...(set.xCol !== undefined ? { x: set.xCol } : {}), ...(set.yCol !== undefined ? { y: set.yCol } : {}), ...(set.coordType !== undefined ? { type: set.coordType } : {}) } } : {}),
          ...(Array.isArray(item.detail.coordColumns) ? { coordColumns: item.detail.coordColumns as [string, string] } : {}),
          ...(tc ? { coordStat: { rows: coordRows, ok: coordOk, bad: coordBad } } : {}),
        },
        ...(crs ? { crs } : {}),
      })
    }
  }
  return out
}

/** 早先导入的场景带着墙、灯这些数据层：它们就是场景物件（sceneView 在画、在列），不当数据图层列，也不核对配准。 */
export const isSceneObjectLayer = (layerId: string): boolean => /\/(walls|lights|sounds|tokens|regions|tiles)$/.test(parseSourceLayerId(layerId)?.item ?? '')
