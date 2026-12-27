// 读取器登记名 → 读法和依赖怎么找（P8-F；P8-1 架构 §3 第 3、9 条）：登记表（registry.ts）里每个有认领条件的读取器在这里有且只有一份实现，
//   单元测试核对两边一一对应。deps = 认出入口以后，按这个格式自己写明的引用找同批里它要用的文件（工程引用、场景底图、3D Tiles / glTF 的 uri）；
//   take = 这些依赖归它（不再各自成一条来源），否则依赖照样各自成一条来源、指回它（QGIS 工程）。
import type { Builder } from '../build-core'
import type { OriginalFile } from '../types'
import { buildGdal } from './gdal'
import { buildFandom, buildUmap } from './web-maps'
import { buildMbtiles } from './mbtiles'
import { buildRecords } from './records'
import { buildPlaces, buildRows, buildTable, placeImages } from './tables'
import { fandomRefs, sameFile } from '../readers/fandom'
import { buildKml } from './kml'
import { buildCityJson, buildFiveToolsMaps, buildFvtt, buildFvttPack, buildGeoJson, buildTileset, buildTopoJson, buildUvtt } from './json'
import { buildImage, buildPdf, buildSvg, buildVideo } from './media'
import { buildFlatgeobuf, buildGltf, buildMesh, buildPmtiles, buildTileDir } from './models'
import { buildQgis } from './qgis'
import { buildTiles, buildWmts } from './tiles'
import { fvttFileRefs, refFileName, tilesetUris } from '../readers/json'
import { tileGroups } from '../readers/tile-dir'
import { planLayer, projectText, readProject } from '../readers/qgis'

/** 找依赖时能用的：同批原件、某个原件的字节 / JSON。 */
export interface DepsCtx { files: OriginalFile[]; has: (path: string) => boolean; bytes: (f: OriginalFile) => Promise<Uint8Array>; json: (f: OriginalFile) => Promise<unknown>; /** 地图文件写明要用的图标、图片（认入口时记下，收附件时用）。 */ fandom?: Map<string, string[]>; images?: Map<string, string[]> }
export interface ReaderImpl {
  build: Builder
  deps?: (c: DepsCtx, f: OriginalFile) => Promise<string[]>
  take?: boolean
  /** 随入口一起保存、但本身不是地图数据的附件（QGIS 工程的 `<工程名>_attachments.zip`：样式库、色彩配置）：归这份来源保管，不再各自当成一条来源。 */
  attached?: (c: DepsCtx, f: OriginalFile) => string[]
}

const dirOf = (p: string): string => p.split('/').slice(0, -1).join('/')
const join = (dir: string, rel: string): string => [...(dir ? dir.split('/') : []), ...rel.split('/')].reduce<string[]>((a, x) => (x === '..' ? a.slice(0, -1) : x === '.' || x === '' ? a : [...a, x]), []).join('/')

/**
 * QGIS 官方规则（qgsproject.cpp，QgsProject::read）：.qgs 工程旁边的 `<工程名>_attachments.zip` 是这份工程的附件包，工程里的 `attachment:///文件名`
 * 都指向包里的文件；包里的东西（工程样式库 *_styles.db、色彩配置 ICC 等）属于工程本身，不是地图数据。普通压缩包展开后它们的路径是「…/<工程名>_attachments.zip/文件名」。
 */
export const qgisAttachments = (c: DepsCtx, f: OriginalFile): string[] => {
  if (!/\.qgs$/i.test(f.name)) return []
  const prefix = `${join(dirOf(f.path), `${f.name.replace(/\.qgs$/i, '')}_attachments.zip`)}/`
  return c.files.filter((x) => x.path.startsWith(prefix)).map((x) => x.path)
}

