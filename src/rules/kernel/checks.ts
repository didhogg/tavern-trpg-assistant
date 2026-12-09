import type { Displayed, FrameText } from './shown'

export type CheckKind = 'ability' | 'save' | 'skill' | 'tool' | 'initiative' | 'concentration' | 'death'
export type CheckAdvMode = 'rule' | 'adv' | 'dis'

export interface CheckRequest {
  kind: CheckKind
  key?: string
  mode?: CheckAdvMode
  bonus?: string
  target?: number | null
  damage?: number | null
  dcFrom?: 'default' | 'damage' | 'manual'
  ability?: string | null
}

export interface AbilityOptionRaw {
  key: string
  label: FrameText
  mod: number
  save: number
  dc: number
  checkMode: number
  saveMode: number
}

export interface SpellDcOptionRaw {
  id: string
  label: FrameText
  ability: string
  dc: number
}

export interface SkillOptionRaw {
  key: string
  label: FrameText
  ability: string
  total: number
  passive: number
  proficient: number
  mode: number
}

export interface ToolOptionRaw {
  key: string
  label: FrameText
  ability: string
  total: number
  proficient: number
  mode: number
}

export interface CheckOptionsRaw {
  id: string
  name: string
  isNPC: boolean
  abilities: AbilityOptionRaw[]
  skills: SkillOptionRaw[]
  tools: ToolOptionRaw[]
  spellDcs: SpellDcOptionRaw[]
  init: { total: number; ability: string; fixed: number | null; mode: number } | null
  concentration: {
    save: number
    ability: string
    mode: number
    effects: Array<{ id: string; name: FrameText }>
  } | null
  death: {
    available: boolean
    reason: FrameText | null
    success: number
    failure: number
    hp: number
    mode: number
  } | null
}

export type ShownCheckOptions = Displayed<CheckOptionsRaw>

export interface DeathSnapshot {
  success: number
  failure: number
  hp: number
  statuses: string[]
}

export interface CheckDieSummary {
  faces: number
  results: Array<{ result: number; active: boolean }>
}

export interface CheckRollResult {
  kind: CheckKind
  key: string | null
  ability: string | null
  formula: string
  total: number
  target: number | null
  success: boolean | null
  natural: 20 | 1 | null
  mode: 'normal' | 'adv' | 'dis'
  isCritical: boolean
  isFumble: boolean
  fixed: boolean
  dice: CheckDieSummary[]
  death?: { before: DeathSnapshot; after: DeathSnapshot }
  concentration?: {
    dc: number
    dcFrom: 'default' | 'damage' | 'manual'
    damage: number | null
    beforeIds: string[]
    afterIds: string[]
  }
}
