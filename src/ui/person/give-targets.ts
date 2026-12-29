// 交给…（第 5 批）：能交给谁、提示里用哪个量词（登记式；没登记的写「个」）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import type { RosterRow } from '../../rules/kernel/people'

/** 可选的人：不是自己、也不在回收站里。 */
export function otherActors<T extends { id: string; adjustments?: Record<string, unknown> }>(actors: readonly T[], selfId: string): T[] {
  return actors.filter((a) => !!a.id && a.id !== selfId && a.adjustments?.trashed !== true)
}

/** 提示里的量词：登记表按「大类:官方细分类键」查，查不到写「个」。 */
export const GIVE_COUNTER: Record<string, string> = { 'consumable:potion': '瓶' }
export function giveCounter(item: any): string {
  const key = `${String(item?.type ?? '')}:${String(item?.system?.type?.value ?? '')}`
  return GIVE_COUNTER[key] ?? '个'
}

export const isGiveActor = (row: RosterRow | undefined): row is RosterRow => !!row
