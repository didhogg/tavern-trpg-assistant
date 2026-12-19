// 「用在哪」（A07，设计 §11.3）：一份文件被谁用着。口径和清理共用 files/blob-refs.ts（同一个持有者表），只在这里按人话分组。
//   三种数分开写：素材卡几张 / 放置几处 / 历史保留几处（存档、最近删除的存档、地图库）；结果带查到时间，旧结果不冒充实时。
//   只查到「哪份存档 / 哪份当前数据」一级；对象级（哪张地图的哪个点）由调用方在当前打开的地图里补（只有它能定位）。
import type { TrpgDatabase } from '../db'
import { holdersOf, type BlobHolder } from '../files/blob-refs'
import { assetHashOf } from '../files/asset-ref'
import type { AssetCard } from './records'
import { sourceKey } from './records'

export interface UsageGroup { kind: BlobHolder['kind']; holders: Array<{ label: string; id?: string; owner?: string; count: number }> }
export interface UsageReport {
  /** 查到的时间（毫秒）。 */
  at: number
  /** 这张卡的文件（本机原件，没有就是离线副本）；在线卡没有任何本机文件时 = null，只能按来源身份找同来源的卡。 */
  hash: string | null
  /** 同一份文件的其他素材卡（不含自己）。 */
  sameFileCards: Array<{ id: string; name: string; uses: string[] }>
  /** 放置处与历史保留：按持有者种类分组。 */
  groups: UsageGroup[]
  /** 放置次数合计（当前数据 + 存档 + 地图库里写了几处，素材卡不算）。 */
  placements: number
  /** 没查成的类别（其余照常显示）。 */
  failed: string[]
}

const fileHash = (c: AssetCard): string | null => assetHashOf(c.file?.src) ?? assetHashOf(c.copy?.src) ?? null

/** 查一张素材卡的文件用在哪（打开 A07 才查，不全库预扫）。 */
export async function usageOfCard(db: TrpgDatabase, card: AssetCard, now: () => number = Date.now): Promise<UsageReport> {
  const at = now()
  const hashes = [assetHashOf(card.file?.src), assetHashOf(card.copy?.src)].filter((h): h is string => !!h)
  const failed: string[] = []
  const sameFileCards: UsageReport['sameFileCards'] = []
  const groups = new Map<BlobHolder['kind'], UsageGroup>()
  let placements = 0
  try {
    const held = await holdersOf(db, hashes)
    for (const list of held.values()) for (const h of list) {
      if (h.kind === 'asset-card') {
        if (h.id === card.id || sameFileCards.some((c) => c.id === h.id)) continue
        const other = await db.assetCards.get(h.id ?? '')
        if (other) sameFileCards.push({ id: other.id, name: other.name, uses: other.uses.map((u) => u.use) })
        continue
      }
      const g = groups.get(h.kind) ?? { kind: h.kind, holders: [] }
      const row = g.holders.find((x) => x.id === h.id && x.label === h.label)
      if (row) row.count += h.count ?? 1
      else g.holders.push({ label: h.label, ...(h.id ? { id: h.id } : {}), ...(h.owner ? { owner: h.owner } : {}), count: h.count ?? 1 })
      groups.set(h.kind, g)
      placements += h.count ?? 1
    }
  } catch (e) { failed.push(`文件使用情况：${e instanceof Error ? e.message : String(e)}`) }
  // 在线 / 资料库卡没有本机文件：按来源身份找「同一张图」的其他卡
  if (!hashes.length) {
    try {
      const key = sourceKey(card.source, null)
      if (key) for (const o of await db.assetCards.toArray()) if (o.id !== card.id && sourceKey(o.source, fileHashOf(o)) === key) sameFileCards.push({ id: o.id, name: o.name, uses: o.uses.map((u) => u.use) })
    } catch (e) { failed.push(`同来源的素材：${e instanceof Error ? e.message : String(e)}`) }
  }
  return { at, hash: fileHash(card), sameFileCards, groups: [...groups.values()], placements, failed }
}
const fileHashOf = (c: AssetCard): string | undefined => assetHashOf(c.file?.src) ?? undefined
