// P7-4 第二批后端辅助：scaledClone、Cast/Forward 活动解析、目标快照与通用骰子解析（仅读内核数据）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type { CheckDieSummary } from '../checks'
import type { CheckAdvMode } from '../checks'
import type { WorkflowActivityType, WorkflowTargetSnapshot } from '../workflow-types'

const g = globalThis as any

export const DEGRADED_TYPES = new Set<WorkflowActivityType>(['summon', 'enchant', 'transform', 'teleport', 'order'])

export function stripHtml(raw: unknown): string {
  return String(raw ?? '').replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim()
}

export function cleanBonus(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim() : ''
  return s ? s.replace(/^\+\s*/, '').trim() : ''
}

export function advModeOf(roll: any): 'normal' | 'adv' | 'dis' {
  if (roll?.hasAdvantage) return 'adv'
  if (roll?.hasDisadvantage) return 'dis'
  return 'normal'
}

export function naturalOf(summary: any): 20 | 1 | null {
  const d20 = (summary?.dice as CheckDieSummary[] | undefined)?.find((d) => d.faces === 20)
  const active = d20?.results?.find((r: { active: boolean; result: number }) => r.active)?.result
  return active === 20 ? 20 : active === 1 ? 1 : null
}

export function loc(key: unknown, data?: Record<string, unknown>): string {
  const raw = String(key ?? '')
  if (!raw) return ''
  try {
    return data ? String(g.game.i18n.format(raw, data)) : String(g.game.i18n.localize(raw))
  } catch {
    return raw
  }
}

export function damageTypeLabel(typeKey: string): string | null {
  if (!typeKey) return null
  const C = g.CONFIG?.DND5E
  const raw = C?.damageTypes?.[typeKey]?.label ?? C?.healingTypes?.[typeKey]?.label
  return raw ? loc(raw) : null
}

export function rollOpt(mode?: CheckAdvMode): Record<string, unknown> {
  if (mode === 'adv') return { advantage: true }
  if (mode === 'dis') return { disadvantage: true }
  return {}
}

export function itemWithScaling(item: any, scaling: number): any {
  const n = Math.max(0, Math.trunc(Number(scaling) || 0))
  if (!n || typeof item?.scaledClone !== 'function') return item
  const cloned = item.scaledClone(n)
  try {
    if (cloned?.actor) cloned.actor._embeddedPreparation = true
    cloned?.prepareFinalAttributes?.()
  } finally {
    if (cloned?.actor) delete cloned.actor._embeddedPreparation
  }
  return cloned
}

export interface ResolvedActivityCtx {
  sourceItem: any
  sourceActivity: any
  effectiveItem: any
  effectiveActivity: any
  linkedCauseActivity: any | null
  degraded: boolean
  degradedReason: string | null
}

const DEGRADED_LABELS: Record<string, string> = {
  summon: '召唤单位需要场地位置，本次仅完成资源/专注消耗与战报记录，请在场上手动放置召唤物。',
  enchant: '附魔/强化物品暂不在行动弹窗内修改目标物品，本次仅完成资源消耗与战报记录。',
  transform: '变形/变身形态替换请配合人物详情手动调整，本次仅完成资源消耗与战报记录。',
  teleport: '传送位移需要地图坐标，本次仅完成资源消耗与战报记录。',
  order: '据点/设施指令暂不直接改据点数据，本次仅完成消耗与战报记录。',
}

/** 解析 Cast / Forward 代理链路，并对有效执行活动应用官方 scaledClone。 */
export function resolveWorkflowActivity(actor: any, itemId: string, activityId?: string | null, scaling = 0): ResolvedActivityCtx {
  const sourceItem = actor.items.get(itemId, { strict: true })
  const usable = [...(sourceItem.system.activities?.contents ?? [])].filter((a: any) => !a.isHidden && a.canUse !== false)
  const sourceActivity = (activityId ? sourceItem.system.activities?.get(activityId) : null) ?? usable[0]
  if (!sourceActivity) throw Error('这项物品没有可用的活动')

  let effectiveItem = sourceItem
  let effectiveActivity = sourceActivity
  let linkedCauseActivity: any | null = null

  if (sourceActivity.type === 'forward') {
    const targetId = sourceActivity.activity?.id
    const target = targetId ? sourceItem.system.activities?.get(targetId) : null
    if (target) {
      linkedCauseActivity = sourceActivity
      effectiveActivity = target
    }
  } else if (sourceActivity.type === 'cast') {
    const cached = sourceActivity.cachedSpell
    if (cached) {
      linkedCauseActivity = sourceActivity
      effectiveItem = cached
      const cachedActs = [...(cached.system.activities?.contents ?? [])].filter((a: any) => !a.isHidden)
      effectiveActivity = cachedActs[0] ?? sourceActivity
    }
  }

  const scaledItem = itemWithScaling(effectiveItem, scaling)
  const scaledActivity = scaledItem.system.activities?.get(effectiveActivity.id) ?? effectiveActivity
  const type = String(scaledActivity.type || 'utility') as WorkflowActivityType
  const degraded = DEGRADED_TYPES.has(type)
  return {
    sourceItem,
    sourceActivity,
    effectiveItem: scaledItem,
    effectiveActivity: scaledActivity,
    linkedCauseActivity,
    degraded,
    degradedReason: degraded ? (DEGRADED_LABELS[type] ?? '该类型活动涉及地图/扩展操作，本次仅完成资源与战报记录。') : null,
  }
}

