// 物品 / 动作的花费（第 1 批 §4）：只算不写。界面只显示这里算好的“花多少、够不够、来自谁”。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档 / 动作对象没有类型声明。 */
import type { FrameText } from '../shown'
import { itemText } from './sheet-texts'

const g = globalThis as any

export interface ActivityCost {
  kind: 'item' | 'activity'        // 花物品的次数 / 花动作自己的次数
  itemId: string                   // 被扣的那件
  activityId: string | null        // kind 为 activity 时：哪条动作
  poolName: FrameText              // 被扣那件的显示名，用 itemText(item, []).name
  poolType: string                 // 被扣那件的 type
  amount: number | null            // 骰子决定的 = null
  formula: string                  // amount 为 null 时写原式子，如 1d4
  left: number; max: number
  own: boolean                     // 被扣的就是这条动作所在的物品
  enough: boolean                  // amount 为 null 时 left > 0；否则 left >= amount
}

const listOf = (v: any): any[] => !v ? [] : Array.isArray(v) ? v : typeof v === 'object' && typeof v[Symbol.iterator] === 'function' ? [...v] : typeof v === 'object' ? Object.values(v) : []

function usesOf(uses: any): { left: number; max: number } | null {
  const rawMax = uses?.max
  if (rawMax === undefined || rawMax === null || rawMax === '') return null
  const max = Number(rawMax)
  if (!Number.isFinite(max) || max <= 0) return null
  const rawValue = uses?.value
  const left = rawValue !== undefined && rawValue !== null && rawValue !== '' && Number.isFinite(Number(rawValue))
    ? Number(rawValue)
    : Math.max(0, max - Number(uses?.spent ?? 0))
  return { left, max }
}

function formulaOf(target: any, roll: any): string {
  const own = typeof target?.value === 'string' ? target.value.trim() : ''
  if (own) return own
  const raw = String(roll?.formula ?? '').trim()
  return raw.replace(/^0\s*\+\s*/, '') || raw
}

/** 一次消耗目标解析成花费（算不出来抛错，由调用方跳过并 warn）。 */
function costOf(target: any, act: any, actor: any, baseItemId: string): ActivityCost | null {
  const type = String(target?.type ?? '')
  if (type !== 'itemUses' && type !== 'activityUses') return null
  if (target.combatOnly && !actor?.inCombat) return null
  const ownItem = act?.item ?? null
  let poolItem: any
  let poolAct: any
  let kind: 'item' | 'activity' = 'item'
  let activityId: string | null = null
  let uses: any
  if (type === 'itemUses') {
    const targetId = String(target.target ?? '').trim()
    poolItem = targetId ? actor?.items?.get?.(targetId) : ownItem
    if (!poolItem) return null
    uses = poolItem.system?.uses
  } else {
    kind = 'activity'
    poolAct = act
    poolItem = ownItem
    if (!poolItem || !poolAct) return null
    activityId = String(poolAct.id ?? poolAct._id ?? '')
    uses = poolAct.uses
  }
  const pool = usesOf(uses)
  if (!pool) return null
  let amount: number | null
  let formula = ''
  if (typeof target.resolveCost === 'function') {
    const roll = target.resolveCost({ evaluate: false })
    if (roll?.isDeterministic) amount = Number(roll.evaluateSync().total)
    else { amount = null; formula = formulaOf(target, roll) }
  } else {
    const raw = String(target.value ?? '').trim()
    if (/[dD]/.test(raw)) { amount = null; formula = raw }
    else amount = Number(raw || 0)
  }
  if (amount !== null && (!Number.isFinite(amount) || amount <= 0)) return null
  const itemId = String(poolItem.id ?? '')
  const own = itemId === String(baseItemId ?? '')
  return {
    kind, itemId, activityId,
    poolName: itemText(poolItem, []).name, poolType: String(poolItem.type ?? ''),
    amount, formula, left: pool.left, max: pool.max, own,
    enough: amount === null ? pool.left > 0 : pool.left >= amount,
  }
}

