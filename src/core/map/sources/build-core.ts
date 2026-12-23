// 读取 → 缓存的共用部分（P8-F，后台线程）：建缓存的上下文、统一写入入口（编号核对 / 查重 / 写后核对）、取原件。
//   各格式的读取在 builders/ 里，只用这里的入口写缓存，不各自写库。
import type { TrpgDatabase } from '../../db'
import type { MapCacheDatabase, ObjectRecord } from './cache-db'
import type { Catalog, OriginalFile, RecordExtra, SourceRecord } from './types'
import { loadFile, type OriginalBytes } from './worker-files'

export class Cancelled extends Error { constructor() { super('已取消') } }

export interface BuildCtx {
  db: TrpgDatabase
  cache: MapCacheDatabase
  files: OriginalFile[]
  gdalDir: URL
  /** pdf.js 后台文件地址（dist/pdf.worker.min.mjs）。 */
  pdfWorker: URL
  /** sql.js 的 wasm（dist/sql/sql-wasm-browser.wasm）；没给 = 库自己找（单元测试）。 */
  sqlWasm?: URL
  cancelled: () => boolean
  progress: (stage: string, done: number, total: number) => void
  /** 本次导入的全部来源（工程引用的文件各自也是一条）。 */
  sources: SourceRecord[]
  /** 各步耗时累计（毫秒）。 */
  timing?: Record<string, number>
  /** 先建好另一条来源的缓存（工程依赖），返回它的键。 */
  buildDep: (src: SourceRecord) => Promise<string>
  /** 界面线程替后台读到的东西（只有浏览器界面线程才有的接口，例如视频元素读的尺寸 / 时长），按来源编号。 */
  hints?: Record<string, Record<string, unknown>>
}

export type Body = Omit<Catalog, 'reader' | 'readerVersion'>
export type Builder = (ctx: BuildCtx, key: string, src: SourceRecord) => Promise<Body>

export const timed = async <T>(ctx: BuildCtx, name: string, f: () => Promise<T>): Promise<T> => {
  const t = performance.now()
  try { return await f() } finally { if (ctx.timing) ctx.timing[name] = Math.round((ctx.timing[name] ?? 0) + performance.now() - t) }
}

export const fileOf = (ctx: BuildCtx, path: string): OriginalFile => {
  const f = ctx.files.find((x) => x.path === path)
  if (!f) throw new Error(`原件表里没有「${path}」`)
  return f
}

/** 入口文件 + 依赖文件（按原相对路径），给要连同旁边文件一起打开的读取器（GDAL、glTF…）。 */
export async function entryFiles(ctx: BuildCtx, src: SourceRecord): Promise<{ entry: { path: string; file: OriginalBytes }; siblings: Array<{ path: string; file: OriginalBytes }> }> {
  const entry = { path: src.entry, file: await loadFile(ctx.db, fileOf(ctx, src.entry)) }
  const siblings = await Promise.all(src.deps.map(async (p) => ({ path: p, file: await loadFile(ctx.db, fileOf(ctx, p)) })))
  return { entry, siblings }
}
export const bytesOf = async (ctx: BuildCtx, path: string): Promise<Uint8Array> => new Uint8Array(await (await loadFile(ctx.db, fileOf(ctx, path))).arrayBuffer())
export const textOf = async (ctx: BuildCtx, path: string): Promise<string> => new TextDecoder().decode(await bytesOf(ctx, path))

/** 让出一下线程，顺便看是否已取消（后台线程也要让：取消消息要能进来）。 */
export async function breathe(ctx: BuildCtx): Promise<void> {
  await new Promise((r) => setTimeout(r, 0))
  if (ctx.cancelled()) throw new Cancelled()
}

/**
 * 原编号 → 缓存键里的编号（所有格式共用）：字符串原样；数字必须是安全整数（JSON 读大整数会丢精度，丢了就会撞号），
 * 其他一律拒收（不拿顺序号冒充）。
 */
export function objectId(raw: unknown, where: string): string {
  if (typeof raw === 'string' && raw !== '') return raw
  if (typeof raw === 'number' && Number.isSafeInteger(raw)) return String(raw)
  throw new Error(`「${where}」有对象的编号不可靠（${JSON.stringify(raw)}）：${typeof raw === 'number' ? '超出安全整数，精度已丢' : '没有编号'}，不能可靠对回原对象`)
}

/** 一组编号：逐个按 objectId 核对，再查重（同一项里两个对象同号会互相覆盖，直接报错不发布）。 */
export function checkedIds(raws: unknown[], where: string): string[] {
  const ids = raws.map((r) => objectId(r, where))
  const seen = new Set<string>()
  for (const id of ids) {
    if (seen.has(id)) throw new Error(`「${where}」有两个对象编号都是「${id}」，写进缓存会互相覆盖，不发布`)
    seen.add(id)
  }
  return ids
}

/** 统一写入入口：编号核对 + 查重 → 分批写 → 写完数一遍实际行数，对不上就失败。 */
export async function putObjects(ctx: BuildCtx, key: string, item: string, objs: Array<{ id: unknown; value: unknown; extra?: RecordExtra[] }>): Promise<void> {
  const ids = checkedIds(objs.map((o) => o.id), item)
  const BATCH = 500
  for (let i = 0; i < objs.length; i += BATCH) {
    const rows: ObjectRecord[] = objs.slice(i, i + BATCH).map((o, j) => ({ key, item, id: ids[i + j]!, seq: i + j, value: o.value, ...(o.extra?.length ? { extra: o.extra } : {}) }))
    await timed(ctx, 'write', () => ctx.cache.objects.bulkPut(rows))
    ctx.progress(item, Math.min(i + BATCH, objs.length), objs.length)
    await breathe(ctx)
  }
  const written = await ctx.cache.objects.where('[key+item+seq]').between([key, item, 0], [key, item, Infinity]).count()
  if (written !== objs.length) throw new Error(`「${item}」应写 ${objs.length} 个，缓存里实际 ${written} 个`)
}
