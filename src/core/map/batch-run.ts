// 一批写入合成一步历史、失败只补偿自己写的（P8-5D 步骤 5，执行规划 §6.1；第二次验收：不再整份快照覆盖）：批量里的好几次写入各自把自己的几件事交给这里，
// 全部成功才合成一步入历史；中途任何一次抛错 = 把这一批已经写进去的那几件换回改前的样子（只动这一批写过的东西，别处同时发生的修改原样保留），历史一步都不加。
// 纯逻辑：怎么把一步换回去（撤销同一套）由调用方（stores/map.ts 的 applyStep）接进来。
import { groupOf, type DrawStep } from './draw-history'

export interface BatchEnv {
  /** 一步历史入栈。 */
  push(step: DrawStep): void
  /** 把这一批写进去的几件按「撤销」的办法换回改前（只动这几件）。 */
  compensate(step: DrawStep): Promise<void>
}

const say = (e: unknown): string => (e instanceof Error ? e.message : String(e))

export function createBatch(env: BatchEnv) {
  let collector: DrawStep[] | null = null
  return {
    /** 单次写入要记历史时先问这里：在一批里 = 交给这一批（返回 true，调用方不要自己入栈）。 */
    collect(step: DrawStep): boolean { if (!collector) return false; collector.push(step); return true },
    get active(): boolean { return collector !== null },
    /** 跑一批：fn 里的写入共用一步历史；抛错 = 补偿这一批写过的、历史不动、把错误原样抛出去。 */
    async run<T>(fn: () => Promise<T> | T): Promise<T> {
      if (collector) return await fn() // 嵌套：并进外面那一批
      const parts: DrawStep[] = []
      collector = parts
      try {
        const r = await fn()
        collector = null
        const g = groupOf(parts)
        if (g) env.push(g)
        return r
      } catch (e) {
        collector = null
        const g = groupOf(parts)
        if (g) {
          try { await env.compensate(g) } catch (e2) {
            // 没能自动换回去：把已经写进去的部分记成一步历史，让用户自己撤销，并如实说明
            env.push(g)
            throw new Error(`${say(e)}（已写进去的部分没能自动退回：${say(e2)}；可以用「撤销」去掉）`, { cause: e2 })
          }
        }
        throw e
      }
    },
  }
}
