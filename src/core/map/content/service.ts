// 地图内容服务（P8-F F3，界面线程）：统一访问的读取一侧。
//   读取后台线程整个插件只起一个（第一次真要读时才起，关窗重开不重复初始化 GDAL）；读取缓存按来源内容算键，存在用户库旁边的缓存库，
//   各战役同一份原件 + 同一读法 = 同一份缓存（只共用读取结果，不共用任何修改：修改在各战役自己的来源记录里）。
//   按需：只读用到的来源（打开哪张图读哪张图上的）；读出来的对象冻结、不进响应式；最近用过的留在内存里，多了按先进先出丢。
//   缓存没有 / 失效 → 从原件重建（同一个来源同时只建一次）；原件缺了 → 如实报，不拿别的东西冒充。
import type { TrpgDatabase } from '../../db'
import { markRaw } from 'vue'
import { readerClient, type ReaderClient } from '../sources/client'
import { SourceAccess } from '../sources/access'
import { batchOf, type SourceDoc } from '../sources/records'
import type { CatalogItem, SourceObject, What } from '../sources/types'
import { declaredGeometry, type LoadedSource } from './views'
import { baseItemOf } from './bases'
import { drawerOf } from './drawing'
import { fetchBytes, type NetOptions } from './net'
import { shownUrl } from '../sources/records'
import { tileKey, tilesIn, tileUrl, type LngLatBox, type TileId } from './tiles'
import { sniffImageMime } from '../../files/images'
import type { TileService } from '../sources/builders/tiles'

/** 一块瓦片的结果：已缓存 / 刚取到（已存进读取缓存）/ 缺（离线没缓存、取不到），缺的写原因。 */
export interface TileResult { id: string; tile: TileId; state: 'cached' | 'fetched' | 'missing'; bytes?: Blob; reason?: string; url: string }
export interface TilesRead { service: TileService; attribution: string | null; tiles: TileResult[]; problems: string[] }
/** 链接底图取到的结果：cached = 读取缓存里就有（不联网）；fetched = 刚联网取到并存进缓存；missing = 没有（离线没缓存、地址失效、不是图片），写原因、可重试。 */
export type LinkedImage = { state: 'cached' | 'fetched'; blob: Blob; url: string; from: string } | { state: 'missing'; url: string; reasons: string[] }
/** 链接底图在读取缓存里的位置（缓存库 objects 表，可整个删掉；不进存档、不进导出包）。 */
const LINKED = { key: 'linked-images', item: 'image' }

const PAGE = 5000
/** 报不出有没有几何的子层，状态只看这么多个对象。 */
const PEEK = 50
/** 内存里最多留几条来源的读取结果（超出按最早读的丢；缓存库里还在，下次直接读缓存，不重新解析）。 */
const KEEP = 48

/** 读取缓存不在 / 失效：要从原件重新读取（普通打开不偷偷重建，等用户点）。 */
export class NeedsBuild extends Error {}

/** 打开 / 建缓存的选项：build = 缓存不在就从原件建（只有导入和用户点「重新读取」给）；onProgress = 建的时候的真实进度。 */
export interface BuildOpts { signal?: AbortSignal; build?: boolean; hints?: Record<string, unknown>; onProgress?: (p: { stage: string; done: number; total: number }) => void }

export interface ItemState {
  key: string
  name: string
  kind: string
  what: What
  count: number | null
  /** 已读取：读取器读出了这一项（目录里有）。 */
  read: boolean
  /** 可显示：现在的基础画法画得了（有几何的数据子层）。底图、3D、表格等暂不显示的如实写原因。 */
  display: { ok: true } | { ok: false; reason: string }
  problems: string[]
}
export interface SourceState {
  id: string
  name: string
  reader: string
  /** 已保存：原件全部在资产库里（缺的列出来）。 */
  saved: { ok: boolean; missing: string[] }
  /** 读取：成功 / 失败原因。 */
  read: { ok: true } | { ok: false; reason: string }
  items: ItemState[]
  problems: string[]
}

