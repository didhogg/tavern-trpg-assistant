// 图片表地址 → 界面能显示的地址（P7-6）：trpg-asset/<编号>.<扩展名> 从图片表（blobs）取出，做成浏览器本页地址（blob:），
// 每张图只做一次；url() 拿的留到页面关掉，borrow() 借的还清后大图会释放；别的地址（网址、data:image、blob:）原样交回。
// 写入：上传 / 截取得到的 data:image 先存进图片表，交回图片表地址，人物数据里只放这一行（asset-ref.ts）。
import type { BlobRecord, TrpgDatabase } from '../db'
import { fileStoreOf } from './file-store'
import { unzipSync } from 'fflate'
import { assetFromBytes, assetFromDataUrl, assetHashOf, isDataImage, parsePackSrc } from './asset-ref'
import { sniffImageMime } from './images'

/** 借来的地址：用完调 release()（地址还没取到也可以调）。 */
export interface BorrowedUrl { url: Promise<string | null>; release(): void }
/** 这么大以上的地址，借的人都还了、也没被 url() 拿走过，才释放。 */
export const RELEASE_MIN = 512 * 1024
const KEEP_RETURNED = 2
interface Held { url: Promise<string | null>; size?: number; done?: string | null; borrows: number; /** url() 拿走过：长期拿着同一个地址的地方，永远不释放。 */ pinned: boolean }

export class AssetUrls {
  private readonly urls = new Map<string, Held>()
  /** 最近归还、等着释放的（最早的在前）。 */
  private readonly returned = new Set<string>()
  constructor(private readonly db: TrpgDatabase, private readonly now: () => number) {}

  /** 能直接给 <img src> 的地址；图片表里没有这张 = null（界面显示「没有头像」）。 */
  url(src: string | null | undefined): Promise<string | null> {
    if (!src) return Promise.resolve(null)
    const key = this.keyOf(src)
    if (!key) return Promise.resolve(src)
    const held = this.entry(key, src)
    held.pinned = true
    this.returned.delete(key)
    return held.url
  }

  /** 用一阵就还的地方（画布、缩略图、预览）。 */
  borrow(src: string): BorrowedUrl {
    const key = this.keyOf(src)
    if (!key) return { url: Promise.resolve(src || null), release: () => undefined }
    const held = this.entry(key, src)
    held.borrows++
    this.returned.delete(key)
    let out = false
    return { url: held.url, release: () => { if (out) return; out = true; held.borrows--; this.settle(key, held) } }
  }

  private keyOf(src: string): string | null { return parsePackSrc(src) ? src : assetHashOf(src) }

  private entry(key: string, src: string): Held {
    const had = this.urls.get(key)
    if (had) return had
    const blob = parsePackSrc(src)
      ? this.packFile(src).then((f) => (f ? new Blob([f.bytes as BlobPart], { type: f.mime }) : null))
      : fileStoreOf(this.db).blob(key).then((b) => b ?? null)
    const made: Held = { borrows: 0, pinned: false, url: Promise.resolve(null) }
    made.url = blob.then((b) => { made.size = b?.size ?? 0; made.done = b ? URL.createObjectURL(b) : null; return made.done })
    // 取失败的不记；取到之前就还清了的，取到以后再判
    made.url.then(() => this.settle(key, made), () => this.urls.delete(key))
    this.urls.set(key, made)
    return made
  }

  private settle(key: string, held: Held): void {
    if (this.urls.get(key) !== held || held.borrows > 0 || held.pinned || held.done === undefined || held.done === null || held.size! < RELEASE_MIN) return
    this.returned.delete(key)
    this.returned.add(key)
    while (this.returned.size > KEEP_RETURNED) this.revoke(this.returned.values().next().value as string)
  }

  private revoke(key: string): void {
    const held = this.urls.get(key)
    this.returned.delete(key)
    this.urls.delete(key)
    if (held?.done) URL.revokeObjectURL(held.done)
  }

