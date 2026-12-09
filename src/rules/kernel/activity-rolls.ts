import type { CheckAdvMode, CheckDieSummary } from './checks'

export interface ActivityAttackRequest {
  itemId: string
  activityId?: string | null
  mode?: CheckAdvMode
  bonus?: string
  target?: number | null
}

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

export interface ActivityDamageRequest {
  itemId: string
  activityId?: string | null
  critical?: boolean
  bonus?: string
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
