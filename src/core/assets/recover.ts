// 在线素材恢复（A09，设计 §11.4）：重新获取 / 换网址 / 保存为本地 / 替换文件。
//   共同规矩：取不到就什么都不改（旧离线副本不动），只记「读不到」和原因；成功才换，换的同时放文件与改卡在同一个事务（AssetStore.update）。
//   资料库来源的卡不提供「换网址」（地址来自作者资料）。凭据网址 / 临时链接不存成在线素材（acquire.checkPublicUrl）。
import type { TrpgDatabase } from '../db'
import { assetHashOf } from '../files/asset-ref'
import { acquire, checkPublicUrl } from './acquire'
import type { AssetCenter } from './center'
import { formatOf, type FormatId } from './registry/formats'
import { sniffFile } from './registry/sniff'
import { acceptCheck, type UseId } from './registry/uses'
import type { AssetCard } from './records'
import type { IncomingFile } from './card-store'

export type Outcome = { ok: true; note?: string } | { ok: false; why: string; /** 失败了但原来的离线副本还在，照常能用。 */ keptCopy?: boolean }
const urlsOf = (c: AssetCard): string[] => (c.source.kind === 'online' ? [c.source.url] : c.source.kind === 'library' ? c.source.candidates : [])
const tempLink = '这是临时链接，不能长期保存；能取到时请点「保存为本地」'

export class AssetRecovery {
  constructor(private readonly center: AssetCenter, private readonly db: TrpgDatabase) {}
  private get store() { return this.center.store }

  /** 重新获取：成功更新离线副本；失败旧副本不动。 */
  async refetch(id: string): Promise<Outcome> {
    const card = await this.store.get(id)
    if (!card) return { ok: false, why: '这个素材已经不在了' }
    const urls = urlsOf(card)
    if (!urls.length) return { ok: false, why: '这张素材没有网址可取' }
    const got = await acquire(urls, this.center.net())
    const at = this.center.now()
    if (!got.ok) {
      await this.store.update(id, (c) => ({ ...c, health: { at, ok: false, why: got.why } }))
      return { ok: false, why: got.why, keptCopy: !!card.copy }
    }
    await this.store.update(id, (c) => ({ ...c, health: { at, ok: true } }), { copy: { bytes: got.got.bytes, mime: got.got.sniffed.mime, name: got.got.name } })
    return { ok: true }
  }

  /** 全部重新获取（快捷区「读不到的在线素材」批量用）：逐张取，互不影响。 */
  async refetchMany(ids: readonly string[]): Promise<Array<{ id: string; name: string; outcome: Outcome }>> {
    const out: Array<{ id: string; name: string; outcome: Outcome }> = []
    for (const id of ids) out.push({ id, name: (await this.store.get(id))?.name ?? '', outcome: await this.refetch(id).catch((e: unknown) => ({ ok: false as const, why: e instanceof Error ? e.message : String(e) })) })
    return out
  }

  /** 换网址：先试取一次，取到才换；取不到什么都不动。只有「在线网址」来源的卡能换。 */
  async changeUrl(id: string, url: string): Promise<Outcome> {
    const card = await this.store.get(id)
    if (!card) return { ok: false, why: '这个素材已经不在了' }
    if (card.source.kind !== 'online') return { ok: false, why: '只有在线网址的素材能换网址' }
    const ok = checkPublicUrl(url)
    if (!ok.ok) return { ok: false, why: ok.why }
    const got = await acquire([ok.url], this.center.net())
    if (!got.ok) return { ok: false, why: got.why }
    const at = this.center.now()
    await this.store.update(id, (c) => ({ ...c, source: { ...(c.source as { kind: 'online'; url: string; credit?: string }), url: ok.url }, format: got.got.sniffed.format, health: { at, ok: true } }), { copy: { bytes: got.got.bytes, mime: got.got.sniffed.mime, name: got.got.name } })
    return { ok: true }
  }

