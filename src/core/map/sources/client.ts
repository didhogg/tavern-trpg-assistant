// 界面线程这边的读取入口（P8-F F1）：起后台线程、发请求、收进度、取消；读缓存（access）不经过后台线程。
import type { ReaderRequest, TileRefSet } from './worker'
import type { ClaimResult } from './worker-claim'
import type { OriginalFile, SourceRecord } from './types'
import type { RasterBand, WindowData } from './readers/gdal'
import { ingestFiles, type UnreadFile } from './worker-files'
import { fileStoreOf, HOST_FILE_MIN } from '../../files/file-store'
import type { TrpgDatabase } from '../../db'
import type { Affine } from './align-check'
import type { Drawn, LineMatch, Lines } from './align-match'
import type { TilesSame } from './tiles-same'

type Progress = (p: { stage: string; done: number; total: number }) => void

export interface ReaderClient {
  /** added = 这一批新存进资产库的哈希（原来就有的不在里面）；unreadable = 读不到字节的文件（访问失败）。 */
  ingest(files: Array<{ path: string; file: Blob | ArrayBuffer }>, pending?: boolean): Promise<{ files: OriginalFile[]; added: string[]; unreadable: UnreadFile[] }>
  claim(files: OriginalFile[]): Promise<ClaimResult>
  /** 建缓存；返回 job 编号用来取消。 */
  build(files: OriginalFile[], sources: SourceRecord[], source: string, onProgress?: Progress, hints?: Record<string, Record<string, unknown>>): { job: number; done: Promise<{ key: string; ms: number }> }
  cancel(job: number): void
  raster(files: OriginalFile[], source: SourceRecord, x: number, y: number, w?: number, h?: number, band?: number): Promise<number[][]>
  /** 栅格底图：尺寸和每个波段的说明（GDAL 自己报的）。 */
  rasterInfo(files: OriginalFile[], source: SourceRecord): Promise<{ size: [number, number]; bands: RasterBand[] }>
  /** 栅格底图的一块：原图上的窗口缩放到 out 大小，每个波段一份数值（NaN = 无数据）。 */
  rasterTile(files: OriginalFile[], source: SourceRecord, win: { x: number; y: number; w: number; h: number }, out: { w: number; h: number }, bands: number[], nearest?: boolean): Promise<WindowData>
  /** 按需从原件取一个对象的原生几何（坐标原值；GeoJSON 缓存的坐标可能丢最后一位）。 */
  pmtilesPage(files: OriginalFile[], source: SourceRecord, offset: number, limit: number): Promise<Array<{ id: string; tileId: number; offset: number; length: number }>>
  pmtilesTile(files: OriginalFile[], source: SourceRecord, z: number, x: number, y: number): Promise<{ bytes: Uint8Array; tileType: number } | null>
  native(files: OriginalFile[], source: SourceRecord, item: string, id: string): Promise<{ encoding: string; bytes: Uint8Array; geometry: unknown } | { unsupported: string }>
  /** 两份瓦片是不是同一张图（比内容）；缩放级接不上 = null。 */
  sameTiles(files: OriginalFile[], pair: [TileRefSet, TileRefSet]): Promise<TilesSame | null>
  /** 两张线稿对位置（OpenCV）；a = 同一份数据的几种朝向。配对太少 = null。 */
  align(a: Drawn[], b: Lines, n: number, direct?: Affine): Promise<LineMatch | null>
  stats(): Promise<{ gdalInits: number; builds: number; fileReads: { count: number; bytes: number } }>
  /** 关掉后台线程（释放 GDAL 和它的内存）。 */
  close(): void
}

export class ReaderError extends Error { constructor(message: string, readonly cancelled: boolean) { super(message) } }

