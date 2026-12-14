// 读取 → 缓存（P8-F F1，后台线程）：按来源记录调对应读取器，把目录、对象、筛选结果写进缓存库。
//   先写成 building，核对通过才改 ready；出错 / 取消把这个键的半成品全删，不留假成功（执行文档 F1「失败与释放」）。
import type { TrpgDatabase } from '../../db'
import type { MapCacheDatabase, ObjectRecord } from './cache-db'
import { cacheKey, readerSpec } from './registry'
import { closeDataset, openDataset, rasterCatalog, startGdal, toGeoJson, vectorCatalog, type Gdal } from './readers/gdal'
import { readGeoJson, readUvttJson, type JsonRead } from './readers/json'
import { layerItem, planLayer, projectText, readProject } from './readers/qgis'
import type { Catalog, CatalogItem, OriginalFile, SourceRecord } from './types'
import { loadFile } from './worker-files'

export class Cancelled extends Error { constructor() { super('已取消') } }

export interface BuildCtx {
  db: TrpgDatabase
  cache: MapCacheDatabase
  files: OriginalFile[]
  gdalDir: URL
  cancelled: () => boolean
  progress: (stage: string, done: number, total: number) => void
  /** 本次读到的依赖来源（QGIS 引用的文件），按路径。 */
  sources: SourceRecord[]
  /** 各步耗时累计（毫秒；F1 要求记首次导入各段耗时）。 */
  timing?: Record<string, number>
}

const timed = async <T>(ctx: BuildCtx, name: string, f: () => Promise<T>): Promise<T> => {
  const t = performance.now()
  try { return await f() } finally { if (ctx.timing) ctx.timing[name] = Math.round((ctx.timing[name] ?? 0) + performance.now() - t) }
}

const fileOf = (ctx: BuildCtx, path: string): OriginalFile => {
  const f = ctx.files.find((x) => x.path === path)
  if (!f) throw new Error(`原件表里没有「${path}」`)
  return f
}

