// GDAL 读取器（P8-F F1；gdal3.js 2.8.1，LGPL-2.1+，GDAL 编译成的 WebAssembly）：后台线程里跑。
//   每种格式用 GDAL 自己的驱动；认不认得由 GDAL 自己判断（逐个文件试打开），不写格式清单。
//   矢量：ogrinfo 的原样结构（字段和类型、几何字段、坐标系、元数据）进目录；对象按 GDAL 的要素编号（FID），
//         内容是 GDAL 按原坐标系输出的 GeoJSON 要素（不换投影）——只当缓存，原件在资产库。
//   栅格：gdalinfo 的原样结构进目录；像素按需从原件读（readWindow），不进缓存。
//   筛选：GDAL 执行（-where = OGR_L_SetAttributeFilter，-sql = ExecuteSQL，同 QGIS ogr 数据接口）。
import initGdalJs from 'gdal3.js'
import type { CatalogItem } from '../types'
import { guessedNaming } from './name-column'

type Gdal = Awaited<ReturnType<typeof initGdalJs>> & { Module?: { FS?: { unlink(path: string): void; mkdir(path: string): void; writeFile(path: string, data: Uint8Array): void; rmdir(path: string): void } } }
type Dataset = Awaited<ReturnType<Gdal['open']>>['datasets'][number]

export const GDAL_LIB = 'gdal3.js'
export const GDAL_VERSION = '2.8.1'

let gdal: Promise<Gdal> | null = null
let inits = 0

/** gdal3.js 拼文件地址时把不以 http 开头的路径当相对路径、前面加「/」，所以只给路径部分（tauri:// 宿主实测，F1 探针）。 */
export function startGdal(dir: URL): Promise<Gdal> {
  gdal ??= (async () => { inits++; return await initGdalJs({ path: dir.pathname.replace(/\/$/, ''), useWorker: false }) as Gdal })()
  return gdal
}
export const gdalInits = (): number => inits

/**
 * GDAL 打开一个文件（连同它旁边的文件：.prj、.dbf、.aux.xml、world file…，按导入时的相对路径放进同一棵目录）；GDAL 认不得 = null。
 * 字节写进 GDAL 自己的内存文件系统再按路径打开：gdal3.js 在后台线程里直接打开 File 时每次都把上一次挂的目录卸掉
 * （同时开着的第二个文件会让第一个读不到），而且按块同步读 File 在 WebKit 很慢（F1 实测）。关的时候用 closeDataset 连目录一起删。
 */
const memDirs = new WeakMap<object, { dir: string; paths: string[] }>()
let memSeq = 0
type Bytes = { arrayBuffer(): Promise<ArrayBuffer> }
export async function openDataset(g: Gdal, entry: { path: string; file: Bytes }, siblings: Array<{ path: string; file: Bytes }> = [], openOptions: string[] = []): Promise<Dataset | null> {
  const fs = g.Module?.FS
  if (!fs) throw new Error('gdal3.js 没开放内存文件系统，打不开原件')
  const dir = `/output/m${++memSeq}`
  const written: string[] = []
  const mk = (p: string): void => { const parts = p.split('/'); for (let i = 1; i < parts.length; i++) { const d = parts.slice(0, i).join('/'); try { fs.mkdir(d) } catch { /* 已有 */ } } }
  for (const f of [entry, ...siblings.filter((x) => x.path !== entry.path)]) {
    const p = `${dir}/${f.path}`
    mk(p)
    fs.writeFile(p, new Uint8Array(await f.file.arrayBuffer()))
    written.push(p)
  }
  try {
    const path = `${dir}/${entry.path}`
    const ds = isDelimited(g, entry.path) ? await openTable(g, path, openOptions) : (await g.open(path, openOptions)).datasets[0] ?? null
    if (ds) { memDirs.set(ds, { dir, paths: written }); return ds }
  } catch { /* GDAL 认不得 */ }
  cleanDir(g, dir, written)
  return null
}

