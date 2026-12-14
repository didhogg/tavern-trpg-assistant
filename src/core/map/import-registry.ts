// 地图导入登记表（P8-F，执行文档 §4 A2；决定 D1：loaders.gl 登记式加载当骨架）。全插件导入地图只走这一张表。
//   每种文件一个读取项：loaders.gl 的 Loader 形状（id / name / module / version / extensions / mimeTypes / tests），
//   挑读取项交给 loaders.gl selectLoader（先按内容 tests，再按扩展名）；以后 F-B / F-C 的 GeoPackage、GeoTIFF、glTF 等 loaders.gl 现成读取项照同一形状登记。
//   读出来是「一个文件读到了什么」（FileRead）；一次导入的一组文件怎么拼成一张图在 data-import.ts。
//   图片的老接口（MAP_IMPORTERS / importerFor：单张图片 = 底图）保留，图片读取项和它共用同一段代码。
import { isImageFile, imageExtension, readImageInfo } from './image-read'
import { svgGeoref, worldFileGeoref, WORLD_FILE_EXT, type Georef } from './georef'
import { OVERLAY_FORMATS, TABLE_FORMATS, zippedFormat } from './tavern-map/overlay-formats'
import { readOverlayParts, type ParsedTable } from './tavern-map/overlay-read'
import { detectPackageJsonKind } from './tavern-map/layer-import'
import { unzipSync } from 'fflate'
import type { QgisProject } from './qgis'
import type { TileArchive } from './tile-archives'
import { isVideoName, videoMimeType, videoSize } from './media-read'
import { readUvtt, uvttCellSize, UVTT_EXTENSIONS, UVTT_LIMITS, type UvttRead } from './uvtt-scene'

// ───────── 单张图片（老接口：MapImportPage 用） ─────────
/** 甲类：一张底图。src = 存好的图片地址（图片表 trpg-asset/… 或原链接）。georef = 文件自带的地理配准（SVG 根节点经纬范围）。 */
export interface ImageImport { kind: 'image'; name: string; width: number; height: number; src: string; bytes: number; type: string; georef?: Georef }
export type MapImport = ImageImport

export interface ImportContext {
  /** 把图片字节存进图片表，交回地址；类型不认 = null。 */
  storeBytes(bytes: Uint8Array, mime: string): Promise<string | null>
}

/** 导入前给弹窗预览的信息（不存任何东西）。 */
export interface ImportPreview { name: string; width: number; height: number; bytes: number; type: string; georef?: Georef }

export interface MapImporter {
  id: string
  label: string
  accepts(file: { name: string; type: string }): boolean
  inspect(file: Blob & { name: string }): Promise<ImportPreview>
  read(file: Blob & { name: string }, ctx: ImportContext): Promise<MapImport>
}

const baseName = (name: string): string => name.replace(/\.[^.]+$/, '') || name
/** SVG 自带的地理配准（不是 SVG / 没写 = 无）。 */
async function georefOf(file: Blob & { name: string }, width: number, height: number): Promise<Georef | undefined> {
  if (imageExtension(file.name) !== 'svg' && file.type !== 'image/svg+xml') return undefined
  return svgGeoref(await file.slice(0, 8192).text(), width, height) ?? undefined
}
async function inspectImage(file: Blob & { name: string }): Promise<ImportPreview> {
  const info = await readImageInfo(file, file.name)
  const georef = await georefOf(file, info.width, info.height)
  return { name: baseName(file.name), width: info.width, height: info.height, bytes: info.bytes, type: info.type, ...(georef ? { georef } : {}) }
}

/** 视频地图（atlas-vtt 做法：原件按字节存；尺寸读元数据）。 */
async function inspectVideo(file: Blob & { name: string }): Promise<ImportPreview> {
  const size = await videoSize(file)
  return { name: baseName(file.name), ...size, bytes: file.size, type: file.type || videoMimeType(file.name) }
}

