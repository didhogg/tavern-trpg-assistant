import { TrpgError, type ErrorCode } from '../errors'
import type { KernelChange } from '../../schemas/kernel'
import type { KernelActorCompact } from './kernel-types'
import type { AssetScope } from '../files/asset-migrate'

export type SaveAction = { kind: 'save' | 'dirty' } | { kind: 'assets'; scope: AssetScope } | {
  kind: 'changes'
  changes: KernelChange[]
  expectedRevision: number
  compact: KernelActorCompact[]
  limit: number
}

export type SaveJob = SaveAction & { dbName: string; ownerKey: string }
export type BackgroundSave = (ownerKey: string, action: SaveAction) => Promise<boolean | null>

export type SaveReply =
  | { id: number; value: boolean | null }
  | { id: number; error: string; code?: ErrorCode; name?: string }
  | { ready: true }

/** 只传战役编号和本次变动的人物。整份快照由后台线程直接读写 IndexedDB。 */
export function backgroundSaves(pluginRoot: URL, dbName: string) {
  let opening: Promise<Worker | null> | undefined
  let sequence = 0
  const pending = new Map<number, { resolve: (value: boolean | null) => void; reject: (error: Error) => void }>()

  function open(): Promise<Worker | null> {
    if (typeof Worker === 'undefined') return Promise.resolve(null)
    return new Promise(resolve => {
      let worker: Worker
      try {
        worker = new Worker(new URL('dist/workspace-worker.js', pluginRoot), { type: 'module' })
      } catch (error) {
        console.warn('[trpg-assistant] 存档后台线程无法启动', error)
        resolve(null)
        return
      }
      let ready = false
      const fail = (error: Error) => {
        clearTimeout(timer)
        worker.terminate()
        for (const waiter of pending.values()) waiter.reject(error)
        pending.clear()
        if (ready) opening = undefined
        else resolve(null)
      }
      const timer = setTimeout(() => fail(new Error('存档后台线程启动超时')), 3000)
      worker.onerror = event => fail(new Error(event.message || '存档后台线程出错'))
      worker.onmessage = ({ data }: MessageEvent<SaveReply>) => {
        if ('ready' in data) { ready = true; clearTimeout(timer); resolve(worker); return }
        const waiter = pending.get(data.id)
        pending.delete(data.id)
        if ('error' in data) {
          const error = data.code ? new TrpgError(data.code, data.error) : new Error(data.error)
          if (data.name) error.name = data.name
          waiter?.reject(error)
        } else waiter?.resolve(data.value)
      }
    })
  }

  return async (ownerKey: string, action: SaveAction): Promise<boolean | null> => {
    const worker = await (opening ??= open())
    if (!worker) return null
    return new Promise((resolve, reject) => {
      const id = ++sequence
      pending.set(id, { resolve, reject })
      try { worker.postMessage({ id, dbName, ownerKey, ...action } satisfies SaveJob & { id: number }) }
      catch (error) { pending.delete(id); reject(error) }
    })
  }
}
