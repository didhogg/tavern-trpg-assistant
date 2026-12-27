// 单元 3 · A 测试共用：把一组「路径 → 内容」或一个真实目录变成导入输入。真实目录只读，字节用到才读。
import { openAsBlob, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { ImportInput } from '../../src/core/map/content/import'

export const SAMPLES = join(import.meta.dirname, '../../work/map-samples/单元3-待看')
export const REFERENCE = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据'
export const id = (k: string): string => k.padEnd(16, '0').slice(0, 16)
export const lines = (...docs: unknown[]): string => docs.map((d) => JSON.stringify(d)).join('\n')
export const files = (tree: Record<string, unknown>): ImportInput[] => Object.entries(tree).map(([path, v]) => ({ path, file: new Blob([typeof v === 'string' ? v : JSON.stringify(v)]) }))
export const folder = (dir: string, as = 'pkg'): Promise<ImportInput[]> => Promise.all(readdirSync(dir, { withFileTypes: true, recursive: true }).filter((e) => e.isFile() && !e.name.startsWith('.')).map(async (e) => { const full = join(e.parentPath, e.name); return { path: `${as}${full.slice(dir.length)}`, file: await openAsBlob(full) } }))
