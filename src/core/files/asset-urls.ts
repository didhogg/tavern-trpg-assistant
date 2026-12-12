// 图片表地址 → 界面能显示的地址（P7-6）：trpg-asset/<编号>.<扩展名> 从图片表（blobs）取出，做成浏览器本页地址（blob:），
// 每张图只做一次、留到页面关掉；别的地址（网址、data:image、blob:）原样交回。
// 写入：上传 / 截取得到的 data:image 先存进图片表，交回图片表地址，人物数据里只放这一行（asset-ref.ts）。
import type { TrpgDatabase } from '../db'
import { assetFromBytes, assetFromDataUrl, assetHashOf, isDataImage } from './asset-ref'

export class AssetUrls {
  private readonly urls = new Map<string, Promise<string | null>>()
  constructor(private readonly db: TrpgDatabase, private readonly now: () => number) {}

  /** 能直接给 <img src> 的地址；图片表里没有这张 = null（界面显示「没有头像」）。 */
  url(src: string | null | undefined): Promise<string | null> {
    if (!src) return Promise.resolve(null)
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
