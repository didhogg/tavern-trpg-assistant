// 用户文件的唯一读写处（P8-rendering 单元 3 · B1）。记录都在图片表 blobs；字节放哪由这里按大小定：
//   有宿主专用存储（TauriTavern）且不小于 HOST_FILE_MIN = 宿主数据文件夹（记录只记文件名 file）；否则记录里带 bytes。
//   宿主接口不许在数据库事务里等（事务会失效、前面写的却已落库）：put 一律在事务外调，业务事务里只用 batch.assertPresent() 核对。
//   删除只走 blob-refs.ts 的 deleteUnreferencedBlobs；这里只提供删宿主文件和清待清单。
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex } from '@noble/hashes/utils.js'
import type { BlobRecord, TrpgDatabase } from '../db'
import type { HostBlobStore } from '../../host/types'
import { isQuotaError, TrpgError } from '../errors'

export const HOST_FILE_MIN = 64 * 1024
export const HOST_NAMESPACE = 'tavern-trpg-assistant'
const TABLE = 'files'
const CHUNK = 4 * 1024 * 1024
export const PENDING = 'files.pending:'
const LIBRARY_ID = 'files.libraryId'
/** 待清单里这么久没动静的才处理，免得误删另一个窗口正在导入的。 */
const PENDING_AGE = 60 * 60_000

export type FileData = Blob | Uint8Array

/** 按 4 MB 切片算 sha256，每块让出界面；不把整份读进内存。 */
export async function hashFile(data: FileData): Promise<string> {
  const h = sha256.create()
  const size = data instanceof Uint8Array ? data.length : data.size
  for (let at = 0; at < size; at += CHUNK) {
    if (at) await new Promise((r) => setTimeout(r, 0))
    h.update(data instanceof Uint8Array ? data.subarray(at, at + CHUNK) : new Uint8Array(await data.slice(at, at + CHUNK).arrayBuffer()))
  }
  return bytesToHex(h.digest())
}

export interface PutResult { hash: string; size: number; created: boolean }

/** 宿主接口还没就绪时，一次读写最多等这么久。 */
export const HOST_WAIT = 30_000

export class FileStore {
  host: HostBlobStore | null = null
  /** 有 TauriTavern 但接口还没就绪：读、存大文件都等它，等不到就报错，不改存浏览器库。 */
  private pending: Promise<void> | null = null
  hostWait = HOST_WAIT
  /** 正在导入、业务记录还没写进去的哈希：清理不许动。 */
  private readonly held = new Map<string, number>()
  private readonly queue = new Map<string, Promise<unknown>>()
  constructor(private readonly db: TrpgDatabase) {}

  /** 起服务时定一次：null = 这个环境确定没有；Promise = 还在就绪中。 */
  connect(host: HostBlobStore | null | Promise<HostBlobStore | null>): void {
    if (!(host instanceof Promise)) { this.host = host; this.pending = null; return }
    this.host = null
    this.pending = host.then((got) => { this.host = got; this.pending = null })
    this.pending.catch((error: unknown) => console.error('[trpg-assistant] TauriTavern 接口没就绪', error))
  }