// ───────── 分隔文本（CSV / TSV / PSV）：GDAL 自己的驱动，按矢量打开 ─────────
type Raw = { ccall(n: string, r: string, t: string[], a: unknown[]): number; _malloc(n: number): number; _free(p: number): void; stringToUTF8(s: string, p: number, n: number): void; lengthBytesUTF8(s: string): number; setValue(p: number, v: number, t: string): void }
/** GDAL 官方头文件 gdal.h 的 GDAL_OF_VECTOR。 */
const OF_VECTOR = 0x04
/** 坐标列叫什么：QGIS trySetXYField（qgsdelimitedtextsourceselect.cpp，GPL-2.0-or-later）和 kepler.gl TRIP_POINT_FIELDS（default-settings.ts，MIT）两份列名合用；degrees = 列名就是经纬度。 */
const XY_NAMES: ReadonlyArray<{ x: string; y: string; degrees?: true }> = [
  { x: 'longitude', y: 'latitude', degrees: true }, { x: 'lon', y: 'lat', degrees: true }, { x: 'lng', y: 'lat', degrees: true }, { x: 'long', y: 'lat', degrees: true },
  { x: 'east', y: 'north' }, { x: 'x', y: 'y' }, { x: 'e', y: 'n' },
]
/** 哪些扩展名走分隔文本：取 GDAL 的 CSV 驱动自己登记的。 */
const isDelimited = (g: Gdal, path: string): boolean => {
  const own = (g as unknown as { drivers?: { vector?: Record<string, { extensions?: string }> } }).drivers?.vector?.CSV?.extensions ?? ''
  return own.split(' ').includes(path.split('.').pop()?.toLowerCase() ?? '')
}
/** gdal3.js 的 open 不分矢量栅格，带 x、y、z 列的 CSV 会被 XYZ 栅格驱动抢走报错；这里直接调官方 GDALOpenEx，只让矢量驱动来认。 */
function openVector(g: Gdal, path: string, options: readonly string[]): Dataset | null {
  const m = g.Module as unknown as Raw
  const texts = options.map((o) => { const n = m.lengthBytesUTF8(o) + 1, p = m._malloc(n); m.stringToUTF8(o, p, n); return p })
  const list = m._malloc((texts.length + 1) * 4)
  ;[...texts, 0].forEach((p, i) => m.setValue(list + i * 4, p, 'i32'))
  try {
    const pointer = m.ccall('GDALOpenEx', 'number', ['string', 'number', 'number', 'number', 'number'], [path, OF_VECTOR, 0, list, 0])
    return pointer ? { pointer, path, type: 'vector' } as unknown as Dataset : null
  } finally { for (const p of texts) m._free(p); m._free(list) }
}
/** 有坐标列就把列名交给 GDAL 成点（两列都是数字才算；原来的列都留着），没有 = 一张没有几何的表。值照原文，不让 GDAL 猜类型。 */
export const tableColumns = new WeakMap<object, { x: string; y: string; degrees: boolean }>()
async function openTable(g: Gdal, path: string, options: readonly string[]): Promise<Dataset | null> {
  if (options.some((o) => /^(X|Y|GEOM)_POSSIBLE_NAMES=/i.test(o))) return openVector(g, path, options)
  const typed = openVector(g, path, [...options, 'AUTODETECT_TYPE=YES', 'AUTODETECT_SIZE_LIMIT=0'])
  if (!typed) return null
  let pair: { x: string; y: string; degrees: boolean } | null = null
  try {
    const fields = ((await g.ogrinfo(typed, ['-so', '-al'])) as { layers?: Array<{ fields?: Array<{ name: string; type: string }> }> }).layers?.[0]?.fields ?? []
    const number = (name: string): string | undefined => fields.find((f) => f.name.toLowerCase() === name && /^(Integer|Integer64|Real)$/.test(f.type))?.name
    for (const n of XY_NAMES) { const x = number(n.x), y = number(n.y); if (x && y) { pair = { x, y, degrees: !!n.degrees }; break } }
  } finally { await g.close(typed) }
  const ds = openVector(g, path, [...options, ...(pair ? [`X_POSSIBLE_NAMES=${pair.x}`, `Y_POSSIBLE_NAMES=${pair.y}`] : [])])
  if (ds && pair) tableColumns.set(ds, pair)
  return ds
}