export class MapContentService {
  private client: ReaderClient | null = null
  private access: SourceAccess | null = null
  private loaded = new Map<string, Promise<LoadedSource>>()
  private linking = new Map<string, Promise<LinkedImage>>()
  /** 起过几次后台线程（验收：关窗重开不重复起）。 */
  workerStarts = 0

  constructor(private readonly opts: { dbName: string; worker: URL; hasAsset: (hash: string) => Promise<boolean>; db?: TrpgDatabase }) {}

  /** 插件目录里随包带的文件（和后台线程放在一起，例如 sql.js 的 wasm）。 */
  fileUrl(path: string): URL { return new URL(path, this.opts.worker) }
  reader(): ReaderClient {
    if (!this.client) { this.workerStarts++; this.client = readerClient(this.opts.worker, this.opts.dbName, this.opts.db) }
    return this.client
  }
  private acc(): SourceAccess { return (this.access ??= new SourceAccess(this.opts.dbName)) }

  /**
   * 一条来源的读取目录（只有目录，不读对象）。缓存不在 / 失效：
   *   普通打开地图（build 不给）= 不偷偷重建，抛 NeedsBuild（界面写「读取缓存不在了，要从原件重新读取」，用户点了才建）；
   *   主动导入 / 用户点「重新读取」（build: true）= 从原件建（同批的来源一起交给读取器，工程能找到它引用的文件）。
   */
  open(s: SourceDoc, all: readonly SourceDoc[], opts: BuildOpts = {}): Promise<LoadedSource> {
    if (s.reader === 'none') return Promise.reject(new Error('没有能读这个格式的读取器（原始文件已保存）'))
    const memo = `${s.id}|${s.reader}|${s.entry}|${JSON.stringify(s.open)}|${s.files.map((f) => f.hash).join(',')}`
    const hit = this.loaded.get(memo)
    if (hit) return hit
    const p = this.read(s, all, opts)
    p.catch(() => this.loaded.delete(memo))
    this.loaded.set(memo, p)
    if (this.loaded.size > KEEP) this.loaded.delete(this.loaded.keys().next().value!)
    return p
  }

  private async read(s: SourceDoc, all: readonly SourceDoc[], opts: BuildOpts): Promise<LoadedSource> {
    const { files, sources } = batchOf(all, s.batch)
    let cat = await this.acc().catalog(s, files)
    if (!cat.ok) {
      if (!opts.build) throw new NeedsBuild(cat.message)
      // 真实进度：后台线程每写一批对象报一次（阶段 = 子层名，done / total = 这一层的对象数）；建的过程中可以取消（signal）
      const job = this.reader().build(files, sources, s.id, opts.onProgress, opts.hints ? { [s.id]: opts.hints } : undefined)
      const cancel = () => this.reader().cancel(job.job)
      if (opts.signal?.aborted) cancel()
      opts.signal?.addEventListener('abort', cancel, { once: true })
      try { await job.done } finally { opts.signal?.removeEventListener('abort', cancel) }
      cat = await this.acc().catalog(s, files)
      if (!cat.ok) throw new Error(cat.message)
    }
    const { key, catalog } = cat.value
    return markRaw({ key, items: catalog.items, objects: new Map(), root: catalog.root, problems: catalog.problems }) as LoadedSource
  }