  /** 现在能用的宿主存储；还在就绪中就等。null = 确定没有。 */
  async hostStore(): Promise<HostBlobStore | null> {
    if (!this.pending) return this.host
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      await Promise.race([this.pending, new Promise((_, reject) => { timer = setTimeout(() => reject(new TrpgError('E_NOT_FOUND', 'TauriTavern 的文件接口还没就绪，稍后再试')), this.hostWait) })])
    } finally { clearTimeout(timer) }
    return this.host
  }

  /** 同一个哈希的存和删排队做。 */
  private serial<T>(hash: string, run: () => Promise<T>): Promise<T> {
    const next = (this.queue.get(hash) ?? Promise.resolve()).then(run, run)
    const tail = next.then(() => undefined, () => undefined)
    this.queue.set(hash, tail)
    void tail.then(() => { if (this.queue.get(hash) === tail) this.queue.delete(hash) })
    return next
  }

  private async libraryId(): Promise<string> {
    return this.db.transaction('rw', this.db.meta, async () => {
      const had = await this.db.getMeta<string>(LIBRARY_ID)
      if (had) return had
      const id = crypto.randomUUID()
      await this.db.setMeta(LIBRARY_ID, id)
      return id
    })
  }

  private async need(): Promise<HostBlobStore> {
    const host = await this.hostStore()
    if (!host) throw new TrpgError('E_NOT_FOUND', '这个文件存在 TauriTavern 的数据文件夹里，当前环境读不到')
    return host
  }

  async has(hash: string): Promise<boolean> { return (await this.db.blobs.where(':id').equals(hash).count()) > 0 }
  async size(hash: string): Promise<number | undefined> { return (await this.db.blobs.get(hash))?.size }

  /** 整份字节；没有这个文件 = undefined。 */
  async get(hash: string): Promise<{ bytes: Uint8Array; mime: string } | undefined> {
    const rec = await this.db.blobs.get(hash)
    if (!rec) return undefined
    if (rec.bytes) return { bytes: rec.bytes, mime: rec.mime }
    return { bytes: new Uint8Array(await (await this.hostBlob(rec)).arrayBuffer()), mime: rec.mime }
  }

  /** 给浏览器直接用的 Blob（做 blob: 地址），宿主文件不经过整份字节数组。 */
  async blob(hash: string): Promise<Blob | undefined> {
    const rec = await this.db.blobs.get(hash)
    if (!rec) return undefined
    if (rec.bytes) return new Blob([rec.bytes as BlobPart], { type: rec.mime })
    const got = await this.hostBlob(rec)
    return got.slice(0, got.size, rec.mime)
  }

  private async hostBlob(rec: BlobRecord): Promise<Blob> {
    if (!rec.file) throw new TrpgError('E_BAD_CONTENT', `文件记录不完整：${rec.hash.slice(0, 12)}`)
    return (await this.need()).getBlob({ namespace: HOST_NAMESPACE, table: TABLE, key: rec.file })
  }

  /**
   * 存一份（已有同内容 = 只算哈希、不写）。不许在数据库事务里调。
   * keep = true：记进待清单并占住，等 batch 提交或退回。
   */
  async put(data: FileData, mime: string, o: { hash?: string; createdAt?: number; keep?: boolean; tag?: BlobRecord['tag'] } = {}): Promise<PutResult> {
    const size = data instanceof Uint8Array ? data.length : data.size
    const hash = o.hash ?? await hashFile(data)
    if (o.keep) this.held.set(hash, (this.held.get(hash) ?? 0) + 1)
    try {
      const created = await this.serial(hash, async () => {
        if (await this.has(hash)) return false
        const record: BlobRecord = { hash, mime, size, createdAt: o.createdAt ?? Date.now(), ...(o.tag ? { tag: o.tag } : {}) }
        const host = size >= HOST_FILE_MIN ? await this.hostStore() : null
        if (host) {
          record.file = `${await this.libraryId()}-${hash}`
          await this.db.setMeta(PENDING + hash, Date.now())
          await host.setBlob({ namespace: HOST_NAMESPACE, table: TABLE, key: record.file, data: data instanceof Blob ? data : new Blob([data as BlobPart]) })
        } else {
          if (o.keep) await this.db.setMeta(PENDING + hash, Date.now())
          record.bytes = data instanceof Uint8Array ? data : new Uint8Array(await data.arrayBuffer())
        }
        await this.db.blobs.put(record)
        if (!o.keep && record.file) await this.db.meta.delete(PENDING + hash)
        return true
      })
      return { hash, size, created }
    } catch (e) {
      if (o.keep) this.release(hash)
      if (isQuotaError(e)) throw new TrpgError('E_QUOTA', '本机存储空间不够，这次没有存成', { cause: String(e) })
      throw e
    }
  }

  release(hash: string): void {
    const n = (this.held.get(hash) ?? 0) - 1
    if (n > 0) this.held.set(hash, n)
    else this.held.delete(hash)
  }
  isHeld(hash: string): boolean { return this.held.has(hash) }

  /** 记录删掉以后删宿主文件；删不掉的留在待清单里下次再删。 */
  async removeFile(hash: string): Promise<void> {
    await this.serial(hash, async () => {
      if (await this.has(hash)) return
      let host: HostBlobStore | null
      try { host = await this.hostStore() } catch { return } // 接口没就绪：记号留着下次删
      if (host) {
        const at = { namespace: HOST_NAMESPACE, table: TABLE }, key = `${await this.libraryId()}-${hash}`
        try {
          await host.deleteBlob({ ...at, key })
        } catch (error) {
          // 本来就没写成的文件删时也会报错：清单里没有它就可以划掉
          if ((await host.listBlobKeys(at)).includes(key)) { console.error('[trpg-assistant] 宿主文件没删掉，留在待清单里', hash, error); return }
        }
      }
      await this.db.meta.delete(PENDING + hash)
    })
  }

  /** 待清单里一小时没动静的。 */
  async stalePending(now = Date.now()): Promise<string[]> {
    const rows = await this.db.meta.where('key').startsWith(PENDING).toArray()
    return rows.filter((r) => now - Number(r.value) >= PENDING_AGE).map((r) => r.key.slice(PENDING.length))
  }

  /** 一次导入里存的那些文件：成了 commit，没成 rollback（rollback 由调用方传唯一删除口）。 */
  batch(): FileBatch { return new FileBatch(this, this.db) }
}

