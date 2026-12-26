// 要素图层（P8 UNIT 3；数据合同 P8-0 §3 layers[]，执行文档 P8-U3_要素层 §2）：存档 map.layers[] 每层一份 GeoJSON。
//   { id, scene, level?, name, kind, data: FeatureCollection（属性原样）, space?, fields, style?, source? }
//   要素编号 = feature.id；④ 通往 = properties.to（地图编号列表）。
// 读：坏层不进视图、编号列进 problems，原样留在存档里；写：只改按编号找到的那一层，别的原样。
// 计算（所在链、上级推断、附近）直接按要素原样几何算（spatial.ts，JSTS，含洞、多面）；regionsOf / streetsOf 只给现有画法用。
import { z } from 'zod'
import type { Feature, FeatureCollection, Geometry, Position } from 'geojson'
import type { LayerCategory, LayerCategoryGroup, LayerRegion, LayerStreet } from './layer-types'
import { folderLabel, folderOf, folderPath, isUncategorized, type FolderPlan } from './folders'
import { plainWiki } from './wiki-text'
import { areaChain, areaIndex, areasAt, type AreaInput } from './spatial'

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
/** 新来源的要素不带业务种类：选中 / 详情按这一个通用键走（不是数据分类，只是界面路由）。 */
export const SOURCE_FEATURE = { kind: 'feature', label: '要素', icon: 'stack' } as const
export const selectKindOf = (l: { kind?: LayerKind }): string => l.kind ?? SOURCE_FEATURE.kind

/** 坐标是哪种：px = 场景像素（默认）；lnglat = 经纬度（只在网墨卡托瓦片底图上能画）。 */
export type LayerSpace = 'px' | 'lnglat'
/** 字段登记：名称列 / 上级列 / 分类列 / 图标列（图标列 = 值是图标图片路径或网址；用户指定，不猜列名）。 */
export interface LayerFields { name?: string; parent?: string; category?: string; icon?: string }
export interface LayerStyle { color?: string; opacity?: number;
  /** 图层默认图标（P8-5A B3）：只补给「到这一级还没有图标」的点（设计 §2 ④）。形状同点自己的 _style.icon。 */
  defaultIcon?: unknown
  /** 分类图标（B3）：分类值 → 图标，一条规则管一类，不摊写进每个点（设计 §2 ②）。 */
  categoryIcons?: Record<string, unknown>
  categories?: LayerCategory[]; groups?: LayerCategoryGroup[]; icons?: { atlas?: string; frames?: Record<string, unknown>; font?: string; family?: string; glyphs?: Record<string, string> } }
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
  fields: z.looseObject({ name: z.string().optional(), parent: z.string().optional(), category: z.string().optional(), icon: z.string().optional() }).optional(),
  style: z.record(z.string(), z.unknown()).optional(),
  source: z.looseObject({ kind: z.string(), key: z.string(), label: z.string().optional(), url: z.string().optional() }).optional(),
})