export const MAP_IMPORTERS: readonly MapImporter[] = [
  {
    id: 'image',
    label: '图片',
    accepts: (f) => isImageFile(f.name, f.type),
    inspect: inspectImage,
    async read(file, ctx) {
      const p = await inspectImage(file)
      const src = await ctx.storeBytes(new Uint8Array(await file.arrayBuffer()), p.type)
      if (!src) throw new Error(`这个图片类型还不能导入：${p.type || file.name}`)
      return { kind: 'image', ...p, src }
    },
  },
  {
    id: 'video',
    label: '视频地图',
    accepts: (f) => isVideoName(f.name),
    inspect: inspectVideo,
    async read(file, ctx) {
      const p = await inspectVideo(file)
      const src = await ctx.storeBytes(new Uint8Array(await file.arrayBuffer()), p.type)
      if (!src) throw new Error(`这个视频类型还不能导入：${p.type || file.name}`)
      return { kind: 'image', ...p, src }
    },
  },
]

/** 找认得这个文件的导入项；都不认 = null（界面显示「这个格式还不能导入」）。 */
export function importerFor(file: { name: string; type: string }): MapImporter | null {
  return MAP_IMPORTERS.find((i) => i.accepts(file)) ?? null
}

// ───────── 一个文件读到了什么 ─────────
export type FileRead =
  /** 一张图片（底图候选；georef = 自带配准）。 */
  | { kind: 'image'; file: File; preview: ImportPreview }
  /** 地理数据表（GIS 文件；一个文件可能有几张表，如 KML 的几个文件夹）。 */
  | { kind: 'tables'; file: File; tables: Array<{ table: ParsedTable; name: string; crs?: string }> }
  /** 互动地图包的一部分（tavern-map 包 / 备份、Fandom、MapGenie）：整组交给 tavern-map 原读取器。 */
  | { kind: 'package'; file: File }
  /** 地理配准边车文件（world file / GDAL .aux.xml）：同名图片的配准。 */
  | { kind: 'world-file'; file: File; stem: string; georef: Georef }
  /** 坐标系说明（.prj）：同名数据 / 图片用的投影，原文留着（换算在 F-B）。 */
  | { kind: 'prj'; file: File; stem: string; text: string }
  /** 一份 UVTT（atlas parseUvtt 读好、图片量过尺寸）：几份一起 = 一张图的几层楼。 */
  | { kind: 'uvtt'; file: File; uvtt: UvttRead }
  /** QGIS 工程（作者的图层组织）：它引用的数据文件交工程按数据源读（qgis-import.ts）。 */
  | { kind: 'qgis'; file: File; project: QgisProject }
  /** PDF：每页画成一张图（之后同普通图片）。 */
  | { kind: 'pages'; file: File; pages: Array<{ file: File; preview: ImportPreview }> }
  /** 瓦片包（MBTiles / PMTiles）：网墨卡托瓦片底图。 */
  | { kind: 'tile-archive'; file: File; archive: TileArchive }
  /** FVTT 场景 JSON（场景右键「导出数据」，一个或一组）：原样交官方 Scene 类。 */
  | { kind: 'fvtt-scene'; file: File; scenes: Record<string, unknown>[] }

/** 一个读取项：loaders.gl Loader 的认文件部分 + 我们自己的 read。 */
export interface MapFileLoader {
  id: string; name: string; module: 'trpg-map'; version: '1'
  extensions: string[]; mimeTypes: string[]
  tests?: Array<(head: ArrayBuffer) => boolean>
  /** 给人看的格式名（导入页「认出：…」）。 */
  label: string
  read(file: File): Promise<FileRead>
}

const lower = (n: string) => n.toLowerCase()
/** 文件名去掉扩展名（world file / .aux.xml / .prj 配对用）：a.png.aux.xml → a.png → 和 a.png 去扩展名比。 */
export const stemOf = (name: string): string => lower(name.split('/').pop() ?? name).replace(/\.aux\.xml$/, '').replace(/\.[^.]+$/, '')
const GIS_EXT = [...new Set([...OVERLAY_FORMATS.flatMap((f) => f.extensions), ...TABLE_FORMATS.flatMap((f) => f.extensions)].filter((e) => e !== 'json'))]

