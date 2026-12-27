// 读取器登记表（P8-F F1，勘测 v2 §5、§6；P8-1 架构 §3 第 3、9 条）：一个读取核心只登记一次，写明
//   它能读出底图、数据哪一类（可以两类都有）、凭什么认出它的入口文件（格式规范自己定的标志：文件头、JSON 字段、XML 根、规范扩展名）。
//   认领顺序 = 这张表的顺序：先认工程 / 自带结构的格式，最后剩下的文件逐个交给 GDAL 自己判断认不认得（不写 GDAL 格式清单）。
//   读法和依赖怎么找在后台线程的 builders/index.ts（同一个登记名，一一对应，单元测试核对）；画不画得了另在 content/drawing.ts 登记，读取器不管。
//   新增一种格式 = 接入它的开源读取器 + 在这里登记一条 + 在 builders 接上读法 + 补这个格式的测试；其他模块不改。
//   cacheVersion：读取器的读法或缓存内容改了就加一，旧缓存自动作废、从原件重建。
import { sniffImageMime } from '../../files/images'
import { GDAL_LIB, GDAL_VERSION } from './readers/gdal'
import { fvttKindOf, isFandomMap, isFiveToolsMaps, isGeoJson, isObj, isSqlite, isTileJson, isUmap, isUvttName, isWmtsText, styleRasters } from './formats'
import { describeDir } from './readers/tile-dir'
import { hasGeometryColumn } from './readers/delimited'
import { hasPlaces, recordRows } from './readers/places'
import type { OriginalFile, SourceRecord } from './types'

/** 认领时看一个文件：名字、开头 16 字节，按需取前 2 KB 文字、整份 JSON（不是 JSON = undefined）、zip 包内文件（不是 zip = null）。 */
export interface Probe {
  name: string
  path: string
  head: Uint8Array
  text(): Promise<string>
  json(): Promise<unknown>
  zip(): Promise<Record<string, Uint8Array> | null>
  /** SQLite 文件里的表和视图名（不是 SQLite = 空）。 */
  tables(): Promise<ReadonlySet<string>>
  /** 同一个文件夹里同名主干的别的文件（投影、字段类型这些旁件）。 */
  beside: readonly string[]
  /** 被前面认出来的工程引用着：照工程写的参数读。 */
  inProject: boolean
}
/**
 * 认文件的条件：test = 按格式自己的标志认入口；gdal = 交 GDAL 自己判断（'open'：剩下的文件逐个试开；
 * 'sidecars'：认出的入口再连同名旁件交 GDAL，GDAL 说用到哪些就是依赖）。没有 detect = 不主动认（例如「没有读取器」）。
 */
export interface Detect { test?: (p: Probe) => boolean | Promise<boolean>; gdal?: 'open' | 'sidecars' }

export interface ReaderSpec {
  id: string
  lib: string
  version: string
  cacheVersion: number
  /** 在主线程能做的粗认（按文件名）；需要读内容才能认的交给后台线程（worker.ts claim）。 */
  label: string
  /**
   * 这个格式自己定死的容器名（不是作者起的名字）：子层名是这些时，显示名用文件名（例：GeoJSON 的 features、KML 的 placemarks）。
   * 作者起的名字（QGIS 图层名、GeoPackage 表名…）照原名显示。
   */
  fixedItems?: readonly string[]
  /**
   * 这个格式本身就能当一层楼的二维底图，但不是「一张图片」（图片走 level-image 绘制登记）：tiles = 瓦片包（PMTiles…），video = 视频。
   * 导入放置按它把这类来源放成层级的底图用途（可多份合成一层）；真正画出来由 B1 的绘制登记负责，画不了的照样保存、能管理。
   */
  baseAs?: 'tiles' | 'video'
  /** 来源显示名取哪里：默认入口文件名；folder = 入口所在文件夹名（入口只是描述文件，名字没意义，例如瓦片目录的 tilemapresource.xml）。 */
  nameFrom?: 'folder'
  detect?: Detect
  /** 能按需读的在线服务协议（来源位置 kind = service 时按协议找读取器）。 */
  serves?: readonly string[]
  /** 这份来源怎么交关系（content/relate.ts）；不写 = 一份文件自己就是底图或数据。 */
  relate?: 'document' | 'scenes' | 'project' | 'entries' | 'map' | 'places' | 'tables' | 'rows'
  /** 格式规范定死的坐标系（earth = 地球经纬度 / 网墨卡托）；文件自己写明的写在读出的目录项 detail.frame / 坐标定义里；都没有 = 不知道。 */
  frame?: 'earth'
  /** 对象的外层编号是这个格式规范里写明的身份（GeoJSON 要素的 id、KML 的 id、SVG 的 id、Foundry 的 _id）：换文件时凭它认同一个对象。 */
  stableIds?: true
  /** 这个格式属于哪个游戏体系（rules/system-modules.ts 的体系编号）；体系自己的登记要把它列进去（单元测试核对，不许漏）。通用格式不写。 */
  system?: string
}

