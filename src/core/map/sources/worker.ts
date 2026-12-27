// 地图原件读取后台线程（P8-F F1）：入库、认领、读取建缓存、按窗口读栅格都在这里，界面线程只收结果。
//   构建时单独打包成 dist/map-reader-worker.js（vite.config.ts），GDAL 的 wasm / data 在 dist/gdal/。
import { TrpgDatabase } from '../../db'
import { MapCacheDatabase, cacheDbName } from './cache-db'
import { closeDataset, gdalInits, lastTiming, nativeGeometry, openDataset, rasterBands, readWindow, readWindowScaled, startGdal, type Dataset, type Gdal, type RasterBand, type WindowData } from './readers/gdal'
import { cacheKey } from './registry'
import type { Affine } from './align-check'
import { checkPlaced, loadCv, matchLines, type Drawn, type Lines } from './align-match'
import { sameTiles, type TileSet } from './tiles-same'
import type { TileService } from './builders/tiles'
import { tileUrl } from '../content/tiles'
import { openMbtiles } from './mbtiles-read'
import { claim } from './worker-claim'
import { buildSource, Cancelled, type BuildCtx } from './worker-build'
import { fileReads, ingestFiles, loadFile, oneAtATime, remoteFile, type OriginalBytes } from './worker-files'
import type { OriginalFile, SourceRecord } from './types'
import { runDetection } from '../grid-detect/detectionJob'
import type { GridPicture } from '../grid-detect/client'

/** 一份瓦片来源和它的缩放级、范围（目录里读出来的）。 */
export interface TileRefSet { source: SourceRecord; min: number; max: number; bounds: [number, number, number, number]; /** 瓦片目录的写法（散瓦片）；瓦片包没有。 */ dir?: { root: string; scheme: string }; /** 链接底图：按地址取。 */ service?: TileService }

export type ReaderRequest =
  | { op: 'ingest'; dbName: string; files: Array<{ path: string; file: Blob | ArrayBuffer }>; pending?: boolean }
  | { op: 'claim'; dbName: string; files: OriginalFile[] }
  | { op: 'build'; dbName: string; files: OriginalFile[]; sources: SourceRecord[]; source: string; hints?: Record<string, Record<string, unknown>> }
  | { op: 'raster'; dbName: string; files: OriginalFile[]; source: SourceRecord; x: number; y: number; w?: number; h?: number; band?: number }
  | { op: 'rasterInfo'; dbName: string; files: OriginalFile[]; source: SourceRecord }
  | { op: 'rasterTile'; dbName: string; files: OriginalFile[]; source: SourceRecord; win: { x: number; y: number; w: number; h: number }; out: { w: number; h: number }; bands: number[]; nearest?: boolean }
  | { op: 'native'; dbName: string; files: OriginalFile[]; source: SourceRecord; item: string; objectId: string }
  | { op: 'pmtilesPage'; dbName: string; files: OriginalFile[]; source: SourceRecord; offset: number; limit: number }
  | { op: 'pmtilesTile'; dbName: string; files: OriginalFile[]; source: SourceRecord; z: number; x: number; y: number }
  | { op: 'sameTiles'; dbName: string; files: OriginalFile[]; pair: [TileRefSet, TileRefSet] }
  /** 找底图上印的格线（自动对齐）；画面在页面里缩好、转好灰度送来。 */
  | { op: 'gridDetect'; picture: GridPicture }
  | { op: 'align'; a: Drawn[]; b: Lines; n: number; direct?: Affine }
  | { op: 'cancel'; job: number }
  | { op: 'stats' }

