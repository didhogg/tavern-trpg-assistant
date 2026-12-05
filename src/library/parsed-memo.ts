// 最近读过的整类解析结果留在内存里：读一次整类要几十毫秒（英文怪物整张表），按编号逐条取时每条都读一遍太慢。
// 【库】数据库的 解析结果或版本内派生行变了才作废。独立结算缓存 kc:* 写回时仍可复用。
// 只留最近 4 类，不常驻整库（手机内存紧）。交出去的是同一份对象，调用方只读不改。
import Dexie, { RangeSet, rangesOverlap } from 'dexie'
import type { LibraryDatabase } from './db'
import type { LibraryView } from './revision'

const LIMIT = 4

export class ParsedMemo {
  private readonly memo = new Map<string, Promise<unknown>>()

  constructor(private readonly db: LibraryDatabase) {
    const prefix = `idb://${db.name}/derived/`
    const parsed = new RangeSet('parsed:', 'parsed:\uffff').add(new RangeSet('rev:', 'rev:\uffff'))
    Dexie.on('storagemutated', (parts) => {
      if (['', ':dels'].some((k) => parts[prefix + k] && rangesOverlap(parts[prefix + k], parsed))) this.memo.clear()
    })
  }

  /** derived 表里这一行的 value；没有返回 undefined。 */
  get(key: string, view?: LibraryView): Promise<unknown> {
    const cacheKey = `${view?.id ?? 'legacy'}:${key}`
    const hit = this.memo.get(cacheKey)
    if (hit) {
      this.memo.delete(cacheKey)
      this.memo.set(cacheKey, hit)
      return hit
    }
    const p = (view ? view.derivedGet(key) : this.db.derived.get(key)).then((rec) => rec?.value)
    p.catch(() => { if (this.memo.get(cacheKey) === p) this.memo.delete(cacheKey) })
    this.memo.set(cacheKey, p)
    if (this.memo.size > LIMIT) this.memo.delete(this.memo.keys().next().value as string)
    return p
  }
}