/** 一条动作要花什么（来源 + 自己的，同一池合并）。不改任何数据；单条算不出来跳过并 warn 物品编号。 */
export function activityCosts(activity: any): ActivityCost[] {
  const ownItem = activity?.item ?? null
  const actor = activity?.actor ?? ownItem?.actor ?? null
  const baseItemId = String(ownItem?.id ?? '')
  const warnId = baseItemId || '未知物品'
  const merged = new Map<string, ActivityCost & { formulas: string[]; dice: boolean }>()
  const collect = (act: any): void => {
    const targets = listOf(act?.consumption?.targets)
    for (const target of targets) {
      try {
        const cost = costOf(target, act, actor, baseItemId)
        if (!cost) continue
        const key = `${cost.kind}:${cost.itemId}:${cost.activityId ?? ''}`
        const hit = merged.get(key)
        if (!hit) {
          merged.set(key, { ...cost, formulas: cost.amount === null ? [cost.formula] : [], dice: cost.amount === null })
          continue
        }
        if (cost.amount === null) {
          hit.dice = true
          hit.formulas = [...hit.formulas, cost.formula]
          hit.amount = null
        } else if (hit.amount !== null) hit.amount += cost.amount
        else hit.formulas = [...hit.formulas, cost.formula]
        hit.enough = hit.amount === null ? hit.left > 0 : hit.left >= hit.amount
      } catch (error) {
        console.warn(`[trpg-assistant] 算不出动作花费，已跳过（物品 ${warnId}）`, error)
      }
    }
  }
  try {
    if (ownItem?.type === 'spell') {
      const linked = ownItem.system?.linkedActivity
      if (linked && activity?.consumption?.spellSlot) collect(linked)
    }
    collect(activity)
  } catch (error) {
    console.warn(`[trpg-assistant] 算不出动作花费，已跳过（物品 ${warnId}）`, error)
  }
  return [...merged.values()].map((c) => {
    const { formulas, dice, ...rest } = c
    if (rest.amount === null) rest.formula = [...new Set(formulas.filter(Boolean))].join(' + ') || ''
    else rest.formula = ''
    rest.enough = rest.amount === null ? rest.left > 0 : rest.left >= rest.amount
    return rest
  })
}

function periodLabel(period: string): string {
  const cfg = g.CONFIG?.DND5E?.limitedUsePeriods?.[period]
  const raw = cfg?.label ?? period
  let label = String(raw)
  try { if (typeof g.game?.i18n?.localize === 'function') label = String(g.game.i18n.localize(raw)) } catch { label = String(raw) }
  return period === 'day' ? '每天' : label
}

/** 恢复方式文字（§4.2）：周期名用官方 label（不用 abbreviation / labels.recovery），recharge 写“5–6 恢复”。 */
export function recoveryTexts(uses: any): string[] {
  const list = listOf(uses?.recovery)
  return list.flatMap((r: any): string[] => {
    if (!r) return []
    const period = String(r.period ?? '')
    if (period === 'recharge') {
      const raw = String(r.formula ?? '').trim()
      const n = Number(raw)
      if (!raw || !Number.isFinite(n) || n <= 0) return ['掷骰恢复']
      return [n >= 6 ? '6 恢复' : `${n}–6 恢复`]
    }
    const label = periodLabel(period)
    const type = String(r.type ?? '')
    if (type === 'recoverAll') return [label]
    if (type === 'loseAll') return [`${label}清空`]
    const raw = String(r.formula ?? '').trim()
    if (raw) {
      const signed = /^[+-]/.test(raw) ? raw : `+${raw}`
      return [`${label} ${signed}`]
    }
    return [label]
  })
}

/** 喝掉就没的（药水、整壶酒）：最大次数 1 + 自毁 + 有数量。 */
export function singleUse(item: any): boolean {
  const uses = item?.system?.uses
  if (Number(uses?.max) !== 1 || uses?.autoDestroy !== true) return false
  const q = item?.system?.quantity
  return q !== undefined && q !== null && q !== ''
}