  /** 一个子层的全部对象（只在要画它 / 拿它算位置链时读；冻结、不进响应式）。交回带上这一层的新读取结果。 */
  async withItem(l: LoadedSource, item: string): Promise<LoadedSource> {
    if (l.objects.has(item)) return l
    const it = l.items.find((x) => x.key === item)
    if (!it) throw new Error(`读取目录里没有「${item}」`)
    const rows: SourceObject[] = []
    for (let off = 0; ; off += PAGE) {
      const page = await this.acc().objects(l.key, it, off, PAGE)
      rows.push(...page)
      if (page.length < PAGE) break
    }
    const objects = new Map(l.objects).set(item, Object.freeze(rows.map((r) => Object.freeze(r))))
    return markRaw({ ...l, objects }) as LoadedSource
  }
  /** 按编号取几个对象放进 pins（被修改 / 挂了笔记 / 被位置指着的；整层没读也能找到）。整层已读的不用取。交回带上它们的新读取结果。 */
  async withObjects(l: LoadedSource, item: string, ids: readonly string[]): Promise<LoadedSource> {
    if (l.objects.has(item)) return l
    const have = new Set((l.pins?.get(item) ?? []).map((o) => o.id))
    const want = ids.filter((id) => !have.has(id))
    if (!want.length) return l
    const got: SourceObject[] = []
    const it = l.items.find((x) => x.key === item)
    // 同一层一次要取多个且整层不超过一页：整页读一次内存过滤，避免几十几百次串行 Worker/IndexedDB 往返
    if (it && want.length >= 6 && typeof it.count === 'number' && it.count <= PAGE) {
      const wantSet = new Set(want)
      const page = await this.acc().objects(l.key, it, 0, PAGE)
      for (const o of page) if (wantSet.has(o.id)) got.push(Object.freeze(o))
    } else {
      for (const id of want) { const o = await this.get(l, item, id); if (o) got.push(Object.freeze(o)) }
    }
    if (!got.length) return l
    const pins = new Map(l.pins ?? []).set(item, Object.freeze([...(l.pins?.get(item) ?? []), ...got]))
    return markRaw({ ...l, pins }) as LoadedSource
  }
  /**
   * 在一个子层里按条件找对象（搜索用）：按页扫缓存，不把整层留在内存里；最多交回 limit 个。
   * 已整层读出的直接在内存里找（同一份结果）。
   */
  async find(l: LoadedSource, item: string, match: (o: SourceObject) => boolean, limit: number): Promise<SourceObject[]> {
    const mem = l.objects.get(item)
    if (mem) return mem.filter(match).slice(0, limit)
    const out: SourceObject[] = []
    for (let off = 0; out.length < limit; off += PAGE) {
      const page = await this.page(l, item, off, PAGE)
      for (const o of page) if (match(o)) { out.push(o); if (out.length >= limit) break }
      if (page.length < PAGE) break
    }
    return out
  }

  /** 一个子层的一页对象（列表、属性预览用：按页读，不读整层）。 */
  async page(l: LoadedSource, item: string, offset: number, limit: number): Promise<SourceObject[]> {
    const it = l.items.find((x) => x.key === item)
    if (!it) throw new Error(`读取目录里没有「${item}」`)
    return (await this.acc().objects(l.key, it, offset, limit)).map((r) => Object.freeze(r))
  }
  /** 按原编号取一个对象。 */
  async get(l: LoadedSource, item: string, id: string): Promise<SourceObject | null> {
    const it = l.items.find((x) => x.key === item)
    return it ? this.acc().get(l.key, it, id) : null
  }

  /**
   * 四种状态逐项写清：已保存 / 已读取 / 可显示 / 问题（缺依赖、读法限制、暂不显示的原因）。读不出就如实写，不算成功。
   * 不读整份数据：几何看读取器报的结构，报不出的只看第一页对象。
   */
  async state(s: SourceDoc, all: readonly SourceDoc[], opts: BuildOpts = {}): Promise<SourceState> {
    const missing: string[] = []
    for (const f of s.files) if (!(await this.opts.hasAsset(f.hash))) missing.push(f.path)
    const base = { id: s.id, name: s.name, reader: s.reader, saved: { ok: !missing.length, missing } }
    if (missing.length) return { ...base, read: { ok: false, reason: `原始文件缺 ${missing.length} 个，读不了` }, items: [], problems: [] }
    if (s.reader === 'none') return { ...base, read: { ok: false, reason: '没有能读这个格式的读取器（原始文件已保存）' }, items: [], problems: [] }
    try {
      const l = await this.open(s, all, opts)
      const items: ItemState[] = []
      for (const it of l.items) items.push(itemState(it, it.what === 'thing' && declaredGeometry(it) === null ? await this.page(l, it.key, 0, PEEK) : undefined))
      return { ...base, read: { ok: true }, items, problems: l.problems }
    } catch (error) {
      return { ...base, read: { ok: false, reason: error instanceof Error ? error.message : String(error) }, items: [], problems: [] }
    }
  }