function cleanDir(g: Gdal, dir: string, paths: string[]): void {
  const fs = g.Module?.FS
  if (!fs) return
  for (const p of paths) { try { fs.unlink(p) } catch { /* 已经没了 */ } }
  const dirs = new Set<string>()
  for (const p of paths) { const parts = p.split('/'); for (let i = parts.length - 1; i > 2; i--) dirs.add(parts.slice(0, i).join('/')) }
  for (const d of [...dirs].sort((x, y) => y.length - x.length)) { try { fs.rmdir(d) } catch { /* 不空或已没 */ } }
  try { fs.rmdir(dir) } catch { /* 已经没了 */ }
}

/** GDAL 自己报的「这个数据集用到了哪些文件」（官方 GDALGetFileList），换回导入时的相对路径。 */
export function fileList(g: Gdal, ds: Dataset): string[] {
  const m = g.Module as unknown as { ccall?: (n: string, r: string, t: string[], a: unknown[]) => number; getValue?: (p: number, t: string) => number; UTF8ToString?: (p: number) => string } | undefined
  const info = memDirs.get(ds)
  if (!m?.ccall || !m.getValue || !m.UTF8ToString || !info) return []
  const list = m.ccall('GDALGetFileList', 'number', ['number'], [ds.pointer])
  const out: string[] = []
  for (let i = 0; list; i++) { const p = m.getValue(list + i * 4, 'i32'); if (!p) break; out.push(m.UTF8ToString(p)) }
  const prefix = `${info.dir}/`
  return out.filter((p) => p.startsWith(prefix)).map((p) => p.slice(prefix.length))
}

/** 关掉数据集并删掉它在内存文件系统里的那份目录。 */
export async function closeDataset(g: Gdal, ds: Dataset): Promise<void> {
  await g.close(ds)
  const info = memDirs.get(ds)
  if (info) cleanDir(g, info.dir, info.paths)
}

/** 读一个输出文件的字节，然后从 GDAL 的内存文件系统删掉（不然每次输出都留在内存里）。 */
async function take(g: Gdal, out: { local: string; real: string }): Promise<Uint8Array> {
  const bytes = await g.getFileBytes(out)
  try { g.Module?.FS?.unlink(out.local) } catch { /* gdal3.js 没开放文件系统时只能留着，见 F1 记录 */ }
  return bytes
}

let outSeq = 0
/** 最近一次累计的耗时（ogr2ogr 输出 / JSON 解析），给 worker-build 记进缓存统计。 */
export const lastTiming = { convert: 0, parse: 0 }
/** ogr2ogr → GeoJSON（原坐标系、保留 FID）。Arrow 快路要开后台线程，单线程的 WebAssembly 起不来 → 关掉（F1 实测）。 */
export async function toGeoJson(g: Gdal, ds: Dataset, args: string[]): Promise<{ features: Array<{ id?: number | string; [k: string]: unknown }> } & Record<string, unknown>> {
  const t0 = performance.now()
  const out = await g.ogr2ogr(ds, ['--config', 'OGR2OGR_USE_ARROW_API', 'NO', '-f', 'GeoJSON', '-preserve_fid', ...args], `o${++outSeq}`)
  const bytes = await take(g, out)
  const t1 = performance.now()
  const v = JSON.parse(new TextDecoder().decode(bytes)) as never
  lastTiming.convert += t1 - t0; lastTiming.parse += performance.now() - t1
  return v
}

interface OgrLayer { name: string; featureCount?: number; geometryFields?: unknown[]; fields?: unknown[]; [k: string]: unknown }

