// 素材中心（P8-ASSET-1）：把「选 → 用」和「存到我的素材」串起来。各接入处（地图点图标、以后的头像 / 棋子）只说「我要哪个用途」，
// 拿回 Picked（文件引用 + 出处 + 这个用途的默认设置），再由各自原有的写入口一次应用。
//   · 直接使用资料库 / 内置 / 网址 / 本机文件不建卡（来源登记 needsCard = false）；只记「最近用过」。
//   · 网址和资料库图第一次真正用到时自动取字节存成离线副本；取不到字节但能显示 = 照常使用，如实说离线副本没存成；
//     什么都读不到 = 交回 unreachable，由界面问「换一张 / 仍然使用」（仍然使用 = allowUnreachable）。
//   · 头像类用途读不到图时不许「仍然使用」（进不了取景框）：由调用方按用途登记（cropFirst）决定是否传 allowUnreachable。
//   · 内置图标用的时候把 SVG 写成本机文件，使用处自己带着文件（不依赖图标包还在）。
import { fileStoreOf } from '../files/file-store'
import { AssetStore, type IncomingFile } from './card-store'
import { acquire, checkPublicUrl, type AcquireOptions } from './acquire'
import { RecentStore } from './recent'
import { formatOf } from './registry/formats'
import { sniffFile } from './registry/sniff'
import { acceptCheck, defaultSettings, type UseId } from './registry/uses'
import { sourceKey, type AssetCard, type AssetSource, type AssetUse, type AuthorHref } from './records'
import type { TrpgDatabase } from '../db'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex } from '@noble/hashes/utils.js'
import { unzipSync } from 'fflate'
import { ASSET_PREFIX, assetHashOf, parsePackSrc } from '../files/asset-ref'
import type { IconOrigin } from '../map/point-icon'

export type PickInput =
  | { kind: 'card'; id: string }
  | { kind: 'library'; set: string; prop: string; entry: string; href: AuthorHref; role: string; candidates: string[]; title?: string; credit?: string; /** 条目名（素材卡 / 图标的名字、出处文字用）。 */ name?: string }
  | { kind: 'builtin'; pack: string; id: string; name: string; svg: string }
  | { kind: 'url'; url: string }
  | { kind: 'file'; file: IncomingFile }
  /** 已经在本机文件表里的（最近用过的内置 / 本机文件、本战役在用的图标）：再用一次，不用重新取。 */
  | { kind: 'stored'; src: string; copy?: string; name: string; origin: IconOrigin }

export interface Picked {
  /** 本机文件地址（trpg-asset/…）或公开网址。 */
  src: string
  /** 离线副本（trpg-asset 地址）。 */
  copy?: string
  origin: IconOrigin
  name: string
  format: string
  mime: string
  /** 只有 SVG 有。 */
  monochrome?: boolean
  /** 这个用途的默认设置（取用时复制到使用处）。 */
  settings: Record<string, unknown>
  /** 读不到字节、离线副本没存成时的原因（照常使用，界面小字提示）。 */
  copyFailed?: string
  /** 仍然使用但现在读不到（地图上先画原来的圆点，能取到时自动换）。 */
  unreachable?: boolean
}
export type PickResult =
  | { ok: true; picked: Picked }
  | { ok: false; state: 'unreachable' | 'blocked' | 'missing' | 'bad-url'; why: string }

export interface CenterOptions extends AcquireOptions { now?: () => number }

export class AssetCenter {
  readonly store: AssetStore
  readonly recent: RecentStore
  readonly now: () => number
  constructor(private readonly db: TrpgDatabase, private readonly opts: CenterOptions = {}) {
    this.now = opts.now ?? Date.now
    this.store = new AssetStore(db, this.now)
    this.recent = new RecentStore(db, this.now)
  }

  /** 原件包（KMZ）里一个文件的原始字节；包或文件不在 = null。 */
  private async packFile(src: string): Promise<{ bytes: Uint8Array; mime: string } | null> {
    const p = parsePackSrc(src)
    const hash = p ? assetHashOf(p.asset) : null
    if (!p || !hash) return null
    const rec = await fileStoreOf(this.db).get(hash)
    if (!rec) return null
    const bytes = unzipSync(new Uint8Array(rec.bytes))[p.path]
    return bytes ? { bytes, mime: '' } : null
  }

