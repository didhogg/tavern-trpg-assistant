// 视野的后台线程：沿途探索、探索图编码。构建时单独打包成 dist/sight-worker.js（vite.config.ts）。
import { paintMemory, type Memory } from './explored'
import { ViewCache } from './sight-visibility'
import { walkAll } from './walk-explore'
import type { SightReply, SightRequest } from './sight-client'
import type { SceneLightingFacts } from './scene-view'

const post = (r: SightReply, move: Transferable[] = []): void => { (self as unknown as { postMessage(r: SightReply, t: Transferable[]): void }).postMessage(r, move) }
const cache = new ViewCache()
/** 墙留着：几千段，没变就不再传。 */
let walls: SceneLightingFacts['walls'] = []

async function encode(m: Memory): Promise<Uint8Array> {
  const canvas = new OffscreenCanvas(m.width, m.height)
  paintMemory(canvas, m)
  return new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer())
}
self.onmessage = async (e: MessageEvent<SightRequest>) => {
  const q = e.data
  try {
    if (q.op === 'encode') { const bytes = await encode(q.memory); post({ id: q.id, bytes }, [bytes.buffer]); return }
    if (q.walls) walls = q.walls
    const growth = walkAll({ ...q.job, facts: { ...q.job.facts, walls } }, cache)
    post({ id: q.id, growth }, growth ? [growth.bytes.buffer] : [])
  } catch (error) { post({ id: q.id, err: error instanceof Error ? error.message : String(error) }) }
}
;(self as unknown as { postMessage(m: unknown): void }).postMessage({ ready: 'sight' })