/** 打开这份文件用的是哪个驱动（矢量）；报不出 = 空。 */
export async function driverOf(g: Gdal, ds: Dataset): Promise<string> { try { return ((await g.ogrinfo(ds, ['-so'])) as { driverShortName?: string }).driverShortName ?? '' } catch { return '' } } // 不是矢量文件：没有矢量驱动名
/** 矢量数据集的目录：每个图层 / 表一项，原样结构放 detail。 */
export async function vectorCatalog(g: Gdal, ds: Dataset): Promise<{ driver: string; items: CatalogItem[]; info: Record<string, unknown> }> {
  const info = await g.ogrinfo(ds, ['-so', '-al']) as { driverShortName?: string; layers?: OgrLayer[] } & Record<string, unknown>
  const items = (info.layers ?? []).map((l): CatalogItem => ({
    key: l.name,
    name: l.name,
    kind: l.geometryFields?.length ? 'vector' : 'attributes',
    what: 'thing',
    count: l.featureCount ?? null,
    detail: { ...guessedNaming(((l.fields ?? []) as Array<{ name?: unknown }>).flatMap((f) => (typeof f.name === 'string' ? [f.name] : []))), ...l } as Record<string, unknown>,
  }))
  const { layers: _layers, ...rest } = info
  return { driver: info.driverShortName ?? '', items, info: rest }
}

/** 栅格数据集的目录：一项，gdalinfo 原样结构。 */
export async function rasterCatalog(g: Gdal, ds: Dataset): Promise<{ driver: string; items: CatalogItem[] }> {
  const info = await g.gdalinfo(ds, []) as { driverShortName?: string; files?: string[] } & Record<string, unknown>
  return { driver: info.driverShortName ?? '', items: [{ key: 'raster', name: ds.path.split('/').pop() ?? 'raster', kind: 'raster', what: 'picture', count: null, detail: info }] }
}

/** 按窗口读栅格原值（gdal_translate 输出 ASCII 网格，原值不换算）。 */
export async function readWindow(g: Gdal, ds: Dataset, x: number, y: number, w = 1, h = 1, band = 1): Promise<number[][]> {
  const out = await g.gdal_translate(ds, ['-of', 'AAIGrid', '-b', String(band), '-srcwin', String(x), String(y), String(w), String(h)], `w${++outSeq}`)
  const text = new TextDecoder().decode(await take(g, out))
  const rows = text.trim().split(/\r?\n/).filter((line) => !/^[a-z_]+\s/i.test(line))
  return rows.map((r) => r.trim().split(/\s+/).map(Number))
}

/** 一个栅格的波段说明（GDAL 自己报的：颜色含义、数值类型、无数据值、有没有调色板）。 */
export interface RasterBand { band: number; interp: string; type: string; nodata: number | null; palette: boolean; /** 调色板（每项 红绿蓝透明，0–255；没有 = 空）。 */ colors: number[][] }
export async function rasterBands(g: Gdal, ds: Dataset): Promise<{ size: [number, number]; bands: RasterBand[] }> {
  const info = await g.gdalinfo(ds, []) as { size?: number[]; bands?: Array<{ band?: number; colorInterpretation?: string; type?: string; noDataValue?: unknown; colorTable?: { entries?: number[][] } }> }
  const nd = (v: unknown): number | null => { const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : Number.NaN; return Number.isFinite(n) ? n : null }
  return { size: [info.size?.[0] ?? 0, info.size?.[1] ?? 0], bands: (info.bands ?? []).map((b, i) => ({ band: b.band ?? i + 1, interp: String(b.colorInterpretation ?? ''), type: String(b.type ?? ''), nodata: nd(b.noDataValue), palette: !!b.colorTable, colors: b.colorTable?.entries ?? [] })) }
}

/** 一个窗口里每个波段的数值（缩放到 outW × outH；NaN = 无数据）。原值不换算，上色是画布的事。 */
export interface WindowData { w: number; h: number; bands: Float32Array[] }
export async function readWindowScaled(g: Gdal, ds: Dataset, win: { x: number; y: number; w: number; h: number }, out: { w: number; h: number }, bands: readonly number[], nearest = false): Promise<WindowData> {
  const result: Float32Array[] = []
  for (const b of bands) {
    const o = await g.gdal_translate(ds, ['-of', 'AAIGrid', '-b', String(b), '-srcwin', String(win.x), String(win.y), String(win.w), String(win.h), '-outsize', String(out.w), String(out.h), '-r', nearest ? 'nearest' : 'average'], `t${++outSeq}`)
    const text = new TextDecoder().decode(await take(g, o))
    let nodata: number | null = null
    const arr = new Float32Array(out.w * out.h).fill(Number.NaN)
    let row = 0
    for (const line of text.split(/\r?\n/)) {
      const t = line.trim()
      if (!t) continue
      const head = /^([a-z_]+)\s+(\S+)$/i.exec(t)
      if (head) { if (/^nodata_value$/i.test(head[1]!)) nodata = Number(head[2]); continue }
      if (row >= out.h) break
      const cells = t.split(/\s+/)
      for (let c = 0; c < out.w && c < cells.length; c++) { const v = Number(cells[c]); arr[row * out.w + c] = nodata !== null && v === nodata ? Number.NaN : v }
      row++
    }
    result.push(arr)
  }
  return { w: out.w, h: out.h, bands: result }
}

