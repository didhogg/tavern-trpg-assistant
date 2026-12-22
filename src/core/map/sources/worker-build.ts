// 读取 → 缓存（P8-F，后台线程）：按来源记录找登记的读法，把目录、对象、筛选结果写进缓存库。
//   先写成 building，核对通过才改 ready；出错 / 取消把这个键的半成品全删，不留假成功（执行文档 F1「失败与释放」）。
//   共用部分（上下文、统一写入入口）在 build-core.ts，各格式读法在 builders/。
import { BUILDERS } from './builders'
import { Cancelled, type BuildCtx } from './build-core'
import { cacheKey, readerSpec } from './registry'
import type { Catalog, SourceRecord } from './types'

export { Cancelled, checkedIds, objectId, type BuildCtx } from './build-core'

/** 正在建的缓存：两批导入选了同一份文件时排队，免得前一批取消时把后一批写了一半的删掉。 */
const busy = new Map<string, Promise<string>>()
/** 建一个来源的缓存（已有 ready 的直接复用），返回键。 */
export async function buildSource(ctx: BuildCtx, src: SourceRecord): Promise<string> {
  const key = await cacheKey(src, ctx.files)
  for (let other = busy.get(key); other; other = busy.get(key)) await other.catch(() => undefined) // 前一批成没成都不关这一批的事：下面重新看
  const mine = buildNow(ctx, src, key)
  busy.set(key, mine)
  try { return await mine } finally { if (busy.get(key) === mine) busy.delete(key) }
}
async function buildNow(ctx: BuildCtx, src: SourceRecord, key: string): Promise<string> {
  if (await ctx.cache.ready(key)) return key
  const spec = readerSpec(src.reader)
  const build = BUILDERS[src.reader]
  if (!build) throw new Error(`读取器「${src.reader}」没有读法`)
  const t0 = performance.now()
  await ctx.cache.drop(key)
  await ctx.cache.builds.put({ key, state: 'building', reader: spec.id, readerVersion: spec.version, cacheVersion: spec.cacheVersion, catalog: null, createdAt: Date.now(), stats: {} })
  try {
    const body = await build(ctx, key, src)
    if (ctx.cancelled()) throw new Cancelled()
    const catalog: Catalog = { reader: spec.id, readerVersion: spec.version, ...body }
    await ctx.cache.builds.put({ key, state: 'ready', reader: spec.id, readerVersion: spec.version, cacheVersion: spec.cacheVersion, catalog, createdAt: Date.now(), stats: { buildMs: Math.round(performance.now() - t0), ...ctx.timing } })
    return key
  } catch (error) {
    await ctx.cache.drop(key)
    throw error
  }
}
