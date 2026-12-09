import type { Displayed, FrameText } from './shown'

export type ActionViewKind = 'category' | 'origin' | 'economy'
export type ActionInclusionMode = 'auto' | 'manual'
export type ActionSpellScope = 'combat' | 'cantrip' | 'all'
export type ActionCategoryKey = 'weapon' | 'spell' | 'feat' | 'gear' | 'other'
export type ActionSpellBucket = 'none' | 'cantrip' | 'combat' | 'castable' | 'unprepared'
export type ActionOriginKind = 'gear' | 'class' | 'race' | 'background' | 'item' | 'other'

export interface ActionSaveTarget {
  activityId: string
  ability: string
  dc: number
}

export interface ActionItemMetaRaw {
  itemType: string
  category: ActionCategoryKey
  consumableSub: string
  isCombatConsumable: boolean
  equipped: boolean
  isNpcActor: boolean
  inContainer: boolean
  activationType: string
  activationLabel: FrameText
  isPassive: boolean
  spellBucket: ActionSpellBucket
  spellLevel: number | null
  spellMethod: string
  originKind: ActionOriginKind
  originKey: string
  originLabel: FrameText
  override: boolean | null
  primaryAttackId: string | null
  primaryDamageId: string | null
  primarySave: ActionSaveTarget | null
  isHealing: boolean
}

export type ShownActionItemMeta = Displayed<ActionItemMetaRaw>