export function categoryOfActor(a: any): 'party' | 'npc' | 'enemy' {
  const cat = a.flags?.['trpg-assistant']?.category
  if (cat === 'party' || cat === 'npc' || cat === 'enemy') return cat
  return a.type === 'npc' ? 'npc' : 'party'
}

export function traitLabels(actor: any, kind: 'di' | 'dr' | 'dv' | 'ci'): string[] {
  const raw = actor.system?.traits?.[kind]?.value
  const list = raw instanceof Set ? [...raw] : Array.isArray(raw) ? raw : []
  const dict = kind === 'ci' ? g.CONFIG?.DND5E?.conditionTypes : g.CONFIG?.DND5E?.damageTypes
  return list.map((k: string) => loc(dict?.[k]?.label || k))
}

export function targetSnapshotOf(a: any): WorkflowTargetSnapshot {
  const hp = a.system?.attributes?.hp ?? {}
  const max = Number(hp.max ?? 0)
  const effectiveMax = Number(hp.effectiveMax ?? (max + Number(hp.tempmax ?? 0)))
  const conc = [...(a.concentration?.effects ?? [])].map((e: any) => {
    const itemFlag = e.getFlag?.('dnd5e', 'item') ?? e.flags?.dnd5e?.item
    return {
      id: String(e.id),
      label: String(itemFlag?.data?.name ?? a.items?.get?.(itemFlag?.id)?.name ?? e.name ?? '专注效果'),
    }
  })
  return {
    actorId: String(a.id),
    name: String(a.name ?? ''),
    category: categoryOfActor(a),
    ac: Number(a.system?.attributes?.ac?.value ?? 10),
    hp: { value: Number(hp.value ?? 0), max, temp: Number(hp.temp ?? 0), effectiveMax },
    concentrationCount: conc.length,
    concentrationEffects: conc,
    traits: {
      di: traitLabels(a, 'di'),
      dr: traitLabels(a, 'dr'),
      dv: traitLabels(a, 'dv'),
      ci: traitLabels(a, 'ci'),
    },
  }
}

export function computeDamageFormulaHint(activity: any): string {
  const parts = activity?.damage?.parts ?? []
  const out: string[] = []
  for (const p of parts) {
    const f = String(p?.formula ?? '').trim()
    if (!f) continue
    const t = String(p?.types?.first?.() ?? '')
    const lbl = damageTypeLabel(t)
    out.push(lbl ? `${f} ${lbl}` : f)
  }
  if (!out.length && activity?.healing?.formula) {
    const lbl = damageTypeLabel(String(activity.healing.types?.first?.() ?? 'healing'))
    out.push(lbl ? `${activity.healing.formula} ${lbl}` : String(activity.healing.formula))
  }
  return out.join(' + ')
}

export function hpDeltaPreview(actor: any, damages: Array<{ value: number; type?: string }>, options: Record<string, unknown>) {
  const hp = actor.system.attributes.hp
  const hpBefore = Number(hp.value ?? 0)
  const tempBefore = Number(hp.temp ?? 0)
  const effectiveMax = Number(hp.effectiveMax ?? (Number(hp.max ?? 0) + Number(hp.tempmax ?? 0)))
  const hpDamage = Number.isFinite(Number(hp.damage)) ? Number(hp.damage) : Math.max(0, effectiveMax - hpBefore)
  const calculated = actor.calculateDamage(g.foundry.utils.deepClone(damages), { ...options })
  if (!calculated) {
    return { calculated: null, hpAfter: hpBefore, tempAfter: tempBefore, effectiveMax, appliedAmount: 0, tempApplied: 0, lost: 0 }
  }
  const amount = Number(calculated.amount ?? 0)
  const temp = Number(calculated.temp ?? 0)
  const tempMax = Number(calculated.tempMax ?? 0)
  const deltaTemp = amount > 0 ? Math.min(tempBefore, amount) : 0
  const rawDeltaHp = amount - deltaTemp
  const minDelta = -hpDamage + tempMax
  const maxDelta = hpBefore - tempMax
  const deltaHP = Math.min(Math.max(rawDeltaHp, Math.min(minDelta, maxDelta)), Math.max(minDelta, maxDelta))
  const hpAfter = hpBefore - deltaHP
  const tempAfter = Math.max(tempBefore - deltaTemp, temp)
  const lost = (hpBefore + tempBefore) - (hpAfter + tempAfter)
  return { calculated, hpAfter, tempAfter, effectiveMax, appliedAmount: amount, tempApplied: temp, lost }
}
