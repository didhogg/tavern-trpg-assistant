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
  /** 召唤 / 变形 / 附魔所选形态（官方 summon.profile / transform.profile / enchantmentProfile）。 */
  profile?: string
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

export interface WorkflowSaveSpec {
  abilities: Array<{ key: string; label: string }>
  dc: number
  onSave: WorkflowOnSave
  onSaveLabel: string
}
export interface WorkflowCheckSpec { kind: CheckKind; key: string; ability: string | null; dc: number | null; label: string }
export interface WorkflowUtilitySpec { formula: string; label: string }
export interface WorkflowHealSpec { isTempHp: boolean; formula: string }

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
  targetHint: {
    selfOnly: boolean
    count: number | null
    typeLabel: string
  }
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

// ───────────── P7-11 行动整机：选择单（只在内存）与回报 ─────────────

/** 一发攻击：打谁、优劣势、加值、手填目标 AC、手改命中 / 重击。 */
export interface ActionAttackPlan {
  targetId: string | null
  mode: CheckAdvMode
  bonus: string
  acOverride: number | null
  manualHit: boolean | null
  manualCrit: boolean | null
}

export interface ActionRollPlan { mode: CheckAdvMode; manualPassed: boolean | null }
export interface ActionConcPlan { mode: CheckAdvMode; bonus: string; manualPassed: boolean | null }

/**
 * 选择单：向导里玩家做的全部选择 + 已掷骰点（按道）。内核每次从头按它跑官方整机。
 * 骰道：use、attack:<n>、damage:<n>（攻击类每发一道）、damage（其它类）、save:<人>、check:<人>、formula、conc:<人>。
 * lanes 里有这一道 = 玩家要掷这一道（点数可以还没齐，缺的内核报回来）。
 */
export interface ActionRecipe {
  casterId: string
  itemId: string
  activityId: string
  usage: WorkflowUsageOverrides
  targets: string[]
  apply: boolean
  attacks: ActionAttackPlan[]
  saveAbility: string | null
  saveBonus: string
  saves: Record<string, ActionRollPlan>
  checks: Record<string, ActionRollPlan>
  damageBonus: string
  damageCritical: boolean
  damageTypes: Record<string, string>
  formulaBonus: string
  conc: Record<string, ActionConcPlan>
  effects: Record<string, string[]>
  enchant: { actorId: string; itemId: string } | null
  lanes: Record<string, number[]>
  /** 多发/飞弹法术（如魔法飞弹）每个目标分配的发数，键为目标 id。 */
  missileCounts?: Record<string, number>
}

export interface ActionDamageChoice { index: number; label: string; options: WorkflowSelectOption[] }

/** 召唤方案摘要（来自官方 activity.availableProfiles / profiles）。 */
export interface ActionSummonProfile {
  id: string
  name: string
  uuid: string | null
  count: number | null
  rawCount: string | null
  types: string[]
  level: { min: number | null; max: number | null }
}

/** 模板地图数据（来自官方 activity.target.template，支持全部 9 种官方形状）。 */
export interface ActionTemplateData {
  type: 'circle' | 'sphere' | 'cylinder' | 'radius' | 'cone' | 'cube' | 'square' | 'line' | 'wall' | string
  size: number | null
  width: number | null
  height: number | null
  count: number | null
  units: string | null
  rangeValue: number | null
  rangeUnits: string | null
  durationLabel: string
  durationUnits: string | null
  isInstantaneous: boolean
  concentration: boolean
  isEmanation: boolean
  applicableBehaviors: string[]
}

/** 传送地图数据（严格遵循官方 teleport.override ? act.teleport : act.range）。 */
export interface ActionTeleportData {
  distance: number | null
  units: string | null
  override: boolean
  rangeValue: number | null
  rangeUnits: string | null
  isSelfRange: boolean
}

/** 召唤地图数据。 */
export interface ActionSummonData {
  mode: string
  profile: string | null
  actorUuid: string | null
  count: number | null
  name: string | null
  availableProfiles: ActionSummonProfile[]
  rangeValue: number | null
  rangeUnits: string | null
  durationLabel: string
  concentration: boolean
}

export interface ActionMapAction { action: string; label: string; data: Record<string, unknown> }

/** 可核验的「每发伤害可重复分配」结构（仅由官方法术结构化字段判定，绝不等同于普通多目标上限）。 */
export interface ActionDamageDistribution {
  maxCount: number
  damageScope: 'per-hit'
  unitFormula?: string
}

/** 官方聊天卡上读出的东西：按钮（= 向导步骤）、效果、豁免 / 检定、伤害类型选择、地图留口。 */
export interface ActionCardInfo {
  activityId: string
  activityType: string
  activityName: string
  itemName: string
  buttons: string[]
  hasAttack: boolean
  hasSave: boolean
  hasCheck: boolean
  hasDamage: boolean
  hasFormula: boolean
  isHeal: boolean
  saveSpec: WorkflowSaveSpec | null
  checkSpec: WorkflowCheckSpec | null
  utilitySpec: WorkflowUtilitySpec | null
  healSpec: WorkflowHealSpec | null
  damageHint: string
  damageChoices: ActionDamageChoice[]
  effects: WorkflowEffectOption[]
  enchant: { profiles: WorkflowSelectOption[]; items: Array<{ actorId: string; actorName: string; itemId: string; name: string }> } | null
  form: boolean
  mapActions: ActionMapAction[]
  unsupported: string[]
  scaling: number
  spellLevel: number | null
  /** 官方 target.affects.count 推导的目标数量上限（仅供参考；绝不能用来倍乘伤害/治疗）。 */
  targetLimit?: number | null
  /** 仅在满足全部结构化单发多弹条件时非空（null = 禁止分发与自动倍乘）。 */
  damageDistribution?: ActionDamageDistribution | null
}

export interface ActionAttackOut extends WorkflowAttackRollResult { index: number; targetId: string | null; effectiveHit: boolean | null; critical: boolean }
export interface ActionSaveOut extends WorkflowSaveRollEntry { effectivePassed: boolean }
export interface ActionCheckOut { actorId: string; actorName: string; formula: string; total: number; dc: number | null; passed: boolean | null; dice: CheckDieSummary[] }

export interface ActionTargetOut extends WorkflowTargetPreviewResult {
  multiplier: number
  acBefore: number
  acAfter: number
  conc: WorkflowConcRollResult | null
  concentrationEnded: boolean
  effectsApplied: Array<{ name: string; refreshed: boolean }>
}

/** 内核一次整机运行的回报（预览 / 确认同一个形状）。 */
export interface ActionReport {
  card: ActionCardInfo | null
  blocked: string[]
  attacks: ActionAttackOut[]
  damages: Record<string, WorkflowDamageRollResult>
  saves: ActionSaveOut[]
  checks: ActionCheckOut[]
  formula: WorkflowDamageRollResult | null
  targets: ActionTargetOut[]
  enchanted: string | null
  formApplied: string[]
  casterSummary: string[]
  casterName: string
  itemName: string
  activityName: string
  /** 正式提交在施法者身上新建立的专注效果 ID（预览阶段不用于模板永久绑定）。 */
  concentrationEffectId?: string | null
}

