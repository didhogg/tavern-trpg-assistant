// 安装完成前先备好结算缓存。正在下载另一种语言时先等它发布，再按最终版本准备两边。
// 队列只接受当前会话的资料变更，不把旧版留下的全量待办带进酒馆启动。
import { getSource, kernelDataSource, SOURCES } from '../../library/sources'
import type { KernelPrecompute, PrecomputeProgress, PrecomputeReport } from './precompute'
import { PrecomputeViewChanged } from './precompute-companion'
import { PrecomputeQueue } from './precompute-queue'

export function convertSchedule(precompute: () => Pick<KernelPrecompute, 'run'>, installing: () => boolean) {
  const reporters = new Set<(p: PrecomputeProgress) => void>()
  const reports = new Map<string, PrecomputeReport>()
  const errors = new Map<string, unknown>()
  const queue: PrecomputeQueue = new PrecomputeQueue(async (codeSet, mode, signal) => {
    try {
      const report = await precompute().run({ codeSet, mode, signal, onProgress: (p) => {
        if (mode === 'full') for (const notify of reporters) notify(p)
      } })
      if (mode === 'full' && !report.cancelled && !signal.aborted) {
        reports.set(codeSet, report)
        errors.delete(codeSet)
      }
      return report
    } catch (error) {
      if (error instanceof PrecomputeViewChanged && !signal.aborted) {
        queue.trigger(codeSet, mode)
        return
      }
      if (mode === 'full' && !signal.aborted) errors.set(codeSet, error)
      throw error
    }
  }, 5000, installing)
  return {
    queue,
    async afterInstall(setId: string, signal: AbortSignal, onProgress: (p: PrecomputeProgress) => void): Promise<PrecomputeReport[]> {
      signal.throwIfAborted()
      const codeSets = setId === kernelDataSource().id
        ? SOURCES.filter((s) => s.kind === 'official').map((s) => s.codeSet)
        : [getSource(setId).codeSet]
      for (const codeSet of codeSets) { reports.delete(codeSet); errors.delete(codeSet); queue.trigger(codeSet, 'full') }
      const report = (p: PrecomputeProgress): void => { if (!signal.aborted) onProgress(p) }
      const cancel = (): void => {
        reporters.delete(report)
        if (!reporters.size) queue.cancelFull()
      }
      reporters.add(report)
      signal.addEventListener('abort', cancel, { once: true })
      try {
        await queue.settled()
        signal.throwIfAborted()
        return codeSets.map((codeSet) => {
          if (errors.has(codeSet)) throw errors.get(codeSet)
          const result = reports.get(codeSet)
          if (!result) throw new Error(`资料已发布，${codeSet} 的结算准备未完成`)
          return result
        })
      } finally {
        signal.removeEventListener('abort', cancel)
        reporters.delete(report)
      }
    },
  }
}
