// 人物页向小窗取数的结果形状（编辑窗口字段、效果条目、特质选项、特殊特质）：只放类型，逻辑在 people.ts。
import type { Displayed, FrameText } from './shown'
import type { FieldNode } from './frame/commands-fields'
import type { OffRow } from './frame/off'
import type { KernelRefFlags } from '../../core/saves/split'

export interface ChallengePreview { xp: number | null; proficiency: number | null }

/**
 * 特殊特质页（官方 characterFlags + 全局加值）：sections 按 group 分栏（flags = 特性 / 种族特质……，bonuses = 全局调整值）；
 * 每项的 granted = 现在生效的、带来这一项的效果（种族 / 专长 / 职业等，名字 + 来自哪件东西）；active = 现在生效的项（摘要行用）。
 */
export interface SpecialTraitField {
  key: string; path: string; name: string; hint: string
  type: 'boolean' | 'number' | 'string' | 'formula'
  choices: Array<{ value: string; label: string }> | null
  value: unknown
  /** 官方给的默认值提示（重击阈值 20、近战重击伤害骰 0）。 */
  placeholder: number | string | null
  granted: Array<{ name: string | null; origin: string | null }>
  /** 公式字段做成「不填 + 步进」。 */
  stepper?: boolean
}
export interface SpecialTraits {
  sections: Array<{ group: 'flags' | 'bonuses'; label: string; fields: SpecialTraitField[] }>
  active: Array<{ key: string; name: string; value: unknown; by: Array<{ name: string | null; origin: string | null }> }>
}
/** 特质勾选页的一项：官方选项 + 现在是否选中 / 被整类覆盖 / 自动来源 / 取下目标。 */
export interface TraitChoiceRow {
  key: string
  label: FrameText
  depth: number
  /** 上一层类别的选项键（官方选项树的父节点）；顶层没有。勾选页的整组三态靠它找层级，不按缩进猜。 */
  parent?: string
  selectable: boolean
  chosen: boolean
  covered: boolean
  takenDown: boolean
  automatic: boolean
  /** 物理伤害类型（钝击 / 穿刺 / 挥砍）；例外条件只对这些出现。 */
  physical?: boolean
  source?: FrameText
  author?: KernelRefFlags
  off?: OffRow
}
/** 特质勾选页的一张卡片（官方选项树的一层；flat = 伤害类型 / 状态这种没有类别的列表）。 */
export interface TraitChoiceGroup {
  key: string
  label: FrameText
  selectable: boolean
  chosen: boolean
  covered: boolean
  flat: boolean
  /** 整类这一行（有类别时给来源 / 取下目标；flat 组没有）。 */
  row?: TraitChoiceRow
  rows: TraitChoiceRow[]
}
/** 交流方式：值空 = 没有（官方 number 字段，0 不是删除）。 */
export interface TraitCommunication {
  key: string
  label: FrameText
  value: number | null
  units: string
  unitsOptions: Array<{ value: string; label: FrameText }>
}
/** 伤害修正的一项：公式原样保留，总值由官方 deterministic 数据算好。 */
export interface TraitAmount {
  key: string
  label: FrameText
  formula: string
  total: number | null
}
/** 特质勾选页的完整读数与写入状态（界面只改这个状态，路径由后端拼）。 */
export interface TraitState {
  chosen: string[]
  custom: string
  bypasses: string[]
  communication: Record<string, { value: number | null; units: string }>
  amounts: Record<string, string>
}
export interface TraitChoices {
  trait: string
  path: string
  label: FrameText
  groups: TraitChoiceGroup[]
  rows: TraitChoiceRow[]
  bypasses: Array<{ key: string; label: FrameText }>
  communication: TraitCommunication[]
  hint?: FrameText
  bypassHint?: FrameText
  state: TraitState & { amountsView: TraitAmount[]; automatic: string[] }
}
/** 编辑窗口信息（小窗原样，FrameText 过出口后成字）。 */
/** 改到某一块的效果（一条效果里的一项改动）：manual = 人物页“添加条目”加的手动效果。 */
export interface FieldEffect { effect: string; itemId: string | null; name: FrameText | null; origin: FrameText | null; active: boolean; disabled: boolean; manual: boolean; key: string; keyLabel: FrameText | null; mode: FrameText | null; modeCode: string; value: string; changeIndex?: number }
export interface FieldInfo { tree: FieldNode | null; effects: FieldEffect[]; attribution: string | null; derived: unknown; modes: Array<{ value: string; label: FrameText }>; durationUnits?: Array<{ value: string; label: FrameText }>; /** 这件物品能新建的动作类型（官方「新建动作」小窗的清单） */ activityTypes?: Array<{ value: string; label: FrameText | null; img: string | null }> }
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

