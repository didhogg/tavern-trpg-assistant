// 图片表地址 → 界面能显示的地址（P7-6）：trpg-asset/<编号>.<扩展名> 从图片表（blobs）取出，做成浏览器本页地址（blob:），
// 每张图只做一次、留到页面关掉；别的地址（网址、data:image、blob:）原样交回。
// 写入：上传 / 截取得到的 data:image 先存进图片表，交回图片表地址，人物数据里只放这一行（asset-ref.ts）。
import type { TrpgDatabase } from '../db'
import { unzipSync } from 'fflate'
import { assetFromBytes, assetFromDataUrl, assetHashOf, isDataImage, parsePackSrc } from './asset-ref'
import { sniffImageMime } from './images'

export class AssetUrls {
  private readonly urls = new Map<string, Promise<string | null>>()
  constructor(private readonly db: TrpgDatabase, private readonly now: () => number) {}

  /** 能直接给 <img src> 的地址；图片表里没有这张 = null（界面显示「没有头像」）。 */
  url(src: string | null | undefined): Promise<string | null> {
    if (!src) return Promise.resolve(null)
    const pack = parsePackSrc(src)
    if (pack) {
      let hit = this.urls.get(src)
      if (!hit) {
        hit = this.packFile(src).then((f) => (f ? URL.createObjectURL(new Blob([f.bytes as BlobPart], { type: f.mime })) : null))
        hit.catch(() => this.urls.delete(src))
        this.urls.set(src, hit)
      }
      return hit
    }
    const hash = assetHashOf(src)
    if (!hash) return Promise.resolve(src)
    let hit = this.urls.get(hash)
    if (!hit) {
      hit = this.db.blobs.get(hash).then((rec) => (rec ? URL.createObjectURL(new Blob([rec.bytes as BlobPart], { type: rec.mime })) : null))
      hit.catch(() => this.urls.delete(hash))
      this.urls.set(hash, hit)
    }
    return hit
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
    hit = this.db.blobs.get(hash).then((rec) => { if (rec) { st.reads++; st.bytes += rec.bytes.byteLength; st.held += rec.bytes.byteLength; st.peakHeld = Math.max(st.peakHeld, st.held) } return rec ? rec.bytes : null })
    hit.catch(() => this.raw.delete(hash))
    this.raw.set(hash, hit)
    while (this.raw.size > 2) this.drop(this.raw.keys().next().value as string)
    return hit
  }
  private drop(hash: string): void { const h = this.raw.get(hash); this.raw.delete(hash); void h?.then((b) => { if (b) this.rawStats.held = Math.max(0, this.rawStats.held - b.byteLength) }) }
  releaseBytes(): void { for (const k of [...this.raw.keys()]) this.drop(k) }

  private readonly packs = new Map<string, Promise<Record<string, Uint8Array> | null>>()
  /** 原件包（KMZ）里的一个文件的原始字节（不转码）；包或文件不在 = null。一个包只解一次。 */
  async packFile(src: string): Promise<{ bytes: Uint8Array; mime: string } | null> {
    const p = parsePackSrc(src)
    const hash = p ? assetHashOf(p.asset) : null
    if (!p || !hash) return null
    let z = this.packs.get(hash)
    if (!z) {
      z = this.db.blobs.get(hash).then((rec) => (rec ? unzipSync(new Uint8Array(rec.bytes)) : null))
      z.catch(() => this.packs.delete(hash))
      this.packs.set(hash, z)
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
    if (!(await this.db.blobs.get(got.record.hash))) await this.db.blobs.put(got.record)
    return got.path
  }

  /** 图片字节存进图片表，交回图片表地址（P8-1 导入底图）；类型没登记 = null（调用方报「这个格式还不能导入」）。 */
  async storeBytes(bytes: Uint8Array, mime: string): Promise<string | null> {
    const got = assetFromBytes(bytes, mime, this.now())
    if (!got) return null
    if (!(await this.db.blobs.get(got.record.hash))) await this.db.blobs.put(got.record)
    return got.path
  }
}
