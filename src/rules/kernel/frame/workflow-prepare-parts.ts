// 行动向导第一步（「用」之前）的拆分：活动摘要、法术位候选、消耗目标清单与阻塞项构建。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type {
  WorkflowActivitySummary, WorkflowActivityType, WorkflowBlocker, WorkflowConcEffectInfo,
  WorkflowResourceOption, WorkflowSlotOption, WorkflowUsageOverrides,
} from '../workflow-types'
import { loc, stripHtml } from './workflow-helpers'
import { asData, plugin } from '../shown'
import { activityCosts } from './activity-cost'

const g = globalThis as any

const TYPE_ZH: Record<string, string> = {
  attack: '攻击', save: '豁免', damage: '伤害', heal: '治疗', check: '检定',
  utility: '功能', cast: '施法', forward: '转发', summon: '召唤', enchant: '附魔',
  transform: '变形', teleport: '传送', order: '设施指令',
}

export function summarizeActivity(act: any): WorkflowActivitySummary {
  const type = String(act.type || 'utility') as WorkflowActivityType
  const activation = act.labels?.activation ?? (act.activation?.type ? loc(g.CONFIG?.DND5E?.activityActivationTypes?.[act.activation.type]?.label) : '')
  const rawName = String(act.name || '').trim()
  const fallback = TYPE_ZH[type] ?? String(loc(act.metadata?.title) || type)
  const name = !rawName || rawName.toLowerCase() === type || rawName === String(act.metadata?.title) ? fallback : (TYPE_ZH[rawName.toLowerCase()] ?? rawName)
  return {
    id: String(act.id),
    name,
    type,
    resolvedType: type,
    activationLabel: String(activation || ''),
    rangeLabel: String(act.labels?.range ?? ''),
    targetLabel: String(act.labels?.target ?? ''),
    isSpell: !!act.isSpell,
    isHeal: type === 'heal',
    hasAttack: type === 'attack',
    hasSave: type === 'save',
    hasDamage: type === 'heal' || !!(act.damage?.parts?.length),
    hasCheck: type === 'check',
    hasFormula: type === 'utility' && !!String(act.roll?.formula ?? '').trim(),
    degraded: false,
    degradedReason: null,
  }
}

export function buildUsageInput(overrides: WorkflowUsageOverrides | undefined): Record<string, unknown> {
  if (!overrides) return {}
  const cfg: Record<string, unknown> = {}
  if (overrides.spellSlot !== undefined) cfg.spell = { slot: overrides.spellSlot }
  if (typeof overrides.scalingValue === 'number' && Number.isFinite(overrides.scalingValue)) {
    cfg.scaling = Math.max(0, Math.trunc(overrides.scalingValue) - 1)
  }
  const consume: Record<string, unknown> = {}
  let hasConsume = false
  if (overrides.consumeAction !== undefined) { consume.action = overrides.consumeAction; hasConsume = true }
  if (overrides.consumeSpellSlot !== undefined) { consume.spellSlot = overrides.consumeSpellSlot; hasConsume = true }
  if (overrides.consumeResources !== undefined) { consume.resources = overrides.consumeResources; hasConsume = true }
  if (hasConsume) cfg.consume = consume
  if (overrides.causeResources !== undefined) cfg.cause = { resources: overrides.causeResources }
  if (overrides.concentrationBegin !== undefined || overrides.concentrationEnd !== undefined) {
    cfg.concentration = {
      ...(overrides.concentrationBegin !== undefined ? { begin: overrides.concentrationBegin } : {}),
      ...(overrides.concentrationEnd !== undefined ? { end: overrides.concentrationEnd } : {}),
    }
  }
  return cfg
}

export function prepareSlotOptions(actor: any, item: any, effAct: any, linked: any, usageCfg: any, consumeSlot: boolean): WorkflowSlotOption[] {
  if (!effAct.requiresSpellSlot || usageCfg.scaling === false) return []
  const spells = actor.system?.spells ?? {}
  if (linked) {
    const scale = linked.consumption?.scaling
    const rollData = linked.getRollData?.({ deterministic: true }) ?? {}
    const maxScale = scale?.max ? Number(g.dnd5e?.utils?.simplifyBonus?.(scale.max, rollData) ?? 1) : 9
    const minLevel = Number(linked.spell?.level ?? item.system?.level ?? 1)
    const maxLevel = scale?.allowed ? (scale.max ? minLevel + maxScale - 1 : 9) : minLevel
    return Object.entries(g.CONFIG?.DND5E?.spellLevels ?? {})
      .filter(([lvl]) => Number(lvl) >= minLevel && Number(lvl) <= maxLevel)
      .map(([lvl, lbl]) => ({ value: `spell${lvl}`, label: String(lbl), level: Number(lvl), available: 1, max: 1, disabled: false, type: 'linked' }))
  }
  const minLevel = Number(item.system?.level ?? 1)
  const maxLevel = Object.values(spells).reduce((m: number, d: any) => (d?.max ? Math.max(m, Number(d.level ?? 0)) : m), 0)
  const spellMethod = g.CONFIG?.DND5E?.spellcasting?.[item.system?.method]
  const out: WorkflowSlotOption[] = []
  for (const [value, slot] of Object.entries<any>(spells)) {
    if (!slot?.max || Number(slot.level ?? 0) < minLevel || Number(slot.level ?? 0) > maxLevel || !slot.type) continue
    if (spellMethod?.exclusive?.spells && item.system.method !== slot.type) continue
    const model = g.CONFIG?.DND5E?.spellcasting?.[slot.type]
    if (model?.exclusive?.slots && item.system.method !== slot.type) continue
    const lvlStr = model?.isSingleLevel ? slot.level : slot.label
    const label = loc(`DND5E.SpellLevel${String(slot.type).charAt(0).toUpperCase()}${String(slot.type).slice(1)}`, {
      level: lvlStr, n: slot.value,
    }) || `${slot.label ?? value}（余 ${slot.value}/${slot.max}）`
    out.push({
      value, label: `${label} (${slot.value}/${slot.max})`, level: Number(slot.level ?? 0),
      available: Number(slot.value ?? 0), max: Number(slot.max ?? 0),
      disabled: Number(slot.value ?? 0) <= 0 && consumeSlot, type: String(slot.type),
    })
  }
  return out
}