/** local = 界面线程这边的用户库：有宿主存储时，要进宿主的文件在这里存、后台要读时在这里取。 */
export function readerClient(workerUrl: URL, dbName: string, local?: TrpgDatabase): ReaderClient {
  let worker: Worker | null = null
  let ready: Promise<Worker> | null = null
  let seq = 0
  const waiting = new Map<number, { ok: (v: unknown) => void; fail: (e: Error) => void; progress?: Progress }>()

  const start = (): Promise<Worker> => {
    ready ??= new Promise((resolve, reject) => {
      const w = new Worker(workerUrl, { type: 'module' })
      const timer = setTimeout(() => reject(new Error('地图读取后台线程 30 秒没有起来')), 30_000)
      w.onerror = (e) => { clearTimeout(timer); reject(new Error(`地图读取后台线程出错：${e.message}`)) }
      w.onmessage = (e: MessageEvent<{ ready?: boolean; id?: number; ok?: unknown; err?: string; cancelled?: boolean; progress?: { stage: string; done: number; total: number }; need?: string; n?: number }>) => {
        const m = e.data
        if (m.need !== undefined) {
          void (local ? fileStoreOf(local).get(m.need) : Promise.resolve(undefined)).then(
            (got) => { if (got) w.postMessage({ have: m.n, bytes: got.bytes }, [got.bytes.buffer as ArrayBuffer]); else w.postMessage({ have: m.n, err: '资产库里没有这一份' }) },
            (error: unknown) => w.postMessage({ have: m.n, err: error instanceof Error ? error.message : String(error) }),
          )
          return
        }
        if (m.ready) { clearTimeout(timer); worker = w; resolve(w); return }
        const p = m.id === undefined ? undefined : waiting.get(m.id)
        if (!p) return
        if (m.progress) { p.progress?.(m.progress); return }
        waiting.delete(m.id!)
        if (m.err !== undefined) p.fail(new ReaderError(m.err, !!m.cancelled)); else p.ok(m.ok)
      }
    })
    return ready
  }
  const send = <T>(req: ReaderRequest, progress?: Progress, id = ++seq): Promise<T> => start().then((w) => new Promise<T>((ok, fail) => {
    waiting.set(id, { ok: ok as (v: unknown) => void, fail, progress })
    w.postMessage({ id, ...req })
  }))

  return {
    async ingest(files, pending = false) {
      type Got = Awaited<ReturnType<ReaderClient['ingest']>>
      const big = (x: { file: Blob | ArrayBuffer }): boolean => (x.file instanceof ArrayBuffer ? x.file.byteLength : x.file.size) >= HOST_FILE_MIN
      if (!local || !files.some(big) || !await fileStoreOf(local).hostStore()) return send<Got>({ op: 'ingest', dbName, files, pending })
      // 要进宿主的在界面线程逐份存，其余照旧后台存，结果按原次序合成一份
      const small = files.filter((x) => !big(x))
      const theirs: Got = small.length ? await send<Got>({ op: 'ingest', dbName, files: small, pending }) : { files: [], added: [], unreadable: [] }
      const mine = await ingestFiles(local, files.filter(big), Date.now(), pending)
      const at = new Map(files.map((x, i) => [x.path, i]))
      const order = <T extends { path: string }>(rows: T[]): T[] => rows.sort((a, b) => at.get(a.path)! - at.get(b.path)!)
      return { files: order([...theirs.files, ...mine.files]), added: [...new Set([...theirs.added, ...mine.added])], unreadable: order([...theirs.unreadable, ...mine.unreadable]) }
    },
    claim: (files) => send({ op: 'claim', dbName, files }),
    build(files, sources, source, onProgress, hints) {
      const job = ++seq
      return { job, done: send({ op: 'build', dbName, files, sources, source, hints }, onProgress, job) }
    },
    cancel: (job) => { void send({ op: 'cancel', job }) },
    raster: (files, source, x, y, w, h, band) => send({ op: 'raster', dbName, files, source, x, y, w, h, band }),
    rasterInfo: (files, source) => send({ op: 'rasterInfo', dbName, files, source }),
    rasterTile: (files, source, win, out, bands, nearest) => send({ op: 'rasterTile', dbName, files, source, win, out, bands, ...(nearest ? { nearest } : {}) }),
    pmtilesPage: (files, source, offset, limit) => send({ op: 'pmtilesPage', dbName, files, source, offset, limit }),
    pmtilesTile: (files, source, z, x, y) => send({ op: 'pmtilesTile', dbName, files, source, z, x, y }),
    native: (files, source, item, id) => send({ op: 'native', dbName, files, source, item, objectId: id }),
    sameTiles: (files, pair) => send({ op: 'sameTiles', dbName, files, pair }),
    align: (a, b, n, direct) => send({ op: 'align', a, b, n, ...(direct ? { direct } : {}) }),
    stats: () => send({ op: 'stats' }),
    close() {
      worker?.terminate()
      worker = null
      ready = null
      for (const p of waiting.values()) p.fail(new ReaderError('后台线程已关闭', false))
      waiting.clear()
    },
  }
}

/** 视频的尺寸 / 时长：只有界面线程有视频元素，读元数据（不播放），结果随建缓存请求交给后台（ctx.hints）。 */
export function probeVideo(file: Blob): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.muted = true
    v.preload = 'metadata'
    const done = (r: Record<string, unknown>): void => { URL.revokeObjectURL(url); v.removeAttribute('src'); v.load(); resolve(r) }
    v.onloadedmetadata = () => done({ width: v.videoWidth, height: v.videoHeight, duration: v.duration })
    v.onerror = () => done({ error: v.error?.message || `浏览器放不了这个视频（错误码 ${v.error?.code ?? '?'}）` })
    v.src = url
  })
}
