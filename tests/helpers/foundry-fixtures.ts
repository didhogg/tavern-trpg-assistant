// 单元 3 · A 测试共用：把一组「路径 → 内容」或一个真实目录变成导入输入。真实目录只读，字节用到才读。
import { openAsBlob, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { createContext, Script } from 'node:vm'
import { build } from 'esbuild'
import { foundryDbBundle } from '../../tools/foundry-db-bundle.mjs'
import { levelReader } from '../../src/core/map/sources/foundry-db/client'
import type { ImportInput } from '../../src/core/map/content/import'

export const SAMPLES = join(import.meta.dirname, '../../work/map-samples/单元3-待看')
export const REFERENCE = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据'
export const id = (k: string): string => k.padEnd(16, '0').slice(0, 16)
export const lines = (...docs: unknown[]): string => docs.map((d) => JSON.stringify(d)).join('\n')
export const files = (tree: Record<string, unknown>): ImportInput[] => Object.entries(tree).map(([path, v]) => ({ path, file: new Blob([typeof v === 'string' ? v : JSON.stringify(v)]) }))
export const folder = (dir: string, as = 'pkg'): Promise<ImportInput[]> => Promise.all(readdirSync(dir, { withFileTypes: true, recursive: true }).filter((e) => e.isFile() && !e.name.startsWith('.')).map(async (e) => { const full = join(e.parentPath, e.name); return { path: `${as}${full.slice(dir.length)}`, file: await openAsBlob(full) } }))

// ───────── 新库：跑打包好的那个后台线程文件 ─────────

let built: Promise<Script> | undefined
/** 和发布时同一份打包定义；放进一个只有网页能力的空环境里跑：没有 require、process、Buffer、node 模块，缺了什么当场报错。 */
export async function levelWorker(): Promise<{ read: ReturnType<typeof levelReader>; /** 还开着的线程数。 */ alive: () => number }> {
  const script = await (built ??= build({ ...foundryDbBundle(), write: false, outdir: 'out', format: 'iife', logLevel: 'silent' }).then((r) => new Script(r.outputFiles![0]!.text)))
  let alive = 0
  const make = (): Worker => {
    alive++
    let open = true
    const outer = { onmessage: null, onerror: null, terminate: () => { if (open) alive--; open = false }, postMessage: (m: unknown) => { inner.onmessage!({ data: m }) } } as unknown as Worker
    const inner: { onmessage?: (e: { data: unknown }) => void; postMessage: (m: unknown) => void } = { postMessage: (m) => { const data: unknown = structuredClone(m); setImmediate(() => { if (open) outer.onmessage?.({ data } as MessageEvent) }) } }
    script.runInContext(createContext({ self: inner, TextDecoder, TextEncoder, Blob }))
    return outer
  }
  return { read: levelReader(new URL('file:///foundry-db-worker.js'), make), alive: () => alive }
}
