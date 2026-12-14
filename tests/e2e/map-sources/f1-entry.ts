// P8-F F1 探针页入口（隔离测试库 trpg-f1-probe，不碰正式战役）：导入 → 认领 → 建缓存 → 按编号取对象 → 重开只读缓存 → 删缓存重建 → 故障。
//   打包：f1-run.mjs 用 esbuild 打成一个文件挂到页面；样本和后台线程地址由页面全局 F1_BASE 给。
import { probeVideo, readerClient, ReaderError, type ReaderClient } from '../../../src/core/map/sources/client'
import { SourceAccess } from '../../../src/core/map/sources/access'
import { cacheKey } from '../../../src/core/map/sources/registry'
import type { OriginalFile, SourceRecord } from '../../../src/core/map/sources/types'

const DB = 'trpg-f1-probe'
const base = (globalThis as { F1_BASE?: { worker: string; samples: string } }).F1_BASE!
// 后台线程起了几次：只数本页自己建的读取客户端（不改宿主页面的全局 Worker）
let workers = 0
let client: ReaderClient | null = null
const getClient = (): ReaderClient => { if (!client) { workers++; client = readerClient(new URL(base.worker, location.href), DB) } return client }

/** 界面线程最长卡顿：每 16ms 打一次点。 */
function watchGaps(): () => number {
  let max = 0
  let last = performance.now()
  const t = setInterval(() => { const n = performance.now(); max = Math.max(max, n - last); last = n }, 16)
  return () => { clearInterval(t); return Math.round(max) }
}
const mem = (): number | null => ((performance as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? null)
const save = (name: string, v: unknown): void => localStorage.setItem(`f1:${name}`, JSON.stringify(v))
const load = <T>(name: string): T => JSON.parse(localStorage.getItem(`f1:${name}`) ?? 'null') as T

async function fetchGroup(paths: string[]): Promise<Array<{ path: string; file: Blob | ArrayBuffer }>> {
  // 按 ArrayBuffer 交给入库：WebKit 读不了约 100 MB 以上的内存 Blob；视频另包一份小 Blob 给视频元素读尺寸
  return Promise.all(paths.map(async (p) => { const path = p.split('/').slice(1).join('/'); const file = await (await fetch(base.samples + p)).arrayBuffer(); if (/\.(webm|mp4|m4v)$/i.test(path)) blobs.set(path, new Blob([file])); return { path, file } }))
}

const blobs = new Map<string, Blob>()
async function buildAll(c: ReaderClient, files: OriginalFile[], sources: SourceRecord[]): Promise<Array<{ reader: string; entry: string; key: string; ms: number }>> {
  const order = [...sources].sort((a, b) => Number(a.reader === 'qgis') - Number(b.reader === 'qgis'))
  // 视频的尺寸 / 时长只有界面线程的视频元素读得到：建缓存前读好，随请求交给后台
  const hints: Record<string, Record<string, unknown>> = {}
  for (const s of sources.filter((x) => x.reader === 'video')) { const b = blobs.get(s.entry); if (b) hints[s.id] = await probeVideo(b) }
  const out = []
  for (const s of order) { const r = await c.build(files, sources, s.id, undefined, hints).done; out.push({ reader: s.reader, entry: s.entry, ...r }) }
  return out
}

const api = {
  /** 第一次主动导入。 */
  async importGroup(name: string, paths: string[]) {
    const gaps = watchGaps()
    const t0 = performance.now()
    const c = getClient()
    const { files } = await c.ingest(await fetchGroup(paths))
    const claim = await c.claim(files)
    const builds = await buildAll(c, files, claim.sources)
    const ms = Math.round(performance.now() - t0)
    save(name, { files, sources: claim.sources })
    return { ms, mainMaxGapMs: gaps(), memAfter: mem(), files, claim, builds, stats: await c.stats() }
  },
  /** 只读缓存（重开以后）：按条件取对象。q = [{ reader, item（键或名字）, id?, first? }] */
  async read(name: string, q: Array<{ reader: string; entry?: string; item: string; id?: string; offset?: number; limit?: number }>) {
    const gaps = watchGaps()
    const t0 = performance.now()
    const { files, sources } = load<{ files: OriginalFile[]; sources: SourceRecord[] }>(name)
    const acc = new SourceAccess(DB)
    const out: unknown[] = []
    for (const x of q) {
      const s = sources.find((y) => y.reader === x.reader && (!x.entry || y.entry === x.entry))!
      const c = await acc.catalog(s, files)
      if (!c.ok) { out.push({ q: x, missing: c.message }); continue }
      const it = c.value.catalog.items.find((i) => i.key === x.item || i.name === x.item)
      if (!it) { out.push({ q: x, noItem: true, items: c.value.catalog.items.map((i) => i.name).slice(0, 50) }); continue }
      const obj = x.id !== undefined ? await acc.get(c.value.key, it, x.id) : await acc.objects(c.value.key, it, x.offset ?? 0, x.limit ?? 1)
      out.push({ q: x, item: { key: it.key, name: it.name, kind: it.kind, count: it.count, problems: it.problems, detail: it.detail.target ? { target: it.detail.target, filter: it.detail.filter } : undefined }, obj })
    }
    acc.close()
    return { ms: Math.round(performance.now() - t0), mainMaxGapMs: gaps(), workersStarted: workers, out }
  },
  async catalog(name: string, reader: string) {
    const { files, sources } = load<{ files: OriginalFile[]; sources: SourceRecord[] }>(name)
    const src = sources.find((y) => y.reader === reader)
    if (!src) return { missing: `没有 ${reader} 来源`, items: [], problems: [] }
    const acc = new SourceAccess(DB)
    const c = await acc.catalog(src, files)
    acc.close()
    return c.ok ? { problems: c.value.catalog.problems, items: c.value.catalog.items.map((i) => ({ key: i.key, name: i.name, kind: i.kind, family: i.family, count: i.count, problems: i.problems, detail: reader === 'qgis' ? { ...i.detail, raw: undefined } : i.detail })), root: reader === 'qgis' ? undefined : c.value.catalog.root } : c
  },
  async raster(name: string, x: number, y: number, reader = 'gdal') {
    const { files, sources } = load<{ files: OriginalFile[]; sources: SourceRecord[] }>(name)
    const s = sources.find((v) => v.reader === reader && (reader !== 'gdal' || /\.tif$/.test(v.entry)))!
    return getClient().raster(files, s, x, y)
  },
  /** 只删隔离样本的缓存（清空缓存库的三张表；删整个库会被别的连接挡住，WebKit 实测卡住）。 */
  async native(name: string, item: string, id: string) {
    const { files, sources } = load<{ files: OriginalFile[]; sources: SourceRecord[] }>(name)
    const s = sources.find((v) => v.reader === 'gdal' && /\.gpkg$/.test(v.entry))!
    const r = await getClient().native(files, s, item, id)
    return 'unsupported' in r ? r : { encoding: r.encoding, bytesLength: r.bytes.length, geometry: r.geometry }
  },
  async dropCache() {
    client?.close(); client = null
    const acc = new SourceAccess(DB)
    await acc.cache.transaction('rw', acc.cache.builds, acc.cache.objects, acc.cache.lists, async () => { await acc.cache.builds.clear(); await acc.cache.objects.clear(); await acc.cache.lists.clear() })
    acc.close()
    return true
  },
  async rebuild(name: string) {
    const gaps = watchGaps()
    const t0 = performance.now()
    const { files, sources } = load<{ files: OriginalFile[]; sources: SourceRecord[] }>(name)
    const builds = await buildAll(getClient(), files, sources)
    return { ms: Math.round(performance.now() - t0), mainMaxGapMs: gaps(), builds, stats: await getClient().stats() }
  },
  /** 原件哈希（从资产库读回再算），给外面和磁盘原文件比。 */
  async hashes(name: string) {
    const { files } = load<{ files: OriginalFile[] }>(name)
    const { TrpgDatabase } = await import('../../../src/core/db')
    const db = new TrpgDatabase(DB)
    const out: Record<string, string | null> = {}
    for (const f of files) {
      const rec = await db.blobs.get(f.hash)
      out[f.path] = rec ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', rec.bytes as Uint8Array<ArrayBuffer>))].map((b) => b.toString(16).padStart(2, '0')).join('') : null
    }
    db.close()
    return out
  },
  /** 取消：开建以后马上取消，核对缓存里没有半成品。 */
  async cancel(name: string) {
    await api.dropCache()
    const { files, sources } = load<{ files: OriginalFile[]; sources: SourceRecord[] }>(name)
    const s = sources.find((v) => v.reader === 'gdal' && /\.gpkg$/.test(v.entry))!
    const c = getClient()
    const job = c.build(files, sources, s.id)
    setTimeout(() => c.cancel(job.job), 50)
    let result: string
    try { await job.done; result = 'finished' } catch (e) { result = e instanceof ReaderError && e.cancelled ? 'cancelled' : `error: ${String(e)}` }
    const key = await cacheKey(s, files)
    const acc = new SourceAccess(DB)
    const left = { build: await acc.cache.builds.get(key), objects: await acc.cache.objects.where('key').equals(key).count() }
    acc.close()
    return { result, left }
  },
  /** 缺依赖 / 坏文件：只给工程不给 gpkg；给一个截断的 gpkg。 */
  async faults() {
    const c = getClient()
    const { files: only } = await c.ingest(await fetchGroup(['toril/toril_gis.qgs']))
    const claim1 = await c.claim(only)
    const b1 = await c.build(only, claim1.sources, claim1.sources[0]!.id).done
    const acc = new SourceAccess(DB)
    const cat = await acc.catalog(claim1.sources[0]!, only)
    acc.close()
    const full = await (await fetch(base.samples + 'toril/toril_gis_layers.gpkg')).arrayBuffer()
    const { files: bad } = await c.ingest([{ path: 'broken.gpkg', file: new Blob([full.slice(0, 4096)]) }])
    const claim2 = await c.claim(bad)
    return { missing: { build: b1, problems: cat.ok ? cat.value.catalog.problems.slice(0, 6) : cat, problemCount: cat.ok ? cat.value.catalog.problems.length : null }, broken: claim2 }
  },
  /** 用别的读法参数重建一条来源（例如 CSV 指定经纬列），返回新目录。 */
  async buildWith(name: string, reader: string, open: Record<string, unknown>) {
    const g = load<{ files: OriginalFile[]; sources: SourceRecord[] }>(name)
    const s = g.sources.find((v) => v.reader === reader)!
    s.open = open
    save(name, g)
    await getClient().build(g.files, g.sources, s.id).done
    return api.catalog(name, reader)
  },
  async stats() { return { workersStarted: workers, ...(client ? await client.stats() : {}) } },
  async close() { client?.close(); client = null; return { memAfterClose: mem() } },
  /** 真机收尾：删掉隔离测试库和它的缓存库。 */
  async cleanup() { client?.close(); client = null; const del = (n: string) => new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(n) }); return Promise.all([del(DB), del(`${DB}-map-cache`)]) },
}
;(globalThis as { f1?: typeof api }).f1 = api