  /** 本机文件地址（trpg-asset/…）对应的字节；不在本机 = null（存到我的素材时带上文件用）。 */
  async blobOf(src: string): Promise<{ bytes: Uint8Array; mime: string } | null> {
    const hash = assetHashOf(src)
    const rec = hash ? await fileStoreOf(this.db).get(hash) : undefined
    return rec ? { bytes: new Uint8Array(rec.bytes), mime: rec.mime } : null
  }

  net(): AcquireOptions { const { now: _n, ...net } = this.opts; return net }

  /** 把字节放进图片表（已有同内容就不重复放），交回地址。 */
  async putFile(file: IncomingFile): Promise<{ src: string; mime: string; size: number; sniffed: ReturnType<typeof sniffFile> }> {
    const sniffed = sniffFile(file.bytes, { ...(file.name ? { name: file.name } : {}), ...(file.mime ? { mime: file.mime } : {}) })
    if (sniffed.trusted === 'none') throw new Error('这个文件打不开，可能已经损坏，或者不是素材库认得的格式')
    const hash = bytesToHex(sha256(file.bytes))
    await fileStoreOf(this.db).put(file.bytes, sniffed.mime, { hash, createdAt: this.now() })
    return { src: `${ASSET_PREFIX}${hash}.${sniffed.ext}`, mime: sniffed.mime, size: file.bytes.length, sniffed }
  }

