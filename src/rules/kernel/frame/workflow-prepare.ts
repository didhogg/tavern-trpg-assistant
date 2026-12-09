// P7-4 第二批：只读行动准备（13 类活动、法术位/契约/卷轴升阶、原生消耗清单、专注、效果与阻塞诊断）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type {
  WorkflowEffectOption, WorkflowOnSave, WorkflowPrepareRequest, WorkflowPrepareResult,
  WorkflowSelectOption, WorkflowTargetSnapshot,
} from '../workflow-types'
import { computeDamageFormulaHint, loc, resolveWorkflowActivity, targetSnapshotOf } from './workflow-helpers'
import {
  buildCheckSpec, buildConfigBlockers, buildUsageInput, collectResources, prepareSlotOptions, summarizeActivity,
} from './workflow-prepare-parts'

const g = globalThis as any

const ON_SAVE_LABELS: Record<WorkflowOnSave, string> = {
  half: '豁免通过半伤',
  none: '豁免通过免伤',
  full: '豁免通过仍受全伤',
}

export function workflowPrepareCommand(actor: any, req: WorkflowPrepareRequest): WorkflowPrepareResult {
  const initialScaling = typeof req.overrides?.scalingValue === 'number' && Number.isFinite(req.overrides.scalingValue)
    ? Math.max(0, Math.trunc(req.overrides.scalingValue) - 1)
    : 0
  const ctx = resolveWorkflowActivity(actor, req.itemId, req.overrides?.activityId ?? req.activityId, initialScaling)
  const { sourceItem, sourceActivity, effectiveItem, effectiveActivity, linkedCauseActivity, degraded, degradedReason } = ctx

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
    ...collectResources([...(finalAct.consumption?.targets ?? [])], 'consume.resources', usageCfg),
    ...(linkedCauseActivity && (!finalAct.isSpell || finalAct.consumption?.spellSlot)
      ? collectResources([...(linkedCauseActivity.consumption?.targets ?? [])], 'cause.resources', usageCfg)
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

  const saveAbilities = [...(finalAct.save?.ability ?? [])].map((k: string) => ({ key: k, label: loc(g.CONFIG?.DND5E?.abilities?.[k]?.label || k) }))
  const onSaveRaw = String(finalAct.damage?.onSave ?? 'half')
  const onSave: WorkflowOnSave = onSaveRaw === 'none' || onSaveRaw === 'full' ? onSaveRaw : 'half'
  const saveSpec = finalAct.type === 'save'
    ? { abilities: saveAbilities.length ? saveAbilities : [{ key: 'dex', label: '敏捷' }], dc: Number(finalAct.save?.dc?.value ?? 10), onSave, onSaveLabel: ON_SAVE_LABELS[onSave] }
    : null
  const healSpec = finalAct.type === 'heal'
    ? { isTempHp: finalAct.healing?.types?.has?.('temphp') || String(finalAct.healing?.types?.first?.() ?? '') === 'temphp', formula: String(finalAct.healing?.formula ?? '') }
    : null
  const utilitySpec = finalAct.type === 'utility' && String(finalAct.roll?.formula ?? '').trim()
    ? { formula: String(finalAct.roll.formula), label: String(finalAct.roll?.name || finalAct.roll?.label || '杂项公式') }
    : null
  const effects: WorkflowEffectOption[] = [...(finalAct.applicableEffects ?? [])].map((e: any) => ({
    id: String(e.id), name: String(e.name ?? '状态效果'), img: e.img ? String(e.img) : null, durationLabel: String(e.duration?.label ?? ''),
  }))

  const blockers = buildConfigBlockers({
    actionWarn, actionLabel, consumeSpellSlot, finalAct, selectedSlot, slotOptions, resources,
    mustReplace, concEnd, activeConc, concLimit, requiresConc, concBegin: !!concBegin,
  })
  const allActivities = [...(sourceItem.system.activities?.contents ?? [])]
    .filter((a: any) => !a.isHidden && a.canUse !== false)
    .map(summarizeActivity)
  const selectedSummary = { ...summarizeActivity(finalAct), id: String(sourceActivity.id), degraded, degradedReason }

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
    saveSpec, checkSpec: buildCheckSpec(finalAct, finalItem), utilitySpec, healSpec,
    damageHint: computeDamageFormulaHint(finalAct),
    targetHint: {
      selfOnly: String(finalAct.target?.affects?.type ?? '') === 'self' || String(finalAct.range?.units ?? '') === 'self',
      count: Number.isFinite(Number(finalAct.target?.affects?.count)) ? Number(finalAct.target.affects.count) : null,
      typeLabel: String(finalAct.labels?.target ?? ''),
    },
    effects, blockers,
  }
}

export function workflowTargetsInfoCommand(actors: any[]): WorkflowTargetSnapshot[] {
  return actors.filter(Boolean).map(targetSnapshotOf)
}
