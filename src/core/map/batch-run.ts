// 一批写入合成一步历史、失败整批退回（P8-5D 步骤 5，执行规划 §6.1）：批量里的好几次写入各自把自己的几件事交给这里，
// 全部成功才合成一步入历史；中途任何一次抛错 = 已经写进去的退回原样、历史一步都不加。纯逻辑，状态读写由调用方（stores/map.ts）接进来。
import { groupOf, type DrawStep } from './draw-history'

export interface BatchEnv<S> {
  /** 取现在的数据原样（失败时退回用）。 */
  snapshot(): S
  /** 把数据换回给定的原样。 */
  restore(s: S): void
  /** 一步历史入栈。 */
  push(step: DrawStep): void
  /** 数据现在和这份原样一样吗（没动过就不用退回）。 */
  same(a: S, b: S): boolean
}

export function createBatch<S>(env: BatchEnv<S>) {
  let collector: DrawStep[] | null = null
  return {
    /** 单次写入要记历史时先问这里：在一批里 = 交给这一批（返回 true，调用方不要自己入栈）。 */
    collect(step: DrawStep): boolean { if (!collector) return false; collector.push(step); return true },
    get active(): boolean { return collector !== null },
    /** 跑一批：fn 里的写入共用一步历史；抛错 = 退回原样、历史不动、把错误原样抛出去。 */
    async run<T>(fn: () => Promise<T> | T): Promise<T> {
      if (collector) return await fn() // 嵌套：并进外面那一批
      const parts: DrawStep[] = []
      const before = env.snapshot()
      collector = parts
      try {
        const r = await fn()
        collector = null
        const g = groupOf(parts)
        if (g) env.push(g)
        return r
      } catch (e) {
        collector = null
        const now = env.snapshot()
        if (!env.same(now, before)) { try { env.restore(before) } catch (e2) { console.error('[trpg-assistant] 批量失败后退回原样也没成功', e2) } }
        throw e
      }
    },
  }
}