  /** 保存为本地：按现在的内容存一份（有离线副本就用它，没有就现取），来源变本地，以后不再跟着网址更新。 */
  async saveAsLocal(id: string): Promise<Outcome> {
    const card = await this.store.get(id)
    if (!card) return { ok: false, why: '这个素材已经不在了' }
    if (card.source.kind !== 'online' && card.source.kind !== 'library') return { ok: false, why: '这张素材已经是本地的了' }
    const fileName = card.name
    if (card.copy && (await this.db.blobs.get(assetHashOf(card.copy.src) ?? ''))) {
      await this.store.update(id, (c) => { const { copy, health: _h, ...rest } = c; return { ...rest, file: copy!, source: { kind: 'local', fileName } } })
      return { ok: true }
    }
    const urls = urlsOf(card)
    const got = await acquire(urls, this.center.net())
    if (!got.ok) return { ok: false, why: got.why + (urls.some((u) => !checkPublicUrl(u).ok) ? `；${tempLink}` : '') }
    await this.store.update(id, (c) => { const { copy: _c, health: _h, ...rest } = c; return { ...rest, source: { kind: 'local', fileName: got.got.name || fileName }, format: got.got.sniffed.format } }, { file: { bytes: got.got.bytes, mime: got.got.sniffed.mime, name: got.got.name } })
    return { ok: true }
  }

  async saveAsLocalMany(ids: readonly string[]): Promise<Array<{ id: string; name: string; outcome: Outcome }>> {
    const out: Array<{ id: string; name: string; outcome: Outcome }> = []
    for (const id of ids) out.push({ id, name: (await this.store.get(id))?.name ?? '', outcome: await this.saveAsLocal(id).catch((e: unknown) => ({ ok: false as const, why: e instanceof Error ? e.message : String(e) })) })
    return out
  }

  /** 替换文件：名字、用途、设置都保留，只换文件。已经用了旧图的地方不跟着换（界面写明）。新文件格式不能满足已有用途时拒绝并写原因。 */
  async replaceFile(id: string, file: IncomingFile): Promise<Outcome> {
    const card = await this.store.get(id)
    if (!card) return { ok: false, why: '这个素材已经不在了' }
    const sn = sniffFile(file.bytes, { ...(file.name ? { name: file.name } : {}), ...(file.mime ? { mime: file.mime } : {}) })
    if (sn.trusted === 'none') return { ok: false, why: '这个文件打不开，可能已经损坏，或者不是素材库认得的格式' }
    for (const u of card.uses) {
      const ck = acceptCheck(u.use as UseId, sn.format as FormatId, (f) => formatOf(f).label)
      if (!ck.ok) return { ok: false, why: `新文件是${formatOf(sn.format as FormatId).label}，${ck.why}；先去掉这个用途再换` }
    }
    await this.store.update(id, (c) => { const { copy: _c, health: _h, ...rest } = c; return { ...rest, source: { kind: 'local', fileName: file.name ?? c.name }, format: sn.format } }, { file })
    return { ok: true }
  }

  /** 卡里写着、本机却找不到文件的卡（保留卡，标「本机找不到这个文件」）。只比对键，不读文件内容。 */
  async missingFiles(cards: readonly AssetCard[]): Promise<Set<string>> {
    const need = new Map<string, string[]>()
    for (const c of cards) for (const r of [c.file, c.copy]) { const h = r && assetHashOf(r.src); if (h) need.set(h, [...(need.get(h) ?? []), c.id]) }
    const have = new Set((await this.db.blobs.where(':id').anyOf([...need.keys()]).primaryKeys()) as string[])
    const out = new Set<string>()
    for (const c of cards) {
      const needsFile = c.source.kind === 'local' || c.source.kind === 'builtin'
      const h = assetHashOf(c.file?.src)
      if (needsFile && (!h || !have.has(h))) out.add(c.id)
    }
    return out
  }
}