const gdalDir = new URL('gdal/', self.location.href)
const pdfWorker = new URL('pdf.worker.min.mjs', self.location.href)
const sqlWasm = new URL('sql/sql-wasm-browser.wasm', self.location.href)
const dbs = new Map<string, { db: TrpgDatabase; cache: MapCacheDatabase }>()
const open = (name: string): { db: TrpgDatabase; cache: MapCacheDatabase } => {
  let d = dbs.get(name)
  if (!d) { d = { db: new TrpgDatabase(name), cache: new MapCacheDatabase(cacheDbName(name)) }; dbs.set(name, d) }
  return d
}
const cancelled = new Set<number>()
/** 栅格底图按块取数时同一个文件反复开：留最近一个数据集在内存里（换了文件 / 关线程时关掉）。 */
let rasterOpen: { key: string; g: Gdal; ds: Dataset } | null = null
async function rasterDataset(req: { dbName: string; files: OriginalFile[]; source: SourceRecord }): Promise<{ g: Gdal; ds: Dataset }> {
  const f = req.files.find((x) => x.path === req.source.entry)
  if (!f) throw new Error('原件表里没有这个栅格')
  const oo = Array.isArray(req.source.open.openOptions) ? (req.source.open.openOptions as string[]) : []
  const key = `${req.dbName}|${f.hash}|${req.source.deps.join(',')}|${oo.join(',')}` // 同一个文件里不同的栅格表（TABLE=…）是不同的数据集，缓存身份带上打开选项
  if (rasterOpen?.key === key) return rasterOpen
  const g = await startGdal(gdalDir)
  if (rasterOpen) { const old = rasterOpen; rasterOpen = null; await closeDataset(old.g, old.ds).catch(() => undefined) }
  const db = open(req.dbName).db
  const entry = { path: f.path, file: await loadFile(db, f) }
  const siblings = await Promise.all(req.source.deps.map(async (p) => ({ path: p, file: await loadFile(db, req.files.find((x) => x.path === p)!) })))
  let ds = await openDataset(g, entry, siblings, oo)
  if (!ds) throw new Error('GDAL 打不开这个栅格')
  // 一个文件里有好几张栅格表（GeoPackage）：直接打开得到的是只列子数据集的空壳（没有尺寸），画第一张表要用 TABLE=表名 打开（GDAL GPKG 驱动的打开选项）
  const info = await g.gdalinfo(ds, []) as { size?: number[]; bands?: unknown[]; driverShortName?: string; metadata?: Record<string, Record<string, string>> }
  const first = info.metadata?.SUBDATASETS?.SUBDATASET_1_NAME
  if (!(info.bands?.length) && info.driverShortName === 'GPKG' && first) {
    await closeDataset(g, ds)
    ds = await openDataset(g, entry, siblings, [...oo, `TABLE=${first.slice(first.lastIndexOf(':') + 1)}`])
    if (!ds) throw new Error('GDAL 打不开这个栅格的第一张表')
  }
  rasterOpen = { key, g, ds }
  return rasterOpen
}
let builds = 0

