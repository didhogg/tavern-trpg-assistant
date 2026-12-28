// 只读人物现行效果和引擎已算好的法术位，名字交公共显示出口。
/* eslint-disable @typescript-eslint/no-explicit-any -- Foundry 文档对象无类型声明 */
import { asData, fromEntry, joined, plugin, type FrameText } from '../shown'
import { nameText } from './registry-keys'
import { itemText } from './sheet-texts'
import { keyText } from './system-text'

const g = globalThis as any
type EffectKind = 'status' | 'effect' | 'concentration'
export interface ShellEffect {
  id: string
  itemId: string | null
  kind: EffectKind
  name: FrameText
  source: FrameText | null
  duration: FrameText | null
  /** 手动开关过的那个状态编号（关它走官方 toggleStatusEffect）。 */
  statusId: string | null
  /** 这条效果带着的全部状态（昏迷带失能、倒地这类）。 */
  statuses: string[]
  /** 怎么从这里去掉：关状态 / 停用 / 打断专注；null = 是别的东西带来的，只能看来源。 */
  dismiss: 'status' | 'disable' | 'break' | null
}
export interface SpellSlot {
  key: string
  label: FrameText
  level: number | null
  pact: boolean
  max: number
  value: number
}

export function effectName(effect: any): FrameText {
  return nameText(String(effect.name ?? ''), null) ?? fromEntry(effect.name)
}

/** 持续是原始记录，界面不用引擎计算出的剩余时长。 */
export function effectDurationNote(effect: any): FrameText | null {
  const { value, units } = effect._source?.duration ?? {}
  if (!Number.isFinite(value) || value <= 0 || !units) return null
  return joined([asData(String(value)), keyText(`EFFECT.DURATION.UNITS.${units}`) ?? asData(units)], ' ')
}

export function manualCondition(id: string): boolean {
  const entry = g.CONFIG.DND5E.conditionTypes?.[id]
  return !!entry && !entry.pseudo && !g.dnd5e.dataModels.activeEffect.ConditionData?.hasLevels(id)
    && id !== 'exhaustion'
}

/** 插件自己记在效果上的记号（疾病、库里没对上官方状态的条目）。 */
export const effectMark = (effect: any): { kind?: string; sourceRef?: unknown; manual?: boolean } | null => effect.flags?.['tavern-trpg'] ?? null

export function activeEffects(effects: any[]): Array<{ effect: any; kind: EffectKind }> {
  return effects.flatMap<{ effect: any; kind: EffectKind }>((effect) => {
    if (!effect.active || effect.isConcealed) return []
    if (effect.statuses?.has(g.CONFIG.specialStatusEffects.CONCENTRATING)) return [{ effect, kind: 'concentration' as const }]
    if (effect.statuses?.size) return [{ effect, kind: 'status' as const }]
    return effect.isTemporary || effectMark(effect)?.kind ? [{ effect, kind: 'effect' as const }] : []
  })
}

/** 这条效果本身是哪个状态（官方按固定编号建的那一条）。 */
function ownStatus(effect: any, statuses: string[]): string | null {
  return statuses.find((id) => {
    const registered = g.CONFIG.statusEffects[id]?._id
    return (registered && effect.id === registered) || effect.id === g.dnd5e.utils.staticID(`dnd5e${id}`)
  }) ?? null
}
/** 系统自己按生命、负重开关的效果（浴血、超重），手动关了也会回来。 */
const automatic = (effect: any): boolean => Object.values<string>(g.CONFIG.ActiveEffect?.documentClass?.ID ?? {}).includes(effect.id)
  && effect.id !== g.CONFIG.ActiveEffect.documentClass.ID.EXHAUSTION

/** 装备、种族这些东西一直带着的被动效果：状态栏上带锁列出，只能看来源。名单和给 AI 的读数不算它们。 */
const carried = (effects: any[], shown: ReadonlySet<unknown>): Array<{ effect: any; kind: EffectKind }> =>
  effects.filter((e) => !shown.has(e) && e.active && !e.isConcealed && e.parent?.documentName === 'Item').map((effect) => ({ effect, kind: 'effect' as const }))

export function shellEffects(actor: any, effects: any[], entries: unknown[]): ShellEffect[] {
  const live = activeEffects(effects)
  return [...live, ...carried(effects, new Set(live.map((r) => r.effect)))].flatMap(({ effect, kind }) => {
    const statuses = [...(effect.statuses ?? [])] as string[]
    if (kind === 'status' && statuses.length === 1 && statuses[0] === 'exhaustion') return []
    const item = effect.parent?.documentName === 'Item' ? effect.parent : null
    const own = effect.parent === actor || item?.parent === actor
    const marked = !!effectMark(effect)?.kind
    const primary = kind === 'status' && own && !item && !marked && !automatic(effect) ? ownStatus(effect, statuses) : null
    const concItem = kind === 'concentration' ? effect.getFlag('dnd5e', 'item') : null
    const spell = concItem?.id ? actor.items.get(concItem.id) ?? concItem.data : null
    const dismiss = !own || automatic(effect) ? null : kind === 'concentration' ? 'break' as const : item ? null : primary ? 'status' as const : 'disable' as const
    return [{
      id: effect.id, itemId: item?.id ?? null, kind, statusId: primary, statuses,
      name: spell?.name ? itemText(spell, entries).name : kind === 'concentration' && !concItem ? plugin('专注') : effectName(effect),
      source: item ? itemText(item, entries).name : null,
      duration: effectDurationNote(effect),
      dismiss,
    }]
  })
}

export function spellSlots(actor: any): SpellSlot[] {
  return Object.entries<any>(actor.system.spells ?? {}).flatMap(([key, slot]) => {
    const max = Number(slot?.override ?? slot?.max ?? 0)
    // 只列「现在有上限」的：旧职业带走后留在存档里的剩余数（例：换掉魔契师后的契约魔法 value 1，官方不钳、也没有 max）不再多出一格
    const value = Math.min(Number(slot?.value ?? 0), max)
    if (!slot?.type || !slot.label || max <= 0) return []
    const level = Number(slot.level)
    return [{
      key, label: nameText(slot.label, null) ?? asData(slot.label),
      level: level > 0 ? level : null, pact: slot.type === 'pact', max, value,
    }]
  }).sort((a, b) => Number(a.pact) - Number(b.pact) || (a.level ?? 0) - (b.level ?? 0))
}

/**
 * 记错法术方式的法术（12-07 修复前，作者的已学法术步骤把契约魔法职业的法术写成普通法术位 + 始终准备；官方按 system.method 分组，
 * 所以「契约魔法」组空着、法术落进普通「x 环」）：来源职业（system.sourceItem = class:标识）的施法类型是契约魔法、环阶 ≥ 1、方式却是普通法术位的。
 * 只看数据（来源职业自己的 spellcasting.progression），不认职业名；界面给一键归位（写官方 system.method = pact）。
 */
export function misfiledSpells(actor: any): string[] {
  const casters = new Map<string, string>()
  for (const i of actor.items) if (i.type === 'class' || i.type === 'subclass') casters.set(`${i.type}:${i.system?.identifier}`, String(i.system?.spellcasting?.progression ?? 'none'))
  return [...actor.items].filter((i: any) => i.type === 'spell' && i.system?.method === 'spell' && Number(i.system?.level) >= 1 && casters.get(String(i.system?.sourceItem ?? '')) === 'pact').map((i: any) => String(i.id))
}
