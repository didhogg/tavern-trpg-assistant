// 素材卡的读写（P8-ASSET-1）：全插件写 assetCards / assetCategories 只走这里。
//   写入规矩（驾驶员批的文件保护）：
//   ① 网络获取、解码、算哈希都在事务开始前做完，事务里只剩读写；
//   ② 「放文件 + 写卡」同一个事务：不会出现卡写进去了文件没放、或文件放了卡没写、中间被别处的清理删掉；
//   ③ useKeys（按用途翻页的索引）只在这里从 uses 生成，界面和调用方传的一律作废；
//   ④ 删卡只删这一行，不碰文件（文件有没有人用归 blob-refs.ts 统一回答，真回收放第二单元）。
import type { TrpgDatabase } from '../db'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex } from '@noble/hashes/utils.js'
import { ASSET_PREFIX, assetHashOf } from '../files/asset-ref'
import type { BlobRecord } from '../db'
import { fileStoreOf, type FileBatch } from '../files/file-store'
import { deleteUnreferencedBlobs } from '../files/blob-refs'
import { sniffFile } from './registry/sniff'
import { isQuotaError, TrpgError } from '../errors'
import { normalizeCard, type AssetCard, type AssetCategory, type AssetFileRef } from './records'

/** 要放进图片表的文件（字节已经取好）。name / mime 只是对照用的提示，格式以内容为准（registry/sniff.ts）。 */
export interface IncomingFile { bytes: Uint8Array; mime?: string; name?: string }
type Draft = Omit<AssetCard, 'useKeys' | 'createdAt' | 'updatedAt' | 'id' | 'file' | 'copy'> & { id?: string; file?: AssetFileRef; copy?: AssetFileRef }

/** 卡里只有纯 JSON：界面传来的响应式代理对象存不进 IndexedDB（DataCloneError），写入前一律拷成普通对象。 */
const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T

export class AssetStore {
  constructor(private readonly db: TrpgDatabase, private readonly now: () => number = Date.now, private readonly newId: () => string = () => crypto.randomUUID()) {}

  /** 把字节变成图片表一行 + 文件引用（同步、不碰数据库）；认不出内容也没有可信扩展名 = 抛错（不存认不出的东西）。 */
  private pack(file: IncomingFile): { ref: AssetFileRef; record: BlobRecord } {
    const sniffed = sniffFile(file.bytes, { ...(file.name ? { name: file.name } : {}), ...(file.mime ? { mime: file.mime } : {}) })
    if (sniffed.trusted === 'none') throw new TrpgError('E_BAD_CONTENT', '这个文件打不开，可能已经损坏，或者不是素材库认得的格式')
    const hash = bytesToHex(sha256(file.bytes))
    const record: BlobRecord = { hash, bytes: file.bytes, mime: sniffed.mime, size: file.bytes.length, createdAt: this.now() }
    return { ref: { src: `${ASSET_PREFIX}${hash}.${sniffed.ext}`, mime: sniffed.mime, size: file.bytes.length }, record }
  }

  /** 新建一张卡；带文件 = 本机原件（file）、带 copy = 离线副本。文件与卡同一个事务写入。 */
  async create(draft: Draft, files: { file?: IncomingFile; copy?: IncomingFile } = {}): Promise<AssetCard> {
    const f = files.file ? this.pack(files.file) : null
    const c = files.copy ? this.pack(files.copy) : null
    const at = this.now()
    const card = normalizeCard(plain({ ...draft, id: draft.id ?? this.newId(), ...(f ? { file: f.ref } : draft.file ? { file: draft.file } : {}), ...(c ? { copy: c.ref } : draft.copy ? { copy: draft.copy } : {}), createdAt: at, updatedAt: at }))
    await this.withFiles([f, c], (files) => this.db.transaction('rw', [this.db.blobs, this.db.assetCards], async () => {
      await files.assertPresent()
      await this.db.assetCards.add(card)
    }))
    return card
  }

