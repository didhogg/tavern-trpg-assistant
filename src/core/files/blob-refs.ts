// 共用文件回收的引用核查（P8-3 第三单元，总规划 §3.2 规则 1）：全插件只这一处回答「这个文件还有没有人在用」。
//   本轮只核查和列候选，不删任何文件：真回收要等驾驶员批准；这里也是导入放弃路径删临时文件前的保险（referencedAnywhere）。
//   怎么认引用：图片写法（{ $asset } / trpg-asset/<哈希>.<扩展名>）和地图原件（来源记录原件表）两种，沿用 collectAssetHashes / collectOriginalHashes，
//   对每一行数据整行遍历，不按字段名挑，所以人物头像、笔记里的图、地图底图、玩家版、来源原件、棋子图等用同一套写法的都算。
import type { TrpgDatabase } from '../db'
import { collectAssetHashes, collectOriginalHashes } from './assets'
import { fileStoreOf, PENDING } from './file-store'
import { assetHashOf, assetHashesInText } from './asset-ref'

export type BlobHolderKind = 'workspace' | 'save' | 'recent-deleted-save' | 'shelf-version' | 'shelf-draft' | 'settings' | 'asset-card'
/** 谁在用：kind + label 给人看；id / owner 给「用在哪」页定位（存档编号、当前数据所属人、素材卡编号）；count = 这一行里写了几处。 */
export interface BlobHolder { kind: BlobHolderKind; label: string; id?: string; owner?: string; count?: number }

export interface BlobCandidate { hash: string; size: number; mime: string; createdAt: number }
export interface BlobKept { hash: string; size: number; holders: BlobHolder[] }
export interface BlobReport {
  /** 没有任何人引用：可以进回收候选（本轮只列，不删）。 */
  candidates: BlobCandidate[]
  /** 有人在用，保留，写明谁在用。 */
  kept: BlobKept[]
  /** 没法核查的来源：有就不能证明「没人用」，调用方不得据此回收。 */
  unverified: string[]
}

const hashesIn = (row: unknown): Set<string> => collectOriginalHashes(row, collectAssetHashes(row))

/** 一行数据里每个哈希写了几处（同一个文件写了三次 = 3）：「用在哪」要分「几张卡 / 几处 / 历史保留」。 */
function countsIn(value: unknown, out: Map<string, number> = new Map()): Map<string, number> {
  if (typeof value === 'string') { const h = assetHashOf(value); if (h) out.set(h, (out.get(h) ?? 0) + 1); else for (const x of assetHashesInText(value)) out.set(x, (out.get(x) ?? 0) + 1) }
  else if (Array.isArray(value)) for (const x of value) countsIn(x, out)
  else if (value && typeof value === 'object') {
    const o = value as { $asset?: unknown; hash?: unknown; path?: unknown; asset?: unknown }
    if (typeof o.$asset === 'string') out.set(o.$asset, (out.get(o.$asset) ?? 0) + 1)
    for (const x of Object.values(value)) countsIn(x, out)
  }
  return out
}

/** 数据库里所有会引用文件的地方 → 哈希 → 谁在用。 */
/** 核对进度：{ stage: 正在查哪一类, done/total: 这一类查到第几个 }。 */
export type ScanProgress = (p: { stage: string; done: number; total: number }) => void

async function holdersByHash(db: TrpgDatabase, progress?: ScanProgress): Promise<Map<string, BlobHolder[]>> {
  const out = new Map<string, BlobHolder[]>()
  const add = (row: unknown, holder: Omit<BlobHolder, 'count'>): void => {
    const counts = countsIn(row)
    for (const h of hashesIn(row)) {
      const l = out.get(h) ?? []
      const same = l.find((x) => x.kind === holder.kind && x.label === holder.label && x.id === holder.id)
      if (same) same.count = (same.count ?? 0) + (counts.get(h) ?? 1)
      else l.push({ ...holder, count: counts.get(h) ?? 1 })
      out.set(h, l)
    }
  }
  const step = async <T,>(stage: string, table: { count(): Promise<number>; each(fn: (row: T) => void): Promise<void> }, fn: (row: T) => void): Promise<void> => {
    const total = await table.count(); let done = 0
    progress?.({ stage, done, total })
    await table.each((row) => { fn(row); done++; if (progress && (done % 4 === 0 || done === total)) progress({ stage, done, total }) })
    progress?.({ stage, done: total, total })
  }
  await step('当前战役数据', db.workspaces, (w) => add(w, { kind: 'workspace', label: `${w.ownerLabel ?? w.ownerKey}（当前数据）`, id: w.ownerKey, owner: w.ownerKey }))
  await step('存档', db.saves, (s) => add(s, { kind: s.deletedAt !== undefined ? 'recent-deleted-save' : 'save', label: `${s.ownerLabel ?? s.ownerKey}：${s.name}${s.deletedAt !== undefined ? '（最近删除）' : ''}`, id: s.id, owner: s.ownerKey }))
  await step('地图库', db.mapObjects, (o) => add(o.data, { kind: 'shelf-version', label: '地图库书架' }))
  await step('地图库整理记录', db.mapWork, (w) => add(w.map, { kind: 'shelf-draft', label: '地图库整理记录' }))
  await step('设置', db.meta, (m) => add(m.value, { kind: 'settings', label: `设置：${m.key}` }))
  // 我的素材（P8-ASSET-1）：卡里的 file / copy 写成 { src: 'trpg-asset/…' }，整行遍历就认得
  await step('我的素材', db.assetCards, (c) => add(c, { kind: 'asset-card', label: `我的素材：${c.name}`, id: c.id }))
  return out
}

