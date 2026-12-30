// 法术位 / 戏法上限的写入计划（第 3 批 §3）：只拼现有 person.edit 的 SheetEdit，数字换算走纯函数 spell-limits。
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import { checkLimitValue, parseCountInput, slotCheckChange, slotFillCasterChanges, slotHighCheckChanges, slotMaxChange, slotResetChange, slotValueChange } from '../../rules/kernel/frame/spell-limits'
export interface SlotView { key: string; label: string; level: number | null; pact: boolean; max: number; value: number; defaultMax: number; override: number | null }

const slotPath = (key: string, field: 'override' | 'value'): string => `system.spells.${key}.${field}`
const slotEdits = (key: string, change: { override: number | null; value: number }, withValue = true): SheetEdit[] => [
  { kind: 'set', path: slotPath(key, 'override'), value: change.override },
  ...(withValue ? [{ kind: 'set' as const, path: slotPath(key, 'value'), value: change.value }] : []),
]
export const slotLabel = (slot: Pick<SlotView, 'label' | 'level' | 'pact'>): string => slot.pact ? `${slot.level ? `${slot.level} 环 ` : ''}契约魔法` : String(slot.label || `${slot.level ?? ''} 环`)
export const hasManualSlots = (slots: SlotView[]): boolean => slots.some((s) => s.override !== null)
export interface LimitManual { itemId: string | null; key: 'cantrips' | 'known'; manual: number | null }
export const hasManualLimits = (limits: LimitManual[]): boolean => limits.some((l) => l.manual !== null)
export const isSpellSetupManual = (slots: SlotView[], limits: LimitManual[]): boolean => hasManualSlots(slots) || hasManualLimits(limits)
/** 改单环上限（组头和窗口都用）：只接受 0 以上整数；填和默认一样 = 写 null；上限和剩余同一次改。 */
export function slotMaxEdits(slot: SlotView, raw: number | string): SheetEdit[] | null {
  const next = typeof raw === 'number' ? raw : parseCountInput(raw, -1)
  if (!Number.isSafeInteger(next) || next < 0) return null
  const change = slotMaxChange(slot.defaultMax, slot.max, slot.value, next)
  return change.override === slot.override && change.value === slot.value ? null : slotEdits(slot.key, change)
}
export function slotResetEdits(slot: SlotView): SheetEdit[] | null {
  const change = slotResetChange(slot.defaultMax, slot.max, slot.value)
  if (slot.override === null && change.value === slot.value) return null
  return [
    { kind: 'set', path: slotPath(slot.key, 'override'), value: null },
    ...(change.value !== slot.value ? [{ kind: 'set' as const, path: slotPath(slot.key, 'value'), value: change.value }] : []),
  ]
}
export function slotValueEdits(slot: SlotView, raw: number | string): SheetEdit[] | null {
  const next = typeof raw === 'number' ? (Number.isInteger(raw) ? raw : parseCountInput(String(raw), slot.value)) : parseCountInput(raw, slot.value)
  if (!Number.isInteger(next)) return null
  const value = slotValueChange(slot.max, next)
  return value === slot.value ? null : [{ kind: 'set', path: slotPath(slot.key, 'value'), value }]
}
export function slotToggleEdits(slot: SlotView, on: boolean): SheetEdit[] {
  return slotEdits(slot.key, slotCheckChange(slot.defaultMax, slot.max, slot.value, on))
}
/** 切回自动：1～9 环的手动值一次全清成 null，剩余按默认上限的已用算。 */
export function slotAutoEdits(slots: SlotView[]): SheetEdit[] {
  const out: SheetEdit[] = []
  for (const slot of slots) {
    if (slot.pact) continue
    const change = slotResetChange(slot.defaultMax, slot.max, slot.value)
    if (slot.override !== null) out.push({ kind: 'set', path: slotPath(slot.key, 'override'), value: null })
    if (change.value !== slot.value) out.push({ kind: 'set', path: slotPath(slot.key, 'value'), value: change.value })
  }
  return out
}
/** 戏法 / 已会上限：只收 0 以上整数；填和默认一样 = 写 null；其他输入不动。 */
export function spellLimitEdits(itemId: string, key: 'cantrips' | 'known', currentManual: number | null, defaultMax: number | null, raw: number | string): SheetEdit[] | null {
  const next = typeof raw === 'number' ? raw : parseCountInput(raw, -1)
  if (!Number.isSafeInteger(next) || next < 0) return null
  const value = defaultMax !== null && next === defaultMax ? null : next
  if (value === currentManual) return null
  return [{ kind: 'item', itemId, path: `flags.tavern-trpg.spellLimits.${key}`, value }]
}

