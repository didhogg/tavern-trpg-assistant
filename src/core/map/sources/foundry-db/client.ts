// 新库的读法（LevelReader）：起一个后台线程，读完、出错、取消都关掉。一个合集一个线程，互不影响。
import type { LevelReader } from '../readers/foundry-db'
import type { LevelReply } from './worker'

export const LEVEL_WORKER = 'foundry-db-worker.js'
export function levelReader(workerUrl: URL, make: (url: URL) => Worker = (url) => new Worker(url, { type: 'module' })): LevelReader {
  return async function* (files, signal, warn) {
    signal?.throwIfAborted()
    const worker = make(workerUrl), inbox: LevelReply[] = []
    let wake: () => void = () => undefined
    const put = (m: LevelReply): void => { inbox.push(m); wake() }, stop = (): void => wake()
    const timer = setTimeout(() => put({ err: '读数据库的后台线程 30 秒没有起来' }), 30_000)
    worker.onmessage = (e: MessageEvent<LevelReply>) => put(e.data)
    worker.onerror = (e) => put({ err: `读数据库的后台线程出错：${e.message}` })
    signal?.addEventListener('abort', stop, { once: true })
    try {
      for (;;) {
        while (!inbox.length && !signal?.aborted) await new Promise<void>((r) => { wake = r })
        signal?.throwIfAborted()
        const m = inbox.shift()!
        if ('ready' in m) { clearTimeout(timer); worker.postMessage({ files: [...files] }) }
        else if ('warn' in m) warn?.(m.warn)
        else if ('err' in m) throw new Error(m.err)
        else if ('done' in m) return
        else yield* m.rows
      }
    } finally { clearTimeout(timer); signal?.removeEventListener('abort', stop); worker.terminate() }
  }
}