export type { Gdal, Dataset }

/**
 * 原生几何（P8-F F2）：GeoJSON 缓存的坐标是文本，双精度最后一位可能变（实测 Toril 海岸线）；要精确原值时从原件直接取。
 *   GeoPackage Binary 的头按 loaders.gl 读，WKB 按 wkx 读（坐标按 Float64 原值、几何类型和嵌套原样）。
 *   GeoPackage：用 GDAL 对原件执行 SQL 取该要素几何列的原始字节（GeoPackage Binary）。表名、几何列、编号列都从 GDAL 自己报的结构里取，不写死；只按需取一个对象，不把全部几何复制成文本。
 *   其他驱动这次不提供（如实返回不支持）。
 */
export async function nativeGeometry(g: Gdal, ds: Dataset, driver: string, layer: { name: string; fidColumnName?: string; geometryFields?: Array<{ name: string }> }, id: string): Promise<{ encoding: string; bytes: Uint8Array; geometry: unknown } | { unsupported: string }> {
  if (driver !== 'GPKG') return { unsupported: `${driver} 驱动的原生几何读取这次没有接（GeoJSON 缓存可用）` }
  const geom = layer.geometryFields?.[0]?.name
  const fidCol = layer.fidColumnName
  if (!geom || !fidCol) return { unsupported: '这张表没有几何列或编号列' }
  if (!/^-?\d+$/.test(id) || !Number.isSafeInteger(Number(id))) return { unsupported: `编号「${id}」不是 GeoPackage 的整数编号` }
  const q = (s: string): string => `"${s.replace(/"/g, '""')}"`
  const fc = await toGeoJson(g, ds, ['-nlt', 'NONE', '-sql', `SELECT hex(${q(geom)}) AS rawgeom FROM ${q(layer.name)} WHERE ${q(fidCol)} = ${Number(id)}`])
  const hex = fc.features[0]?.properties as { rawgeom?: string } | undefined
  if (!hex?.rawgeom) return { unsupported: `没找到编号 ${id} 的几何` }
  const bytes = new Uint8Array(hex.rawgeom.length / 2)
  for (let i = 0; i < bytes.length; i++) bytes[i] = Number.parseInt(hex.rawgeom.slice(i * 2, i * 2 + 2), 16)
  // 头部（魔数、版本、标志、坐标系编号、外包框）按 loaders.gl 的 GeoPackage Binary 读法；
  // 后面的 WKB 交 wkx（成熟的 WKB / WKT 读写库，MIT）：loaders.gl 的 convertWKBToGeometry 会把多面（MultiPolygon）读成
  // 一个带全部环的单面，结构变了（F2 实测 Toril 海岸线），所以不用它读 WKB。wkx 按 Node Buffer 读字节，后台线程里先装上 buffer 包。
  const { parseGeometryBitFlags } = await import('../../vendor/loaders-geopackage/geometry')
  const flags = parseGeometryBitFlags(bytes[3]!)
  if (flags.emptyGeometry) return { encoding: 'GeoPackage Binary', bytes, geometry: null }
  const { Buffer } = await import('buffer')
  const g0 = globalThis as { Buffer?: unknown }
  g0.Buffer ??= Buffer
  const wkx = (await import('wkx')).default
  const geometry = wkx.Geometry.parse(Buffer.from(bytes.subarray(8 + flags.envelopeLength)) as never).toGeoJSON()
  return { encoding: 'GeoPackage Binary', bytes, geometry }
}