async function readTables(file: File): Promise<FileRead> {
  const tables = (await readOverlayParts(file, file.name)).map((table) => ({ table, name: table.part ? `${baseName(file.name)} · ${table.part}` : baseName(file.name) }))
  return { kind: 'tables', file, tables }
}
/** FVTT 场景导出：有名字，且有场景才有的字段（楼层 / 墙 / 网格 + 底图）。 */
export function fvttScenesOf(raw: unknown): Record<string, unknown>[] {
  const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
  const isScene = (v: unknown): v is Record<string, unknown> => isObj(v) && typeof v.name === 'string' && (Array.isArray(v.levels) || Array.isArray(v.walls) || (isObj(v.grid) && ('background' in v || 'img' in v || 'width' in v)))
  const list = Array.isArray(raw) ? raw : [raw]
  return list.length && list.every(isScene) ? list : []
}
/** GeoPackage：搬来的 loaders.gl 读法（vendor/loaders-geopackage，修了属性丢失），每张要素表一层；坐标系定义原文跟着表走（crs.ts 统一换算）。 */
async function readGeoPackage(file: File): Promise<FileRead> {
  const { parseGeoPackage } = await import('./vendor/loaders-geopackage/parse-geopackage')
  const { featuresTable } = await import('./tavern-map/overlay-read')
  const out = await parseGeoPackage(await file.arrayBuffer(), { geopackage: { shape: 'tables' } }) as { tables: Array<{ name: string; table: { features: Array<import('geojson').Feature>; schema?: { metadata?: Record<string, string> } } }> }
  return {
    kind: 'tables', file,
    tables: out.tables.map(({ name, table }) => ({ table: featuresTable(table.features, { format: 'geopackage', part: name }), name: `${baseName(file.name)} · ${name}`, ...(table.schema?.metadata?.crs ? { crs: table.schema.metadata.crs } : {}) })),
  }
}
async function readUvttFile(file: File): Promise<FileRead> {
  const map = readUvtt(await file.text())
  const ext = map.image.type.split('/')[1] ?? 'png'
  const info = await readImageInfo(new Blob([map.image.bytes], { type: map.image.type }), `map.${ext}`)
  const cellSize = uvttCellSize(map, info)
  if (cellSize === null) throw new Error(`地图图片 ${info.width} × ${info.height} 像素，和 ${map.size.x} × ${map.size.y} 格对不上`)
  if (cellSize < UVTT_LIMITS.cellPixels) throw new Error(`地图图片太小，放不下它的网格：${info.width} × ${info.height} 像素 ${map.size.x} × ${map.size.y} 格`)
  return { kind: 'uvtt', file, uvtt: { fileName: file.name, bytes: file.size, map, width: info.width, height: info.height, cellSize } }
}
const loader = (x: Omit<MapFileLoader, 'module' | 'version' | 'name'> & { name?: string }): MapFileLoader => ({ module: 'trpg-map', version: '1', name: x.name ?? x.id, ...x })

