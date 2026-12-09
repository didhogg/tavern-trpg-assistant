import type { CheckAdvMode, CheckKind } from '../../rules/kernel/checks'

export interface CheckKindSpec {
  kind: CheckKind
  label: string
  shortLabel: string
  needsKey: 'ability' | 'skill' | 'tool' | null
  canQuickRoll: boolean
  canAlterActor: boolean
  supportsDc: boolean
  supportsBonus: boolean
  supportsAbilityOverride: boolean
}

export const CHECK_SPECS: Record<CheckKind, CheckKindSpec> = {
  ability: {
    kind: 'ability', label: '属性检定', shortLabel: '检定', needsKey: 'ability',
    canQuickRoll: true, canAlterActor: false, supportsDc: true, supportsBonus: true, supportsAbilityOverride: false,
  },
  save: {
    kind: 'save', label: '属性豁免', shortLabel: '豁免', needsKey: 'ability',
    canQuickRoll: true, canAlterActor: false, supportsDc: true, supportsBonus: true, supportsAbilityOverride: false,
  },
  skill: {
    kind: 'skill', label: '技能检定', shortLabel: '检定', needsKey: 'skill',
    canQuickRoll: true, canAlterActor: false, supportsDc: true, supportsBonus: true, supportsAbilityOverride: true,
  },
  tool: {
    kind: 'tool', label: '工具检定', shortLabel: '检定', needsKey: 'tool',
    canQuickRoll: true, canAlterActor: false, supportsDc: true, supportsBonus: true, supportsAbilityOverride: true,
  },
  initiative: {
    kind: 'initiative', label: '先攻', shortLabel: '先攻', needsKey: null,
    canQuickRoll: true, canAlterActor: false, supportsDc: false, supportsBonus: true, supportsAbilityOverride: false,
  },
  concentration: {
    kind: 'concentration', label: '专注检定', shortLabel: '专注检定', needsKey: null,
    canQuickRoll: false, canAlterActor: true, supportsDc: true, supportsBonus: true, supportsAbilityOverride: false,
  },
  death: {
    kind: 'death', label: '死亡豁免', shortLabel: '死亡豁免', needsKey: null,
    canQuickRoll: false, canAlterActor: true, supportsDc: false, supportsBonus: true, supportsAbilityOverride: false,
  },
}

export const CHECK_KIND_OPTIONS: Array<{ value: CheckKind; label: string }> = [
  { value: 'ability', label: CHECK_SPECS.ability.label },
  { value: 'save', label: CHECK_SPECS.save.label },
  { value: 'skill', label: CHECK_SPECS.skill.label },
  { value: 'tool', label: CHECK_SPECS.tool.label },
  { value: 'initiative', label: CHECK_SPECS.initiative.label },
  { value: 'concentration', label: CHECK_SPECS.concentration.label },
  { value: 'death', label: CHECK_SPECS.death.label },
]

export const GROUP_CHECK_KINDS: CheckKind[] = ['ability', 'save', 'skill', 'tool', 'initiative']
export const CONTEST_CHECK_KINDS: CheckKind[] = ['ability', 'skill', 'tool', 'save']

export const GROUP_KIND_OPTIONS = CHECK_KIND_OPTIONS.filter((o) => GROUP_CHECK_KINDS.includes(o.value))
export const CONTEST_KIND_OPTIONS = CHECK_KIND_OPTIONS.filter((o) => CONTEST_CHECK_KINDS.includes(o.value))

export const STANDARD_DCS = [
  { value: 5, label: '5 极易' },
  { value: 10, label: '10 简单' },
  { value: 15, label: '15 中等' },
  { value: 20, label: '20 困难' },
  { value: 25, label: '25 极难' },
  { value: 30, label: '30' },
] as const

export const CHECK_MODE_OPTIONS: Array<{ value: CheckAdvMode; label: string }> = [
  { value: 'adv', label: '优势' },
  { value: 'rule', label: '按角色规则' },
  { value: 'dis', label: '劣势' },
]

export const signedNum = (n: number): string => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`)

export function modeHint(ruleMode: number): string {
  if (ruleMode > 0) return '角色规则当前自带：优势'
  if (ruleMode < 0) return '角色规则当前自带：劣势'
  return ''
}