  /** 原生几何（坐标原值，按需从原件读；显示缓存不能代替它）。 */
  /** PMTiles 瓦片包：按瓦片编号顺序列一页（读取缓存里只存头和数量，目录按需读原件）。 */
  pmtilesPage(s: SourceDoc, all: readonly SourceDoc[], offset: number, limit: number): ReturnType<ReaderClient['pmtilesPage']> {
    return this.reader().pmtilesPage(batchOf(all, s.batch).files, s, offset, limit)
  }
  /** PMTiles 瓦片包：按 z/x/y 取一块的原始字节（导出、查询用）；这一块不存在 = null。 */
  pmtilesTile(s: SourceDoc, all: readonly SourceDoc[], z: number, x: number, y: number): ReturnType<ReaderClient['pmtilesTile']> {
    return this.reader().pmtilesTile(batchOf(all, s.batch).files, s, z, x, y)
  }
  native(s: SourceDoc, all: readonly SourceDoc[], item: string, id: string): ReturnType<ReaderClient['native']> {
    return this.reader().native(batchOf(all, s.batch).files, s, item, id)
  }
  /** 栅格像素原值（按需从原件读一个窗口）。 */
  raster(s: SourceDoc, all: readonly SourceDoc[], x: number, y: number, w?: number, h?: number, band?: number): Promise<number[][]> {
    return this.reader().raster(batchOf(all, s.batch).files, s, x, y, w, h, band)
  }
  /** 栅格底图：尺寸和波段说明（GDAL 报的）。 */
  rasterInfo(s: SourceDoc, all: readonly SourceDoc[]): ReturnType<ReaderClient['rasterInfo']> { return this.reader().rasterInfo(batchOf(all, s.batch).files, s) }
  /** 栅格底图的一块（窗口缩放到 out 大小，每个波段一份数值）。 */
  rasterTile(s: SourceDoc, all: readonly SourceDoc[], win: { x: number; y: number; w: number; h: number }, out: { w: number; h: number }, bands: number[], nearest?: boolean): ReturnType<ReaderClient['rasterTile']> { return this.reader().rasterTile(batchOf(all, s.batch).files, s, win, out, bands, nearest) }
  /** 后台线程的计数（GDAL 初始化次数、建缓存次数）。没起过线程 = 不起，直接交 0。 */
  async stats(): Promise<{ workerStarts: number; gdalInits: number; builds: number; fileReads: { count: number; bytes: number } }> {
    const s = this.client ? await this.client.stats() : { gdalInits: 0, builds: 0, fileReads: { count: 0, bytes: 0 } }
    return { workerStarts: this.workerStarts, ...s }
  }
  /**
   * 在线瓦片服务按范围取瓦片（P8-2 第二步）：只取这个范围、这个缩放要的那几块；已在读取缓存里的直接用（重开不联网），
   * offline = 只看缓存（离线可用的部分）；其余联网取，取到存进读取缓存（缓存库，不进存档、不进导出包）。缺的块列出原因，不拿别的块冒充。
   * 报告里的地址只用 shownUrl（模板可能带没登记的密钥参数）。
   */
  async serviceTiles(s: SourceDoc, all: readonly SourceDoc[], view: LngLatBox, z: number, opts: { item?: string; offline?: boolean; signal?: AbortSignal; net?: NetOptions } = {}): Promise<TilesRead> {
    const l = await this.open(s, all)
    const it = baseItemOf(opts.item === undefined ? s.id : `${s.id}#${opts.item}`, l.items)
    const service = it?.detail.service as TileService | undefined
    if (!service) throw new Error(`「${s.name}」不是在线瓦片服务`)
    const { tiles, problems } = tilesIn(service, view, z)
    const out: TileResult[] = []
    for (const t of tiles) out.push(await this.oneTile(s, l.key, it!.key, service, t, opts))
    return { service, attribution: service.attribution, tiles: out, problems: [...(it?.problems ?? []), ...problems] }
  }
  /** 链接底图的一块（画布按瓦片号要）：先看读取缓存，没有再联网取、存下来。item = 这份来源里的哪一张底图。 */
  async serviceTile(s: SourceDoc, all: readonly SourceDoc[], item: string, t: TileId, opts: { offline?: boolean; signal?: AbortSignal; net?: NetOptions } = {}): Promise<TileResult> {
    const l = await this.open(s, all), service = l.items.find((x) => x.key === item)?.detail.service as TileService | undefined
    if (!service) throw new Error(`「${s.name}」里没有这张链接底图`)
    return this.oneTile(s, l.key, item, service, t, opts)
  }
  /** http 的地址先换成 https 试（页面是 https 时浏览器不让取 http 的）；哪种能取记在这里，不每块都试两遍。 */
  private plainHttp = new Set<string>()
  private async oneTile(s: SourceDoc, key: string, item: string, service: TileService, t: TileId, opts: { offline?: boolean; signal?: AbortSignal; net?: NetOptions }): Promise<TileResult> {
    const auth = s.location?.kind === 'service' ? s.location.auth : undefined
    const cache = this.acc().cache
    {
      opts.signal?.throwIfAborted()
      const id = tileKey(t), url = tileUrl(service, t)
      const hit = await cache.objects.get([key, item, id])
      // 存成字节 + 类型（各浏览器内核的数据库都能存），读出来再包成 Blob
      const v = hit?.value as { data?: ArrayBuffer; type?: string } | undefined
      if (v?.data) return { id, tile: t, state: 'cached', bytes: new Blob([v.data], { type: v.type ?? '' }), url: shownUrl(url) }
      if (opts.offline) return { id, tile: t, state: 'missing', reason: '离线，读取缓存里没有这一块', url: shownUrl(url) }
      try {
        const host = `${key}|${item}`, get = (u: string): Promise<Blob> => fetchBytes(u, { ...(opts.net ?? {}), ...(auth ? { auth } : {}), ...(opts.signal ? { signal: opts.signal } : {}) })
        let bytes: Blob
        if (/^http:/i.test(url) && !this.plainHttp.has(host)) {
          try { bytes = await get(url.replace(/^http:/i, 'https:')) } catch (e) { if (opts.signal?.aborted) throw e; bytes = await get(url); this.plainHttp.add(host) }
        } else bytes = await get(url)
        await cache.objects.put({ key, item, id, seq: Date.now(), value: { data: await bytes.arrayBuffer(), type: bytes.type, at: Date.now() } })
        return { id, tile: t, state: 'fetched', bytes, url: shownUrl(url) }
      } catch (error) {
        if (opts.signal?.aborted) throw error
        return { id, tile: t, state: 'missing', reason: error instanceof Error ? error.message : String(error), url: shownUrl(url) }
      }
    }
  }
  /**
   * 链接底图（P8-2，驾驶员 12-15：底图可以只是链接，用的时候联网取、缓存到本地）：urls = 一张图的候选地址（第一个 = 存档里记的那个）。
   *   先看读取缓存（按第一个地址记），有就直接用、不联网；没有再按顺序联网取，确认真是图片（看文件头，不信服务器自报类型）后存进缓存。
   *   同一张图同时被要几次只取一次。offline = 只看缓存。都取不到 = missing，原因逐个写，地图定义和用户修改不受影响，下次再要会重试。
   */
  linkedImage(urls: readonly string[], opts: { offline?: boolean; net?: NetOptions } = {}): Promise<LinkedImage> {
    const key = urls[0]
    if (!key) return Promise.resolve({ state: 'missing', url: '', reasons: ['没有图片地址'] })
    const live = this.linking.get(key)
    if (live && !opts.offline) return live
    const run = (async (): Promise<LinkedImage> => {
      const cache = this.acc().cache
      const hit = (await cache.objects.get([LINKED.key, LINKED.item, key]))?.value as { data?: ArrayBuffer; type?: string; from?: string } | undefined
      if (hit?.data) return { state: 'cached', blob: new Blob([hit.data], { type: hit.type ?? '' }), url: key, from: hit.from ?? key }
      if (opts.offline) return { state: 'missing', url: key, reasons: ['离线，读取缓存里没有这张图'] }
      const reasons: string[] = []
      for (const u of urls) {
        try {
          const blob = await fetchBytes(u, { ...(opts.net ?? {}), accept: 'any' })
          const data = await blob.arrayBuffer()
          const type = sniffImageMime(new Uint8Array(data.slice(0, 32)))
          if (!type) { reasons.push(`「${shownUrl(u)}」返回的不是图片（${blob.type || '类型不明'}）`); continue }
          await cache.objects.put({ key: LINKED.key, item: LINKED.item, id: key, seq: Date.now(), value: { data, type, from: u, at: Date.now() } })
          return { state: 'fetched', blob: new Blob([data], { type }), url: key, from: u }
        } catch (error) { reasons.push(`「${shownUrl(u)}」：${error instanceof Error ? error.message : String(error)}`) }
      }
      return { state: 'missing', url: key, reasons }
    })()
    if (!opts.offline) { this.linking.set(key, run); void run.finally(() => this.linking.delete(key)) }
    return run
  }
  /** 链接底图在不在读取缓存里（不联网）。 */
  async linkedCached(url: string): Promise<boolean> { return !!(await this.acc().cache.objects.get([LINKED.key, LINKED.item, url])) }
  /** 只清内存里的读取结果（缓存库不动）。 */
  forget(): void { this.loaded.clear() }
  close(): void { this.client?.close(); this.client = null; this.access?.close(); this.access = null; this.loaded.clear() }
}

