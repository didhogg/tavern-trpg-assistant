// 清理没用到的文件（A08，设计 §11.5.2）。分两步：先「核对」列清单（只读），再「清理」；清理点下去后再核一遍，期间刚被用上的跳过。
//   · 谁在用 = files/blob-refs.ts 同一个持有者表（当前数据 / 各存档 / 最近删除 / 地图库 / 设置 / 我的素材）；任何一类没查成 = 整个清单不给（不能证明没人用）。
//   · 真正删文件只走 deleteUnreferencedBlobs（查与删在同一个事务）。**真实回收尚未获驾驶员批准**：runCleanup 必须带 approved，
//     界面只读 REAL_RECLAIM_APPROVED，批准前不放 [清理] 按钮，只显示「可以清掉约 N MB」。测试用隔离数据库打开 approved 做演练。
//   · 「只清离线副本」不动任何用户文件：只清在线 / 资料库素材的缓存（以后用到时会重新取），同样走上面唯一的删除入口，仍在被别处用着的副本保留。
import type { TrpgDatabase } from '../db'
import { TrpgError } from '../errors'
import { assetHashOf } from '../files/asset-ref'
import { deleteUnreferencedBlobs, guardTables, scanBlobReferences, type BlobHolder, type ScanProgress } from '../files/blob-refs'
import { normalizeCard, type AssetCard } from './records'

/** 驾驶员尚未批准真实回收（12-19 决定 4）：批准并完成隔离验证后，由驾驶员单独通知再改这一个常量。 */
export const REAL_RECLAIM_APPROVED = false

export interface CleanupFile { hash: string; size: number; mime: string; createdAt: number }
export interface CleanupKept { hash: string; size: number; why: string }
export interface OfflineCopy { cardId: string; name: string; hash: string; size: number }
export interface CleanupPlan {
  /** 核对完成的时间。 */
  at: number
  removable: CleanupFile[]
  removableBytes: number
  kept: CleanupKept[]
  /** 在线 / 资料库素材的离线副本（不是用户文件）。 */
  offline: OfflineCopy[]
  offlineBytes: number
}

const holderText = (h: BlobHolder): string => {
  switch (h.kind) {
    case 'workspace': return `在用（当前战役：${h.label.replace(/（当前数据）$/, '')}）`
    case 'save': return `在用（存档「${h.label.split('：').slice(1).join('：') || h.label}」）`
    case 'recent-deleted-save': return `最近删除的存档还在用（${h.label}）`
    case 'shelf-version': case 'shelf-draft': return `在用（${h.label}）`
    case 'asset-card': return `在用（${h.label}）`
    case 'settings': return h.label.includes('assets.recent') ? '在用（最近用过）' : `在用（${h.label}）`
  }
}

/** 核对：只读。heldForUndo = 刚删的卡的文件（撤销时间内），先留着。 */
export async function planCleanup(db: TrpgDatabase, opts: { now?: () => number; progress?: ScanProgress; heldForUndo?: ReadonlySet<string> } = {}): Promise<CleanupPlan> {
  const at = (opts.now ?? Date.now)()
  const rep = await scanBlobReferences(db, opts.progress)
  if (rep.unverified.length) throw new TrpgError('E_BAD_CONTENT', `有些地方没法核对（${rep.unverified.join('、')}），为安全起见这次不列清理清单`)
  const held = opts.heldForUndo ?? new Set<string>()
  const removable = rep.candidates.filter((c) => !held.has(c.hash))
  const kept: CleanupKept[] = rep.kept.map((k) => ({ hash: k.hash, size: k.size, why: holderText(k.holders[0]!) }))
  for (const c of rep.candidates) if (held.has(c.hash)) kept.push({ hash: c.hash, size: c.size, why: '刚删除的素材，撤销时间内先保留' })
  // 离线副本：卡里 copy 指向的文件；仍被卡以外的地方用着的也列出，但清理时会被保留
  const offline: OfflineCopy[] = []
  for (const c of await db.assetCards.toArray()) {
    const h = assetHashOf(c.copy?.src)
    if (c.copy && h && (c.source.kind === 'online' || c.source.kind === 'library')) offline.push({ cardId: c.id, name: c.name, hash: h, size: c.copy.size })
  }
  return { at, removable, removableBytes: removable.reduce((n, f) => n + f.size, 0), kept, offline, offlineBytes: [...new Map(offline.map((o) => [o.hash, o.size])).values()].reduce((n, s) => n + s, 0) }
}

export interface CleanupResult { removed: string[]; freed: number; /** 点清理时又被用上了，跳过。 */ skipped: string[] }

/** 清理：事务里再核一遍，真没人用的才删。没批准时直接拒绝（界面不会放这个按钮）。 */
export async function runCleanup(db: TrpgDatabase, hashes: readonly string[], opts: { approved: boolean; heldForUndo?: ReadonlySet<string> }): Promise<CleanupResult> {
  if (!opts.approved) throw new TrpgError('E_READ_ONLY', '真实清理文件还没有获得批准')
  const want = hashes.filter((h) => !opts.heldForUndo?.has(h))
  const sizes = new Map<string, number>()
  for (const h of want) { const b = await db.blobs.get(h); if (b) sizes.set(h, b.size) }
  const removed = await deleteUnreferencedBlobs(db, want)
  return { removed, freed: removed.reduce((n, h) => n + (sizes.get(h) ?? 0), 0), skipped: want.filter((h) => !removed.includes(h)) }
}

/**
 * 只清离线副本：把在线 / 资料库素材卡上的 copy 去掉，再删掉因此没人用的文件（同一个事务）。
 * 副本若同时被别处用着（比如地图图标自己带着的副本），文件保留，只是这张卡不再引用它。
 */
export async function clearOfflineCopies(db: TrpgDatabase, opts: { now?: () => number } = {}): Promise<{ cards: number; removed: string[]; freed: number; keptInUse: number }> {
  const now = (opts.now ?? Date.now)()
  return db.transaction('rw', guardTables(db), async () => {
    const cards = (await db.assetCards.toArray()).filter((c) => c.copy && (c.source.kind === 'online' || c.source.kind === 'library'))
    const hashes = [...new Set(cards.map((c) => assetHashOf(c.copy!.src)).filter((h): h is string => !!h))]
    const sizes = new Map<string, number>()
    for (const h of hashes) { const b = await db.blobs.get(h); if (b) sizes.set(h, b.size) }
    for (const c of cards) { const next: AssetCard = { ...c, updatedAt: now }; delete next.copy; await db.assetCards.put(normalizeCard(JSON.parse(JSON.stringify(next)) as AssetCard)) }
    const removed = await deleteUnreferencedBlobs(db, hashes)
    return { cards: cards.length, removed, freed: removed.reduce((n, h) => n + (sizes.get(h) ?? 0), 0), keptInUse: hashes.length - removed.length }
  })
}
