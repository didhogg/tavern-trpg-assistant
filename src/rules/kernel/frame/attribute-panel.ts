// P6 属性值面板：把六属性的“原始值 / 固定列传 / 手动加成 / 覆盖 / 最终值”一次读出来。
// 只读；逐值取下仍走 off.ts，原始值写入由 setAbilityOriginal / applyAbilityOriginals 两个命令完成。
// 类别按官方 item.type / advancement 类型认，不按名字猜；认不出进“其他”。
/* eslint-disable @typescript-eslint/no-explicit-any -- Foundry / dnd5e / 人物文档没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import { advancementRows, appliedParts, flagsKey, type OffRow } from './off'
import { fieldEffects } from './commands-fields'
import { itemText } from './sheet-texts'
import { asData, type FrameText } from '../shown'
import type { AttributeAdjustment, AttributeColumnKey, AttributePanel, AttributeRow } from '../person-views'

const g = globalThis as any
export const ATTRIBUTE_COLUMNS: AttributeColumnKey[] = ['race', 'background', 'class', 'growth', 'feat', 'item', 'other', 'manual', 'override']
const ITEM_TYPES = new Set(['equipment', 'weapon', 'loot', 'consumable', 'container', 'tool'])
const abilityKeys = (a: any): string[] => Object.keys(a.system?.abilities ?? {})
const abilityLabel = (key: string): FrameText => {
  const label = g.CONFIG?.DND5E?.abilities?.[key]?.label
  return label ? asData(String(label)) : asData(key)
}
const itemCategory = (item: any): AttributeColumnKey => {
  if (!item) return 'other'
  if (item.type === 'race') return 'race'
  if (item.type === 'background') return 'background'
  if (item.type === 'class' || item.type === 'subclass') return 'class'
  if (item.type === 'feat') return 'feat'
  if (ITEM_TYPES.has(item.type)) return 'item'
  return 'other'
}
const advCategory = (item: any, type: string): AttributeColumnKey =>
  type === 'AbilityScoreImprovement' && (item?.type === 'class' || item?.type === 'subclass') ? 'growth' : itemCategory(item)
const effectCategory = (item: any): AttributeColumnKey => {
  const prop = item?.flags?.plutonium?.prop
  if (prop === 'classFeature' || prop === 'subclassFeature') return 'class'
  return itemCategory(item)
}
const sameOff = (a: OffRow | null | undefined, b: OffRow | null | undefined): boolean =>
  !!a && !!b && a.ref === b.ref && (a.advancement ?? '') === (b.advancement ?? '') && (a.level ?? -1) === (b.level ?? -1)
  && (a.part ?? '') === (b.part ?? '') && (a.effect ?? '') === (b.effect ?? '') && (a.change ?? -1) === (b.change ?? -1)
const hasOff = (rows: OffRow[], off: OffRow | null): boolean => !!off && rows.some((o) => sameOff(o, off))
const emptyColumns = (): Record<AttributeColumnKey, AttributeAdjustment[]> =>
  ATTRIBUTE_COLUMNS.reduce((out, c) => { out[c] = []; return out }, {} as Record<AttributeColumnKey, AttributeAdjustment[]>)
const num = (v: unknown): number => Number.isFinite(Number(v)) ? Number(v) : 0
const advancementTotal = (a: any, key: string): number => advancementRows(a)
  .filter((r) => r.type === 'AbilityScoreImprovement')
  .flatMap((r) => appliedParts(r.adv, r.level).amounts)
  .filter((x) => x.key === key)
  .reduce((n, x) => n + num(x.value), 0)

export function attributePanel(a: any, entries: unknown[], offRows: OffRow[] = []): AttributePanel {
  const keys = abilityKeys(a)
  const byKey = Object.fromEntries(keys.map((k) => [k, emptyColumns()])) as Record<string, Record<AttributeColumnKey, AttributeAdjustment[]>>
  const warnings: AttributePanel['warnings'] = []
  const itemName = (item: any): FrameText | null => item ? itemText(item, entries).name : null
  const add = (key: string, row: AttributeAdjustment): void => { const cols = byKey[key]; if (cols?.[row.column]) cols[row.column].push(row) }

  // 1) advancement：种族 / 背景 / 职业成长 / 专长的属性提升；按属性拆成一条条
  for (const r of advancementRows(a)) {
    if (r.type !== 'AbilityScoreImprovement') continue
    const item = r.item
    const col = advCategory(item, r.type)
    for (const part of appliedParts(r.adv, r.level).amounts) {
      const key = String(part.key)
      if (!abilityKeys(a).includes(key)) continue
      const target: OffRow | null = flagsKey(item) ? { ref: flagsKey(item)!, advancement: r.adv.id, level: r.level, part: key } : null
      add(key, {
        id: `adv:${item.id}:${r.adv.id}:${r.level}:${key}`,
        key, column: col, sourceName: itemName(item), effectName: asData(String(r.adv.title ?? r.type)),
        sourceItemId: item.id, sourceType: String(item.type ?? ''), effectId: null, changeIndex: null, value: String(part.value), modeCode: 'add', modeLabel: null, label: null,
        off: target, takenDown: hasOff(offRows, target), manual: false,
      })
    }
  }

  // 2) 已取下的 advancement：作者退回后 active 列表里没有，用 off 记录补回一条可恢复的行
  for (const o of offRows) {
    if (!o.advancement || !o.part) continue
    const item = [...a.items].find((i: any) => flagsKey(i) === o.ref)
    if (!item) continue
    const adv = item.advancement?.byId?.[o.advancement]
    if (!adv) continue
    const col = advCategory(item, String(adv.constructor?.typeName ?? adv.type))
    if (!byKey[o.part]) continue
    if (!byKey[o.part][col].some((x) => sameOff(x.off, o))) add(o.part, {
      id: `off-adv:${o.ref}:${o.advancement}:${o.level ?? 0}:${o.part}`,
      key: o.part, column: col, sourceName: itemName(item), effectName: asData(String(adv.title ?? adv.type)),
      sourceItemId: item.id, sourceType: String(item.type ?? ''), effectId: null, changeIndex: null, value: '', modeCode: 'add', modeLabel: null, label: asData(o.label ?? '已取下'),
      off: o, takenDown: true, manual: false,
    })
  }

  // 3) ActiveEffect：自动来源按父物品归类；manual 进手动加成 / 覆盖
  for (const key of abilityKeys(a)) {
    for (const fx of fieldEffects(a, `system.abilities.${key}.value`)) {
      const item = fx.itemId ? a.items.get(fx.itemId) : null
      const manual = !!fx.manual
      const col: AttributeColumnKey = manual ? (fx.modeCode === 'override' ? 'override' : 'manual') : effectCategory(item)
      const allChanges = [...(item?.effects?.get(fx.effect)?.system?.changes ?? item?.effects?.get(fx.effect)?.changes ?? [])]
      const off: OffRow | null = item && flagsKey(item)
        ? { ref: flagsKey(item)!, effect: fx.effect, ...(allChanges.length > 1 ? { change: fx.changeIndex ?? 0, part: key } : {}) }
        : null
      add(key, {
        id: `fx:${fx.effect}:${fx.changeIndex ?? 0}:${key}`,
        key, column: col, sourceName: itemName(item), effectName: fx.name, sourceItemId: fx.itemId,
        sourceType: item ? String(item.type ?? '') : null, effectId: fx.effect, changeIndex: fx.changeIndex ?? 0, value: String(fx.value ?? ''), modeCode: fx.modeCode, modeLabel: fx.mode, label: null,
        off, takenDown: !!fx.disabled || hasOff(offRows, off), manual,
      })
    }
  }

  // 4) 已取下的多属性效果 change：effect 还在，但 change 被移除，用 off 记录补一条
  for (const o of offRows) {
    if (!o.effect || o.change === undefined) continue
    const item = [...a.items].find((i: any) => flagsKey(i) === o.ref)
    if (!item) continue
    const active = Object.values(byKey).some((cols) => cols[effectCategory(item)].some((x) => x.effectId === o.effect && x.changeIndex === o.change))
    if (active || !o.part) continue // 还在 active 列表里（没有真正移除）就不补
    add(o.part, {
      id: `off-fx:${o.ref}:${o.effect}:${o.change}`, key: o.part, column: effectCategory(item), sourceName: itemName(item),
      effectName: null, sourceItemId: item.id, sourceType: String(item.type ?? ''), effectId: o.effect, changeIndex: o.change, value: '', modeCode: 'add', modeLabel: null, label: asData(o.label ?? '已取下'),
      off: o, takenDown: true, manual: false,
    })
  }

  // 5) 每行：原始 / 底值 / 固定进阶合计 / 最终 / 调整值 / 豁免
  const abilities: AttributeRow[] = abilityKeys(a).map((key) => {
    const storedBase = num(a._source?.system?.abilities?.[key]?.value)
    const total = advancementTotal(a, key)
    const live = a.system.abilities[key]
    return {
      key, label: abilityLabel(key), original: storedBase - total, storedBase, advancementTotal: total,
      final: num(live?.value), mod: num(live?.mod), save: num(live?.save?.value ?? live?.save), saveProf: num(live?.proficient),
      cap: num(g.CONFIG?.DND5E?.maxAbilityScore ?? live?.max ?? 20), columns: byKey[key],
    }
  })
  return { abilities, columns: ATTRIBUTE_COLUMNS, warnings }
}

export function createAttributeCommands(operate: Operate, actor: ActorGetter) {
  return {
    attributePanel: (actorId: string, entries: unknown[] = [], off: OffRow[] = []) => operate([], async () => attributePanel(actor(actorId), entries, off)),
    /** 改“原始值”：后端按当前生效的 advancement 反算底值；不改效果 / 手动 / 覆盖。 */
    setAbilityOriginal: (actorId: string, key: string, original: number) => operate([], async () => {
      const a = actor(actorId)
      if (!a.system?.abilities?.[key]) throw Error(`没有这个属性：${key}`)
      if (!Number.isInteger(original) || original < 0) throw Error('原始值要是 0 以上的整数')
      const total = advancementTotal(a, key)
      const cap = num(g.CONFIG?.DND5E?.maxAbilityScore ?? a.system.abilities[key].max ?? 20)
      const base = original + total
      if (base > cap) throw Error(`原始值 ${original} + 固定进阶 ${total} 超过上限 ${cap}`)
      await a.update({ [`system.abilities.${key}.value`]: base })
      return { key, original, base, total }
    }, [actorId]),
    /** 属性生成：六项原始值一次写；后端逐项反算底值；一条撤销。 */
    applyAbilityOriginals: (actorId: string, originals: Record<string, number>) => operate([], async () => {
      const a = actor(actorId)
      const updates: Record<string, number> = {}
      const done: Array<{ key: string; original: number; base: number; total: number }> = []
      for (const [key, original] of Object.entries(originals ?? {})) {
        if (!a.system?.abilities?.[key]) throw Error(`没有这个属性：${key}`)
        if (!Number.isInteger(original) || original < 0) throw Error(`${key} 的原始值要是 0 以上的整数`)
        const total = advancementTotal(a, key)
        const cap = num(g.CONFIG?.DND5E?.maxAbilityScore ?? a.system.abilities[key].max ?? 20)
        const base = original + total
        if (base > cap) throw Error(`${key} 的原始值 ${original} + 固定进阶 ${total} 超过上限 ${cap}`)
        updates[`system.abilities.${key}.value`] = base
        done.push({ key, original, base, total })
      }
      if (Object.keys(updates).length) await a.update(updates)
      return { values: done }
    }, [actorId]),
  }
}
