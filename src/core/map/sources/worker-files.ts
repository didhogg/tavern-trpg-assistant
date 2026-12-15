// 原件入库与取回（P8-F F1，后台线程用）：任何文件都按 SHA-256 原样存进用户库的 blobs 表（同内容只存一份）；
//   读取器要用时按路径 → 哈希 → 字节取回成 File。存储空间不够直接报错，不改存别的东西。
import type { TrpgDatabase } from '../../db'
import { originalAssetPath, originalMime } from '../../files/asset-ref'
import type { OriginalFile } from './types'

export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', bytes as Uint8Array<ArrayBuffer>)
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export class StorageFullError extends Error {}

/**
 * 一组文件入库：返回原件表（原名、原相对路径、哈希、大小、类型、资产地址），
 * 以及这一批新存进去的哈希（资产库里原来没有的）——导入确认时没分配到任何地图上的、取消导入时的，只清这些，原来就有的不动。
 */
export async function ingestFiles(db: TrpgDatabase, input: Array<{ path: string; file: Blob | ArrayBuffer }>, now: number): Promise<{ files: OriginalFile[]; added: string[] }> {
  const out: OriginalFile[] = []
  const added = new Set<string>()
  for (const { path, file } of input) {
    let bytes: Uint8Array
    // 读不到字节（文件被移动 / 删除、浏览器不给读）：写明是哪个文件、浏览器报的原话，和「格式不认」分开
    try { bytes = new Uint8Array(file instanceof ArrayBuffer ? file : await file.arrayBuffer()) }
    catch (error) { throw new Error(`读不到文件「${path}」：${error instanceof Error ? `${error.name}：${error.message}` : String(error)}`, { cause: error }) }
    const hash = await sha256Hex(bytes)
    const name = path.split('/').pop() ?? path
    const mime = originalMime(name, file instanceof ArrayBuffer ? undefined : file.type || undefined)
    try {
      if (!(await db.blobs.get(hash))) { await db.blobs.put({ hash, bytes, mime, size: bytes.length, createdAt: now }); added.add(hash) }
    } catch (error) {
      if (error instanceof Error && /Quota/i.test(error.name + error.message)) throw new StorageFullError(`浏览器存储空间不够，「${path}」没存进去（${bytes.length} 字节）`)
      throw error
    }
    out.push({ hash, name, path, size: bytes.length, mime, asset: originalAssetPath(hash, name) })
  }
  return { files: out, added: [...added] }
}

/**
 * 原件字节（后台线程里用）：直接拿资产库里的字节，不包成 File / Blob——WebKit 读不了约 100 MB 以上的内存 Blob
 * （实测 110 MB 的 OBJ 报 NotReadableError，界面线程和后台线程都一样）。只有库自己必须要 Blob 时才在那一处现包。
 */
export class OriginalBytes {
  constructor(readonly name: string, readonly type: string, readonly bytes: Uint8Array) {}
  get size(): number { return this.bytes.length }
  async arrayBuffer(): Promise<ArrayBuffer> {
    const b = this.bytes
    return (b.byteOffset === 0 && b.byteLength === b.buffer.byteLength ? b.buffer : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) as ArrayBuffer
  }
  async text(): Promise<string> { return new TextDecoder().decode(this.bytes) }
  slice(start?: number, end?: number): OriginalBytes { return new OriginalBytes(this.name, this.type, this.bytes.subarray(start ?? 0, end ?? this.bytes.length)) }
  /** 给只收 Blob 的库（浏览器图片解码等）；大文件在 WebKit 可能读不了，调用处要接住错误。 */
  blob(): Blob { return new Blob([this.bytes as Uint8Array<ArrayBuffer>], { type: this.type }) }
}

/** 按原件表取回一个原件；资产库里没有 = 报错（说清缺哪个）。 */
export async function loadFile(db: TrpgDatabase, f: OriginalFile): Promise<OriginalBytes> {
  const rec = await db.blobs.get(f.hash)
  if (!rec) throw new Error(`资产库里找不到原件「${f.path}」（${f.hash.slice(0, 12)}…）`)
  return new OriginalBytes(f.name, rec.mime, rec.bytes)
}
