// 原件入库与取回（P8-F F1，后台线程用）：任何文件都按 SHA-256 原样存进用户库的 blobs 表（同内容只存一份）；
//   读取器要用时按路径 → 哈希 → 字节取回成 File。存储空间不够直接报错，不改存别的东西。
import type { TrpgDatabase } from '../../db'
import { originalAssetPath, originalMime } from '../../files/asset-ref'
import { sniffImageMime } from '../../files/images'
import { fileStoreOf, hashFile } from '../../files/file-store'
import { TrpgError } from '../../errors'
import type { OriginalFile } from './types'

const HEAD = 64 * 1024
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', bytes as Uint8Array<ArrayBuffer>)
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export class StorageFullError extends Error {}

/** 一个读不到字节的文件（访问失败，不是格式不认）：路径 + 浏览器报的原话。 */
export interface UnreadFile { path: string; reason: string }

/**
 * 一组文件入库：返回原件表（原名、原相对路径、哈希、大小、类型、资产地址），
 * 以及这一批新存进去的哈希（资产库里原来没有的）——导入确认时没分配到任何地图上的、取消导入时的，只清这些，原来就有的不动。
 * 读不到字节的文件（被移动 / 删除、浏览器不给读，例如文件夹里的系统文件）单独列进 unreadable，其余照常入库：一个文件读不到不拖垮整批。
 */
/** pending = 导入确认前先存的：记进待清单，成了由调用方划掉；强退的下次打开清。 */
export async function ingestFiles(db: TrpgDatabase, input: Array<{ path: string; file: Blob | ArrayBuffer }>, now: number, pending = false): Promise<{ files: OriginalFile[]; added: string[]; unreadable: UnreadFile[] }> {
  const out: OriginalFile[] = []
  const added = new Set<string>()
  const unreadable: UnreadFile[] = []
  const store = fileStoreOf(db)
  for (const { path, file } of input) {
    const data = file instanceof ArrayBuffer ? new Uint8Array(file) : file
    const size = data instanceof Uint8Array ? data.length : data.size
    let hash: string, head: Uint8Array
    // 读不到字节：写明是哪个文件、浏览器报的原话，和「格式不认」分开
    try {
      head = data instanceof Uint8Array ? data.subarray(0, HEAD) : new Uint8Array(await data.slice(0, HEAD).arrayBuffer())
      hash = await hashFile(data)
    } catch (error) { unreadable.push({ path, reason: error instanceof Error ? `${error.name}：${error.message}` : String(error) }); continue }
    const name = path.split('/').pop() ?? path
    const named = originalMime(name, file instanceof ArrayBuffer ? undefined : file.type || undefined)
    // 浏览器没给类型（压缩包里的文件）、扩展名又没登记（.jpeg）：按内容认图片
    const mime = named === 'application/octet-stream' ? sniffImageMime(head) ?? named : named
    try {
      if ((await store.put(data, mime, { hash, createdAt: now, keep: pending })).created) added.add(hash)
      if (pending) store.release(hash)
    } catch (error) {
      if (error instanceof TrpgError && error.code === 'E_QUOTA') throw new StorageFullError(`浏览器存储空间不够，「${path}」没存进去（${size} 字节）`)
      throw error
    }
    out.push({ hash, name, path, size, mime, asset: originalAssetPath(hash, name) })
  }
  return { files: out, added: [...added], unreadable }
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
/** 后台线程从资产库整份读出原件的次数和字节（给取证用：资产库一条记录只能整份读）。 */
export const fileReads = { count: 0, bytes: 0, hits: 0 }
/**
 * 同一批的认领和建缓存会各读一遍同一份原件（资产库一条记录只能整份读出来）：最近读的 2 份留在内存里，认领接着建缓存时不再读第二遍。
 * 10 秒没人再要就放掉；留着的最多 2 份，不会越积越多。
 */
const recent = new Map<string, OriginalBytes>()
let idle: ReturnType<typeof setTimeout> | undefined
export const releaseLoaded = (): void => { clearTimeout(idle); recent.clear() }
/** 后台线程读不到宿主接口：存在宿主的那一份向界面线程要（worker.ts 装上），一次只要一份。 */
export const remoteFile: { read?: (hash: string) => Promise<Uint8Array> } = {}
/** 前一份回来了（成败都算）才要下一份。 */
export function oneAtATime<T>(ask: (key: string) => Promise<T>): (key: string) => Promise<T> {
  let turn: Promise<unknown> = Promise.resolve()
  return (key) => {
    const next = turn.then(() => ask(key))
    turn = next.catch(() => undefined)
    return next
  }
}
export async function loadFile(db: TrpgDatabase, f: OriginalFile): Promise<OriginalBytes> {
  const hit = recent.get(f.hash)
  if (hit) { recent.delete(f.hash); recent.set(f.hash, hit); fileReads.hits++; return hit }
  const rec = await db.blobs.get(f.hash)
  if (!rec) throw new Error(`资产库里找不到原件「${f.path}」（${f.hash.slice(0, 12)}…）`)
  let bytes = rec.bytes
  try { bytes ??= remoteFile.read ? await remoteFile.read(f.hash) : (await fileStoreOf(db).get(f.hash))!.bytes }
  catch (error) { throw new Error(`原件「${f.path}」（${f.hash.slice(0, 12)}…）取不到：${error instanceof Error ? error.message : String(error)}`, { cause: error }) }
  fileReads.count++; fileReads.bytes += bytes.byteLength
  const got = new OriginalBytes(f.name, rec.mime, bytes)
  recent.set(f.hash, got)
  while (recent.size > 2) recent.delete(recent.keys().next().value as string)
  clearTimeout(idle); idle = setTimeout(releaseLoaded, 10_000) // 10 秒没人再要就放掉
  return got
}
