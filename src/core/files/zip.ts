// 插件自己的打包格式：逐份写（fflate 的流式 Zip）、按目录逐份读（unzipit），整包不进内存。
import { strToU8, Zip, ZipDeflate } from 'fflate'
import { BlobReader, unzipRaw, type ZipEntry } from 'unzipit'
import { TrpgError } from '../errors'

/** 这个环境里单个文件能从页面存到本机的上限（字节）；超过就在动手前说明。B1 收尾量完再填。 */
export const MAX_EXPORT_BYTES = Number.POSITIVE_INFINITY

export function assertExportable(bytes: number, max = MAX_EXPORT_BYTES): void {
  if (bytes > max) throw new TrpgError('E_QUOTA', `太大，存不出来：这次要导出约 ${Math.ceil(bytes / 1e6)} MB，单个文件最多 ${Math.floor(max / 1e6)} MB`)
}

/** 一份要打包的内容：文字、字节，或用到时才取的字节。 */
export type ZipSource = string | Uint8Array | (() => Promise<Uint8Array>)

const PIECE = 4 * 1024 * 1024

/** 固定的压缩级别与文件时间，保证同一内容得到逐字节相同的包。 */
export async function writeZip(files: Record<string, ZipSource>): Promise<Blob> {
  const parts: Blob[] = []
  let pending: Uint8Array[] = [], held = 0, failed: unknown
  const flush = (): void => { if (pending.length) { parts.push(new Blob(pending as BlobPart[])); pending = []; held = 0 } }
  const zip = new Zip((error, chunk) => {
    if (error) { failed = error; return }
    pending.push(chunk); held += chunk.length
    if (held >= PIECE) flush()
  })
  for (const name of Object.keys(files).sort()) {
    const source = files[name]!
    const data = typeof source === 'string' ? strToU8(source) : typeof source === 'function' ? await source() : source
    const entry = new ZipDeflate(name, { level: 6 })
    entry.mtime = new Date(1980, 0, 1, 0, 0, 0)
    zip.add(entry)
    for (let at = 0; ; at += PIECE) {
      const last = at + PIECE >= data.length
      entry.push(data.subarray(at, at + PIECE), last)
      if (last) break
      await new Promise((r) => setTimeout(r, 0))
    }
    if (failed) throw failed
  }
  zip.end()
  if (failed) throw failed
  flush()
  return new Blob(parts, { type: 'application/zip' })
}

export interface ZipReader {
  names: string[]
  has(name: string): boolean
  /** 解这一份（用到才解）。 */
  read(name: string): Promise<Uint8Array>
  size(name: string): number
  /** JSON 文件；没有 = undefined。 */
  json(name: string): Promise<unknown>
}

const notZip = (): TrpgError => new TrpgError('E_NOT_ZIP', '无法识别：这不是 TRPG 跑团助手的文件')

/** 只读目录。 */
export async function openZip(input: Blob | Uint8Array): Promise<ZipReader> {
  let entries: ZipEntry[]
  try {
    ({ entries } = await unzipRaw(new BlobReader(input instanceof Uint8Array ? new Blob([input as BlobPart]) : input)))
  } catch { throw notZip() }
  const byName = new Map(entries.filter((e) => !e.isDirectory).map((e) => [e.name, e]))
  const read = async (name: string): Promise<Uint8Array> => {
    const entry = byName.get(name)
    if (!entry) throw new TrpgError('E_BAD_CONTENT', `文件内容损坏：缺 ${name}`)
    try { return new Uint8Array(await entry.arrayBuffer()) } catch { throw new TrpgError('E_BAD_CONTENT', `文件内容损坏：${name} 解不开`) }
  }
  return {
    names: [...byName.keys()],
    has: (name) => byName.has(name),
    read,
    size: (name) => byName.get(name)?.size ?? 0,
    async json(name) {
      if (!byName.has(name)) return undefined
      const bytes = await read(name)
      try { return JSON.parse(new TextDecoder().decode(bytes)) } catch { throw new TrpgError('E_BAD_CONTENT', `文件内容损坏：${name} 无法解析`) }
    },
  }
}
