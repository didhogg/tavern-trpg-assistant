// 人物页向小窗取数的结果形状（编辑窗口字段、效果条目、特质选项、特殊特质）：只放类型，逻辑在 people.ts。
import type { Displayed, FrameText } from './shown'
import type { FieldNode } from './frame/commands-fields'

export interface ChallengePreview { xp: number | null; proficiency: number | null }

/** 特殊特质页：官方 characterFlags 按分组。 */
export interface SpecialTraits { sections: Array<{ label: string; fields: Array<{ key: string; path: string; name: string; hint: string; type: 'boolean' | 'number' | 'string'; choices: Array<{ value: string; label: string }> | null; value: unknown }> }> }
/** 特质勾选页的选项（官方 Trait.choices 摊平，depth = 层级）。 */
export interface TraitChoices { trait: string; path: string; label: string; rows: Array<{ key: string; label: string; depth: number; selectable: boolean }>; bypasses: Array<{ key: string; label: string }>; communication: Array<{ key: string; label: string }> }
/** 编辑窗口信息（小窗原样，FrameText 过出口后成字）。 */
/** 改到某一块的效果（一条效果里的一项改动）：manual = 人物页“添加条目”加的手动效果。 */
export interface FieldEffect { effect: string; itemId: string | null; name: FrameText | null; origin: FrameText | null; active: boolean; disabled: boolean; manual: boolean; key: string; keyLabel: FrameText | null; mode: FrameText | null; modeCode: string; value: string; changeIndex?: number }
export interface FieldInfo { tree: FieldNode | null; effects: FieldEffect[]; attribution: string | null; derived: unknown; modes: Array<{ value: string; label: FrameText }>; durationUnits?: Array<{ value: string; label: FrameText }> }
export type ShownField = Displayed<FieldNode>
export type ShownFieldInfo = Displayed<FieldInfo>


/** 属性面板：固定列（始终存在，空列也返回空数组）。 */
export type AttributeColumnKey = 'race' | 'background' | 'class' | 'growth' | 'feat' | 'item' | 'other' | 'manual' | 'override'
/** 一条逐值取下目标（OffRow 去掉显示用 label）。 */
export interface AttributeOffTarget { ref: string; advancement?: string; level?: number; part?: string; effect?: string; change?: number }
/** 一条可单独取下的数值调整。 */
export interface AttributeAdjustment {
  id: string
  key: string
  column: AttributeColumnKey
  sourceName: FrameText | null
  effectName: FrameText | null
  sourceItemId: string | null
  sourceType: string | null
  effectId: string | null
  changeIndex: number | null
  value: string
  /** 已取下且原始值已不在 active 列表里时的显示文字。 */
  label: FrameText | null
  modeCode: string
  modeLabel: FrameText | null
  off: AttributeOffTarget | null
  takenDown: boolean
  manual: boolean
}
export interface AttributeRow {
  key: string
  label: FrameText | null
  original: number
  storedBase: number
  advancementTotal: number
  final: number
  mod: number
  save: number
  saveProf: number
  cap: number
  columns: Record<AttributeColumnKey, AttributeAdjustment[]>
}
export interface AttributePanel {
  abilities: AttributeRow[]
  columns: AttributeColumnKey[]
  warnings: Array<{ code: string; label: FrameText | null; key?: string }>
}
export type ShownAttributePanel = Displayed<AttributePanel>

/** 可按页读取，未传请求时保留完整人物读数。 */
export type SheetRequest = { kind: 'page' | 'parts'; parts: string[] } | { kind: 'levels' }