  /** 改一张卡（读出来、交给 fn 改、整理后写回）；换文件同样同事务放进图片表。 */
  async update(id: string, fn: (card: AssetCard) => AssetCard, files: { file?: IncomingFile; copy?: IncomingFile } = {}): Promise<AssetCard> {
    const f = files.file ? this.pack(files.file) : null
    const c = files.copy ? this.pack(files.copy) : null
    return this.withFiles([f, c], (files) => this.db.transaction('rw', [this.db.blobs, this.db.assetCards], async () => {
      await files.assertPresent()
      const cur = await this.db.assetCards.get(id)
      if (!cur) throw new TrpgError('E_NOT_FOUND', '这个素材已经不在了')
      let next = fn(structuredClone(cur))
      if (f) next = { ...next, file: f.ref }
      if (c) next = { ...next, copy: c.ref }
      next = normalizeCard(plain({ ...next, id, updatedAt: this.now() }))
      await this.db.assetCards.put(next)
      return next
    }))
  }

  /** 文件先在事务外存好（宿主接口不能在事务里等），再写卡；写卡没成，这次新存的交给唯一删除口。 */
  private async withFiles<T>(packed: Array<{ record: BlobRecord } | null>, write: (files: FileBatch) => Promise<T>): Promise<T> {
    const files = fileStoreOf(this.db).batch()
    return this.guard(async () => {
      try {
        for (const x of packed) if (x) await files.put(x.record.bytes!, x.record.mime, { hash: x.record.hash, createdAt: x.record.createdAt })
        const out = await write(files)
        await files.commit()
        return out
      } catch (e) {
        await files.rollback((hashes) => deleteUnreferencedBlobs(this.db, hashes, { pendingToo: true }))
        throw e
      }
    })
  }

  /** 本机存储满了：翻成人话（设计 §10.14 缺口 7），别的错原样抛。 */
  private async guard<T>(run: () => Promise<T>): Promise<T> {
    try { return await run() } catch (e) { throw isQuotaError(e) ? new TrpgError('E_QUOTA', '本机存储空间不够，这次没有存成', { cause: String(e) }) : e }
  }

  get(id: string): Promise<AssetCard | undefined> { return this.db.assetCards.get(id) }
  all(): Promise<AssetCard[]> { return this.db.assetCards.toArray() }
  /** 某个用途的全部卡（按多值索引查；索引由本类写入时生成）。 */
  byUse(use: string): Promise<AssetCard[]> { return this.db.assetCards.where('useKeys').equals(use).toArray() }

  /** 刚删掉的卡的文件：撤销时间内（再留一点余量）清理不许动它们，撤销放回的卡才不会找不到文件。 */
  private readonly undoWindow = new Map<string, number>()
  static readonly UNDO_HOLD_MS = 15_000
  heldForUndo(): Set<string> {
    const t = this.now()
    for (const [h, until] of this.undoWindow) if (until <= t) this.undoWindow.delete(h)
    return new Set(this.undoWindow.keys())
  }
  holdForUndo(card: AssetCard): void {
    for (const r of [card.file, card.copy]) { const h = r && assetHashOf(r.src); if (h) this.undoWindow.set(h, this.now() + AssetStore.UNDO_HOLD_MS) }
  }

  /** 删卡：只删这一行，文件不动；交回原样，撤销用 restore 放回。 */
  async remove(id: string): Promise<AssetCard | undefined> {
    const gone = await this.db.transaction('rw', this.db.assetCards, async () => {
      const cur = await this.db.assetCards.get(id)
      if (cur) await this.db.assetCards.delete(id)
      return cur
    })
    if (gone) this.holdForUndo(gone)
    return gone
  }
  /** 撤销删除：原样放回（不改 updatedAt，不重算别的）。 */
  async restore(card: AssetCard): Promise<void> { await this.db.assetCards.put(normalizeCard(plain(card))) }
  /** 用过一次：记最近用过。 */
  async touch(id: string): Promise<void> { await this.db.assetCards.update(id, { usedAt: this.now() }) }

  // ── 分类
  categoriesOf(use: string): Promise<AssetCategory[]> { return this.db.assetCategories.where('use').equals(use).sortBy('order') }
  putCategory(cat: AssetCategory): Promise<string> { return this.db.assetCategories.put(cat) }
}