export function collectResources(targets: any[], keyPath: 'consume.resources' | 'cause.resources', usageCfg: any, activity?: any): WorkflowResourceOption[] {
  const out: WorkflowResourceOption[] = []
  const raw = keyPath === 'consume.resources' ? usageCfg.consume?.resources : usageCfg.cause?.resources
  const isArr = Array.isArray(raw)
  const costs = activity ? activityCosts(activity) : []
  for (let index = 0; index < targets.length; index++) {
    const t = targets[index]
    if (t.hasZeroCost?.(usageCfg)) continue
    const checked = isArr ? raw.includes(index) : raw !== false && usageCfg.consume !== false
    const labels = t.getConsumptionLabels?.(usageCfg, checked) ?? {}
    const officialLabel = stripHtml(labels.label)
    const officialHint = stripHtml(labels.hint)
    let label = officialLabel || `消耗项 ${index + 1}`
    let hint = officialHint
    let warn = !!labels.warn
    let warnText = checked && labels.warn ? (officialHint || '可用次数或数量不足') : null
    // §7 施放窗口消耗清单：能对上 activityCosts 的那条用统一写法（FrameText 交给显示出口换中文名）
    const type = String(t?.type ?? '')
    let cost: (typeof costs)[number] | undefined
    if (type === 'itemUses') {
      const poolId = String(t.target || activity?.item?.id || '')
      cost = costs.find((c) => c.kind === 'item' && c.itemId === poolId)
    } else if (type === 'activityUses') {
      const aid = String(activity?.id ?? activity?._id ?? '')
      cost = costs.find((c) => c.kind === 'activity' && c.activityId === aid)
    }
    if (cost) {
      const amt = cost.amount === null ? (cost.formula || '?') : String(cost.amount)
      label = plugin('用{0}的次数：{1}', cost.poolName, asData(amt)) as unknown as string
      hint = (!cost.enough
        ? plugin('剩 {0}，这次用 {1}，不够', asData(String(cost.left)), asData(amt))
        : cost.amount === null
          ? plugin('剩 {0}，这次用 {1}', asData(String(cost.left)), asData(amt))
          : plugin('剩 {0}，用后剩 {1}', asData(String(cost.left)), asData(String(Math.max(0, cost.left - cost.amount))))) as unknown as string
      warn = !cost.enough
      warnText = checked && warn ? hint : null
    }
    out.push({
      keyPath, index, label, hint,
      checked, warn: checked ? warn : false,
      warnText, hasCost: true,
    })
  }
  return out
}

export function buildConfigBlockers(params: {
  actionWarn: boolean
  actionLabel: string | null
  consumeSpellSlot: boolean
  finalAct: any
  selectedSlot: string | null
  slotOptions: WorkflowSlotOption[]
  resources: WorkflowResourceOption[]
  mustReplace: boolean
  concEnd: string | null
  activeConc: WorkflowConcEffectInfo[]
  concLimit: number
  requiresConc: boolean
  concBegin: boolean
}): WorkflowBlocker[] {
  const { actionWarn, actionLabel, consumeSpellSlot, finalAct, selectedSlot, slotOptions, resources, mustReplace, concEnd, activeConc, concLimit, requiresConc, concBegin } = params
  const blockers: WorkflowBlocker[] = []
  if (actionWarn && actionLabel) {
    blockers.push({ step: 'config', field: 'consumeAction', label: '行动经济次数不足', detail: actionLabel, severity: 'blocking' })
  }
  const slotObj = selectedSlot ? slotOptions.find((o) => o.value === selectedSlot) : null
  if (consumeSpellSlot && finalAct.requiresSpellSlot && finalAct.consumption?.spellSlot) {
    if (!slotOptions.length || slotOptions.every((o) => o.disabled)) {
      blockers.push({ step: 'config', field: 'spellSlot', label: '缺少可用法术位', detail: '当前环阶以上已无剩余法术位；请切换更低消耗，或取消勾选「消耗法术位」再试。', severity: 'blocking' })
    } else if (!slotObj || slotObj.disabled) {
      blockers.push({ step: 'config', field: 'spellSlot', label: '请选择有余量的法术位', detail: `所选环阶（${slotObj?.label ?? '当前'}）剩余次数不足。`, severity: 'blocking' })
    }
  }
  for (const r of resources) {
    if (r.warn) blockers.push({ step: 'config', field: `resource:${r.keyPath}:${r.index}`, label: `消耗不足：${r.label}`, detail: r.warnText ?? '可用数量不足，请先取消该消耗或补充次数。', severity: 'blocking' })
  }
  if (mustReplace && !concEnd) {
    blockers.push({ step: 'config', field: 'concentrationEnd', label: '需要选择顶替的旧专注', detail: `当前已专注 ${activeConc.length}/${concLimit} 个效果，开启新专注前必须选一项结束。`, severity: 'blocking' })
  }
  if (requiresConc && concBegin && concLimit <= 0) {
    blockers.push({ step: 'config', field: 'concentrationBegin', label: '专注上限为 0', detail: '该角色当前无法维持专注，请取消勾选「需要专注」。', severity: 'blocking' })
  }
  return blockers
}