/** 手动模式勾 / 去一个普通环：勾高环按官方表补齐低环（已有的不动）；去掉只动那一环。 */
export function slotLevelToggleEdits(slots: SlotView[], level: number, on: boolean, table: ReadonlyArray<ReadonlyArray<number>>): SheetEdit[] {
  const slot = slots.find((s) => !s.pact && s.level === level)
  if (!slot) return []
  if (!on) return slotToggleEdits(slot, false)
  return slotHighCheckChanges(slots.filter((s) => !s.pact), level, table).flatMap(({ key, change }) => slotEdits(key, change))
}
/** 按全施法者等级填入：1～9 环一次 edit 写完。 */
export function slotFillCasterEdits(slots: SlotView[], casterLevel: number, table: ReadonlyArray<ReadonlyArray<number>>): SheetEdit[] {
  return slotFillCasterChanges(slots.filter((s) => !s.pact), casterLevel, table).flatMap(({ key, change }) => slotEdits(key, change))
}
/** 戏法 / 已会上限写入：没有施法职业时 itemId = null，写人物级 flags.tavern-trpg.spellLimits.cantrips。 */
export function spellLimitValueEdits(itemId: string | null, key: 'cantrips' | 'known', currentManual: number | null, defaultMax: number | null, raw: number | string): SheetEdit[] | null {
  const next = typeof raw === 'number' ? raw : parseCountInput(raw, -1)
  if (!Number.isSafeInteger(next) || next < 0) return null
  const value = defaultMax !== null && next === defaultMax ? null : next
  if (value === currentManual) return null
  return [limitEdit(itemId, key, value)]
}
export const spellLimitResetEdits = (itemId: string | null, key: 'cantrips' | 'known', currentManual: number | null): SheetEdit[] => currentManual === null ? [] : [limitEdit(itemId, key, null)]
const limitEdit = (itemId: string | null, key: 'cantrips' | 'known', value: number | null): SheetEdit => itemId === null
  ? { kind: 'set', path: `flags.tavern-trpg.spellLimits.${key}`, value }
  : { kind: 'item', itemId, path: `flags.tavern-trpg.spellLimits.${key}`, value }
/** 手动模式戏法 / 契约勾选：有自动值用 null / 0，没有自动值用 fallback / null。 */
export function limitToggleEdits(itemId: string | null, key: 'cantrips' | 'known', defaultMax: number | null, currentManual: number | null, on: boolean, fallback: number): SheetEdit[] {
  const value = checkLimitValue(defaultMax, on, fallback)
  return value === currentManual ? [] : [limitEdit(itemId, key, value)]
}
/** 全部恢复自动：九环（含契约）override 清 null、剩余按默认已用算；所有职业 / 人物的戏法、已学 manual 清 null；一次 edit。 */
export function allAutoEdits(slots: SlotView[], limits: LimitManual[]): SheetEdit[] {
  const out: SheetEdit[] = []
  for (const slot of slots) {
    const change = slotResetChange(slot.defaultMax, slot.max, slot.value)
    if (slot.override !== null) out.push({ kind: 'set', path: slotPath(slot.key, 'override'), value: null })
    if (change.value !== slot.value) out.push({ kind: 'set', path: slotPath(slot.key, 'value'), value: change.value })
  }
  for (const lim of limits) if (lim.manual !== null) out.push(limitEdit(lim.itemId, lim.key, null))
  return out
}
