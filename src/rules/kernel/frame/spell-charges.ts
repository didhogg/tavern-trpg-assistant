// 页头快捷法术位物品充能（第 5 次返修 §2）：只收已生效的附带法术、用物品自己次数池的（linkedReady + 共用 itemUses），一件物品一格，uses.max > 0。
/* eslint-disable @typescript-eslint/no-explicit-any -- 人物物品原样字段 */
import { linkedReady } from './activity-cost'

export interface ChargeItemLike { id?: unknown; _id?: unknown; type?: unknown; name?: unknown; system?: Record<string, any>; flags?: Record<string, any> }
export interface ShellItemCharge<T = unknown> { itemId: string; name: T; value: number; max: number; spells: T[] }

const itemIdOf = (item: ChargeItemLike | null | undefined): string => String(item?.id ?? item?._id ?? '')
const usesOf = (item: ChargeItemLike): { value: number; max: number } | null => {
  const raw = item?.system?.uses
  const max = Number(raw?.max ?? 0)
  if (!Number.isFinite(max) || max <= 0) return null
  const rawValue = raw?.value
  const value = rawValue !== undefined && rawValue !== null && rawValue !== '' && Number.isFinite(Number(rawValue))
    ? Number(rawValue)
    : Math.max(0, max - Number(raw?.spent ?? 0))
  return { value: Math.min(Math.max(0, Math.trunc(value)), Math.trunc(max)), max: Math.trunc(max) }
}
const sharedWithItemPool = (linked: any, sourceId: string): boolean => {
  const targets = [...(linked?.consumption?.targets ?? [])]
  return targets.some((t: any) => t?.type === 'itemUses' && (!String(t.target ?? '').trim() || String(t.target) === sourceId))
}

/** 页头 / 测试共用：按人物物品顺序，列出有效的附带法术物品充能及其附带法术名字（名字由调用方按显示出口给）。 */
export function spellItemCharges<T = unknown>(items: Iterable<ChargeItemLike>, nameOf: (item: ChargeItemLike) => T): ShellItemCharge<T>[] {
  const list = [...items]
  const byId = new Map<string, ChargeItemLike>()
  for (const it of list) { const id = itemIdOf(it); if (id) byId.set(id, it) }
  const linkedBySource = new Map<string, T[]>()
  for (const spell of list) {
    if (spell?.type !== 'spell') continue
    const linked = spell.system?.linkedActivity
    if (!linked?.item) continue
    const srcId = String(linked.item.id ?? linked.item._id ?? '')
    if (!srcId) continue
    const source = byId.get(srcId) ?? linked.item as ChargeItemLike
    if (!source || !linkedReady(source, linked) || !sharedWithItemPool(linked, srcId)) continue
    const names = linkedBySource.get(srcId) ?? []
    names.push(nameOf(spell))
    linkedBySource.set(srcId, names)
  }
  const out: ShellItemCharge<T>[] = []
  for (const source of list) {
    const id = itemIdOf(source)
    if (!id || !linkedBySource.has(id)) continue
    const uses = usesOf(source)
    if (!uses) continue
    out.push({ itemId: id, name: nameOf(source), value: uses.value, max: uses.max, spells: linkedBySource.get(id) ?? [] })
  }
  return out
}
