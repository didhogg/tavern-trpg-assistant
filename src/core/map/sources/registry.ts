// 读取器登记表（P8-F F1，勘测 v2 §5、§6）：一个读取核心只登记一次，声明它能读出底图、数据哪一类（可以两类都有）。
//   认领顺序 = 这张表的顺序：先认工程 / 自带结构的格式，最后剩下的文件逐个交给 GDAL 自己判断认不认得（不写 GDAL 格式清单）。
//   cacheVersion：读取器的读法或缓存内容改了就加一，旧缓存自动作废、从原件重建。
import { GDAL_LIB, GDAL_VERSION } from './readers/gdal'
import type { OriginalFile, SourceRecord } from './types'

export interface ReaderSpec {
  id: string
  lib: string
  version: string
  cacheVersion: number
  families: Array<'base' | 'data'>
  /** 在主线程能做的粗认（按文件名）；需要读内容才能认的交给后台线程（worker.ts claim）。 */
  label: string
  /**
   * 这个格式自己定死的容器名（不是作者起的名字）：子层名是这些时，显示名用文件名（例：GeoJSON 的 features、KML 的 placemarks）。
   * 作者起的名字（QGIS 图层名、GeoPackage 表名…）照原名显示。
   */
  fixedItems?: readonly string[]
}

export const READERS: readonly ReaderSpec[] = [
  { id: 'qgis', lib: 'fast-xml-parser（工程结构）+ GDAL（数据与筛选）', version: '5.12.1', cacheVersion: 3, families: ['base', 'data'], label: 'QGIS 工程' },
  { id: 'uvtt', lib: 'atlas-vtt（校验）', version: 'vendored', cacheVersion: 1, families: ['base', 'data'], label: 'Universal VTT' },
  { id: 'fvtt', lib: 'Foundry 文档原样 JSON（场景 / 日志 / 冒险）', version: '1', cacheVersion: 2, families: ['data'], label: 'FVTT 场景 / 日志 / 冒险' },
  { id: 'geojson', lib: 'GeoJSON（RFC 7946，原样 JSON）', version: '1', cacheVersion: 1, families: ['data'], label: 'GeoJSON', fixedItems: ['features', 'geometry'] },
  { id: 'topojson', lib: 'TopoJSON（规范 1.0，原样 JSON；topojson-client 供显示时展开）', version: '1', cacheVersion: 1, families: ['data'], label: 'TopoJSON' },
  { id: 'cityjson', lib: 'CityJSON（cityjson.org 规范，原样 JSON）', version: '1', cacheVersion: 1, families: ['base'], label: 'CityJSON' },
  { id: 'tileset3d', lib: '3D Tiles（OGC 规范，tileset.json 原样）', version: '1', cacheVersion: 1, families: ['base'], label: '3D Tiles', fixedItems: ['tiles'] },
  { id: 'image', lib: '浏览器图片解码 + GDAL（配准、像素原值）', version: '1', cacheVersion: 2, families: ['base'], label: '图片', fixedItems: ['image'] },
  { id: 'svg', lib: 'fast-xml-parser（整份 SVG 文档）', version: '5.12.1', cacheVersion: 1, families: ['base'], label: 'SVG', fixedItems: ['svg'] },
  { id: 'pdf', lib: 'pdf.js', version: '6.5.438', cacheVersion: 1, families: ['base'], label: 'PDF', fixedItems: ['pages', 'layers'] },
  { id: 'video', lib: '浏览器视频元素', version: '1', cacheVersion: 1, families: ['base'], label: '视频', fixedItems: ['video'] },
  { id: 'gltf', lib: 'glTF-Transform', version: '4.5.1', cacheVersion: 1, families: ['base'], label: 'glTF / GLB', fixedItems: ['meshes', 'nodes'] },
  { id: 'mesh', lib: 'three（STL / OBJ / PLY 读取器）', version: '0.187.0', cacheVersion: 1, families: ['base'], label: '网格模型', fixedItems: ['meshes'] },
  { id: 'pmtiles', lib: 'pmtiles', version: '4.5.0', cacheVersion: 1, families: ['base', 'data'], label: 'PMTiles', fixedItems: ['tiles'] },
  { id: 'flatgeobuf', lib: 'flatgeobuf', version: '4.6.1', cacheVersion: 1, families: ['data'], label: 'FlatGeobuf', fixedItems: ['features'] },
  { id: 'kml', lib: '@tmcw/togeojson 7.1.4（要素）+ @xmldom/xmldom 0.9.12 + 原 XML 树', version: '7.1.4', cacheVersion: 2, families: ['data'], label: 'KML / KMZ', fixedItems: ['placemarks'] },
  /** 谁都不认得的原件：照样保存成一条来源（原件随存档带走），没有读取器、不建缓存。 */
  { id: 'none', lib: '（没有读取器）', version: '0', cacheVersion: 0, families: [], label: '没有读取器' },
  { id: 'gdal', lib: GDAL_LIB, version: GDAL_VERSION, cacheVersion: 2, families: ['base', 'data'], label: 'GDAL' },
]

export const readerSpec = (id: string): ReaderSpec => {
  const r = READERS.find((x) => x.id === id)
  if (!r) throw new Error(`没有登记的读取器：${id}`)
  return r
}

/** 缓存键：读取器 + 版本 + 缓存版本 + 入口与依赖的（路径, 哈希）+ 读法参数。同样输入 = 同一键，各战役共享。 */
export async function cacheKey(source: Pick<SourceRecord, 'reader' | 'entry' | 'deps' | 'open'>, files: OriginalFile[]): Promise<string> {
  const spec = readerSpec(source.reader)
  const byPath = new Map(files.map((f) => [f.path, f.hash]))
  const part = (p: string): [string, string] => [p, byPath.get(p) ?? '']
  const input = JSON.stringify([spec.id, spec.version, spec.cacheVersion, part(source.entry), [...source.deps].sort().map(part), canonical(source.open)])
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function canonical(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canonical)
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical((v as Record<string, unknown>)[k])]))
  return v
}