const GEOMETRY_TYPES = new Set(['Point', 'MultiPoint', 'LineString', 'MultiLineString', 'Polygon', 'MultiPolygon', 'GeometryCollection'])
/** 能不能显示问绘制能力登记（content/drawing.ts），不按读取器名单判断。 */
function itemState(it: CatalogItem, objects: readonly SourceObject[] | undefined): ItemState {
  const geo = declaredGeometry(it) ?? (objects ?? []).some((o) => { const v = o.value as { type?: unknown; geometry?: { type?: unknown } } | null; return v?.type === 'Feature' && GEOMETRY_TYPES.has(String(v.geometry?.type)) })
  const display: ItemState['display'] = drawerOf(it, geo) ? { ok: true }
    : it.what === 'foreign' ? { ok: false, reason: '和地图无关，或者是三维模型、文档（现在只支持二维）' }
    : it.what === 'article' ? { ok: false, reason: '文章，进笔记，不画在地图上' }
    : it.what === 'structure' ? { ok: false, reason: '地图结构，看左栏地图' }
    : it.what === 'picture' ? { ok: false, reason: '底图类内容：已保存、已读取，这一阶段的基础画法还不画它' }
    : { ok: false, reason: (it.count ?? objects?.length) ? '没有可画的几何（能查资料，不做空间计算）' : '没有对象' }
  return { key: it.key, name: it.name, kind: it.kind, what: it.what, count: it.count, read: true, display, problems: it.problems ?? [] }
}
