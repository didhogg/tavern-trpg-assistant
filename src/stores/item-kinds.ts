// 加物品窗口的「大类」后台计算缓存（第 2 批 §5.3）：分批算作者给的物品类型（pickKinds），一批 800 件，批间让出去。
// 按「战役资料库设置 + library.generation」认；同一时间只算一份；算过留内存，换战役 / 装卸资料 / 改自制后重算；失败可重试。
import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import type { EntryRef } from '../library/scopes'

export const KINDS_BATCH = 800
export interface KindRow { key: string; ref: EntryRef }
export type KindLoader = (refs: EntryRef[]) => Promise<Array<string | null>>
export interface KindEnsureOpts { batchSize?: number; yield?: () => Promise<void> }

/** 缓存键：战役资料库设置 + library.generation（换战役 / 资料库设置 / 装卸资料 / 改自制条目都会变）。 */
export const kindsCacheKey = (library: unknown, generation: number): string => JSON.stringify({ library, generation })

const message = (e: unknown): string => (e instanceof Error ? e.message : String(e))
/** 批之间让出一帧（页面还能响应点击 / 搜索；只让 0ms 定时器时测试和用户在长批次后仍可能点不进去）。 */
const defaultYield = (): Promise<void> => new Promise((resolve) => {
  const raf = (globalThis as { requestAnimationFrame?: (cb: () => void) => number }).requestAnimationFrame
  if (raf) raf(() => setTimeout(resolve, 0))
  else setTimeout(resolve, 0)
})

interface ActiveJob { key: string; cancelled: boolean; promise: Promise<void> }

export const useItemKindsStore = defineStore('item-kinds', () => {
  const status = ref<'idle' | 'working' | 'ready' | 'error'>('idle')
  const error = ref<string | null>(null)
  /** 当前这次（或最近一次）算好的大类：行键 → 官方物品类型（算不出 = null）。 */
  const kinds = shallowRef<Record<string, string | null>>({})
  const cacheKey = ref('')
  const caches = new Map<string, Record<string, string | null>>()
  let active: ActiveJob | null = null

  /** 某一行现在算出来的大类；没算完 / 算不出 = null。 */
  const kindOf = (rowKey: string): string | null => kinds.value[rowKey] ?? null
  const isReady = (key: string): boolean => cacheKey.value === key && status.value === 'ready'
  const isWorking = (key: string): boolean => cacheKey.value === key && status.value === 'working'
  const errorOf = (key: string): string | null => (cacheKey.value === key && status.value === 'error' ? error.value : null)

  function remember(key: string, map: Record<string, string | null>): void {
    caches.set(key, map)
    cacheKey.value = key
    kinds.value = map
  }

  async function run(key: string, rows: KindRow[], load: KindLoader, opts: KindEnsureOpts, job: ActiveJob): Promise<void> {
    const batchSize = opts.batchSize ?? KINDS_BATCH
    const yieldFn = opts.yield ?? defaultYield
    const out: Record<string, string | null> = {}
    try {
      for (let i = 0; i < rows.length; i += batchSize) {
        if (job.cancelled) return
        const batch = rows.slice(i, i + batchSize)
        const got = await load(batch.map((r) => r.ref))
        if (job.cancelled) return
        if (!Array.isArray(got)) throw new Error('大类没有算出来')
        batch.forEach((r, j) => { const k = got[j]; out[r.key] = k === null || k === undefined || k === '' ? null : String(k) })
        if (i + batchSize < rows.length) await yieldFn()
      }
      if (job.cancelled) return
      remember(key, out)
      error.value = null
      status.value = 'ready'
    } catch (e) {
      if (job.cancelled) return
      cacheKey.value = key
      kinds.value = {}
      error.value = message(e)
      status.value = 'error'
    }
  }

  /**
   * 算这一批行的大类（缓存里有就直接用）。
   * 同一个 key 正在算 = 共用同一次（不重复调用 load）；同时只跑一份，另一个 key 等上一份停下再开始。
   */
  function ensure(key: string, rows: KindRow[], load: KindLoader, opts: KindEnsureOpts = {}): Promise<void> {
    const hit = caches.get(key)
    if (hit) {
      cacheKey.value = key
      kinds.value = hit
      error.value = null
      status.value = 'ready'
      return Promise.resolve()
    }
    if (active && active.key === key && !active.cancelled) return active.promise
    const prior = active ? active.promise.catch(() => undefined) : Promise.resolve()
    if (active) active.cancelled = true
    cacheKey.value = key
    kinds.value = {}
    error.value = null
    status.value = 'working'
    const job: ActiveJob = { key, cancelled: false, promise: Promise.resolve() }
    job.promise = prior.then(async () => {
      if (job.cancelled) return
      status.value = 'working'
      await run(key, rows, load, opts, job)
    }).finally(() => { if (active === job) active = null })
    active = job
    return job.promise
  }

  return { status, error, kinds, cacheKey, kindOf, isReady, isWorking, errorOf, ensure }
})