/** 最大生命的一条效果加成（有名字、有来源，和字段抽屉的「条目」同一种写法）。 */
export interface HitPointEffect { name: FrameText; value: string; origin: FrameText | null }
/**
 * 最大生命的组成（官方生命配置窗的取数整理，frame/hp-breakdown.ts）：
 * 最大生命 = 各职业生命合计 +（体质调整值为正时单列）+ 每级加值 × 等级 + 全局加值 + 效果；怪物另有基础值 base。
 * 数字都是官方算好的，界面只显示；bonuses 是存的底值（公式文字）。
 */
export interface HitPointBreakdown {
  levels: number
  /** total = 官方窗口里显示的合计；adjusted = 引擎真正相加的（含体质调整值，每级至少 1）；recorded = 记了生命的级数，levels = 职业等级（recorded 少于 levels = 有几级没记生命，按 0 算）。 */
  classes: Array<{ id: string; name: FrameText; total: number; adjusted: number; recorded: number; levels: number }>
  ability: { name: FrameText; mod: number } | null
  bonuses: { level: string; overall: string }
  effects: { max: HitPointEffect[]; level: HitPointEffect[]; overall: HitPointEffect[] }
  base: number | null
  tempmax: number
  max: number
  effectiveMax: number
  /** 官方浴血线（百分比，50 = 剩一半以下）。它是状态线，不是最大生命的组成。 */
  bloodiedPct: number
  isNPC: boolean
  /** 玩家角色设了覆盖上限时是那个数（职业、体质、加值都不参与），没设为 null。 */
  overridden: number | null
  /** 引擎用的体质调整值（可为负）。 */
  mod: number
}
export type ShownHitPointBreakdown = Displayed<HitPointBreakdown>

/** 战斗卡三项的组成里的一行：label = 这一项叫什么，of = 属于哪项属性（可无），n = 对合计的贡献，value = 显示的写法（公式型加值是文字）。 */
export interface BreakdownRow { id: string; label: FrameText; of: FrameText | null; value: string; n: number }
/**
 * AC / 先攻 / 专注的组成（frame/shell-breakdown.ts）：rows 的 n 加起来 = total（引擎自己的合计）。
 * formula = AC 现在用的公式名；override = AC 被「覆盖值」顶掉（只有一行）；limit = 专注上限（同时专注几个）。
 */
export interface StatBreakdown { total: number; formula: FrameText | null; override: boolean; rows: BreakdownRow[]; limit?: number }
export type ShownStatBreakdown = Displayed<StatBreakdown>

/** 可按页读取，未传请求时保留完整人物读数。 */
export type SheetRequest = { kind: 'page' | 'parts'; parts: string[] } | { kind: 'levels' }

/** 兼职门槛的一项要求：属性键、最低值、人物现在的值。 */
export interface MulticlassNeed { key: string; min: number; have: number }
/**
 * 兼职门槛结果（frame/multiclass-gate.ts）：ok = 新职业和人物已有的每个职业的要求都满足；
 * lacks = 不满足的：who = 'new'（新职业自己的要求）或人物身上某个职业的编号（现职业的要求）；groups = 几组里满足任一组，每组里每项都要达标。
 */
export interface MulticlassGate { ok: boolean; lacks: Array<{ who: string; groups: MulticlassNeed[][] }> }
