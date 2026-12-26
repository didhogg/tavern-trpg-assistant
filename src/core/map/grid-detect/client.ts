// 自动对齐的后台线程：用地图读取那个线程入口（map-reader-worker）单起一个实例，一次只算一张；
//   一次识别是一段几秒钟的同步计算，停它只有结束线程——【停止】、切图、退出工具都走 signal，结束后晚到的结果没有人收。
import type { GrayImage } from './grayImage'
import type { ImageSize } from './mapStretch'
import type { AlignmentResult } from './types'

export interface GridPicture { image: GrayImage; size: ImageSize }

export function detectInWorker(workerUrl: URL, picture: GridPicture, signal: AbortSignal, make: (url: URL) => Worker = (url) => new Worker(url, { type: 'module' })): Promise<AlignmentResult | null> {
  return new Promise((resolve, reject) => {
    const stopped = (): Error => new DOMException('自动对齐已停止', 'AbortError')
    if (signal.aborted) { reject(stopped()); return }
    const worker = make(workerUrl)
    const done = (): void => { clearTimeout(timer); signal.removeEventListener('abort', onAbort); worker.terminate() }
    const onAbort = (): void => { done(); reject(stopped()) }
    const timer = setTimeout(() => { done(); reject(new Error('找格线的后台线程 30 秒没有起来')) }, 30_000)
    signal.addEventListener('abort', onAbort, { once: true })
    worker.onerror = (e) => { done(); reject(new Error(`找格线的后台线程出错：${e.message}`)) }
    worker.onmessage = (e: MessageEvent<{ ready?: boolean; id?: number; ok?: unknown; err?: string }>) => {
      if (e.data.ready) { clearTimeout(timer); worker.postMessage({ id: 1, op: 'gridDetect', picture }, [picture.image.data.buffer]); return }
      done()
      if (e.data.err !== undefined) reject(new Error(e.data.err)); else resolve(e.data.ok as AlignmentResult | null)
    }
  })
}