const ascii = (b: Uint8Array, from: number, n: number): string => String.fromCharCode(...b.slice(from, from + n))
const ext = (name: string, ...list: string[]): boolean => list.includes(name.split('.').pop()?.toLowerCase() ?? '')
const jsonOf = async (p: Probe): Promise<Record<string, unknown> | null> => { const v = await p.json(); return v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null }
const hasAsset = (raw: Record<string, unknown> | null): boolean => !!raw && !!(raw.asset as { version?: unknown } | undefined)?.version
/** KMZ 规范：包里第一个 .kml（通常是根目录的 doc.kml）是主文档。 */
export function kmzMain(files: Record<string, Uint8Array>): string | null {
  const names = Object.keys(files).filter((n) => /\.kml$/i.test(n))
  return names.find((n) => !n.includes('/')) ?? names[0] ?? null
}
const SVG_ROOT = /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*|<!DOCTYPE[^>]*>\s*)*<svg[\s>]/i

/** 这条来源当底图时是哪一类（瓦片包、视频由读取器登记 baseAs；GDAL 读出的栅格影像 = raster）；不是底图 = null。 */
export const baseKindOf = (reader: string): 'tiles' | 'video' | 'raster' | null => (READERS.find((r) => r.id === reader)?.baseAs ?? (reader === 'gdal' ? 'raster' : null))
export const READERS: readonly ReaderSpec[] = [
  { id: 'qgis', lib: 'fast-xml-parser（工程结构）+ GDAL（数据与筛选）', version: '5.12.1', cacheVersion: 6, label: 'QGIS 工程', relate: 'project', detect: { test: (p) => ext(p.name, 'qgs', 'qgz') } },
  // FVTT 场景 / 冒险：场景自己写明的底图图片归它当依赖（排在图片前面认）
  // 模组里没转成地图和笔记的记录，导入时直接指定这个读取器，不靠认
  { id: 'fvtt-pack', lib: 'Foundry 模组记录原样（库里的键和值）', version: '1', cacheVersion: 1, label: 'FVTT 模组其余资料', stableIds: true },
  { id: 'fvtt', stableIds: true, lib: 'Foundry 文档原样 JSON（场景 / 日志 / 冒险）', version: '1', cacheVersion: 7, label: 'FVTT 场景 / 日志 / 冒险', relate: 'scenes', detect: { test: async (p) => !isUvttName(p.name) && !!fvttKindOf(await p.json()) } },
  // DND 5e 体系：作者 MapsUtil 的地图数据（区块多边形）。体系登记见 rules/system-modules.ts 的 dnd5e.mapSources.dataReaders
  { id: '5etools-maps', lib: '作者 MapsUtil.getImageData 返回（gendata-maps.json 同格式，原样 JSON）', version: '1', cacheVersion: 4, label: '5etools 地图数据', system: 'dnd5e', relate: 'entries', detect: { test: async (p) => isFiveToolsMaps(await p.json()) } },
  { id: 'uvtt', lib: 'atlas-vtt（校验）', version: 'vendored', cacheVersion: 2, label: 'Universal VTT', relate: 'document', detect: { test: (p) => isUvttName(p.name) } },
  // 瓦片目录：入口 = 目录自己的方向声明（tilemapresource.xml / 带 scheme 的 TileJSON 风格 JSON），整个 {z}/{x}/{y}.png 目录当它的依赖；没声明方向的目录不认（worker-claim 说明原因）
  { id: 'tiledir', lib: 'XYZ / TMS 瓦片目录约定（TMS 规范 tilemapresource.xml、TileJSON 3.0.0 scheme）', version: '1', cacheVersion: 3, baseAs: 'tiles', frame: 'earth', nameFrom: 'folder', label: '瓦片目录', fixedItems: ['tiles'], detect: { test: async (p) => {
    if (/\.xml$/i.test(p.name)) return !!describeDir(p.name, await p.text())
    if (!/\.json$/i.test(p.name)) return false
    return !!describeDir(p.name, '', await p.json())
  } } },
  // 一个文件一张地图的两种公开格式：uMap 工程（底图和图层都在里面）、Fandom 互动地图（底图是写明名字的另一张图片）
  { id: 'umap', stableIds: true, lib: 'uMap 工程（原样 JSON；图层里是标准 GeoJSON）', version: '1', cacheVersion: 1, baseAs: 'tiles', label: 'uMap 工程', relate: 'map', detect: { test: async (p) => isUmap(await p.json()) } },
  { id: 'fandom', lib: 'Fandom 互动地图（Help:Interactive Maps，原样 JSON）', version: '1', cacheVersion: 1, label: 'Fandom 互动地图', relate: 'map', fixedItems: ['markers'], detect: { test: async (p) => isFandomMap(await p.json()) } },
  // KML 与 KMZ 同一个读取核心（KMZ 是 zip，按 KMZ 规范找主文档）
  { id: 'kml', stableIds: true, lib: '@tmcw/togeojson 7.1.4（要素）+ @xmldom/xmldom 0.9.12 + 原 XML 树', version: '7.1.4', cacheVersion: 4, label: 'KML / KMZ', frame: 'earth', fixedItems: ['placemarks'], detect: { test: async (p) => {
    if (ext(p.name, 'kml')) return /<kml[\s>]/.test(await p.text())
    if (!ext(p.name, 'kmz')) return false
    const z = await p.zip()
    const m = z ? kmzMain(z) : null
    return !!z && !!m && /<kml[\s>]/.test(new TextDecoder().decode(z[m]!.slice(0, 2048)))
  } } },
  { id: 'geojson', stableIds: true, lib: 'GeoJSON（RFC 7946，原样 JSON）', version: '1', cacheVersion: 6, label: 'GeoJSON', fixedItems: ['features', 'geometry'], detect: { test: async (p) => isGeoJson(await p.json()) } },
  // 一组带名字、带坐标的记录：只看形状（readers/places.ts）。排在图片前面，它写明的图标归它
  { id: 'places', lib: '带名字和坐标的记录（原样 JSON，按形状认）', version: '1', cacheVersion: 2, baseAs: 'tiles', label: '地点数据', relate: 'places', detect: { test: async (p) => { const j = await p.json(); return isObj(j) && hasPlaces(j) } } },
  { id: 'topojson', lib: 'TopoJSON（规范 1.0，原样 JSON；topojson-client 供显示时展开）', version: '1', cacheVersion: 2, label: 'TopoJSON', detect: { test: async (p) => (await jsonOf(p))?.type === 'Topology' } },
  { id: 'cityjson', lib: 'CityJSON（cityjson.org 规范，原样 JSON）', version: '1', cacheVersion: 2, label: 'CityJSON', detect: { test: async (p) => (await jsonOf(p))?.type === 'CityJSON' } },
  { id: 'tileset3d', lib: '3D Tiles（OGC 规范，tileset.json 原样）', version: '1', cacheVersion: 2, label: '3D Tiles', fixedItems: ['tiles'], detect: { test: async (p) => { const r = await jsonOf(p); return hasAsset(r) && !!r?.root } } },
  { id: 'gltf', lib: 'glTF-Transform', version: '4.5.1', cacheVersion: 2, label: 'glTF / GLB', fixedItems: ['meshes', 'nodes'], detect: { test: async (p) => ascii(p.head, 0, 4) === 'glTF' || (ext(p.name, 'gltf') && hasAsset(await jsonOf(p))) } },
  { id: 'pmtiles', lib: 'pmtiles', version: '4.5.0', cacheVersion: 3, baseAs: 'tiles', frame: 'earth', label: 'PMTiles', fixedItems: ['tiles'], detect: { test: (p) => ascii(p.head, 0, 7) === 'PMTiles' } },
  { id: 'flatgeobuf', lib: 'flatgeobuf', version: '4.6.1', cacheVersion: 2, label: 'FlatGeobuf', fixedItems: ['features'], detect: { test: (p) => p.head[0] === 0x66 && p.head[1] === 0x67 && p.head[2] === 0x62 } },
  { id: 'pdf', lib: 'pdf.js', version: '6.5.438', cacheVersion: 2, label: 'PDF', fixedItems: ['pages', 'layers'], detect: { test: (p) => ascii(p.head, 0, 4) === '%PDF' } },
  // WebM / Matroska 的 EBML 头；MP4 / MOV 的 ftyp 盒
  { id: 'video', lib: '浏览器视频元素', version: '1', cacheVersion: 2, baseAs: 'video', label: '视频', fixedItems: ['video'], detect: { test: (p) => (p.head[0] === 0x1a && p.head[1] === 0x45 && p.head[2] === 0xdf && p.head[3] === 0xa3) || ascii(p.head, 4, 4) === 'ftyp' } },
  // 图片的配准旁件：图片连同同名主干的文件交 GDAL，GDAL 说用了哪些就是哪些
  { id: 'image', lib: '浏览器图片解码 + GDAL（配准、像素原值）', version: '1', cacheVersion: 3, label: '图片', fixedItems: ['image'], detect: { test: (p) => !!sniffImageMime(p.head), gdal: 'sidecars' } },
  // PLY 有文件头；STL 二进制、OBJ 没有文件头标志，三维软件都按扩展名认
  { id: 'mesh', lib: 'three（STL / OBJ / PLY 读取器）', version: '0.187.0', cacheVersion: 2, label: '网格模型', fixedItems: ['meshes'], detect: { test: (p) => ascii(p.head, 0, 4) === 'ply\n' || ascii(p.head, 0, 5) === 'ply\r\n' || ext(p.name, 'stl', 'obj') } },
  { id: 'svg', stableIds: true, lib: 'fast-xml-parser（整份 SVG 文档）', version: '5.12.1', cacheVersion: 3, label: 'SVG', fixedItems: ['svg'], detect: { test: async (p) => SVG_ROOT.test(await p.text()) } },
  // MBTiles 和 GeoPackage 都是 SQLite：里面有 tiles 和 metadata（表或视图）才是瓦片包
  { id: 'mbtiles', lib: 'sql.js', version: '1.17.0', cacheVersion: 1, baseAs: 'tiles', frame: 'earth', label: 'MBTiles', fixedItems: ['tiles'], detect: { test: async (p) => { if (!isSqlite(p.head)) return false; const t = await p.tables(); return t.has('tiles') && t.has('metadata') } } },
  // WMTS 服务说明文件：OpenLayers 的读法要用网页的 XML 解析，在界面线程读好交过来
  { id: 'wmts', lib: 'OpenLayers WMTSCapabilities', version: '10.11.0', cacheVersion: 1, baseAs: 'tiles', frame: 'earth', label: 'WMTS 服务说明', detect: { test: async (p) => isWmtsText(await p.text()) } },
  // 在线瓦片服务：按位置的协议找到它（content/locations.ts serviceReader）；丢进来的 TileJSON、MapLibre 样式文件（里面的图片瓦片）也归它
  { id: 'tiles', lib: 'XYZ / TMS 瓦片约定 + TileJSON 3.0.0 服务描述', version: '1', cacheVersion: 3, baseAs: 'tiles', frame: 'earth', label: '在线瓦片服务', fixedItems: ['tiles'], serves: ['xyz', 'tms', 'tilejson'], detect: { test: async (p) => { const j = await p.json(); return isTileJson(j) || styleRasters(j).length > 0 } } },
  // 以前按两家写法认的附属资料：新导入不再认成它（走 places / rows），旧存档里的照通用列表读
  { id: 'records', lib: '记录表（原样 JSON）', version: '2', cacheVersion: 2, label: '记录表', relate: 'rows', detect: { test: () => false } },
  // 里面是一行行记录的 JSON：读成表
  { id: 'rows', lib: '一组组记录（原样 JSON，按形状认）', version: '1', cacheVersion: 2, label: '记录表', relate: 'rows', detect: { test: async (p) => recordRows(await p.json()).length > 0 } },
  // 分隔表：带几何列、投影或字段旁件的，工程引用的，都归 GDAL
  { id: 'table', lib: 'Papa Parse', version: '5.7.1', cacheVersion: 1, label: '表格', fixedItems: ['rows'], relate: 'tables', detect: { test: async (p) => ext(p.name, 'csv', 'tsv', 'psv') && !p.inProject && !p.beside.some((x) => ext(x, 'prj', 'csvt', 'vrt')) && !hasGeometryColumn(await p.text()) } },
  /** 谁都不认得的原件：照样保存成一条来源（原件随存档带走），没有读取器、不建缓存。 */
  { id: 'none', lib: '（没有读取器）', version: '0', cacheVersion: 0, label: '没有读取器' },
  // 剩下的交 GDAL：每个都试，用到文件多的先认（例如 .shp 连 .dbf / .prj 一起认走，不让 .dbf 单独成表）
  { id: 'gdal', lib: GDAL_LIB, version: GDAL_VERSION, cacheVersion: 7, label: 'GDAL', detect: { gdal: 'open' } },
]

