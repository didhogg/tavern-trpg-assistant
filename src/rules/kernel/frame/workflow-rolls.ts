// P7-4 第二批：只读行动掷骰与目标结算预览（全部调用 Foundry / dnd5e 原生掷骰与 calculateDamage）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type {
  WorkflowAttackRollRequest, WorkflowAttackRollResult, WorkflowConcRollRequest, WorkflowConcRollResult,
  WorkflowDamagePart, WorkflowDamageRollRequest, WorkflowDamageRollResult, WorkflowSaveRollEntry,
  WorkflowSaveRollRequest, WorkflowTargetPreviewInput, WorkflowTargetPreviewResult,
} from '../workflow-types'
import { damageRows } from './damage-rows'
import {
  advModeOf, cleanBonus, damageTypeLabel, hpDeltaPreview, naturalOf, resolveWorkflowActivity, rollOpt,
} from './workflow-helpers'

const NO_DIALOG = { configure: false }
const NO_MESSAGE = { create: false }

export async function workflowRollAttackCommand(
  actor: any,
  req: WorkflowAttackRollRequest,
  rollSummary: (r: any) => any,
): Promise<WorkflowAttackRollResult> {
  const { effectiveActivity } = resolveWorkflowActivity(actor, req.itemId, req.activityId, req.scaling ?? 0)
  if (typeof effectiveActivity.rollAttack !== 'function') throw Error('当前活动不支持攻击命中掷骰')
  const bonus = cleanBonus(req.bonus)
  const rollConfig: Record<string, unknown> = {
    ammunition: false,
    ...(req.attackMode ? { attackMode: req.attackMode } : {}),
    rolls: [{ options: rollOpt(req.mode), ...(bonus ? { parts: [bonus] } : {}) }],
    ...(typeof req.targetAc === 'number' && Number.isFinite(req.targetAc) ? { target: req.targetAc } : {}),
  }
  const rolls = await effectiveActivity.rollAttack(rollConfig, NO_DIALOG, NO_MESSAGE)
  const roll = rolls?.[0]
  if (!roll) throw Error('未能掷出命中检定')
  const s = rollSummary(roll)
  const total = Number(s.total ?? 0)
  const targetAc = typeof req.targetAc === 'number' && Number.isFinite(req.targetAc) ? req.targetAc : null
  const hit = s.isCritical ? true : s.isFumble ? false : targetAc !== null ? total >= targetAc : null
  return {
    formula: String(s.formula ?? ''),
    total,
    targetAc,
    hit,
    natural: naturalOf(s),
    isCritical: !!s.isCritical,
    isFumble: !!s.isFumble,
    mode: advModeOf(roll),
    dice: s.dice ?? [],
  }
}

export async function workflowRollSavesCommand(
  caster: any,
  getActor: (id: string) => any,
  req: WorkflowSaveRollRequest,
  rollSummary: (r: any) => any,
): Promise<WorkflowSaveRollEntry[]> {
  const { effectiveActivity } = resolveWorkflowActivity(caster, req.itemId, req.activityId, req.scaling ?? 0)
  const bonus = cleanBonus(req.bonus || effectiveActivity.save?.bonus)
  const results: WorkflowSaveRollEntry[] = []
  for (const t of req.targets) {
    const targetActor = getActor(t.actorId)
    const cfg: Record<string, unknown> = {
      ability: req.ability,
      target: req.dc,
      ...rollOpt(t.mode),
      ...(bonus ? { rolls: [{ parts: [bonus] }] } : {}),
    }
    const rolls = await targetActor.rollSavingThrow(cfg, NO_DIALOG, NO_MESSAGE)
    const roll = rolls?.[0]
    if (!roll) throw Error(`未能为「${targetActor.name}」掷出豁免检定`)
    const s = rollSummary(roll)
    const total = Number(s.total ?? 0)
    results.push({
      actorId: String(targetActor.id),
      actorName: String(targetActor.name ?? ''),
      formula: String(s.formula ?? ''),
      total,
      dc: req.dc,
      passed: total >= req.dc,
      natural: naturalOf(s),
      mode: advModeOf(roll),
      dice: s.dice ?? [],
    })
  }
  return results
}