/** 让出一下线程，顺便看是否已取消（后台线程也要让：取消消息要能进来）。 */
async function breathe(ctx: BuildCtx): Promise<void> {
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
async function putObjects(ctx: BuildCtx, key: string, item: string, objs: Array<{ id: unknown; value: unknown }>): Promise<void> {
  const ids = checkedIds(objs.map((o) => o.id), item)
  const BATCH = 500
  for (let i = 0; i < objs.length; i += BATCH) {
    const rows: ObjectRecord[] = objs.slice(i, i + BATCH).map((o, j) => ({ key, item, id: ids[i + j]!, seq: i + j, value: o.value }))
    await timed(ctx, 'write', () => ctx.cache.objects.bulkPut(rows))
    ctx.progress(item, Math.min(i + BATCH, objs.length), objs.length)
    await breathe(ctx)
  }
  const written = await ctx.cache.objects.where('[key+item+seq]').between([key, item, 0], [key, item, Infinity]).count()
  if (written !== objs.length) throw new Error(`「${item}」应写 ${objs.length} 个，缓存里实际 ${written} 个`)
}

async function buildJson(ctx: BuildCtx, key: string, read: JsonRead): Promise<Omit<Catalog, 'reader' | 'readerVersion'>> {
  for (const [item, objs] of read.objects) await putObjects(ctx, key, item, objs)
  return { items: read.items, problems: read.problems, root: read.root }
}

async function buildGdal(ctx: BuildCtx, key: string, src: SourceRecord): Promise<Omit<Catalog, 'reader' | 'readerVersion'>> {
  const g: Gdal = await startGdal(ctx.gdalDir)
  const ds = await openDataset(g, await loadFile(ctx.db, fileOf(ctx, src.entry)))
  if (!ds) throw new Error(`GDAL 打不开「${src.entry}」`)
  try {
    if (ds.type === 'raster') { const r = await rasterCatalog(g, ds); return { items: r.items, problems: [], root: { driver: r.driver } } }
    const v = await vectorCatalog(g, ds)
    const problems: string[] = []
    for (const it of v.items) {
      const fc = await timed(ctx, 'gdal', () => toGeoJson(g, ds, [it.key]))
      // 对象编号 = GDAL 的要素编号（FID），由统一写入入口核对（没编号 / 精度丢失 / 重号都不发布）
      const objs = fc.features.map((f) => ({ id: f.id, value: f }))
      // 核对：GDAL 报的要素数 = 写进缓存的数（对不上就不发布）
      if (it.count !== null && objs.length !== it.count) throw new Error(`「${it.key}」GDAL 报 ${it.count} 个，输出 ${objs.length} 个`)
      await putObjects(ctx, key, it.key, objs)
    }
    return { items: v.items, problems, root: { driver: v.driver, ...v.info } }
  } finally { await closeDataset(g, ds) }
}

async function buildQgis(ctx: BuildCtx, key: string, src: SourceRecord): Promise<Omit<Catalog, 'reader' | 'readerVersion'>> {
  const entry = fileOf(ctx, src.entry)
  const text = projectText(entry.name, new Uint8Array(await (await loadFile(ctx.db, entry)).arrayBuffer())).text
  const p = readProject(text)
  await ctx.cache.objects.put({ key, item: '#project', id: 'xml', seq: 0, value: p.tree })
  const has = (path: string): boolean => ctx.files.some((f) => f.path === path)
  const g: Gdal = await startGdal(ctx.gdalDir)
  const items: CatalogItem[] = []
  // 同一个依赖文件只打开一次，所有图层共用（每次都重新打开会把几十份同一大文件留在内存里，Chrome 实测读失败）
  const opened = new Map<string, Awaited<ReturnType<typeof openDataset>>>()
  const dsOf = async (path: string): Promise<Awaited<ReturnType<typeof openDataset>>> => {
    if (!opened.has(path)) opened.set(path, await openDataset(g, await loadFile(ctx.db, fileOf(ctx, path))))
    return opened.get(path)!
  }
  let n = 0
  try {
  for (const l of p.layers) {
    ctx.progress('QGIS 图层', ++n, p.layers.length)
    const plan = planLayer(src.entry, l, has)
    const extra: string[] = []
    let count: number | null = null
    let target: { key: string; item: string } | undefined
    if (plan.file) {
      const dep = ctx.sources.find((s) => s.reader === 'gdal' && s.entry === plan.file)
      if (!dep) extra.push(`依赖「${plan.file}」没有 GDAL 来源`)
      else {
        const depKey = await buildSource(ctx, dep)
        const depCat = (await ctx.cache.ready(depKey))!.catalog!
        const tItem = l.type === 'raster' ? 'raster' : plan.table
        const it = depCat.items.find((x) => x.key === tItem)
        if (!it) extra.push(`依赖「${plan.file}」里没有「${tItem}」`)
        else {
          target = { key: depKey, item: it.key }
          count = it.count
          if (plan.filter) {
            const ds = await dsOf(plan.file)
            try {
              // 只要筛出的编号：不带字段、不带几何（对象本身在依赖文件的缓存里）
              const fc = await toGeoJson(g, ds!, plan.filter.kind === 'where' ? ['-where', plan.filter.text, '-select', '', '-nlt', 'NONE', it.key] : ['-sql', plan.filter.text, '-nlt', 'NONE'])
              count = fc.features.length
              // 只在编号可靠时建关联：where 筛选 = 原表的 FID；SQL 筛选的结果层编号不一定是原表的，不伪造对应
              if (plan.filter.kind === 'sql') extra.push('SQL 筛选的结果编号不一定对应原表要素，没有建关联（筛出数量照记）')
              else {
                let ids: string[] | null = null
                try { ids = checkedIds(fc.features.map((f) => f.id), l.name) } catch (error) { extra.push(`筛选结果的编号不可靠，没有建关联：${error instanceof Error ? error.message : String(error)}`) }
                if (ids) await ctx.cache.lists.put({ key, item: l.id, target, ids })
              }
            } catch (error) {
              count = null
              extra.push(`筛选条件 GDAL 执行不了：${error instanceof Error ? error.message : JSON.stringify(error)}（原样保留，没有用整表代替）`)
            }
          }
        }
      }
    }
    const item = layerItem(l, plan, count, extra)
    if (target) item.detail.target = target
    items.push(item)
    await breathe(ctx)
  }
  } finally { for (const ds of opened.values()) if (ds) await closeDataset(g, ds) }
  const problems = items.flatMap((i) => (i.problems ?? []).map((x) => `${i.name}：${x}`))
  return { items, problems, root: p.root }
}

async function buildImage(ctx: BuildCtx, src: SourceRecord): Promise<Omit<Catalog, 'reader' | 'readerVersion'>> {
  const file = await loadFile(ctx.db, fileOf(ctx, src.entry))
  const bmp = await createImageBitmap(file)
  const detail = { mime: file.type, width: bmp.width, height: bmp.height }
  bmp.close()
  return { items: [{ key: 'image', name: file.name, kind: file.type, family: 'base', count: null, detail }], problems: [], root: {} }
}

/** 建一个来源的缓存（已有 ready 的直接复用），返回键。 */
export async function buildSource(ctx: BuildCtx, src: SourceRecord): Promise<string> {
  const key = await cacheKey(src, ctx.files)
  if (await ctx.cache.ready(key)) return key
  const spec = readerSpec(src.reader)
  const t0 = performance.now()
  await ctx.cache.drop(key)
  await ctx.cache.builds.put({ key, state: 'building', reader: spec.id, readerVersion: spec.version, cacheVersion: spec.cacheVersion, catalog: null, createdAt: Date.now(), stats: {} })
  try {
    const textOf = async (): Promise<string> => new TextDecoder().decode(new Uint8Array(await (await loadFile(ctx.db, fileOf(ctx, src.entry))).arrayBuffer()))
    const body = src.reader === 'gdal' ? await buildGdal(ctx, key, src)
      : src.reader === 'qgis' ? await buildQgis(ctx, key, src)
        : src.reader === 'uvtt' ? await buildJson(ctx, key, readUvttJson(await textOf()))
          : src.reader === 'geojson' ? await buildJson(ctx, key, readGeoJson(JSON.parse(await textOf()) as Record<string, unknown>))
            : src.reader === 'image' ? await buildImage(ctx, src)
              : (() => { throw new Error(`读取器「${src.reader}」没有实现`) })()
    if (ctx.cancelled()) throw new Cancelled()
    const catalog: Catalog = { reader: spec.id, readerVersion: spec.version, ...body }
    await ctx.cache.builds.put({ key, state: 'ready', reader: spec.id, readerVersion: spec.version, cacheVersion: spec.cacheVersion, catalog, createdAt: Date.now(), stats: { buildMs: Math.round(performance.now() - t0), ...ctx.timing } })
    return key
  } catch (error) {
    await ctx.cache.drop(key)
    throw error
  }
}