/** 读出来的一层（坏要素已滤掉；编号统一成字符串）。统一视图见 content/views.ts（旧导入、手画、新来源同一形状）。 */
export interface MapLayer {
  id: string; scene: string; level?: string; name: string; space: LayerSpace
  /** 旧数据（旧导入 / 手画）存着的种类；新来源没有（不给原始数据定业务类型）。 */
  kind?: LayerKind
  fields: LayerFields; style: LayerStyle; source?: LayerSource
  features: MapFeature[]
  /** 这一层的对象拿自己哪一格当秘密记号（FVTT 绘图的 hidden，读取器登记）；没有 = 这一层不能设秘密。 */
  secretField?: string
  /** 这层从哪来（content/views.ts 补；单独 readLayers 读出来的没有）。 */
  origin?: LayerOrigin
  /** 空间计算：参与附近查询 / 位置链（只看设置，不看几何以外的业务类型）。 */
  spatial?: LayerSpatial
  /** 数据自己的坐标系原文（新来源；和底图配准的坐标系对比用）。 */
  crs?: string
  /** 存档里记的显示开关（新来源：这张图的子层设置，没设 = 作者工程里的默认；旧数据：图层自己身上的，没设 = 看本机界面态）。 */
  visible?: boolean
  /** 新来源：整层的要素还没读出来（features 里只有被修改 / 挂了笔记 / 被位置指着的那几个）。 */
  pending?: boolean
  /** 对象总数：读取目录报的真实数量；读取器报不出 = null（未知，不是 0）。旧数据 = 要素数。 */
  count?: number | null
  /** 读出来多少：all = 全部；some = 只有按编号取的几个；none = 一个都没读。 */
  loaded?: 'all' | 'some' | 'none'
  /** 读取器给出的原始组织和结构（新来源；旧数据没有）。 */
  meta?: LayerMeta
  /** 这一层能做什么（content/views.ts 按数据实际存法给；界面只看它，不按编号猜来历）。 */
  caps?: LayerCaps
}
export interface LayerCaps {
  /** 坐标怎么对到底图可以改（数据带着自己的坐标；存档里直接存的图层坐标已按底图存好，不改）。 */
  coords: boolean
  /** 能导出成 GeoJSON（要素就在存档里）。 */
  geojson: boolean
  /** 原件：有 / 没有 / 判断不了。 */
  original: 'has' | 'none' | 'unknown'
}
/** 新来源子层的原始组织和结构：都是读取器真实报出来的，不另编。 */
export interface LayerMeta {
  /** 书里地图的图钉层：原件里的次序（配区块用）。 */
  pinOrder?: { corpus: string; ids: string[] }
  /** 书里地图的区块层：哪本书的、原件里一共几个。 */
  regionOf?: { corpus: string; total: number }
  /** 图钉 ↔ 区块配对后现算：书里没有对应小节的区块。 */
  noSection?: ReadonlySet<string>
  /** 读取器登记名、读取器自己的种类说法（GDAL vector / attributes、QGIS vector:ogr、UVTT array、FVTT Scene…）。 */
  reader: string
  readerKind: string
  /** 原名（读取器给的子层名，不改）；fixedName = 这是格式定死的容器名，显示名换成了文件名。 */
  originalName: string
  fixedName: boolean
  /** 作者工程里的分组路径、树里的先后、互斥组（QGIS 图层树；别的格式没有 = 不给）。 */
  group?: string[]
  order?: number
  exclusive?: string
  /** 结构：字段（GDAL 的字段表 / GeoJSON 出现过的属性名，原样）。 */
  fields?: unknown
  /** 依赖：这个子层要读的原件路径（来源入口 + 依赖；工程图层 = 它指向的数据文件）。 */
  deps: string[]
  /** 几何：有（读取器报了几何字段或读出的对象有几何）/ 没有 / 不知道（还没读、读取器也没报）。 */
  geometry: 'yes' | 'no' | 'unknown'
  /** 读取器写明的这个子层的问题（缺依赖、筛选执行不了…）。 */
  problems: string[]
  /** 图标来源（P8-5A B1）：读取器声明的原件图标写法 + 这份来源的文件，统一解析（icon-resolve.ts）按它找图。 */
  icons?: IconSourceInfo
  /** 用户在这张图上改过的列设置（名称列 / 分类列 / 图标列）；没改 = 没有这一项（图层设置页的「恢复作者设置」靠它）。 */
  fieldSet?: { name?: string; category?: string; icon?: string }
  /** 坐标表的坐标列设置（设计 §9.3；用户选的横列、纵列、类型）和统计：读了几行、几行能放上去、不是数字的行编号。没选 = 没有这一项。 */
  /** 自动认出的坐标列（横列、纵列）。 */
  coordColumns?: [string, string]
  coordSet?: { x?: string; y?: string; type?: 'pixel' | 'lnglat' | 'latlng' }
  coordStat?: { rows: number; ok: number; bad: string[] }
  /** 作者 / 读取器自己写明的设定：名称列（格式或作者指定）、图标（KML 图标样式 / 读取器写明的图标路径）、分类从哪来（作者的分组、分类表，或自动选的那一列）。 */
  author?: { name?: string; icon?: 'kml' | 'path'; category?: string }
  /** 这一层的图形底图上已经画着（SVG 里标出的地点）：画布不再叠一层，只管点选、高亮、名字和显隐。 */
  paintedByBase?: true
  /** 左栏的文件夹怎么来（folders.ts）：作者的分组，或哪一类下面再按哪一列分。没有 = 只按分类列分一层。 */
  folders?: FolderPlan
  /** 挂上了哪几份附属资料（文件 · 列表）。 */
  records?: string[]
}
/** 一个来源怎么找到自己带的图标文件（都来自读取器真实声明，不猜列名）。 */
export interface IconSourceInfo {
  /** 入口文件所在目录（相对路径按它解析）。 */
  dir: string
  /** 这份来源的原件（入口 + 依赖）：路径 → 资产地址。 */
  files: Array<{ path: string; asset: string }>
  /** KMZ：包本身的资产地址；包内图标 = 这个包里的某条路径。 */
  pack?: string
  /** KMZ：主文档在包里的目录（图标列里的相对路径按它找）。 */
  packDir?: string
  /** KMZ：包里全部图片文件的路径（本图自带清单用）。 */
  packNames?: string[]
  /** KML：样式编号（styleUrl 去掉 #）→ 图标写法；inPack = 包里有这个文件。 */
  styles?: Record<string, { href: string; scale?: number; pack?: string }>
  /** KML：Placemark 自己写的内联样式（要素编号 → 图标）。 */
  inline?: Record<string, { href: string; scale?: number; pack?: string }>
  /** 读取器写明「图标路径在要素属性的哪个位置」（FVTT 图钉：texture.src）。 */
  path?: string[]
  /** 作者的图标是一块底色上的白色图案（uMap）：图案后面要垫上作者写的颜色才看得见。 */
  plate?: true
}
export interface LayerOrigin {
  type: 'legacy' | 'drawn' | 'source'
  /** 新来源：来源记录编号 + 原子层编号。 */
  source?: string
  item?: string
  /** 旧导入：有没有原件（has = 存档里指着资产库里的原件；none = 只有转换结果；unknown = 判断不了，保持原状）。 */
  original?: 'has' | 'none' | 'unknown'
}
/** 空间计算：nearby / chain 是生效的值；set = 用户明确设过的（没设过 = 按默认）。 */
export interface LayerSpatial { nearby: boolean; chain: boolean; set?: { nearby?: boolean; chain?: boolean } }
export interface MapFeature {
  id: string; geometry: Geometry | null; properties: Record<string, unknown>
  /** 书里的图钉带着的区块（场景像素，pin-areas.ts 现算，不存）：点它里面就是点这个图钉。 */
  area?: Geometry
  /** 附属资料里说同一个东西的内容（来自哪份文件、哪个列表、原样内容）。 */
  extra?: Array<{ file: string; list: string; value: Record<string, unknown> }>
  /** 作者数据里自带的 note 字段原文（properties.note 是插件的笔记挂接，两回事）。 */
  authorNote?: unknown
  /** 作者的分组从外到里（SVG 的分组、KML 的文件夹）；按分类列分的没有。 */
  folder?: string[]
  /** 作者只给了形状：没写名字、说明、样式，也没挂资料、没指到正文（只看原件，用户改的不算）。 */
  bare?: true
  /** 这个要素只属于这几个层级（FVTT 图钉的 levels）；没写 = 每层都有。 */
  levels?: string[]
  /** 秘密（登记了 secretField 的那一格是真）：限知下整个不出现，不进画布、搜索、附近。 */
  gm?: true
  /** 新来源的要素被改过（edits 里有它）：geometry = 改过形状（[恢复原位] 用）。 */
  edited?: { geometry: boolean }
  /** 改过参数的：原件里的那一份（只有改过的才带），一处一处比、一处一处退回用。 */
  was?: Record<string, unknown>
}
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
    // 要素自己写明只属于某几层的（图钉）：看别的层级时不出（同一张图不同层级不串）
    .map((l) => (level && l.features.some((f) => f.levels?.length) ? { ...l, features: l.features.filter((f) => !f.levels?.length || f.levels.includes(level)) } : l))

