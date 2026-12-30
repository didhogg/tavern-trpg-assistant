/* eslint-disable @typescript-eslint/no-explicit-any -- 法术物品原样字段（同人物物品数据） */
// 法术位上限 / 剩余的纯换算与职业法术计数（第 3 批 §3 / §5）：不碰文档、不写存档，界面和后端共用。
export interface SlotChange { override: number | null; value: number }
export interface SpellLimit { count: number; max: number; default: number | null; manual: number | null; over: number }

const whole = (n: unknown): number | null => {
  const v = typeof n === 'number' ? n : Number.NaN
  return Number.isFinite(v) && Number.isInteger(v) && v >= 0 ? v : null
}
/** 存进手动值的数：只认 0 以上整数；空、负数、小数、字符串都不算手动值。 */
export const manualCount = (n: unknown): number | null => whole(n)
/** 原地输入框交来的字：只收 0 以上整数字；其他一律退回原值。 */
export function parseCountInput(raw: string, current: number): number {
  const t = raw.trim()
  if (!/^\d+$/.test(t)) return current
  const n = Number(t)
  return Number.isSafeInteger(n) ? n : current
}
/** 旧上限 / 旧剩余 → 新上限对应的剩余：已用 = 旧上限 − 旧剩余（剩余先夹到旧上限内），新剩余 = 新上限 − 已用，最少 0。 */
export function slotRemainingAfterMax(oldMax: number, oldValue: number, newMax: number): number {
  const from = Math.max(0, Math.trunc(Number.isFinite(oldMax) ? oldMax : 0))
  const to = Math.max(0, Math.trunc(Number.isFinite(newMax) ? newMax : 0))
  const value = Math.min(Math.max(0, Math.trunc(Number.isFinite(oldValue) ? oldValue : 0)), from)
  return Math.max(0, to - (from - value))
}
/** 改上限：和默认一样就写 null（用回默认）；上限和剩余一起算。 */
export function slotMaxChange(defaultMax: number, oldMax: number, oldValue: number, newMax: number): SlotChange {
  const def = Math.max(0, Math.trunc(defaultMax)), next = Math.max(0, Math.trunc(newMax))
  return {
    override: next === def ? null : next,
    value: slotRemainingAfterMax(oldMax, oldValue, next),
  }
}
/** 勾选框切换：勾上（默认 > 0 用回默认，默认 0 给 1 个）；去掉勾（默认 > 0 写 0，默认 0 写 null）。 */
export function slotCheckChange(defaultMax: number, oldMax: number, oldValue: number, on: boolean): SlotChange {
  const def = Math.max(0, Math.trunc(defaultMax))
  if (on) return def > 0
    ? { override: null, value: slotRemainingAfterMax(oldMax, oldValue, def) }
    : { override: 1, value: 1 }
  return def > 0 ? { override: 0, value: 0 } : { override: null, value: 0 }
}
/** 用回默认（单环 ↺）：override 写 null，剩余按默认上限和旧已用算。 */
export function slotResetChange(defaultMax: number, oldMax: number, oldValue: number): SlotChange {
  const def = Math.max(0, Math.trunc(defaultMax))
  return { override: null, value: slotRemainingAfterMax(oldMax, oldValue, def) }
}
/** 改剩余：只夹在 0～上限内，不算手动。 */
export const slotValueChange = (max: number, next: number): number => Math.min(Math.max(0, Math.trunc(Number.isFinite(next) ? next : 0)), Math.max(0, Math.trunc(max)))
/** 施法卡的戏法 / 已会：默认、手动、现在几个、超出几个；没有任何上限也不手动就不出这一行。 */
export function spellLimit(count: number, def: number | null, manual: number | null): SpellLimit | null {
  const max = manual ?? def
  if (max == null) return null
  const n = Math.max(0, Math.trunc(count)), m = Math.max(0, Math.trunc(max))
  return { count: n, max: m, default: def == null ? null : Math.max(0, Math.trunc(def)), manual, over: Math.max(0, n - m) }
}
export interface SpellCountItem { flags?: any; system?: any; type?: string }
/** 按来源职业算它现在有几个戏法 / 已会法术：物品附带、白送的编号不算；没写来源只在唯一施法职业时算。 */
export function countClassSpells(items: SpellCountItem[], sourceKeys: string[], includeUnattributed: boolean, grantedKeys: ReadonlySet<string>): { cantrips: number; known: number } {
  const keys = new Set(sourceKeys), free = new Set(grantedKeys)
  const from = (i: SpellCountItem): string => String(i?.system?.sourceItem ?? '')
  // 白送的每个只免一次：先认没写来源的（作者加白送法术时不写来源），自己又选了一个同样的照算
  const list = [...(items ?? [])].sort((a, b) => Number(!!from(a)) - Number(!!from(b)))
  let cantrips = 0, known = 0
  for (const item of list) {
    if (item?.type !== 'spell') continue
    const source = from(item)
    if (!source) { if (!includeUnattributed) continue }
    else if (!keys.has(source)) continue
    if (item.system?.linkedActivity) continue
    const f = item.flags?.plutonium
    if (f?.source && f?.hash && free.delete(`${String(f.source).toLowerCase()}|${String(f.hash).toLowerCase()}`)) continue
    const level = Number(item.system?.level ?? 0)
    if (level === 0) cantrips++; else if (level > 0) known++
  }
  return { cantrips, known }
}
