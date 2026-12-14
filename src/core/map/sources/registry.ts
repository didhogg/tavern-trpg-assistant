// 读取器登记表（P8-F F1，勘测 v2 §5、§6）：一个读取核心只登记一次，声明它能读出底图、数据哪一类（可以两类都有）。
//   认领顺序 = 这张表的顺序：先认工程 / 自带结构的格式，最后剩下的文件逐个交给 GDAL 自己判断认不认得（不写 GDAL 格式清单）。
//   cacheVersion：读取器的读法或缓存内容改了就加一，旧缓存自动作废、从原件重建。
import { GDAL_LIB, GDAL_VERSION } from './readers/gdal'
import type { OriginalFile, SourceRecord } from './types'

export interface ReaderSpec {
  id: string
  lib: string
  version: string
  cacheVersion: number
  families: Array<'base' | 'data'>
  /** 在主线程能做的粗认（按文件名）；需要读内容才能认的交给后台线程（worker.ts claim）。 */
  label: string
}

export const READERS: readonly ReaderSpec[] = [
  { id: 'qgis', lib: 'fast-xml-parser（工程结构）+ GDAL（数据与筛选）', version: '5.12.1', cacheVersion: 1, families: ['base', 'data'], label: 'QGIS 工程' },
  { id: 'uvtt', lib: 'atlas-vtt（校验）', version: 'vendored', cacheVersion: 1, families: ['base', 'data'], label: 'Universal VTT' },
  { id: 'geojson', lib: 'GeoJSON（RFC 7946，原样 JSON）', version: '1', cacheVersion: 1, families: ['data'], label: 'GeoJSON' },
  { id: 'image', lib: '浏览器图片解码', version: '1', cacheVersion: 1, families: ['base'], label: '图片' },
  { id: 'gdal', lib: GDAL_LIB, version: GDAL_VERSION, cacheVersion: 1, families: ['base', 'data'], label: 'GDAL' },
]

export const readerSpec = (id: string): ReaderSpec => {
  const r = READERS.find((x) => x.id === id)
  if (!r) throw new Error(`没有登记的读取器：${id}`)
  return r
}

/** 缓存键：读取器 + 版本 + 缓存版本 + 入口与依赖的（路径, 哈希）+ 读法参数。同样输入 = 同一键，各战役共享。 */
export async function cacheKey(source: Pick<SourceRecord, 'reader' | 'entry' | 'deps' | 'open'>, files: OriginalFile[]): Promise<string> {
  const spec = readerSpec(source.reader)
  const byPath = new Map(files.map((f) => [f.path, f.hash]))
  const part = (p: string): [string, string] => [p, byPath.get(p) ?? '']
  const input = JSON.stringify([spec.id, spec.version, spec.cacheVersion, part(source.entry), [...source.deps].sort().map(part), canonical(source.open)])
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function canonical(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canonical)
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical((v as Record<string, unknown>)[k])]))
  return v
}
