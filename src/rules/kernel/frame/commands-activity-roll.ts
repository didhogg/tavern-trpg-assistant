// P7-4 第一批：活动命中与伤害/治疗快捷只读掷骰（全部调 Foundry dnd5e 原生 activity.rollAttack / activity.rollDamage）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档与骰子对象没有类型声明。 */
import type { ActivityAttackRequest, ActivityAttackResult, ActivityDamagePart, ActivityDamageRequest, ActivityDamageResult } from '../activity-rolls'
import type { ActorGetter, Operate } from './commands-items'

const g = globalThis as any
const NO_DIALOG = { configure: false }
const NO_MESSAGE = { create: false }

function cleanBonus(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim() : ''
  return s ? s.replace(/^\+\s*/, '').trim() : ''
}

function rollModeOf(roll: any): 'normal' | 'adv' | 'dis' {
  if (roll?.hasAdvantage) return 'adv'
  if (roll?.hasDisadvantage) return 'dis'
  return 'normal'
}

function extractNatural(summary: any): 20 | 1 | null {
  const d20 = summary?.dice?.find((d: any) => d.faces === 20)
  const active = d20?.results?.find((r: any) => r.active)?.result
  return active === 20 ? 20 : active === 1 ? 1 : null
}

function damageTypeLabel(typeKey: string): string | null {
  if (!typeKey) return null
  const C = g.CONFIG.DND5E
  const raw = C?.damageTypes?.[typeKey]?.label ?? C?.healingTypes?.[typeKey]?.label
  return raw ? String(g.game.i18n.localize(raw)) : null
}

export function createActivityRollCommands(operate: Operate, actor: ActorGetter, rollSummary: (roll: any) => any) {
  return {
    activityAttackRoll: (actorId: string, req: ActivityAttackRequest, points: number[] = []) => operate(points, async (): Promise<ActivityAttackResult> => {
      const a = actor(actorId)
      const item = a.items.get(req.itemId, { strict: true })
      const acts = [...(item.system.activities?.contents ?? [])]
      const activity = (req.activityId ? item.system.activities?.get(req.activityId) : null)
        ?? acts.find((x: any) => x.type === 'attack')
      if (!activity || typeof activity.rollAttack !== 'function') throw Error('这项物品没有可用的命中动作')
      const bonus = cleanBonus(req.bonus)
      const opt: Record<string, unknown> = {}
      if (req.mode === 'adv') opt.advantage = true
      else if (req.mode === 'dis') opt.disadvantage = true
      const rollConfig: Record<string, unknown> = {
        ammunition: false,
        rolls: [{ options: opt, ...(bonus ? { parts: [bonus] } : {}) }],
        ...(typeof req.target === 'number' && Number.isFinite(req.target) ? { target: req.target } : {}),
      }
      const rolls = await activity.rollAttack(rollConfig, NO_DIALOG, NO_MESSAGE)
      const roll = rolls?.[0]
      if (!roll) throw Error('未能掷出攻击检定')
      const s = rollSummary(roll)
      const target = typeof roll.options?.target === 'number' && Number.isFinite(roll.options.target) ? roll.options.target : null
      const dmgAct = (activity.damage?.parts?.length ? activity : null)
        ?? acts.find((x: any) => x.damage?.parts?.length)
        ?? acts.find((x: any) => x.type === 'heal')
        ?? null
      return {
        itemId: String(item.id),
        activityId: String(activity.id),
        formula: String(s.formula ?? ''),
        total: Number(s.total ?? 0),
        target,
        success: target !== null ? Number(s.total ?? 0) >= target : null,
        natural: extractNatural(s),
        mode: rollModeOf(roll),
        isCritical: !!s.isCritical,
        isFumble: !!s.isFumble,
        dice: s.dice ?? [],
        hasDamage: !!dmgAct,
        damageActivityId: dmgAct ? String(dmgAct.id) : null,
      }
    }, [actorId]),

    activityDamageRoll: (actorId: string, req: ActivityDamageRequest, points: number[] = []) => operate(points, async (): Promise<ActivityDamageResult> => {
      const a = actor(actorId)
      const item = a.items.get(req.itemId, { strict: true })
      const acts = [...(item.system.activities?.contents ?? [])]
      const activity = (req.activityId ? item.system.activities?.get(req.activityId) : null)
        ?? acts.find((x: any) => x.damage?.parts?.length)
        ?? acts.find((x: any) => x.type === 'heal')
      if (!activity || typeof activity.rollDamage !== 'function') throw Error('这项物品没有可用的伤害或治疗公式')
      const bonus = cleanBonus(req.bonus)
      const baseType = String(activity.damage?.parts?.[0]?.types?.first?.() ?? activity.healing?.types?.first?.() ?? '')
      const rollConfig: Record<string, unknown> = {
        isCritical: Boolean(req.critical),
        ...(bonus ? { rolls: [{ parts: [bonus], data: activity.getRollData?.() ?? {}, options: baseType ? { type: baseType } : {} }] } : {}),
      }
      const rolls = await activity.rollDamage(rollConfig, NO_DIALOG, NO_MESSAGE)
      if (!rolls?.length) throw Error('未能掷出伤害公式')
      const parts: ActivityDamagePart[] = rolls.map((r: any) => {
        const s = rollSummary(r)
        const type = String(r.options?.type ?? r.options?.types?.[0] ?? '')
        return {
          formula: String(s.formula ?? ''),
          total: Number(s.total ?? 0),
          type,
          typeLabel: damageTypeLabel(type),
          dice: s.dice ?? [],
        }
      })
      return {
        itemId: String(item.id),
        activityId: String(activity.id),
        isCritical: parts.some((_, idx) => !!rolls[idx]?.isCritical) || Boolean(req.critical),
        isHealing: activity.type === 'heal',
        total: parts.reduce((sum, p) => sum + p.total, 0),
        formula: parts.map((p) => p.formula).filter(Boolean).join(' + '),
        parts,
      }
    }, [actorId]),
  }
}