  /** 取证计数：界面线程从资产库整份读原件的次数、字节，和现在留在内存里的字节（峰值 = 留着的最多两份）。 */
  readonly rawStats = { reads: 0, bytes: 0, held: 0, peakHeld: 0 }
  private readonly raw = new Map<string, Promise<Uint8Array | null>>()
  /**
   * 原件的字节（瓦片包等要按范围读的大文件）：最近用的 2 份留在内存里，再多就丢最旧的；离开地图时 releaseBytes() 全放掉。
   * 图片表（IndexedDB）读一份文件只能整份读出来，所以这里不重复读、也不无限留。
   */
  bytes(src: string | null | undefined): Promise<Uint8Array | null> {
    const hash = src ? assetHashOf(src) : null
    if (!hash) return Promise.resolve(null)
    let hit = this.raw.get(hash)
    if (hit) { this.raw.delete(hash); this.raw.set(hash, hit); return hit } // 最近用过：挪到最后
    const st = this.rawStats
    hit = fileStoreOf(this.db).get(hash).then((rec) => { if (rec) { st.reads++; st.bytes += rec.bytes.byteLength; st.held += rec.bytes.byteLength; st.peakHeld = Math.max(st.peakHeld, st.held) } return rec ? rec.bytes : null })
    hit.catch(() => this.raw.delete(hash))
    this.raw.set(hash, hit)
    while (this.raw.size > 2) this.drop(this.raw.keys().next().value as string)
    return hit
  }
  private drop(hash: string): void { const h = this.raw.get(hash); this.raw.delete(hash); void h?.then((b) => { if (b) this.rawStats.held = Math.max(0, this.rawStats.held - b.byteLength) }) }
  releaseBytes(): void {
    for (const k of [...this.raw.keys()]) this.drop(k)
    this.packs.clear()
  }
  /** 离开地图时：还回来、留着的大图地址全放掉。切楼层不调这个（留着的 2 份才有用）。 */
  releaseUrls(): void { for (const k of [...this.returned]) this.revoke(k) }

  private readonly packs = new Map<string, Promise<Record<string, Uint8Array> | null>>()
  /** 原件包（KMZ）里的一个文件的原始字节（不转码）；包或文件不在 = null。一个包只解一次。 */
  async packFile(src: string): Promise<{ bytes: Uint8Array; mime: string } | null> {
    const p = parsePackSrc(src)
    const hash = p ? assetHashOf(p.asset) : null
    if (!p || !hash) return null
    let z = this.packs.get(hash)
    if (z) { this.packs.delete(hash); this.packs.set(hash, z) }
    else {
      z = fileStoreOf(this.db).get(hash).then((rec) => (rec ? unzipSync(new Uint8Array(rec.bytes)) : null))
      z.catch(() => this.packs.delete(hash))
      this.packs.set(hash, z)
      while (this.packs.size > 2) this.packs.delete(this.packs.keys().next().value as string)
    }
    const bytes = (await z)?.[p.path]
    if (!bytes) return null
    return { bytes, mime: sniffImageMime(bytes) ?? 'application/octet-stream' }
  }

  /** data:image 存进图片表，交回图片表地址；别的地址（网址、已经是图片表地址）原样交回。 */
  async store(src: string): Promise<string> {
    if (!isDataImage(src)) return src
    const got = assetFromDataUrl(src, this.now())
    if (!got) return src
    await this.keep(got.record)
    return got.path
  }

  /** 图片字节存进图片表，交回图片表地址（P8-1 导入底图）；类型没登记 = null（调用方报「这个格式还不能导入」）。 */
  async storeBytes(bytes: Uint8Array, mime: string): Promise<string | null> {
    const got = assetFromBytes(bytes, mime, this.now())
    if (!got) return null
    await this.keep(got.record)
    return got.path
  }
  private async keep(r: BlobRecord): Promise<void> { await fileStoreOf(this.db).put(r.bytes!, r.mime, { hash: r.hash, createdAt: r.createdAt }) }
}