export const readerSpec = (id: string): ReaderSpec => {
  const r = READERS.find((x) => x.id === id)
  if (!r) throw new Error(`没有登记的读取器：${id}`)
  return r
}

/** 缓存键：读取器 + 版本 + 缓存版本 + 入口与依赖的（路径, 哈希）+ 读法参数。同样输入 = 同一键，各战役共享。 */
export async function cacheKey(source: Pick<SourceRecord, 'reader' | 'entry' | 'deps' | 'open' | 'location'>, files: OriginalFile[]): Promise<string> {
  const spec = readerSpec(source.reader)
  const byPath = new Map(files.map((f) => [f.path, f.hash]))
  const part = (p: string): [string, string] => [p, byPath.get(p) ?? '']
  // 在线服务没有原件哈希：同一地址换协议 / 参数（XYZ 与 TMS、不同缩放范围）是不同的读法，协议和参数算进键（凭据编号不算）
  const loc = source.location?.kind === 'service' ? [canonical({ protocol: source.location.protocol, options: source.location.options ?? {} })] : []
  const input = JSON.stringify([spec.id, spec.version, spec.cacheVersion, part(source.entry), [...source.deps].sort().map(part), canonical(source.open), ...loc])
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function canonical(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canonical)
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical((v as Record<string, unknown>)[k])]))
  return v
}
