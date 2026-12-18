// 共用文件回收的引用核查（P8-3 第三单元，总规划 §3.2 规则 1）：全插件只这一处回答「这个文件还有没有人在用」。
//   本轮只核查和列候选，不删任何文件：真回收要等驾驶员批准；这里也是导入放弃路径删临时文件前的保险（referencedAnywhere）。
//   怎么认引用：图片写法（{ $asset } / trpg-asset/<哈希>.<扩展名>）和地图原件（来源记录原件表）两种，沿用 collectAssetHashes / collectOriginalHashes，
//   对每一行数据整行遍历，不按字段名挑，所以人物头像、笔记里的图、地图底图、玩家版、来源原件、棋子图等用同一套写法的都算。
import type { TrpgDatabase } from '../db'
import { collectAssetHashes, collectOriginalHashes } from './assets'

export type BlobHolderKind = 'workspace' | 'save' | 'recent-deleted-save' | 'shelf-version' | 'shelf-draft' | 'settings'
export interface BlobHolder { kind: BlobHolderKind; label: string }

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

/** 数据库里所有会引用文件的地方 → 哈希 → 谁在用。 */
async function holdersByHash(db: TrpgDatabase): Promise<Map<string, BlobHolder[]>> {
  const out = new Map<string, BlobHolder[]>()
  const add = (row: unknown, holder: BlobHolder): void => { for (const h of hashesIn(row)) { const l = out.get(h) ?? []; if (!l.some((x) => x.kind === holder.kind && x.label === holder.label)) l.push(holder); out.set(h, l) } }
  await db.workspaces.each((w) => add(w, { kind: 'workspace', label: `${w.ownerLabel ?? w.ownerKey}（当前数据）` }))
  await db.saves.each((s) => add(s, { kind: s.deletedAt !== undefined ? 'recent-deleted-save' : 'save', label: `${s.ownerLabel ?? s.ownerKey}：${s.name}${s.deletedAt !== undefined ? '（最近删除）' : ''}` }))
  await db.mapObjects.each((o) => add(o.data, { kind: 'shelf-version', label: '地图库书架' }))
  await db.mapWork.each((w) => add(w.map, { kind: 'shelf-draft', label: '地图库整理记录' }))
  await db.meta.each((m) => add(m.value, { kind: 'settings', label: `设置：${m.key}` }))
  return out
}

/** 这些哈希里，哪些还有人在用（导入放弃路径删临时文件前先问这里：用着的一个都不删）。 */
export async function referencedAnywhere(db: TrpgDatabase, hashes: readonly string[]): Promise<Set<string>> {
  const want = new Set(hashes)
  if (!want.size) return new Set()
  const held = await holdersByHash(db)
  return new Set([...want].filter((h) => held.has(h)))
}

/** 全库核查：谁都没用的文件进候选，有人用的写明谁在用。只读。 */
export async function scanBlobReferences(db: TrpgDatabase): Promise<BlobReport> {
  const held = await holdersByHash(db)
  const candidates: BlobCandidate[] = []
  const kept: BlobKept[] = []
  await db.blobs.each((b) => {
    const holders = held.get(b.hash)
    if (holders?.length) kept.push({ hash: b.hash, size: b.size, holders })
    else candidates.push({ hash: b.hash, size: b.size, mime: b.mime, createdAt: b.createdAt })
  })
  // 还没有的引用来源如实写出来：没建、没法查的，不假装查过了
  return { candidates, kept, unverified: ['我的素材索引（素材库还没建立，建立后要并入这里核查）'] }
}