export class FileBatch {
  private readonly all = new Set<string>()
  readonly created: string[] = []
  constructor(private readonly store: FileStore, private readonly db: TrpgDatabase) {}

  async put(data: FileData, mime: string, o: { hash?: string; createdAt?: number; tag?: BlobRecord['tag'] } = {}): Promise<PutResult> {
    const got = await this.store.put(data, mime, { ...o, keep: true })
    if (this.all.has(got.hash)) this.store.release(got.hash)
    else this.all.add(got.hash)
    if (got.created) this.created.push(got.hash)
    return got
  }

  /** 在业务事务里调（事务要带 blobs 表）：这批文件的记录都还在。 */
  async assertPresent(): Promise<void> {
    const want = [...this.all]
    const have = await this.db.blobs.where(':id').anyOf(want).count()
    if (have !== want.length) throw new TrpgError('E_BAD_CONTENT', '导入中途有文件被清掉了，这次没有写入，请重试')
  }

  async commit(): Promise<void> {
    await this.db.meta.bulkDelete([...this.all].map((h) => PENDING + h))
    for (const h of this.all) this.store.release(h)
    this.all.clear()
  }

  async rollback(remove: (hashes: string[]) => Promise<unknown>): Promise<void> {
    for (const h of this.all) this.store.release(h)
    this.all.clear()
    // 退回本身失败不盖掉原来的错：记号还在，一小时后再清
    await remove(this.created).catch((error: unknown) => console.error('[trpg-assistant] 本次导入的文件没清掉', error))
  }
}

/** 这批文件已经写进业务数据（有人引用了）：划掉待清单记号。 */
export async function settlePending(db: TrpgDatabase, hashes: readonly string[]): Promise<void> {
  if (hashes.length) await db.meta.bulkDelete(hashes.map((h) => PENDING + h))
}

const stores = new WeakMap<TrpgDatabase, FileStore>()
export function fileStoreOf(db: TrpgDatabase): FileStore {
  let store = stores.get(db)
  if (!store) { store = new FileStore(db); stores.set(db, store) }
  return store
}