export const MAP_FILE_LOADERS: MapFileLoader[] = [
  loader({
    id: 'image', label: '底图图片（PNG / JPG / WebP / AVIF / GIF / SVG）', extensions: ['png', 'jpg', 'jpeg', 'webp', 'avif', 'gif', 'svg'], mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml'],
    read: async (file) => ({ kind: 'image', file, preview: await inspectImage(file) }),
  }),
  loader({
    id: 'json', label: 'JSON（GeoJSON / 互动地图数据 / FVTT 场景）', extensions: ['json', 'geojson'], mimeTypes: ['application/json', 'application/geo+json'],
    async read(file) {
      if (/\.geojson$/i.test(file.name)) return readTables(file)
      let raw: unknown
      try { raw = JSON.parse(await file.text()) } catch (e) { throw new Error(`${file.name} 不是有效的 JSON：${e instanceof Error ? e.message : String(e)}`, { cause: e }) }
      if (detectPackageJsonKind(raw) !== 'unknown') return { kind: 'package', file }
      const scenes = fvttScenesOf(raw)
      return scenes.length ? { kind: 'fvtt-scene', file, scenes } : readTables(file)
    },
  }),
  loader({
    id: 'zip', label: 'zip（打包的 GIS 文件或地图包）', extensions: ['zip'], mimeTypes: ['application/zip'],
    async read(file) {
      const names: string[] = []
      unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (f) => { names.push(f.name); return false } })
      return zippedFormat(names) ? readTables(file) : { kind: 'package', file }
    },
  }),
  loader({ id: 'uvtt', label: 'Universal VTT（Dungeondraft / DungeonFog / Dungeon Alchemist 等）', extensions: [...UVTT_EXTENSIONS], mimeTypes: [], read: readUvttFile }),
  loader({ id: 'video', label: '视频地图', extensions: ['webm', 'mp4', 'm4v'], mimeTypes: ['video/webm', 'video/mp4'], read: async (file) => ({ kind: 'image', file, preview: await inspectVideo(file) }) }),
  loader({
    id: 'pdf', label: 'PDF 地图页', extensions: ['pdf'], mimeTypes: ['application/pdf'],
    async read(file) {
      const { pdfPages } = await import('./media-read')
      const files = await pdfPages(file)
      return { kind: 'pages', file, pages: await Promise.all(files.map(async (f) => ({ file: f, preview: await inspectImage(f) }))) }
    },
  }),
  loader({ id: 'mbtiles', label: 'MBTiles 瓦片包', extensions: ['mbtiles'], mimeTypes: [], read: async (file) => ({ kind: 'tile-archive', file, archive: await (await import('./tile-archives')).readMbtiles(file) }) }),
  loader({ id: 'pmtiles', label: 'PMTiles 瓦片包', extensions: ['pmtiles'], mimeTypes: [], read: async (file) => ({ kind: 'tile-archive', file, archive: await (await import('./tile-archives')).readPmtiles(file) }) }),
  loader({
    id: 'qgis', label: 'QGIS 工程', extensions: ['qgs', 'qgz'], mimeTypes: [],
    async read(file) {
      const { readQgisProject, qgsTextOf } = await import('./qgis')
      return { kind: 'qgis', file, project: await readQgisProject(await qgsTextOf(file)) }
    },
  }),
  loader({ id: 'gpkg', label: 'GeoPackage', extensions: ['gpkg'], mimeTypes: ['application/geopackage+sqlite3'], read: readGeoPackage }),
  loader({ id: 'gis', label: 'GIS 数据', extensions: GIS_EXT, mimeTypes: [], read: readTables }),
  loader({
    id: 'world-file', label: '地理配准（world file）', extensions: WORLD_FILE_EXT, mimeTypes: [],
    async read(file) {
      const georef = worldFileGeoref(await file.text())
      if (!georef) throw new Error(`${file.name} 不是有效的 world file（要六个数）`)
      return { kind: 'world-file', file, stem: stemOf(file.name), georef }
    },
  }),
  loader({
    id: 'aux-xml', label: '地理配准（.aux.xml）', extensions: ['xml'], mimeTypes: [],
    tests: [(head) => /<PAMDataset[\s>]/.test(new TextDecoder().decode(head))],
    async read(file) {
      // GDAL 的 GeoTransform：c, a, b, f, d, e（左上角格角，不用再挪半格）
      const m = /<GeoTransform>([^<]*)<\/GeoTransform>/.exec(await file.text())
      const n = m ? m[1]!.split(',').map(Number) : []
      if (n.length !== 6 || n.some((v) => !Number.isFinite(v))) throw new Error(`${file.name} 里没有 GeoTransform`)
      const [c, a, b, f, d, e] = n as [number, number, number, number, number, number]
      return { kind: 'world-file', file, stem: stemOf(file.name), georef: { kind: 'affine', a, b, c, d, e, f, source: 'aux-xml' } }
    },
  }),
  loader({
    id: 'prj', label: '坐标系（.prj）', extensions: ['prj'], mimeTypes: [],
    read: async (file) => ({ kind: 'prj', file, stem: stemOf(file.name), text: (await file.text()).trim() }),
  }),
]

/** 挑读取项：先按内容（只给带 tests 的项看文件开头），再按扩展名；都不认 = null。loaders.gl 只在导入时才加载。 */
export async function loaderFor(file: File): Promise<MapFileLoader | null> {
  const { selectLoader } = await import('@loaders.gl/core')
  const withTests = MAP_FILE_LOADERS.filter((l) => l.tests?.length)
  const head = await file.slice(0, 4096).arrayBuffer()
  const byContent = (await selectLoader(head, withTests as never, { nothrow: true })) as MapFileLoader | null
  if (byContent) return byContent
  const byExt = (await selectLoader(file, MAP_FILE_LOADERS.filter((l) => !l.tests?.length) as never, { nothrow: true })) as MapFileLoader | null
  return byExt ? MAP_FILE_LOADERS.find((l) => l.id === byExt.id) ?? null : null
}

/** 文件名本身就说明是互动地图包（tavern-map 包 / 备份）：不用一个个读。 */
export const isPackageMarker = (name: string): boolean => /(^|\/)(map-package\.json|manifest\.json|personal\.json)$/i.test(name) || /(^|\/)tavern-map-files\//i.test(name)