// ───────── 字段读取（按图层登记的列） ─────────
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : typeof v === 'number' ? String(v) : null)
/** 名称字段的值：新来源只认定下来的名称字段（没定 = 没有，不猜字段名）；旧数据照旧（登记的列，没登记读 name）。 */
/** 这层没有名称字段、却有对象的属性里已经占着 `name`（没被识别成名称列）：改名时不能替它定，要停手上报（M4 B1）。 */
export const nameColumnTaken = (l: MapLayer): boolean => !l.fields.name && l.features.some((f) => Object.prototype.hasOwnProperty.call(f.properties, 'name'))
export const nameText = (l: MapLayer, f: MapFeature): string | null => (l.origin?.type === 'source' ? (l.fields.name ? str(f.properties[l.fields.name]) : null) : str(f.properties[l.fields.name ?? 'name']) ?? str(f.properties.name))
/** 给人看的名字：词条括号去掉。改名、比对原文用 nameText。 */
export const nameValue = (l: MapLayer, f: MapFeature): string | null => { const v = nameText(l, f); return v === null ? null : plainWiki(v) }
/** 没有名称的对象：类型加「未命名」，不拿编号、序号充数。类型 = 它所在的文件夹（最里面有名字的那个），没有就看它是点、线还是面。 */
const SHAPES: Record<string, string> = { Point: '地点', MultiPoint: '地点', LineString: '线', MultiLineString: '线', Polygon: '区域', MultiPolygon: '区域' }
const unnamed = (l: MapLayer, f: MapFeature): string => l.meta?.noSection?.has(f.id) && typeof f.properties.area === 'string' ? `区块 ${f.properties.area}（书里没有这一节）` : `${folderPath(folderOf(l, f)).filter((x) => !isUncategorized(x)).at(-1)?.name ?? SHAPES[f.geometry?.type ?? ''] ?? '对象'}（未命名）`
/** 这个对象的分类，写全（外层 › 里层）；没分类 = 空。右栏、图标页都用它。 */
export const featureType = (l: MapLayer, f: MapFeature): string => folderLabel(folderOf(l, f))
/** 显示名：名称字段的值；没有名称 = 类型加「未命名」。 */
export const featureName = (l: MapLayer, f: MapFeature): string => nameValue(l, f) ?? unnamed(l, f)
export const featureParent = (l: MapLayer, f: MapFeature): string | null => (l.fields.parent ? str(f.properties[l.fields.parent]) : null)
export const featureCategory = (l: MapLayer, f: MapFeature): string | null => (l.fields.category ? str(f.properties[l.fields.category]) : null)
/** ④ 通往：地图编号列表。 */
export const featureTo = (f: MapFeature): string[] => (Array.isArray(f.properties.to) ? f.properties.to.filter((x): x is string => typeof x === 'string' && !!x) : [])
/** 分类名（按图层样式里的分类表；没登记 = 原值）。 */
export function categoryName(l: MapLayer, id: string | null): string | null {
  if (!id) return null
  return l.style.categories?.find((c) => c.id === id)?.name ?? id
}
export interface TypeItem { /** 写进去的值：这一层用编号记类别的是编号，用名字记的是名字。 */ value: string; name: string; count: number; /** 画图常用的那几种（这一层还没有）。 */ common?: true }
/** 类型单子（稿 §5.1.3）：先列这一层的全部类别和各有几个，再列画图常用的 common，名字重了的不再列。没有类别列 = 空。 */
export function typeList(l: MapLayer, common: readonly string[] = []): TypeItem[] {
  if (!l.fields.category) return []
  const count = new Map<string, number>()
  for (const c of [...(l.style.categories ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) count.set(c.id, 0)
  for (const f of l.features) { const v = featureCategory(l, f); if (v) count.set(v, (count.get(v) ?? 0) + 1) }
  const own: TypeItem[] = [...count].map(([value, n]) => ({ value, name: categoryName(l, value) ?? value, count: n })), known = new Set(own.flatMap((x) => [x.value, x.name]))
  return [...own, ...common.filter((n) => !known.has(n)).map((n) => ({ value: n, name: n, count: 0, common: true as const }))]
}
/** 类型写进这一层的原样值：编号照写（数字的还是数字），给的是名字就换成那一类的编号；都不是 = 新类型，照字写。 */
export function categoryRaw(l: MapLayer, v: string): unknown {
  const field = l.fields.category, cats = l.style.categories ?? []
  const id = cats.some((c) => c.id === v) ? v : (field && l.features.some((f) => featureCategory(l, f) === v)) ? v : cats.find((c) => c.name === v)?.id ?? v
  return (field ? l.features.find((f) => featureCategory(l, f) === id)?.properties[field] : undefined) ?? id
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

// ───────── 「附近」和位置链用的形状（只在内存） ─────────
const rings = (g: Geometry | null): Array<Array<[number, number]>> => {
  if (!g) return []
  const toRing = (r: Position[]) => r.map((p) => [p[0]!, p[1]!] as [number, number])
  if (g.type === 'Polygon') return g.coordinates.slice(0, 1).map(toRing)
  if (g.type === 'MultiPolygon') return g.coordinates.map((p) => toRing(p[0] ?? []))
  return []
}
/** 区块层 → LayerRegion（场景像素；只取外环）。 */
export function regionsOf(l: MapLayer): LayerRegion[] {
  return l.features.flatMap((f) => {
    const polygons = rings(f.geometry)
    if (!polygons.length) return []
    const parentId = featureParent(l, f)
    return [{ id: f.id, name: featureName(l, f), ...(parentId ? { parentId } : {}), polygons }]
  })
}
/** 线状层 → LayerStreet。 */
export function streetsOf(l: MapLayer): LayerStreet[] {
  return l.features.flatMap((f) => {
    const g = f.geometry
    const lines = g?.type === 'LineString' ? [g.coordinates] : g?.type === 'MultiLineString' ? g.coordinates : []
    return lines.map((line, i) => ({ id: lines.length > 1 ? `${f.id}#${i}` : f.id, name: nameValue(l, f) ?? '', ...(featureCategory(l, f) ? { type: featureCategory(l, f)! } : {}), points: line.map((p) => [p[0]!, p[1]!] as [number, number]) }))
  })
}
/** 一组面图层 → 空间计算的面（要素原样几何，含洞、多面；键 = 图层编号/要素编号，上级写明的指同层要素）。同一组图层只建一次。 */
const areaInputs = new WeakMap<MapLayer, AreaInput[]>()
function areasOfLayer(l: MapLayer): AreaInput[] {
  let a = areaInputs.get(l)
  if (!a) {
    a = l.features.map((f) => { const p = featureParent(l, f); return { key: `${l.id}/${f.id}`, name: featureName(l, f), ...(p ? { parent: `${l.id}/${p}` } : {}), geometry: f.geometry } })
    areaInputs.set(l, a)
  }
  return a
}
/** 同一层里用在多少块以上的同一个名字，是类别名（「亚寒带气候」）或占位的名字（unnamed），不当地名。 */
const SAME_NAME = 10
const isFace = (g: Geometry | null | undefined): boolean => !!g && (g.type === 'Polygon' || g.type === 'MultiPolygon' || (g.type === 'GeometryCollection' && g.geometries.some(isFace)))
export const hasFaces = (features: ReadonlyArray<{ geometry: Geometry | null }>): boolean => features.some((f) => isFace(f.geometry))
const placeLayers = new WeakMap<MapLayer, MapLayer | null>()
/** 一层里能当地名用的面：有自己的名字，名字没用在太多块上。一块都没有 = null。 */
export function asRegions(l: MapLayer): MapLayer | null {
  let out = placeLayers.get(l)
  if (out === undefined) {
    const named = l.features.flatMap((f) => { const name = isFace(f.geometry) ? nameValue(l, f)?.trim() : ''; return name ? [{ f, name }] : [] }), times = new Map<string, number>()
    for (const { name } of named) times.set(name, (times.get(name) ?? 0) + 1)
    const features = named.filter((x) => times.get(x.name)! <= SAME_NAME).map((x) => x.f)
    out = features.length ? (features.length === l.features.length ? l : { ...l, features }) : null
    placeLayers.set(l, out)
  }
  return out
}
const indexes = new WeakMap<readonly MapLayer[], ReturnType<typeof areaIndex>>()
export function areasOfLayers(regionLayers: readonly MapLayer[]): ReturnType<typeof areaIndex> {
  let ix = indexes.get(regionLayers)
  if (!ix) { ix = areaIndex(regionLayers.flatMap(areasOfLayer)); indexes.set(regionLayers, ix) }
  return ix
}
/** 一个点在哪些区块里，按上级排成链（小 → 大，例「码头区 · 深水城」）；洞里的点不在环绕它的面里（spatial.ts）。 */
export function placeChain(regionLayers: readonly MapLayer[], point: { x: number; y: number }): string[] {
  const ix = areasOfLayers(regionLayers)
  return areaChain(ix, areasAt(ix, point.x, point.y)[0], point.x, point.y).map((r) => r.name)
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
/** 这一条在这一层里排第几（没有 = -1）：删掉再撤销要放回原来的位置，叠放次序才不变。 */
export const featureIndex = (raw: unknown, layerId: string, id: string): number => { const l = layerList(raw).find((x) => idOf(x) === layerId) as { data?: { features?: unknown[] } } | undefined; return (l?.data?.features ?? []).findIndex((f, k) => rawFeatureId(f as never, k) === id) }
export function putRawFeature(raw: unknown, layerId: string, id: string, feature: Record<string, unknown> | null, at?: number): Record<string, unknown> {
  return mapFeatures(raw, layerId, (fs) => {
    const j = fs.findIndex((f, k) => rawFeatureId(f, k) === id)
    const next = [...fs]
    if (feature === null) { if (j >= 0) next.splice(j, 1) } else if (j >= 0) next[j] = structuredClone(feature); else next.splice(at ?? next.length, 0, structuredClone(feature))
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
/** 几何的结构：类型 + 每层嵌套里各部分的顶点数（带洞面、多块面各环各自一项）。 */
function shapeKey(g: Geometry | null): string {
  if (!g) return ''
  const walk = (c: unknown): unknown => (Array.isArray(c) ? (typeof c[0] === 'number' ? 0 : c.map(walk)) : 0)
  const shape = (x: Geometry): unknown => (x.type === 'GeometryCollection' ? x.geometries.map(shape) : [x.type, walk(x.coordinates)])
  return JSON.stringify(shape(g))
}
export function carryZ(old: Geometry | null, next: Geometry): Geometry {
  const olds: Position[] = []
  eachPosition(old, (p) => olds.push(p))
  if (!olds.some((p) => p.length > 2)) return next
  const byXY = new Map(olds.filter((p) => p.length > 2).map((p) => [`${p[0]},${p[1]}`, p.slice(2)]))
  // 按位置序号带高度，只在「结构完全一样」（每个环 / 每条线 / 每个部件的顶点数都没变）时才用：加了一个顶点又在别处删了一个，总数没变但结构变了，序号就对不上了
  const sameShape = shapeKey(old) === shapeKey(next)
  let i = 0
  return mapGeometry(next, (p) => {
    const same = byXY.get(`${p[0]},${p[1]}`)
    const byIndex = sameShape ? olds[i]?.slice(2) : undefined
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

// 画布 / 详情 / 清单共用的部分（要素键、找要素、藏起来的键、要画的东西）在 layer-draw.ts，这里原样转出（调用方不用改）
export { featureKey, findFeature, hiddenKey, isFeatureHidden, drawItems, readFeatureStyle, mergeFeatureStyle, FEATURE_STYLE_KEY, POINT_SIZES, STROKE_WIDTHS, STROKE_STYLES, FILL_OPACITIES, BORDER_STYLES, type DrawItems, type FeatureStyle } from './layer-draw'

/** 一层待写的数据（编号、所属图由落地时给）。 */
export type LayerDraft = Omit<LayerInput, 'id' | 'scene'>
