// P7-4 第二批：通用行动自动化流水线类型定义（前后端共享；只读预览与最终原子落盘）。
import type { CheckAdvMode, CheckDieSummary, CheckKind } from './checks'
import type { DamageRow } from './frame/damage-rows'

export type WorkflowActivityType =
  | 'attack' | 'save' | 'damage' | 'heal' | 'check' | 'utility'
  | 'cast' | 'forward' | 'summon' | 'enchant' | 'transform' | 'teleport' | 'order'

export type WorkflowStepId = 'config' | 'targets' | 'check' | 'damage' | 'effects' | 'summary'
export type WorkflowOnSave = 'half' | 'none' | 'full'

export interface WorkflowBlocker {
  step: WorkflowStepId
  field: string
  label: string
  detail: string
  severity: 'blocking' | 'warn'
}

export interface WorkflowActivitySummary {
  id: string
  name: string
  type: WorkflowActivityType
  resolvedType: WorkflowActivityType
  activationLabel: string
  rangeLabel: string
  targetLabel: string
  isSpell: boolean
  isHeal: boolean
  hasAttack: boolean
  hasSave: boolean
  hasDamage: boolean
  hasCheck: boolean
  hasFormula: boolean
  degraded: boolean
  degradedReason: string | null
}

export interface WorkflowSlotOption {
  value: string
  label: string
  level: number
  available: number
  max: number
  disabled: boolean
  type: string
}

export interface WorkflowResourceOption {
  keyPath: 'consume.resources' | 'cause.resources'
  index: number
  label: string
  hint: string
  checked: boolean
  warn: boolean
  warnText: string | null
  hasCost: boolean
}

export interface WorkflowSelectOption {
  value: string
  label: string
}

export interface WorkflowConcEffectInfo {
  id: string
  label: string
}

export interface WorkflowEffectOption {
  id: string
  name: string
  img: string | null
  durationLabel: string
}

export interface WorkflowUsageOverrides {
  activityId?: string
  spellSlot?: string
  scalingValue?: number
  consumeAction?: boolean
  consumeSpellSlot?: boolean
  consumeResources?: number[] | false
  causeResources?: number[] | false
  concentrationBegin?: boolean
  concentrationEnd?: string | null
  attackMode?: string
  ammunition?: string
}

export interface WorkflowUsageSelection {
  spellSlot: string | null
  scaling: number
  scalingValue: number
  scalingMax: number | null
  hasScalingNumber: boolean
  consumeAction: boolean
  hasActionConsume: boolean
  actionLabel: string | null
  actionWarn: boolean
  consumeSpellSlot: boolean
  hasSpellSlotConsume: boolean
  consumeResources: number[]
  causeResources: number[]
  concentrationBegin: boolean
  concentrationEnd: string | null
  attackMode: string
  ammunition: string
}

export interface WorkflowPrepareRequest {
  itemId: string
  activityId?: string | null
  overrides?: WorkflowUsageOverrides
}

export interface WorkflowPrepareResult {
  actorId: string
  actorName: string
  itemId: string
  itemName: string
  itemType: string
  spellLevel: number | null
  spellLevelFixed: boolean
  activities: WorkflowActivitySummary[]
  selected: WorkflowActivitySummary
  effectiveActivityId: string
  linkedActorItemId: string | null
  usage: WorkflowUsageSelection
  slotOptions: WorkflowSlotOption[]
  resources: WorkflowResourceOption[]
  attackModes: WorkflowSelectOption[]
  ammunitionOptions: WorkflowSelectOption[]
  concentration: {
    requires: boolean
    limit: number
    mustReplace: boolean
    activeEffects: WorkflowConcEffectInfo[]
  }
  saveSpec: {
    abilities: Array<{ key: string; label: string }>
    dc: number
    onSave: WorkflowOnSave
    onSaveLabel: string
  } | null
  checkSpec: {
    kind: CheckKind
    key: string
    ability: string | null
    dc: number | null
    label: string
  } | null
  utilitySpec: {
    formula: string
    label: string
  } | null
  healSpec: {
    isTempHp: boolean
    formula: string
  } | null
  damageHint: string
  targetHint: {
    selfOnly: boolean
    count: number | null
    typeLabel: string
  }
  effects: WorkflowEffectOption[]
  blockers: WorkflowBlocker[]
}

