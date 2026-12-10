/** 一次休息的选择和预演。数据随抽屉退出丢弃，正式保存仍用人物存档。 */
export type RestKind = 'short' | 'long'
export type RestHealth = 'dice' | 'full' | 'fixed' | 'percent' | 'formula' | 'none'
export type RestPeriod = 'dawn' | 'dusk' | 'day'

export interface RestPlan {
  kind: RestKind
  health: RestHealth
  duration?: number
  amount?: number
  formula?: string
  diceLimit?: number
  goal?: number
  spend?: Record<string, number>
  order?: string[]
  periods: RestPeriod[]
  skip: string[]
  targets: Record<string, number>
  returns?: Record<string, number>
  prepared: Record<string, boolean>
  actions: Record<string, Record<string, number>>
}

export type RestRollGroup = 'health' | 'recovery'
export interface RestRoll { faces: number; value: number }
export type RestRolls = Record<string, RestRoll[]>
export interface RestRandom { points: RestRolls; fresh: boolean; group<T>(key: string, run: () => Promise<T>): Promise<T> }

export type RestRowKind = 'health' | 'status' | 'slots' | 'dice' | 'uses' | 'effect' | 'resource'
export interface RestRow {
  key: string
  kind: RestRowKind
  path: string
  itemId?: string
  activityId?: string
  effectId?: string
  period?: string
  label?: string
  before: number
  suggested: number
  after: number
  min?: number
  max?: number
  removed?: boolean
}

export interface RestPool { id: string; die: string; value: number; max: number }
export interface RestCaster {
  id: string
  max: number
  prepared: number
  spells: Array<{ id: string; level: number; prepared: boolean; always: boolean }>
}
export interface RestAction { id: string; itemId: string; activityId: string; manual: boolean; description: string; budget?: number; ceiling?: number }
export interface RestSlotInfo { key: string; label: string; level: number | null; pact: boolean; value: number; max: number }
export interface RestActorMeta {
  items: Record<string, string>
  activities: Record<string, string>
  effects: Record<string, string>
  slots: RestSlotInfo[]
}
export interface RestOptions {
  duration: number
  pools: RestPool[]
  periods: RestPeriod[]
  casters: RestCaster[]
  actions: RestAction[]
  meta?: RestActorMeta
}
export interface RestReadout {
  hp: { before: number; after: number; max: number }
  dice: Array<{ id: string; die: string; face: number; constitution: number; total: number; hp: number }>
  restored: number
  rows: RestRow[]
  rolls: RestRolls
  changed: boolean
}
