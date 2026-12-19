// 「最近用过」（设计 §9.6 / 驾驶员 12-19：要覆盖直接使用的资料库和内置素材，不能为了记录就自动把它们加进「我的素材」）。
//   素材卡自己有 usedAt；直接使用（不建卡）的资料库图、内置图标、网址图记在这里：meta 里一行，最多留 60 条，按用途分开看。
import type { TrpgDatabase } from '../db'
import type { AssetSource } from './records'
import { sourceKey } from './records'

const KEY = 'assets.recent'
export const RECENT_MAX = 60
export interface RecentEntry {
  /** sourceKey()：同一张图只留最新一条。 */
  key: string
  use: string
  /** 用过的是哪个素材卡（存过卡才有）；直接使用的没有。 */
  card?: string
  source?: AssetSource
  /** 界面显示用的名字、缩略图地址（trpg-asset 或网址）。 */
  name: string
  src: string
  at: number
}

export class RecentStore {
  constructor(private readonly db: TrpgDatabase, private readonly now: () => number = Date.now) {}
  private async all(): Promise<RecentEntry[]> { return (await this.db.getMeta<RecentEntry[]>(KEY)) ?? [] }
  /** 记一次使用；同一张图同一用途只留最新一条。 */
  async record(entry: Omit<RecentEntry, 'at' | 'key'> & { key?: string }): Promise<void> {
    const key = entry.key ?? (entry.source ? sourceKey(entry.source) : null) ?? `src:${entry.src}`
    // 读 + 写同一个事务，两处同时记不会互相盖掉
    await this.db.transaction('rw', this.db.meta, async () => {
      const rest = (await this.all()).filter((e) => !(e.key === key && e.use === entry.use))
      await this.db.setMeta(KEY, [{ ...entry, key, at: this.now() }, ...rest].slice(0, RECENT_MAX))
    })
  }
  async list(use?: string): Promise<RecentEntry[]> { return (await this.all()).filter((e) => !use || e.use === use) }
  /** 素材卡被删了：它的最近记录一并去掉。 */
  async forgetCard(card: string): Promise<void> {
    await this.db.transaction('rw', this.db.meta, async () => { await this.db.setMeta(KEY, (await this.all()).filter((e) => e.card !== card)) })
  }
}
