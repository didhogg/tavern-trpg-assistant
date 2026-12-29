// 行动向导第一步（「用」之前）的用法选项：法术位 / 升阶、官方消耗清单、专注顶替、攻击方式、弹药与阻塞诊断。
// 卡上的东西（步骤、豁免、检定、效果、伤害类型）由 P7-11 action-card 从官方聊天卡读，这里不再算。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type { WorkflowPrepareRequest, WorkflowPrepareResult, WorkflowSelectOption, WorkflowTargetSnapshot } from '../workflow-types'
import { loc, resolveWorkflowActivity, targetSnapshotOf } from './workflow-helpers'
import {
  buildConfigBlockers, buildUsageInput, collectResources, prepareSlotOptions, summarizeActivity,
} from './workflow-prepare-parts'

const g = globalThis as any

export function workflowPrepareCommand(actor: any, req: WorkflowPrepareRequest): WorkflowPrepareResult {
  const initialScaling = typeof req.overrides?.scalingValue === 'number' && Number.isFinite(req.overrides.scalingValue)
    ? Math.max(0, Math.trunc(req.overrides.scalingValue) - 1)
    : 0
  const ctx = resolveWorkflowActivity(actor, req.itemId, req.overrides?.activityId ?? req.activityId, initialScaling)
  const { sourceItem, sourceActivity, effectiveItem, effectiveActivity, linkedCauseActivity } = ctx

  const usageCfg = effectiveActivity._prepareUsageConfig(buildUsageInput(req.overrides))
  let finalAct = effectiveActivity
  let finalItem = effectiveItem
  const levelingFlag = sourceItem.getFlag?.('dnd5e', 'spellLevel')
  let resolvedScaling = 0
  if (levelingFlag) {
    resolvedScaling = Math.max(0, Number(levelingFlag.value ?? 0) - Number(levelingFlag.base ?? 0))
  } else if (effectiveActivity.isSpell && !linkedCauseActivity && usageCfg.spell?.slot) {
    const slotLvl = Number(actor.system?.spells?.[usageCfg.spell.slot]?.level ?? 0)
    if (slotLvl) resolvedScaling = Math.max(0, slotLvl - Number(effectiveItem.system?.level ?? 0))
  } else if (typeof usageCfg.scaling === 'number') {
    resolvedScaling = Math.max(0, usageCfg.scaling)
  }
  if (resolvedScaling !== initialScaling) {
    const nextCtx = resolveWorkflowActivity(actor, req.itemId, sourceActivity.id, resolvedScaling)
    finalAct = nextCtx.effectiveActivity
    finalItem = nextCtx.effectiveItem
  }

  const consumeSpellSlot = !linkedCauseActivity && !!(finalAct.requiresSpellSlot && finalAct.consumption?.spellSlot)
    && ((usageCfg.consume === true) || (usageCfg.consume?.spellSlot !== false))
  const slotOptions = prepareSlotOptions(actor, finalItem, finalAct, linkedCauseActivity, usageCfg, consumeSpellSlot)
  const selectedSlot = usageCfg.spell?.slot && slotOptions.some((o) => o.value === usageCfg.spell.slot)
    ? usageCfg.spell.slot
    : (slotOptions.find((o) => !o.disabled)?.value ?? slotOptions[0]?.value ?? null)

  const actCfg = g.CONFIG?.DND5E?.activityActivationTypes?.[finalAct.activation?.type]
  let hasActionConsume = false
  let actionLabel: string | null = null
  let actionWarn = false
  let consumeAction = false
  if (actCfg?.consume) {
    const current = g.foundry?.utils?.getProperty?.(actor.system, actCfg.consume.property)
    if (current) {
      hasActionConsume = true
      const cost = Number(finalAct.activation?.value ?? 1)
      consumeAction = usageCfg.consume !== false && usageCfg.consume?.action !== false
      actionLabel = `${loc(actCfg.label)}（需 ${cost}，余 ${current.value}）`
      actionWarn = consumeAction && Number(current.value ?? 0) < cost
    }
  }

  const resources = [
    ...collectResources([...(finalAct.consumption?.targets ?? [])], 'consume.resources', usageCfg, finalAct),
    ...(linkedCauseActivity && (!finalAct.isSpell || finalAct.consumption?.spellSlot)
      ? collectResources([...(linkedCauseActivity.consumption?.targets ?? [])], 'cause.resources', usageCfg, linkedCauseActivity)
      : []),
  ]

  const scaleCfg = (linkedCauseActivity ?? finalAct).consumption?.scaling
  let scalingMax: number | null = null
  let hasScalingNumber = false
  if (!finalAct.requiresSpellSlot && scaleCfg?.allowed && usageCfg.scaling !== false) {
    const rollData = (linkedCauseActivity ?? finalAct).getRollData?.({ deterministic: true }) ?? {}
    const rawMax = scaleCfg.max ? Number(g.dnd5e?.utils?.simplifyBonus?.(scaleCfg.max, rollData) ?? 1) : 99
    if (rawMax > 1) { hasScalingNumber = true; scalingMax = rawMax }
  }

  const concDisabled = !!g.game?.settings?.get?.('dnd5e', 'disableConcentration')
  const requiresConc = !!finalAct.requiresConcentration && !concDisabled
  const concLimit = Number(actor.system?.attributes?.concentration?.limit ?? 1)
  const activeConc = [...(actor.concentration?.effects ?? [])].map((e: any) => {
    const f = e.getFlag?.('dnd5e', 'item') ?? e.flags?.dnd5e?.item
    return { id: String(e.id), label: String(f?.data?.name ?? actor.items?.get?.(f?.id)?.name ?? e.name ?? '专注效果') }
  })
  const concBegin = requiresConc ? (req.overrides?.concentrationBegin ?? usageCfg.concentration?.begin ?? true) : false
  const mustReplace = requiresConc && concBegin && concLimit > 0 && activeConc.length >= concLimit
  const concEnd = req.overrides?.concentrationEnd !== undefined ? req.overrides.concentrationEnd : (usageCfg.concentration?.end ?? null)

  const attackModes: WorkflowSelectOption[] = (finalItem.system?.attackModes ?? []).map((m: any) => ({ value: String(m.value), label: String(m.label) }))
  const ammoOpts: WorkflowSelectOption[] = (finalItem.system?.ammunitionOptions ?? []).map((m: any) => ({ value: String(m.value), label: String(m.label) }))
  const attackMode = req.overrides?.attackMode ?? finalItem.getFlag?.('dnd5e', `last.${finalAct.id}.attackMode`) ?? attackModes[0]?.value ?? ''
  const ammunition = req.overrides?.ammunition ?? finalItem.getFlag?.('dnd5e', `last.${finalAct.id}.ammunition`) ?? ammoOpts[0]?.value ?? ''

  const blockers = buildConfigBlockers({
    actionWarn, actionLabel, consumeSpellSlot, finalAct, selectedSlot, slotOptions, resources,
    mustReplace, concEnd, activeConc, concLimit, requiresConc, concBegin: !!concBegin,
  })
  const allActivities = [...(sourceItem.system.activities?.contents ?? [])]
    .filter((a: any) => !a.isHidden && a.canUse !== false)
    .map(summarizeActivity)
  const selectedSummary = { ...summarizeActivity(finalAct), id: String(sourceActivity.id) }

  return {
    actorId: String(actor.id), actorName: String(actor.name ?? ''),
    itemId: String(sourceItem.id), itemName: String(sourceItem.name ?? ''), itemType: String(sourceItem.type ?? ''),
    spellLevel: finalItem.type === 'spell' ? Number(finalItem.system?.level ?? 0) : null,
    spellLevelFixed: !!levelingFlag, activities: allActivities, selected: selectedSummary,
    effectiveActivityId: String(finalAct.id),
    linkedActorItemId: linkedCauseActivity && finalItem.id !== sourceItem.id ? String(finalItem.id) : null,
    usage: {
      spellSlot: selectedSlot, scaling: resolvedScaling, scalingValue: resolvedScaling + 1, scalingMax, hasScalingNumber,
      consumeAction, hasActionConsume, actionLabel, actionWarn, consumeSpellSlot,
      hasSpellSlotConsume: !linkedCauseActivity && !!(finalAct.requiresSpellSlot && finalAct.consumption?.spellSlot),
      consumeResources: resources.filter((r) => r.keyPath === 'consume.resources' && r.checked).map((r) => r.index),
      causeResources: resources.filter((r) => r.keyPath === 'cause.resources' && r.checked).map((r) => r.index),
      concentrationBegin: !!concBegin, concentrationEnd: concEnd ? String(concEnd) : null,
      attackMode: String(attackMode), ammunition: String(ammunition),
    },
    slotOptions, resources, attackModes, ammunitionOptions: ammoOpts,
    concentration: { requires: requiresConc, limit: concLimit, mustReplace, activeEffects: activeConc },
    targetHint: {
      selfOnly: String(finalAct.target?.affects?.type ?? '') === 'self' || String(finalAct.range?.units ?? '') === 'self',
      count: Number.isFinite(Number(finalAct.target?.affects?.count)) ? Number(finalAct.target.affects.count) : null,
      typeLabel: String(finalAct.labels?.target ?? ''),
    },
    blockers,
  }
}

export function workflowTargetsInfoCommand(actors: any[]): WorkflowTargetSnapshot[] {
  return actors.filter(Boolean).map(targetSnapshotOf)
}
