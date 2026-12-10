import type { CheckDieSummary } from './checks'

export interface ActivityAttackResult {
  itemId: string
  activityId: string
  formula: string
  total: number
  target: number | null
  success: boolean | null
  natural: 20 | 1 | null
  mode: 'normal' | 'adv' | 'dis'
  isCritical: boolean
  isFumble: boolean
  dice: CheckDieSummary[]
  hasDamage: boolean
  damageActivityId: string | null
}

export interface ActivityDamagePart {
  formula: string
  total: number
  type: string
  typeLabel: string | null
  dice: CheckDieSummary[]
}

export interface ActivityDamageResult {
  itemId: string
  activityId: string
  isCritical: boolean
  isHealing: boolean
  total: number
  formula: string
  parts: ActivityDamagePart[]
}