async function handle(id: number, req: ReaderRequest): Promise<unknown> {
  switch (req.op) {
    case 'ingest': return ingestFiles(open(req.dbName).db, req.files, Date.now(), req.pending)
    case 'claim': return claim(open(req.dbName).db, req.files, gdalDir, sqlWasm)
    case 'build': {
      const { db, cache } = open(req.dbName)
      const src = req.sources.find((s) => s.id === req.source)
      if (!src) throw new Error('来源记录里没有这一条')
      const ctx: BuildCtx = {
        db, cache, files: req.files, gdalDir, pdfWorker, sqlWasm, sources: req.sources, hints: req.hints, timing: {},
        cancelled: () => cancelled.has(id),
        progress: (stage, done, total) => self.postMessage({ id, progress: { stage, done, total } }),
        buildDep: (dep) => buildSource(ctx, dep),
      }
      builds++
      const t = performance.now()
      lastTiming.convert = 0; lastTiming.parse = 0
      const key = await buildSource(ctx, src)
      return { key, ms: Math.round(performance.now() - t), timing: { ...ctx.timing, convert: Math.round(lastTiming.convert), parse: Math.round(lastTiming.parse) } }
    }
    case 'raster': { const { g, ds } = await rasterDataset(req); return readWindow(g, ds, req.x, req.y, req.w, req.h, req.band) } // 和取块、波段同一个打开方式（含多栅格表的 TABLE=）
    case 'rasterInfo': { const { g, ds } = await rasterDataset(req); return rasterBands(g, ds) satisfies Promise<{ size: [number, number]; bands: RasterBand[] }> }
    case 'rasterTile': { const { g, ds } = await rasterDataset(req); return readWindowScaled(g, ds, req.win, req.out, req.bands, req.nearest) satisfies Promise<WindowData> }
    case 'native': {
      // 按需从原件取一个对象的原生几何（结构从已建好的缓存目录取：表名、几何列、编号列都是 GDAL 报的）
      const { db, cache } = open(req.dbName)
      const b = await cache.ready(await cacheKey(req.source, req.files))
      const it = b?.catalog?.items.find((x) => x.key === req.item)
      if (!b?.catalog || !it) throw new Error('缓存里没有这一项，要先建缓存')
      const g = await startGdal(gdalDir)
      const load = async (p: string): Promise<{ path: string; file: OriginalBytes }> => ({ path: p, file: await loadFile(db, req.files.find((x) => x.path === p)!) })
      const ds = await openDataset(g, await load(req.source.entry), await Promise.all(req.source.deps.map(load)))
      if (!ds) throw new Error('GDAL 打不开原件')
      try { return await nativeGeometry(g, ds, String((b.catalog.root as { driver?: string })?.driver ?? ''), it.detail as never, req.objectId) } finally { await closeDataset(g, ds) }
    }
    case 'pmtilesPage':
    case 'pmtilesTile': {
      // PMTiles 要查瓦片时才读目录（建缓存不再展开）：原件字节整份在内存，目录和瓦片按范围取片
      const { db } = open(req.dbName)
      const f = req.files.find((x) => x.path === req.source.entry)
      if (!f) throw new Error('原件表里没有这个瓦片包')
      const { openPmtiles, pageTiles, tileBytes } = await import('./pmtiles-read')
      const h = await openPmtiles(new Uint8Array(await (await loadFile(db, f)).arrayBuffer()), req.source.entry)
      return req.op === 'pmtilesPage' ? pageTiles(h, req.offset, req.limit) : tileBytes(h, req.z, req.x, req.y)
    }
    case 'sameTiles': {
      const { db } = open(req.dbName)
      const byPath = new Map(req.files.map((f) => [f.path, f])), closing: Array<() => void> = []
      const set = async (t: TileRefSet): Promise<TileSet> => {
        const base = { min: t.min, max: t.max, bounds: t.bounds }
        if (t.dir) {
          const names = new Map(t.source.deps.map((p) => [p.replace(/\.[^./]+$/, ''), p]))
          return { ...base, get: async (z, x, y) => { const p = names.get([...(t.dir!.root ? [t.dir!.root] : []), z, x, t.dir!.scheme === 'tms' ? 2 ** z - 1 - y : y].join('/')); return p ? (await loadFile(db, byPath.get(p)!)).blob() : null } }
        }
        if (t.service) {
          const sv = t.service, grab = async (u: string): Promise<Blob | null> => { const r = await fetch(u, { credentials: 'omit' }); return r.ok ? r.blob() : null }
          return { ...base, get: async (z, x, y) => { const u = tileUrl(sv, { z, x, y }); try { return await grab(u.replace(/^http:/i, 'https:')) } catch { try { return u.startsWith('http:') ? await grab(u) : null } catch { return null } } } } // 取不到 = 这一块没法比
        }
        if (t.source.reader === 'mbtiles') {
          const m = await openMbtiles(new Uint8Array(await (await loadFile(db, byPath.get(t.source.entry)!)).arrayBuffer()), sqlWasm)
          closing.push(() => m.close())
          return { ...base, get: async (z, x, y) => { const b = m.get(z, x, y); return b ? new Blob([b as BlobPart]) : null } }
        }
        const { openPmtiles, tileBytes } = await import('./pmtiles-read')
        const h = await openPmtiles(new Uint8Array(await (await loadFile(db, byPath.get(t.source.entry)!)).arrayBuffer()), t.source.entry)
        return { ...base, get: async (z, x, y) => { const b = await tileBytes(h, z, x, y); return b ? new Blob([b.bytes as BlobPart]) : null } }
      }
      try { return await sameTiles(await set(req.pair[0]), await set(req.pair[1])) } finally { closing.forEach((f) => f()) }
    }
    case 'gridDetect': return runDetection({ gray: req.picture, ink: false }, () => undefined).result
    case 'align': { const cv = await loadCv(new URL('opencv/opencv.js', self.location.href)); return req.direct ? checkPlaced(cv, req.a, req.b, req.n, req.direct) : matchLines(cv, req.a, req.b, req.n) }
    case 'cancel': cancelled.add(req.job); return true
    case 'stats': return { gdalInits: gdalInits(), builds, fileReads: { ...fileReads } }
  }
}

// 存在宿主的文件：向界面线程按哈希要，排队一次一份
const needs = new Map<number, { ok: (b: Uint8Array) => void; fail: (e: Error) => void }>()
let needSeq = 0
remoteFile.read = oneAtATime((hash) => new Promise<Uint8Array>((ok, fail) => { const n = ++needSeq; needs.set(n, { ok, fail }); self.postMessage({ need: hash, n }) }))

self.onmessage = (e: MessageEvent<({ id: number } & ReaderRequest) | { have: number; bytes?: Uint8Array; err?: string }>) => {
  if ('have' in e.data) {
    const waiter = needs.get(e.data.have)
    needs.delete(e.data.have)
    if (e.data.bytes) waiter?.ok(e.data.bytes)
    else waiter?.fail(new Error(e.data.err ?? '没取到'))
    return
  }
  const { id, ...req } = e.data
  handle(id, req as ReaderRequest).then(
    (ok) => self.postMessage({ id, ok }),
    (error: unknown) => self.postMessage({ id, err: error instanceof Error ? error.message : String(error), cancelled: error instanceof Cancelled }),
  ).finally(() => cancelled.delete(id))
}
self.postMessage({ ready: true })