export const READER_IMPLS: Record<string, ReaderImpl> = {
  qgis: { build: buildQgis, attached: qgisAttachments, deps: async (c, f) => { const p = readProject(projectText(f.name, await c.bytes(f)).text); return [...new Set(p.layers.map((l) => planLayer(f.path, l, c.has).file).filter((x): x is string => !!x))] } },
  // 几份场景引用同一张图 = 各自都依赖它
  fvtt: { build: buildFvtt, take: true, deps: async (c, f) => { const want = new Set(fvttFileRefs(await c.json(f)).map((b) => refFileName(b.src))); return c.files.filter((x) => x.path !== f.path && want.has(refFileName(x.path))).map((x) => x.path) } },
  '5etools-maps': { build: buildFiveToolsMaps },
  uvtt: { build: buildUvtt },
  'fvtt-pack': { build: buildFvttPack },
  kml: { build: buildKml },
  // GeoJSON 格式本身没有「依赖」的写法：不扫描属性值去认领文件。随批的图标等资源由用户在导入预览里明确「随附给」这份数据（plan.attach），或在图层设置里选了图标列后按列找
  geojson: { build: buildGeoJson },
  topojson: { build: buildTopoJson },
  cityjson: { build: buildCityJson },
  tileset3d: { build: buildTileset, deps: async (c, f) => tilesetUris(await c.json(f) as Record<string, unknown>).filter((u) => !/^[a-z]+:/i.test(u)).map((u) => join(dirOf(f.path), u)).filter(c.has) },
  gltf: { build: buildGltf, deps: async (c, f) => {
    const raw = await c.json(f) as Record<string, unknown> | undefined
    if (!raw || typeof raw !== 'object') return [] // GLB：二进制，资源都在包里
    const uris = [...((raw.buffers as Array<{ uri?: string }>) ?? []), ...((raw.images as Array<{ uri?: string }>) ?? [])].map((x) => x.uri).filter((u): u is string => !!u && !u.startsWith('data:'))
    return uris.map((u) => join(dirOf(f.path), decodeURIComponent(u))).filter(c.has)
  } },
  pmtiles: { build: buildPmtiles },
  // 描述文件所在目录下的 {z}/{x}/{y}.ext 全是它的依赖（整个目录 = 一份底图来源，不是几千张图）；找不到瓦片 = 这个描述文件不算
  tiledir: { build: buildTileDir, take: true, deps: async (c, f) => {
    const root = dirOf(f.path)
    const g = tileGroups(c.files.map((x) => x.path)).find((x) => x.root === root)
    if (!g) throw new Error('描述文件旁没有 {z}/{x}/{y} 瓦片')
    return g.tiles.map((t) => t.path)
  } },
  flatgeobuf: { build: buildFlatgeobuf },
  pdf: { build: buildPdf },
  video: { build: buildVideo },
  image: { build: buildImage },
  mesh: { build: buildMesh },
  svg: { build: buildSvg },
  tiles: { build: buildTiles },
  wmts: { build: buildWmts },
  mbtiles: { build: buildMbtiles },
  umap: { build: buildUmap },
  // 底图照样自己成一条来源（谁的底图由关系说）；图标和标记图片归它当附件
  fandom: { build: buildFandom, attached: (c, f) => c.fandom?.get(f.path) ?? [], deps: async (c, f) => { const r = fandomRefs(await c.json(f) as Record<string, unknown>); (c.fandom ??= new Map()).set(f.path, c.files.filter((x) => x.path !== f.path && !sameFile(x.name, r.base) && r.others.some((n) => sameFile(x.name, n))).map((x) => x.path)); return [] } },
  records: { build: buildRecords },
  // 底图照样自己成一条来源；图标和说明里引用的图片归它当附件，跟着一起存
  places: { build: buildPlaces, attached: (c, f) => c.images?.get(f.path) ?? [], deps: async (c, f) => { (c.images ??= new Map()).set(f.path, placeImages(await c.json(f), c.files.filter((x) => x.path !== f.path))); return [] } },
  rows: { build: buildRows },
  table: { build: buildTable },
  gdal: { build: buildGdal },
}

export const BUILDERS: Record<string, Builder> = Object.fromEntries(Object.entries(READER_IMPLS).map(([k, v]) => [k, v.build]))
