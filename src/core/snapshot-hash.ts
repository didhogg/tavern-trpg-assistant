// 未保存判定用的哈希（从 saves/helpers.ts 挪出来，迁移也要用：saves/helpers.ts 引了 migrate.ts，放这里不成环）。
import { hashValue } from './hash'

/** 覆盖游戏数据的哈希。 */
export function snapshotHash(data: unknown): string {
  return hashValue({ d: data })
}