  /** 选一张用在某个用途上。成功会记「最近用过」；卡就记在卡上。 */
  async pick(use: UseId, input: PickInput, o: { allowUnreachable?: boolean } = {}): Promise<PickResult> {
    let settings = defaultSettings(use)
    const fin = async (p: Omit<Picked, 'settings'>, remember: { card?: string; source?: AssetSource }): Promise<PickResult> => {
      const check = acceptCheck(use, p.format as never, (id) => formatOf(id).label)
      if (!check.ok) return { ok: false, state: 'blocked', why: check.why }
      const picked: Picked = { ...p, settings }
      if (remember.card) await this.store.touch(remember.card).catch(() => undefined)
      await this.recent.record({ use, name: p.name, src: p.copy ?? p.src, ...(remember.card ? { card: remember.card } : {}), ...(remember.source ? { source: remember.source } : {}) })
      return { ok: true, picked }
    }
    switch (input.kind) {
      case 'file': {
        const f = await this.putFile(input.file)
        return fin({ src: f.src, origin: { kind: 'local', label: input.file.name ?? '本机文件' }, name: nameOf(input.file.name ?? '素材'), format: f.sniffed.format, mime: f.mime, ...(f.sniffed.monochrome !== undefined ? { monochrome: f.sniffed.monochrome } : {}) }, {})
      }
      case 'builtin': {
        const f = await this.putFile({ bytes: new TextEncoder().encode(input.svg), mime: 'image/svg+xml', name: `${input.id}.svg` })
        const source: AssetSource = { kind: 'builtin', pack: input.pack, id: input.id }
        return fin({ src: f.src, origin: { kind: 'builtin', pack: input.pack, id: input.id, label: input.name }, name: input.name, format: 'image', mime: f.mime, ...(f.sniffed.monochrome !== undefined ? { monochrome: f.sniffed.monochrome } : {}) }, { source })
      }
      case 'stored': {
        // 地图原件包（KMZ）里的图标：用到自己的点上时，提取这个文件的原始字节存成哈希文件（不转码、不批量解包、不自动收藏；同内容只存一份）
        if (parsePackSrc(input.src)) {
          const f = await this.packFile(input.src)
          if (!f) return { ok: false, state: 'missing', why: '地图原件里找不到这个图标文件' }
          const stored = await this.putFile({ bytes: f.bytes, mime: f.mime, name: input.name })
          return fin({ src: stored.src, origin: { ...input.origin, kind: 'local' }, name: input.name, format: stored.sniffed.format, mime: stored.mime, ...(stored.sniffed.monochrome !== undefined ? { monochrome: stored.sniffed.monochrome } : {}) }, {})
        }
        const hash = /([0-9a-f]{64})/.exec(input.copy ?? input.src)?.[1]
        const rec = hash ? await fileStoreOf(this.db).get(hash) : undefined
        if (!rec && !/^https?:/.test(input.src)) return { ok: false, state: 'missing', why: '本机找不到这个文件' }
        const sn = rec ? sniffFile(rec.bytes, { mime: rec.mime }) : null
        return fin({ src: input.src, ...(input.copy ? { copy: input.copy } : {}), origin: input.origin, name: input.name, format: sn?.format ?? 'image', mime: rec?.mime ?? 'image/*', ...(sn?.monochrome !== undefined ? { monochrome: sn.monochrome } : {}) }, {})
      }
      case 'card': {
        const card = await this.store.get(input.id)
        if (!card) return { ok: false, state: 'missing', why: '这个素材刚被删除了' }
        // 设置 = 下次用时带过去的默认值：卡上这个用途存过的设置盖在登记默认值上（如场景图块的默认大小）
        settings = { ...settings, ...(card.uses.find((u) => u.use === use)?.settings ?? {}) }
        return this.pickCard(card, fin, o)
      }
      case 'url': {
        const ok = checkPublicUrl(input.url)
        if (!ok.ok) return { ok: false, state: 'bad-url', why: ok.why }
        const source: AssetSource = { kind: 'online', url: ok.url }
        return this.pickRemote([ok.url], source, { kind: 'online', label: ok.url }, nameOf(decodeURIComponent(new URL(ok.url).pathname.split('/').pop() ?? '')), fin, o, {})
      }
      case 'library': {
        const source: AssetSource = { kind: 'library', set: input.set, prop: input.prop, entry: input.entry, href: input.href, role: input.role, candidates: input.candidates, ...(input.title ? { title: input.title } : {}), ...(input.credit ? { credit: input.credit } : {}) }
        return this.pickRemote(input.candidates, source, { kind: 'library', set: input.set, prop: input.prop, entry: input.entry, href: input.href, role: input.role, candidates: input.candidates, label: [input.name, input.title].filter(Boolean).join(' · ') || input.title || '资料库图片' }, input.name || input.title || nameOf(String(typeof input.href === 'string' ? input.href : input.href.path ?? '')), fin, o, {})
      }
    }
  }

  private async pickCard(card: AssetCard, fin: (p: Omit<Picked, 'settings'>, r: { card?: string; source?: AssetSource }) => Promise<PickResult>, o: { allowUnreachable?: boolean }): Promise<PickResult> {
    const origin: IconOrigin = { kind: card.source.kind, card: card.id, label: card.name }
    const remember = { card: card.id, source: card.source }
    if (card.file) return fin({ src: card.file.src, origin, name: card.name, format: card.format, mime: card.file.mime }, remember)
    const urls = card.source.kind === 'online' ? [card.source.url] : card.source.kind === 'library' ? card.source.candidates : []
    if (card.copy) return fin({ src: urls[0] ?? card.copy.src, copy: card.copy.src, origin, name: card.name, format: card.format, mime: card.copy.mime }, remember)
    // 还没有离线副本：第一次真正用到，取一次存进这张卡
    return this.pickRemote(urls, card.source, origin, card.name, fin, o, { card })
  }

