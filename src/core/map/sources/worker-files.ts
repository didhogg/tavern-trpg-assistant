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

/** 一组文件入库：返回原件表（原名、原相对路径、哈希、大小、类型、资产地址）。 */
export async function ingestFiles(db: TrpgDatabase, input: Array<{ path: string; file: Blob & { name?: string } }>, now: number): Promise<OriginalFile[]> {
  const out: OriginalFile[] = []
  for (const { path, file } of input) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const hash = await sha256Hex(bytes)
    const name = path.split('/').pop() ?? path
    const mime = originalMime(name, file.type || undefined)
    try {
      if (!(await db.blobs.get(hash))) await db.blobs.put({ hash, bytes, mime, size: bytes.length, createdAt: now })
    } catch (error) {
      if (error instanceof Error && /Quota/i.test(error.name + error.message)) throw new StorageFullError(`浏览器存储空间不够，「${path}」没存进去（${bytes.length} 字节）`)
      throw error
    }
    out.push({ hash, name, path, size: bytes.length, mime, asset: originalAssetPath(hash, name) })
  }
  return out
}

/** 按原件表取回一个文件；资产库里没有 = 报错（说清缺哪个）。 */
export async function loadFile(db: TrpgDatabase, f: OriginalFile): Promise<File> {
  const rec = await db.blobs.get(f.hash)
  if (!rec) throw new Error(`资产库里找不到原件「${f.path}」（${f.hash.slice(0, 12)}…）`)
  return new File([rec.bytes as Uint8Array<ArrayBuffer>], f.name, { type: rec.mime })
}