export async function workflowRollDamageCommand(
  actor: any,
  req: WorkflowDamageRollRequest,
  rollSummary: (r: any) => any,
): Promise<WorkflowDamageRollResult> {
  const { effectiveActivity } = resolveWorkflowActivity(actor, req.itemId, req.activityId, req.scaling ?? 0)
  const bonus = cleanBonus(req.bonus)
  let rolls: any[] | null = null
  if (effectiveActivity.type === 'utility' && typeof effectiveActivity.rollFormula === 'function') {
    const cfg = bonus ? { rolls: [{ parts: [bonus], data: effectiveActivity.getRollData?.() ?? {} }] } : {}
    rolls = await effectiveActivity.rollFormula(cfg, NO_DIALOG, NO_MESSAGE)
  } else if (typeof effectiveActivity.rollDamage === 'function') {
    const baseType = String(effectiveActivity.damage?.parts?.[0]?.types?.first?.() ?? effectiveActivity.healing?.types?.first?.() ?? '')
    const cfg: Record<string, unknown> = {
      isCritical: Boolean(req.critical),
      ...(bonus ? { rolls: [{ parts: [bonus], data: effectiveActivity.getRollData?.() ?? {}, options: baseType ? { type: baseType } : {} }] } : {}),
    }
    rolls = await effectiveActivity.rollDamage(cfg, NO_DIALOG, NO_MESSAGE)
  }
  if (!rolls?.length) throw Error('当前活动没有可掷出的伤害、治疗或公式')
  const parts: WorkflowDamagePart[] = rolls.map((r: any) => {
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
  const isHealing = effectiveActivity.type === 'heal'
  const isTempHp = isHealing && parts.some((p) => p.type === 'temphp')
  return {
    isCritical: parts.some((_, i) => !!rolls![i]?.isCritical) || Boolean(req.critical),
    isHealing,
    isTempHp,
    total: parts.reduce((sum, p) => sum + p.total, 0),
    formula: parts.map((p) => p.formula).filter(Boolean).join(' + '),
    parts,
  }
}

export function workflowPreviewTargetsCommand(
  getActor: (id: string) => any,
  damages: Array<{ value: number; type?: string }>,
  targets: WorkflowTargetPreviewInput[],
): WorkflowTargetPreviewResult[] {
  return targets.map((t) => {
    const a = getActor(t.actorId)
    const hp = a.system?.attributes?.hp ?? {}
    const hpBefore = Number(hp.value ?? 0)
    const tempBefore = Number(hp.temp ?? 0)
    const max = Number(hp.max ?? 0)
    if (!damages.length || t.multiplier <= 0) {
      return {
        actorId: String(a.id),
        actorName: String(a.name ?? ''),
        hpBefore,
        hpAfter: hpBefore,
        max,
        tempBefore,
        tempAfter: tempBefore,
        appliedAmount: 0,
        tempApplied: 0,
        rows: [],
        concentrationCheck: null,
      }
    }
    const opt = { multiplier: t.multiplier }
    const rows = damageRows(a, damages, opt) ?? []
    const calc = hpDeltaPreview(a, damages, opt)
    const concEffects = [...(a.concentration?.effects ?? [])]
    const concCheck = calc.lost > 0 && concEffects.length
      ? { dc: Number(a.getConcentrationDC(calc.lost)), lost: calc.lost, effectIds: concEffects.map((e: any) => String(e.id)) }
      : null
    return {
      actorId: String(a.id),
      actorName: String(a.name ?? ''),
      hpBefore,
      hpAfter: calc.hpAfter,
      max,
      tempBefore,
      tempAfter: calc.tempAfter,
      appliedAmount: calc.appliedAmount,
      tempApplied: calc.tempApplied,
      rows,
      concentrationCheck: concCheck,
    }
  })
}

export async function workflowRollConcentrationCommand(
  getActor: (id: string) => any,
  req: WorkflowConcRollRequest,
  rollSummary: (r: any) => any,
): Promise<WorkflowConcRollResult> {
  const target = getActor(req.targetId)
  const bonus = cleanBonus(req.bonus)
  const cfg: Record<string, unknown> = {
    target: req.dc,
    ...rollOpt(req.mode),
    ...(bonus ? { rolls: [{ parts: [bonus] }] } : {}),
  }
  const rolls = await target.rollConcentration(cfg, NO_DIALOG, NO_MESSAGE)
  const roll = rolls?.[0]
  if (!roll) throw Error(`未能为「${target.name}」掷出专注检定`)
  const s = rollSummary(roll)
  const total = Number(s.total ?? 0)
  return {
    targetId: String(target.id),
    formula: String(s.formula ?? ''),
    total,
    dc: req.dc,
    passed: total >= req.dc,
    natural: naturalOf(s),
    mode: advModeOf(roll),
    dice: s.dice ?? [],
  }
}
