// 酒馆只在有安装/补算任务时联系本机助手。Tauri 不回退到界面线程跑整批换算。
import { officialSourceOf } from '../../library/sources'
import type { LibraryRevisionStore } from '../../library/revision'
import type { KernelPrecompute, PrecomputeProgress, PrecomputeReport } from './precompute'

export const COMPANION_CONFIG = 'precompute-companion.local.json'

export interface CompanionJob {
  dbName: string
  revision: string
  codeSet: string
  mode: 'full' | 'changed'
  rule: string
  fingerprint: string
  origin: string
  token: string
}

export type CompanionMessage =
  | { progress: PrecomputeProgress }
  | { result: PrecomputeReport }
  | { error: string; changed?: boolean }

export class PrecomputeViewChanged extends Error {}

export function companionRow(key: string, job: Pick<CompanionJob, 'revision' | 'codeSet'>): boolean {
  return /^(kc|kc-failed|kc-meta|kc-importable):/.test(key)
    || key === (job.revision === 'rev-legacy' ? '' : `rev:${job.revision}:`) + `english:${officialSourceOf(job.codeSet).id}`
}

type RunOptions = NonNullable<Parameters<KernelPrecompute['run']>[0]>

export function companionPrecompute(local: KernelPrecompute, revisions: LibraryRevisionStore, pluginRoot: URL): Pick<KernelPrecompute, 'run'> {
  return {
    async run(opts: RunOptions = {}) {
      const codeSet = opts.codeSet ?? 'cn'
      const required = location.protocol === 'tauri:' || /^tauri\.localhost$/.test(location.hostname)
      const config = await fetch(new URL(COMPANION_CONFIG, pluginRoot), { cache: 'no-store', signal: opts.signal })
        .then(async r => r.ok ? await r.json() as { port?: number; token?: string } : null)
        .catch((error: unknown) => {
          opts.signal?.throwIfAborted()
          if (required) throw new Error('读取本机结算助手配置失败，请先启动助手', { cause: error })
          return null
        })
      if (!config) {
        if (required) throw new Error('资料已收好。请启动本机结算助手，再重试准备结算')
        return local.run(opts)
      }
      if (typeof config.port !== 'number' || !Number.isInteger(config.port) || config.port < 1024 || config.port > 65535
        || typeof config.token !== 'string' || !/^[\da-f]{64}$/.test(config.token)) {
        throw new Error('本机结算助手配置无效，请重启助手')
      }
      const { port, token } = config
      opts.signal?.throwIfAborted()
      const input = await local.identity(codeSet, opts.view)
      opts.signal?.throwIfAborted()
      const worker = new Worker(new URL('dist/precompute-transfer.js', pluginRoot), { type: 'module' })
      return new Promise<PrecomputeReport>((resolve, reject) => {
        // 中断由 worker 送到助手；无应答的任务最多等到超时才清窗。
        const stop = () => worker.postMessage('cancel')
        const finish = () => { worker.terminate(); opts.signal?.removeEventListener('abort', stop) }
        worker.onerror = (e) => { finish(); reject(new Error(e.message || '本机结算助手传送线程无法启动')) }
        worker.onmessage = ({ data }: MessageEvent<CompanionMessage>) => {
          if ('progress' in data) { opts.onProgress?.(data.progress); return }
          finish()
          if (opts.signal?.aborted) reject(opts.signal.reason)
          else if ('error' in data) reject(data.changed ? new PrecomputeViewChanged(data.error) : new Error(data.error))
          else { revisions.rows.reset(); resolve(data.result) }
        }
        opts.signal?.addEventListener('abort', stop, { once: true })
        worker.postMessage({
          dbName: revisions.db.name, codeSet, mode: opts.mode ?? 'full', ...input,
          origin: `http://127.0.0.1:${port}`, token,
        } satisfies CompanionJob)
      })
    },
  }
}