export interface WorkflowTargetSnapshot {
  actorId: string
  name: string
  category: 'party' | 'npc' | 'enemy'
  ac: number
  hp: { value: number; max: number; temp: number; effectiveMax: number }
  concentrationCount: number
  concentrationEffects: WorkflowConcEffectInfo[]
  traits: {
    di: string[]
    dr: string[]
    dv: string[]
    ci: string[]
  }
}

export interface WorkflowAttackRollRequest {
  actorId: string
  itemId: string
  activityId: string
  scaling?: number
  mode?: CheckAdvMode
  bonus?: string
  attackMode?: string
  targetAc?: number | null
}

export interface WorkflowAttackRollResult {
  formula: string
  total: number
  targetAc: number | null
  hit: boolean | null
  natural: 20 | 1 | null
  isCritical: boolean
  isFumble: boolean
  mode: 'normal' | 'adv' | 'dis'
  dice: CheckDieSummary[]
}

export interface WorkflowSaveRollRequest {
  casterId: string
  itemId: string
  activityId: string
  scaling?: number
  ability: string
  dc: number
  bonus?: string
  targets: Array<{ actorId: string; mode?: CheckAdvMode }>
}

export interface WorkflowSaveRollEntry {
  actorId: string
  actorName: string
  formula: string
  total: number
  dc: number
  passed: boolean
  natural: 20 | 1 | null
  mode: 'normal' | 'adv' | 'dis'
  dice: CheckDieSummary[]
}

export interface WorkflowDamageRollRequest {
  actorId: string
  itemId: string
  activityId: string
  scaling?: number
  critical?: boolean
  bonus?: string
}

export interface WorkflowDamagePart {
  formula: string
  total: number
  type: string
  typeLabel: string | null
  dice: CheckDieSummary[]
}

export interface WorkflowDamageRollResult {
  isCritical: boolean
  isHealing: boolean
  isTempHp: boolean
  total: number
  formula: string
  parts: WorkflowDamagePart[]
}

export interface WorkflowTargetPreviewInput {
  actorId: string
  multiplier: number
  ignoreHalf?: boolean
}

export interface WorkflowTargetPreviewResult {
  actorId: string
  actorName: string
  hpBefore: number
  hpAfter: number
  max: number
  tempBefore: number
  tempAfter: number
  appliedAmount: number
  tempApplied: number
  rows: DamageRow[]
  concentrationCheck: { dc: number; lost: number; effectIds: string[] } | null
}

export interface WorkflowConcRollRequest {
  targetId: string
  dc: number
  mode?: CheckAdvMode
  bonus?: string
}

export interface WorkflowConcRollResult {
  targetId: string
  formula: string
  total: number
  dc: number
  passed: boolean
  natural: 20 | 1 | null
  mode: 'normal' | 'adv' | 'dis'
  dice: CheckDieSummary[]
}

export interface WorkflowCommitTarget {
  actorId: string
  damages: Array<{ value: number; type?: string }>
  multiplier: number
  endConcentration: boolean
  concentrationEffectIds?: string[]
  effectIds: string[]
}

export interface WorkflowCommitRequest {
  casterId: string
  itemId: string
  activityId: string
  usage: WorkflowUsageOverrides
  ammoSpent?: number
  applyToTargets: boolean
  targets: WorkflowCommitTarget[]
}

export interface WorkflowCommitResult {
  casterId: string
  casterName: string
  itemName: string
  activityName: string
  degradedReason: string | null
  casterSummary: string[]
  targetResults: Array<{
    actorId: string
    actorName: string
    hpBefore: number
    hpAfter: number
    tempBefore: number
    tempAfter: number
    concentrationEnded: boolean
    effectsApplied: string[]
  }>
}

/** 预留规则扩展钩子（借鉴 dnd5e-combat 的 identifier 分离设计，供 P9 战斗与 2024 规则接入）。 */
export interface WorkflowRuleExtension {
  identifier: string
  phase: 'prepare' | 'attack' | 'save' | 'damage' | 'commit'
  note?: string
}