/** 这些文件各被谁用着（A07「用在哪」、清理页「保留原因」读这里）；只读，同一套口径。 */
export async function holdersOf(db: TrpgDatabase, hashes: readonly string[]): Promise<Map<string, BlobHolder[]>> {
  const held = await holdersByHash(db)
  return new Map(hashes.map((h) => [h, held.get(h) ?? []]))
}

/** 会引用文件的全部表 + 文件表：「查有没有人用」和「删」必须放进同一个事务（别处这时写入的卡才不会漏）。 */
export const guardTables = (db: TrpgDatabase) => [db.blobs, db.workspaces, db.saves, db.mapObjects, db.mapWork, db.meta, db.assetCards]

/**
 * 全插件唯一删用户文件的入口（P8-ASSET-1 文件保护）：事务里先查谁还在用，没人用的才删，交回真删掉的。
 * 调用方只传「它觉得可能没用」的候选；查的范围是上面全部持有者，任何一处查不了 = 事务失败 = 一个都不删。
 * 本单元只有「放弃地图导入」走这里；真正的「清理未使用文件」放在第二单元，另行报批。
 */
export async function deleteUnreferencedBlobs(db: TrpgDatabase, hashes: readonly string[], opts: { /** 这些就是自己待清单里的那批（本次失败退回、一小时后的清扫）：只有这两处给。 */ pendingToo?: boolean } = {}): Promise<string[]> {
  let want = [...new Set(hashes)]
  if (!want.length) return []
  const store = fileStoreOf(db)
  const gone = await db.transaction('rw', guardTables(db), async () => {
    // 待清单里的可能是另一个窗口正在导入的，别处的删除一律不动
    if (!opts.pendingToo) { const busy = await pendingAmong(db, want); want = want.filter((h) => !busy.has(h)) }
    const used = await referencedAnywhere(db, want)
    const drop = want.filter((h) => !used.has(h) && !store.isHeld(h))
    for (const h of drop) {
      const rec = await db.blobs.get(h)
      // 宿主文件要出了事务才能删：先记进待清单，删成了才划掉。没有记录的记号（写到一半断的）原样留着
      if (rec?.file) await db.setMeta(PENDING + h, 0)
      else if (rec) await db.meta.delete(PENDING + h)
    }
    if (drop.length) await db.blobs.bulkDelete(drop)
    return drop
  })
  // 没有记录、只在待清单里的（存到一半断掉的宿主文件）也删
  for (const h of await pendingAmong(db, want)) await store.removeFile(h)
  return gone
}

async function pendingAmong(db: TrpgDatabase, hashes: readonly string[]): Promise<Set<string>> {
  const keys = (await db.meta.where('key').anyOf(hashes.map((h) => PENDING + h)).primaryKeys()) as string[]
  return new Set(keys.map((k) => k.slice(PENDING.length)))
}

/** 上次没收尾的导入、没删掉的宿主文件：一小时没动静的查一遍，没人用就删；有人用的只划掉记号。 */
export async function sweepPendingFiles(db: TrpgDatabase, now = Date.now()): Promise<string[]> {
  const stale = await fileStoreOf(db).stalePending(now)
  if (!stale.length) return []
  const used = await referencedAnywhere(db, stale)
  await db.meta.bulkDelete([...used].map((h) => PENDING + h))
  return deleteUnreferencedBlobs(db, stale.filter((h) => !used.has(h)), { pendingToo: true })
}

/** 没人用的旧探索图（6C-3 §3，驾驶员已批自动删）：只删插件自己记了号的；用户导入的文件没有记号，一个都不碰。
 *   要读全部存档，所以只在打开插件后和删存档后各跑一次。
 *   十分钟内的不动：引用可能还在内存里没写进磁盘（写盘晚半秒，别的窗口也可能正在写）。settle = 先把内存里的当前数据写进磁盘。 */
export async function sweepExploredMaps(db: TrpgDatabase, settle: () => Promise<void> = async () => undefined, now = Date.now()): Promise<string[]> {
  const mine = (await db.blobs.filter((b) => b.tag === 'explored' && b.createdAt < now - 600_000).primaryKeys()) as string[]
  if (!mine.length) return []
  await settle()
  return deleteUnreferencedBlobs(db, mine)
}

/** 这些哈希里，哪些还有人在用（导入放弃路径删临时文件前先问这里：用着的一个都不删）。 */
export async function referencedAnywhere(db: TrpgDatabase, hashes: readonly string[]): Promise<Set<string>> {
  const want = new Set(hashes)
  if (!want.size) return new Set()
  const held = await holdersByHash(db)
  return new Set([...want].filter((h) => held.has(h)))
}

/** 全库核查：谁都没用的文件进候选，有人用的写明谁在用。只读。 */
export async function scanBlobReferences(db: TrpgDatabase, progress?: ScanProgress): Promise<BlobReport> {
  const held = await holdersByHash(db, progress)
  // 待清单里的（正在导入或刚断掉）不列
  const busy = new Set(((await db.meta.where('key').startsWith(PENDING).primaryKeys()) as string[]).map((k) => k.slice(PENDING.length)))
  const candidates: BlobCandidate[] = []
  const kept: BlobKept[] = []
  await db.blobs.each((b) => {
    const holders = held.get(b.hash)
    if (holders?.length) kept.push({ hash: b.hash, size: b.size, holders })
    else if (!busy.has(b.hash)) candidates.push({ hash: b.hash, size: b.size, mime: b.mime, createdAt: b.createdAt })
  })
  // 还没有的引用来源如实写出来：没建、没法查的，不假装查过了（现在都查了）
  return { candidates, kept, unverified: [] }
}