  /** 网址 / 资料库图：取字节存离线副本；取不到字节但能显示 = 照常用；全不通 = 交回 unreachable（或在 allowUnreachable 时仍然使用）。 */
  private async pickRemote(urls: string[], source: AssetSource, origin: IconOrigin, name: string, fin: (p: Omit<Picked, 'settings'>, r: { card?: string; source?: AssetSource }) => Promise<PickResult>, o: { allowUnreachable?: boolean }, ctx: { card?: AssetCard }): Promise<PickResult> {
    if (!urls.length) return { ok: false, state: 'unreachable', why: '没有可用的地址' }
    const got = await acquire(urls, this.net())
    const remember = { ...(ctx.card ? { card: ctx.card.id } : {}), source }
    if (got.ok) {
      let copy: string | undefined, copyFailed: string | undefined
      try {
        const f = await this.putFile({ bytes: got.got.bytes, mime: got.got.sniffed.mime, name: got.got.name })
        copy = f.src
        if (ctx.card) await this.store.update(ctx.card.id, (c) => ({ ...c, copy: { src: f.src, mime: f.mime, size: f.size }, health: { at: this.now(), ok: true } }))
      } catch (e) { copyFailed = e instanceof Error ? e.message : String(e) }
      const s = got.got.sniffed
      return fin({ src: got.got.url, ...(copy ? { copy } : {}), origin, name, format: s.format, mime: s.mime, ...(s.monochrome !== undefined ? { monochrome: s.monochrome } : {}), ...(copyFailed ? { copyFailed } : {}) }, remember)
    }
    if (ctx.card && !got.displayable) await this.store.update(ctx.card.id, (c) => ({ ...c, health: { at: this.now(), ok: false, why: got.why } })).catch(() => undefined)
    if (got.displayable) return fin({ src: got.displayable, origin, name, format: ctx.card?.format ?? 'image', mime: 'image/*', copyFailed: '这个图的来源不让插件读取文件，离线副本没存成，断网时会看不到' }, remember)
    if (!o.allowUnreachable) return { ok: false, state: 'unreachable', why: got.why }
    return fin({ src: urls[0]!, origin, name, format: ctx.card?.format ?? 'image', mime: 'image/*', unreachable: true }, remember)
  }

  /**
   * 存到我的素材（点「存入」才发生；资料库 / 内置图直接用时不会走这里）。
   *   本地 / 内置：文件字节随卡存入（同一个事务）；在线 / 资料库：默认只存网址 + 出处，能取到字节就顺带存离线副本，取不到也照存（卡片标「暂时读不到」，以后可重新获取）。
   *   同一张图想再存一张（另设别的设置）直接再调一次：允许重名、允许同图多卡（重复提示由界面按 findSaved 先问）。
   */
  async saveToMine(a: { name: string; source: AssetSource; uses: AssetUse[]; file?: IncomingFile; format?: string }): Promise<{ card: AssetCard; copyFailed?: string }> {
    const base = { name: a.name.trim() || '素材', source: a.source, uses: a.uses }
    if (a.source.kind === 'local' || a.source.kind === 'builtin') {
      if (!a.file) throw new Error('本地素材要带上文件')
      const sniffed = sniffFile(a.file.bytes, { ...(a.file.name ? { name: a.file.name } : {}), ...(a.file.mime ? { mime: a.file.mime } : {}) })
      return { card: await this.store.create({ ...base, format: a.format ?? sniffed.format }, { file: a.file }) }
    }
    const urls = a.source.kind === 'online' ? [a.source.url] : a.source.kind === 'library' ? a.source.candidates : []
    const got = urls.length ? await acquire(urls, this.net()) : null
    if (got?.ok) return { card: await this.store.create({ ...base, format: a.format ?? got.got.sniffed.format }, { copy: { bytes: got.got.bytes, mime: got.got.sniffed.mime, name: got.got.name } }) }
    return { card: await this.store.create({ ...base, format: a.format ?? 'image' }), ...(got && !got.ok ? { copyFailed: got.why } : {}) }
  }

  /** 同一张图已经存过哪些卡（「已存」小字、存入前的重复提示）。 */
  async findSaved(source: AssetSource, fileHash?: string): Promise<AssetCard[]> {
    const key = sourceKey(source, fileHash)
    if (!key) return []
    return (await this.store.all()).filter((c) => sourceKey(c.source, c.file ? /([0-9a-f]{64})/.exec(c.file.src)?.[1] : undefined) === key)
  }
}

const nameOf = (file: string): string => file.replace(/\.[a-z0-9]+$/i, '').trim() || '素材'