/** 官方 displayInSpellbook（没同调、没鉴定、不进法术书都算假）；来源是武器 / 装备还要装备着。 */
export function linkedReady(sourceItem: any, activity?: any): boolean {
  if (!sourceItem) return false
  if (sourceItem.type === 'spell' && sourceItem.system?.linkedActivity) {
    const linked = sourceItem.system.linkedActivity
    return linkedReady(linked.item, linked)
  }
  let act = activity ?? sourceItem.system?.linkedActivity ?? null
  if (!act) {
    const raw = sourceItem.system?.activities
    const acts = typeof raw?.getByType === 'function' ? listOf(raw.getByType('cast')) : listOf(raw).filter((a: any) => a?.type === 'cast')
    act = acts.find((a: any) => a?.displayInSpellbook === true) ?? acts[0] ?? null
  }
  if (!act || !act.displayInSpellbook) return false
  if ((sourceItem.type === 'weapon' || sourceItem.type === 'equipment') && sourceItem.system?.equipped !== true) return false
  // 只有必须同调的才看同调（官方 magicAvailable 同一条）；可选同调的照常生效
  if (sourceItem.system?.attunement === 'required' && sourceItem.system?.attuned !== true) return false
  return true
}


/** 动作自己的次数（§4.2 uses）：上限为空或 0 = null。 */
export function activityOwnUses(x: any, prepared?: any): { value: number; max: number } | null {
  const uses = prepared?.uses ?? x?.uses
  const raw = uses?.max
  if (raw === undefined || raw === null || raw === '') return null
  const max = Number(raw)
  if (!Number.isFinite(max) || max <= 0) return null
  const rawValue = uses?.value
  const value = rawValue !== undefined && rawValue !== null && rawValue !== '' && Number.isFinite(Number(rawValue))
    ? Number(rawValue)
    : Math.max(0, max - Number(uses?.spent ?? 0))
  return { value, max }
}

function saveOf(prepared: any): { ability: string[]; dc: number } | null {
  const save = prepared?.save
  if (!save) return null
  const raw = save.ability
  let ability: string[] = []
  if (typeof raw === 'string') ability = raw.trim() ? [raw.trim()] : []
  else if (raw && typeof raw[Symbol.iterator] === 'function') ability = [...raw].map(String).filter(Boolean)
  else if (Array.isArray(raw)) ability = raw.map(String).filter(Boolean)
  const dcRaw = save.dc && typeof save.dc === 'object' ? save.dc.value : save.dc
  const dc = Number(dcRaw ?? 0)
  if (!ability.length && !(Number.isFinite(dc) && dc > 0)) return null
  return { ability, dc: Number.isFinite(dc) ? dc : 0 }
}

const listActs = (v: any): any[] => !v ? [] : Array.isArray(v) ? v : v.contents ? [...v.contents] : typeof v[Symbol.iterator] === 'function' ? [...v] : Object.values(v)

function rollOf(x: any, item: any): { itemId: string; attackId: string | null; damageId: string | null; isHealing: boolean } | null {
  if (String(x?.type ?? '') === 'cast') {
    const spell = x.cachedSpell
    if (!spell) return null
    const acts = listActs(spell.system?.activities).filter((a: any) => !a?.isHidden)
    const atk = acts.find((a: any) => a?.type === 'attack') ?? null
    const dmg = (atk?.damage?.parts?.length ? atk : null)
      ?? acts.find((a: any) => a?.damage?.parts?.length)
      ?? acts.find((a: any) => a?.type === 'heal')
      ?? null
    return { itemId: String(spell.id ?? ''), attackId: atk ? String(atk.id ?? atk._id ?? '') : null, damageId: dmg ? String(dmg.id ?? dmg._id ?? '') : null, isHealing: dmg?.type === 'heal' }
  }
  const id = String(x?.id ?? x?._id ?? '')
  const type = String(x?.type ?? '')
  const attackId = type === 'attack' ? id : null
  const hasDamage = Array.isArray(x?.damage?.parts) && x.damage.parts.length > 0
  const damageId = hasDamage || type === 'heal' ? id : null
  return { itemId: String(item?.id ?? ''), attackId, damageId, isHealing: type === 'heal' }
}

/** §4.2 每条动作给动作行用的字段（prepareSheetContext 只调一次）。 */
export function activityDisplay(x: any, item: any): { labels: any; type: string; uses: { value: number; max: number } | null; save: { ability: string[]; dc: number } | null; roll: ReturnType<typeof rollOf> } {
  const prepared = typeof x?.prepareSheetContext === 'function' ? x.prepareSheetContext() : {}
  return {
    labels: prepared.labels,
    type: String(x?.type ?? prepared.type ?? ''),
    uses: activityOwnUses(x, prepared),
    save: saveOf(prepared),
    roll: rollOf(x, item),
  }
}
