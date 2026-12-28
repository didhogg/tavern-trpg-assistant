// P6-R 人物单元重做（照 DiceCloud：每个数点开能看来源、能改底值）：编辑窗口的字段全按 dnd5e 官方字段定义生成，不手写表单。
//   fieldInfo(人物, { itemId?, path }) → 这一块的字段树：名字（官方字段名，过显示出口）、种类（数 / 开关 / 单选 / 多选 / 文字 / 公式 / 正文）、
//   选项（官方选项表，官方设置窗口另给的按登记表）、范围、当前底值（存的值）；官方算出来不存的字段只读、给算好的值（明细）；另给：改到这一块的效果（谁改的、怎么改、改多少）。
/* eslint-disable @typescript-eslint/no-explicit-any -- Foundry / dnd5e 字段定义与文档没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import { asData, fromAuthor, named, plugin } from '../shown'
import { baseItemIds, type AuthorId } from './author-classes'
import { keyText, systemText } from './system-text'
import { officialForm, recordCell, type FormCell, type OfficialForm } from './official-form'
import { nameText } from './registry-keys'
import { itemText } from './sheet-texts'
import { isFrameText, type FrameText } from '../shown'
import type { FieldEffect } from '../person-views'
import { activityField, activityRef, activityTypes, draftActivity } from './activities'
import { ACTIVITY_OPTIONS, recoveryPeriodOptions, recoveryTypeOptions } from './activity-options'

const g = globalThis as any

export type FieldKind = 'number' | 'boolean' | 'select' | 'multi' | 'tags' | 'text' | 'formula' | 'html' | 'records'
export interface FieldNode {
  path: string
  label: FrameText | null
  hint: FrameText | null
  kind?: FieldKind
  value?: unknown
  choices?: Array<{ value: string; label: FrameText }>
  min?: number
  max?: number
  step?: number
  integer?: boolean
  nullable?: boolean
  /** 官方算出来的值（不存，只读）：明细用。 */
  derived?: boolean
  /** 单选但存的是数（豁免熟练、优势模式……）：选完按数写回。 */
  numeric?: boolean
  /** 三态（不限 / 是 / 否）：官方存 null / true / false，界面按单选给，写回时换回去。 */
  tri?: boolean
  /** 多选里每个已选项现在的情况（引擎算出来的，只读）：live = 正在用；unfit = 现在的装备条件下用不上；lower = 条件符合但算得更低，没采用。例：AC 同时选了「已装备护甲」和「无甲」。 */
  chipStates?: Record<string, 'live' | 'unfit' | 'lower'>
  /** 「调整值」类公式字段：输入框做成「不填 + 上下步进」（仍可直接敲公式，步进只在空或整数时用）。 */
  stepper?: boolean
  /** records（一行一条的结构数组，例：自定义 AC 公式）：每条里的字段（path 只是条内的键）和新建一条的初始值。 */
  fields?: FieldNode[]
  blank?: unknown
  /** records：每条的字段按官方顺序摆（不按「文字、公式在前」重排）。 */
  keepOrder?: boolean
  /** 六类物品字段：官方编辑页画没画这一格（undefined = 官方页详情没拼出来，界面当作都显示）。 */
  onPage?: boolean
  children?: FieldNode[]
}

/** 官方字段名 / 说明：语言键或已翻好的字；都过显示出口。 */
export function fieldText(v: unknown): FrameText | null {
  if (typeof v !== 'string' || !v.trim()) return null
  const own = keyText(v)
  if (own) return own
  return nameText(v, null) ?? fromAuthor(v, null)
}

/**
 * 官方字段定义里没带选项、由 dnd5e 官方设置窗口另给选项的字段（登记，照 module/applications/actor/config/*.mjs 与 api/base-config-sheet.mjs）。
 * 选项都取官方配置表 / 语言键，不手写名字。
 */
/** 官方配置表（{ 键: 名字串 } 或 { 键: { label } }）→ [键, 名字]。 */
const labelled = (table: any): Array<[string, unknown]> => Object.entries<any>(table ?? {}).map(([v, x]) => [v, typeof x === 'string' ? x : x?.label ?? x?.name ?? v])
/** 基础物品选项（官方物品页 _getBaseItemOptions）：这类物品的官方基础物品键 → 作者编号（baseItemIds，和特质页同一份），名字走显示出口按作者编号取本战役语言。进窗口前先备好（fieldInfo）。 */
let baseIdsNow = new Map<string, AuthorId>()
function baseItemOptions(doc: any, cell?: FormCell): Array<[string, unknown]> {
  const C = g.CONFIG.DND5E
  const table = doc?.type === 'equipment' ? { ...C.armorIds, ...C.shieldIds } : C[`${doc?.type}Ids`]
  if (!table || typeof table !== 'object') return []
  let rows = Object.keys(table).filter((key) => baseIdsNow.has(key)).map((key): [string, unknown] => [key, named(key, baseIdsNow.get(key)!)])
  // 官方页 _getBaseItemOptions 按这件物品的细分类只列同类的：官方页拼出来的选项就是这一份清单，有就以它为准筛一遍（名字仍走作者编号取中文）
  if (cell?.options?.length) {
    const allow = new Set(cell.options.map(([value]) => value))
    rows = rows.filter(([key]) => allow.has(String(key)))
  }
  if (!rows.length) return []
  const own = String(doc?.system?._source?.type?.baseItem ?? doc?.system?.type?.baseItem ?? '')
  return [['', 'DND5E.None'], ...(own && !(own in table) ? [[own, own] as [string, unknown]] : []), ...rows]
}
const FIELD_OPTIONS: Array<{ path: RegExp; options: (path: string, doc?: any, cell?: FormCell) => Array<[string | number, unknown]> }> = [
  // base-config-sheet：advantageModeOptions
  { path: /\.roll\.mode$/, options: () => [[-1, 'DND5E.Disadvantage'], [0, 'DND5E.Normal'], [1, 'DND5E.Advantage']] },
  // ability-config：豁免只有不熟练 / 熟练两档
  { path: /^system\.abilities\.[^.]+\.proficient$/, options: () => [0, 1].map((n) => [n, g.CONFIG.DND5E.proficiencyLevels[n]]) },
  // skill-tool-config：proficiencyOptions / abilityOptions
  { path: /^system\.(skills|tools)\.[^.]+\.value$/, options: () => Object.entries(g.CONFIG.DND5E.proficiencyLevels).map(([v, l]) => [Number(v), l]) },
  { path: /^system\.(skills|tools)\.[^.]+\.ability$|^system\.attributes\.spellcasting$/, options: () => Object.entries(g.CONFIG.DND5E.abilities).map(([v, a]: [string, any]) => [v, a.label]) },
  // initiative-config / concentration-config：可选“默认”
  // 「默认」写明默认用的是哪个属性（官方 CONFIG.DND5E.defaultAbilities：先攻 / 专注各一个）
  { path: /^system\.attributes\.(init|concentration)\.ability$/, options: (path) => [['', defaultAbilityLabel(path)], ...Object.entries(g.CONFIG.DND5E.abilities).map(([v, a]: [string, any]) => [v, a.label] as [string, unknown])] },
  // armor-class-config：formulaOptions
  { path: /^system\.attributes\.ac\.calcs?$/, options: () => Object.entries(g.CONFIG.DND5E.armorClasses).map(([v, a]: [string, any]) => [v, a.label]) },
  // movement-senses / languages-config：单位
  { path: /^system\.attributes\.(movement|senses)\.units$/, options: () => Object.entries(g.CONFIG.DND5E.movementUnits).map(([v, a]: [string, any]) => [v, a.label]) },
  // 物品详情（物品卡）：官方物品页的选项来自各类物品的详情模板（details-<类型>.hbs），取官方配置表，按物品类型挑表
  { path: /^system\.type\.value$/, options: (_p, doc) => labelled(({ weapon: g.CONFIG.DND5E.weaponTypes, equipment: g.CONFIG.DND5E.equipmentTypes, consumable: g.CONFIG.DND5E.consumableTypes, tool: g.CONFIG.DND5E.toolTypes, loot: g.CONFIG.DND5E.lootTypes, feat: g.CONFIG.DND5E.featureTypes } as Record<string, unknown>)[doc?.type] ?? {}) },
  { path: /^system\.type\.subtype$/, options: (_p, doc) => labelled((({ consumable: g.CONFIG.DND5E.consumableTypes, loot: g.CONFIG.DND5E.lootTypes, feat: g.CONFIG.DND5E.featureTypes } as Record<string, any>)[doc?.type])?.[doc?.system?.type?.value]?.subtypes) },
  // 物品稀有度（存成数组 system.rarities）：官方设置窗口给 CONFIG.DND5E.itemRarity
  { path: /^system\.rarities$/, options: () => labelled(g.CONFIG.DND5E.itemRarity) },
  // 六类物品的属性（system.properties）：官方物品页只列这件物品合法的那一组（doc.system.validProperties）
  { path: /^system\.properties$/, options: (_p, doc) => ITEM_DRAFT_TYPES.has(doc?.type) ? [...(doc?.system?.validProperties ?? [])].map((key: any): [string, unknown] => [String(key), g.CONFIG.DND5E.itemProperties?.[key]?.label ?? String(key)]) : [] },
  // 物品自己的次数恢复（system.uses.recovery 一行一条）：周期 / 方式和动作里的同一份官方表
  { path: /^system\.uses\.recovery\.period$/, options: () => recoveryPeriodOptions() },
  { path: /^system\.uses\.recovery\.type$/, options: () => recoveryTypeOptions() },
  { path: /^system\.type\.baseItem$/, options: (_p, doc, cell) => baseItemOptions(doc, cell) },
  // 武器弹药类型：官方武器详情模板 details-weapon.hbs 用 CONFIG.consumableTypes.ammo.subtypes 当选项
  { path: /^system\.ammunition\.type$/, options: () => [['', 'DND5E.None'], ...labelled(g.CONFIG.DND5E.consumableTypes?.ammo?.subtypes)] },
  { path: /^system\.attunement$/, options: () => [['', 'DND5E.AttunementNone'], ...labelled(g.CONFIG.DND5E.attunementTypes)] },
  // 物品 / 法术详情的其余选项读官方整页（official-form.ts）；下面几行是官方页面在部分物品上不画、或要按作者编号给中文名的格子
  { path: /^system\.prepared$/, options: (_p, doc) => (doc?.type === 'spell' ? Object.values<any>(g.CONFIG.DND5E.spellPreparationStates).map((s) => [Number(s.value), s.label]) : []) },
  // 来源职业：这个人物的职业 / 子职业（官方存成「class:职业标识」），名字走显示出口取本战役语言
  { path: /^system\.sourceItem$/, options: (_p, doc) => {
    if (doc?.type !== 'spell' || !doc.actor) return []
    const own = String(doc.system?._source?.sourceItem ?? '')
    const rows = [...doc.actor.items].filter((i: any) => i.type === 'class' || i.type === 'subclass').map((i: any): [string, unknown] => [`${i.type}:${i.system.identifier}`, itemText(i, []).name])
    return [['', 'DND5E.None'], ...(own && !rows.some(([v]) => v === own) ? [[own, own] as [string, unknown]] : []), ...rows]
  } },
  { path: /^system\.(weight\.units|capacity\.weight\.units)$/, options: () => labelled(g.CONFIG.DND5E.weightUnits) },
  // 物品动作里的字段（system.activities.<编号>.…）：官方动作设置窗口另给的选项，见 activity-options.ts
  ...ACTIVITY_OPTIONS,
]
/**
 * 多选里每个已选项现在算不算数（官方 prepareArmorClass：公式要求 armored / shielded 的与现在装备对不上就不参与，参与的取算得最高的那条并把编号写进 ac.calc）。
 * 条件取官方登记表 CONFIG.DND5E.armorClasses 里每条公式自带的 armored / shielded，不手写哪条公式要什么。
 */
const CHIP_STATES: Record<string, (doc: any, selected: string[]) => NonNullable<FieldNode['chipStates']>> = {
  'system.attributes.ac.calcs': (doc, selected) => {
    const ac = doc.system?.attributes?.ac ?? {}
    return Object.fromEntries(selected.flatMap((id) => {
      const cfg = g.CONFIG.DND5E.armorClasses?.[id]
      if (!cfg) return []
      const fits = (typeof cfg.armored !== 'boolean' || cfg.armored === !!ac.equippedArmor) && (typeof cfg.shielded !== 'boolean' || cfg.shielded === !!ac.equippedShield)
      return [[id, id === ac.calc ? 'live' : fits ? 'lower' : 'unfit']]
    }))
  },
}
/**
 * 「调整值」类公式字段（驾驶员 12-06）：输入框用「不填 + 步进」的样子；有 label 的换成「…调整值」的叫法（官方汉化叫「…加值」）。
 * 登记：加一类 = 加一行，名字不在别处写。公式照样能敲（官方这些字段本来就是公式）。
 */
const ROLL_KIND: Record<string, string> = { msak: '近战法术攻击', mwak: '近战武器攻击', rsak: '远程法术攻击', rwak: '远程武器攻击' }
const ABILITY_ROLL: Record<string, string> = { check: '属性检定', save: '属性豁免', skill: '技能检定', tool: '工具检定' }
const ADJUST_FIELDS: Array<{ path: RegExp; label?: string | ((m: RegExpMatchArray) => string) }> = [
  { path: /^system\.skills\.[^.]+\.roll\.bonus$/, label: '技能检定调整值' },
  { path: /^system\.skills\.[^.]+\.bonuses\.passive$/, label: '被动调整值' },
  { path: /^system\.skills\.[^.]+\.value$/, label: '技能熟练等级' },
  // 全局加值（官方特殊特质页里的「全局加值」栏：bonuses.spell.dc + rolls 下所有 bonus）：官方汉化叫「…加值」，统一叫「…调整值」
  { path: /^system\.rolls\.ability\.(check|save|skill|tool)\.bonus$/, label: (m) => `全局${ABILITY_ROLL[m[1]!]}调整值` },
  { path: /^system\.rolls\.attack\.bonus$/, label: '全局攻击调整值' },
  { path: /^system\.rolls\.attack\.(msak|mwak|rsak|rwak)\.bonus$/, label: (m) => `${ROLL_KIND[m[1]!]}调整值` },
  { path: /^system\.rolls\.damage\.(msak|mwak|rsak|rwak)\.bonus$/, label: (m) => `${ROLL_KIND[m[1]!]}伤害调整值` },
  { path: /^system\.bonuses\.spell\.dc$/, label: '全局法术DC调整值' },
  // 属性窗口（驾驶员 12-06）：检定 / 豁免 / 攻击各自的调整值，熟练等级那一项管的是豁免
  { path: /^system\.abilities\.[^.]+\.check\.roll\.bonus$/, label: '检定调整值' },
  { path: /^system\.abilities\.[^.]+\.save\.roll\.bonus$/, label: '豁免调整值' },
  { path: /^system\.abilities\.[^.]+\.attack\.roll\.bonus$/, label: '攻击调整值' },
  { path: /^system\.abilities\.[^.]+\.proficient$/, label: '豁免熟练等级' },
]
/**
 * 官方没在字段定义里写名字、只在页面模板里写的名字（dnd5e `templates/shared/fields/field-damage.hbs` 伤害栏）：字段没有名字时，按路径补上模板用的官方语言键。
 * 只补缺名字的，已有名字的不动。
 */
/** 伤害栏所在：物品自己的基础 / 两用伤害，和动作里「一行一条」的伤害（damage.parts）——同一份官方 DamageData，缺名字的地方也一样。 */
const DMG = String.raw`^system\.(?:damage\.(?:base|versatile)|activities\.[^.]+\.damage\.parts)`
const PARTIAL_LABELS: Array<{ path: RegExp; key: string }> = [
  // 法术的准备状态（官方字段本身没带名字，Tidy5e / 官方法术详情用 DND5E.Preparation）
  { path: /^system\.prepared$/, key: 'DND5E.Preparation' },
  // 物品自己的次数（特性卡「次数」栏）：官方 USES 字段名
  { path: /^system\.uses\.max$/, key: 'DND5E.USES.FIELDS.uses.max.label' },
  { path: /^system\.uses\.spent$/, key: 'DND5E.USES.FIELDS.uses.spent.label' },
  { path: /^system\.uses\.recovery$/, key: 'DND5E.USES.FIELDS.uses.recovery.label' },
  { path: /^system\.(?:activities\.[^.]+\.)?uses\.recovery\.period$/, key: 'DND5E.USES.FIELDS.uses.recovery.FIELDS.period.label' },
  { path: /^system\.(?:activities\.[^.]+\.)?uses\.recovery\.type$/, key: 'DND5E.USES.FIELDS.uses.recovery.FIELDS.type.label' },
  { path: /^system\.(?:activities\.[^.]+\.)?uses\.recovery\.formula$/, key: 'DND5E.USES.FIELDS.uses.recovery.FIELDS.formula.label' },
  { path: new RegExp(`${DMG}\\.number$`), key: 'DND5E.Number' },
  { path: new RegExp(`${DMG}\\.denomination$`), key: 'DND5E.Die' },
  { path: new RegExp(`${DMG}\\.bonus$`), key: 'DND5E.Bonus' },
  { path: new RegExp(`${DMG}\\.modifiers$`), key: 'DND5E.RollModifiers' },
  { path: new RegExp(`${DMG}\\.types$`), key: 'DND5E.Type' },
  { path: new RegExp(`${DMG}\\.custom\\.enabled$`), key: 'DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.custom.enabled.label' },
  { path: new RegExp(`${DMG}\\.custom\\.formula$`), key: 'DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.custom.formula.label' },
  { path: new RegExp(`${DMG}\\.scaling\\.mode$`), key: 'DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.scaling.mode.label' },
  { path: new RegExp(`${DMG}\\.scaling\\.number$`), key: 'DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.scaling.number.label' },
  { path: new RegExp(`${DMG}\\.scaling\\.formula$`), key: 'DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.scaling.formula.label' },
]
const partialLabel = (path: string): FrameText | null => { const hit = PARTIAL_LABELS.find((x) => x.path.test(path)); return hit ? keyText(hit.key) : null }
/** 结构数组字段（官方 ArrayField 里套 SchemaField）：只登记过的路径才摆成「一行一条」，别处原样不动。 */
const RECORD_PATHS = [/^system\.attributes\.ac\.formulas$/, /^system\.uses\.recovery$/]
/** 六类物品（武器 / 装备 / 消耗品 / 工具 / 容器 / 战利品）：只有它们写 onPage、按各自合法属性给选项。 */
const ITEM_DRAFT_TYPES = new Set(['weapon', 'equipment', 'consumable', 'tool', 'container', 'loot'])
/** 六类物品的官方页格子表：详情部分拼出来了（有 system.identifier）才写 onPage。 */
function pageHas(path: string, doc: any): boolean | undefined {
  if (!ITEM_DRAFT_TYPES.has(doc?.type) || !path.startsWith('system.') || activityRef(path)) return undefined
  if (!formNow.has('system.identifier')) return undefined
  for (const key of formNow.keys()) if (key === path || key.startsWith(`${path}.`)) return true
  return false
}
/** 三态字段的选项：不限 / 必须 / 不能，名字取官方语言键（<字段所在的语言前缀>.<键>.required / .excluded）。 */
function triChoices(path: string, key: string): Array<{ value: string; label: FrameText }> {
  const prefix = `DND5E.ARMORCLASS.FIELDS.${path.replace(/^system\./, '')}.element.${key}`
  return [{ value: 'any', label: plugin('不限') }, { value: 'true', label: keyText(`${prefix}.required`) ?? asData('true') }, { value: 'false', label: keyText(`${prefix}.excluded`) ?? asData('false') }]
}
/** 「默认（敏捷）」：默认选项的名字带上官方默认用的属性（先攻 = initiative，专注 = concentration）。 */
function defaultAbilityLabel(path: string): unknown {
  const kind = path.includes('.concentration.') ? 'concentration' : 'initiative'
  const key = g.CONFIG.DND5E.defaultAbilities?.[kind]
  const name = fieldText(g.CONFIG.DND5E.abilities?.[key]?.label)
  return name ? plugin('默认（{0}）', name) : 'DND5E.Default'
}
/** 这次编辑窗对应的官方整页格子表（official-form.ts，fieldInfo 进窗口前拼好）。 */
let formNow: OfficialForm = new Map()
/** 官方页面上这一格的选项 → 节点选项；名字是官方页面上的字，按已加载语言字典反查语言键（systemText）。 */
const officialChoices = (cell: FormCell | undefined): Array<{ value: string; label: FrameText }> | undefined =>
  cell?.options?.length ? cell.options.map(([value, label]) => ({ value, label: label ? systemText(label) : asData(value) })) : undefined
const officialLabel = (cell: FormCell | undefined): FrameText | null => (cell?.label ? systemText(cell.label) : null)
const registered = (path: string, doc?: any, cell?: FormCell): Array<{ value: string; label: FrameText }> | undefined => {
  const hit = FIELD_OPTIONS.find((r) => r.path.test(path))
  const opts = hit?.options(path, doc, cell)
  if (!opts?.length) return undefined
  return opts.map(([value, label]) => ({ value: String(value), label: (typeof label === 'string' ? fieldText(label) : isFrameText(label) ? label : null) ?? asData(String(value)) }))
}

/** 官方选项表 → [值, 名字]；函数、数组、对象（名字串或 { label }）都认。 */
function choicesOf(field: any): Array<{ value: string; label: FrameText }> | undefined {
  let raw = field?.choices
  if (typeof raw === 'function') raw = raw()
  if (!raw) return undefined
  const rows: Array<[string, unknown]> = Array.isArray(raw) ? raw.map((x) => [String(x), x]) : Object.entries(raw)
  return rows.map(([value, v]) => {
    const name = typeof v === 'string' ? v : (v as any)?.label ?? (v as any)?.name ?? value
    return { value, label: fieldText(name) ?? asData(value) }
  })
}

function kindOf(field: any): FieldKind | null {
  const F = g.foundry.data.fields
  const D = g.dnd5e?.dataModels?.fields ?? {}
  if (field instanceof F.BooleanField) return 'boolean'
  if (field instanceof F.NumberField) return 'number'
  if (field instanceof F.HTMLField) return 'html'
  if (field instanceof F.SetField || field instanceof F.ArrayField) {
    const el = field.element
    if (!(el instanceof F.StringField)) return null
    return choicesOf(el) ? 'multi' : 'tags'
  }
  if (D.FormulaField && field instanceof D.FormulaField) return 'formula'
  if (field instanceof F.StringField) return choicesOf(field) ? 'select' : 'text'
  return null
}

/**
 * 一行一条的数组里每条的字段：嵌套的分组展平成「a.b」这样的键（界面按键取值 / 写值），内部编号（_ 开头）不列；
 * 选项照登记表（路径 = 数组路径 + 键），三态布尔照 AC 公式那套。
 */
function recordFields(fields: Record<string, any>, prefix: string, path: string, doc: any): FieldNode[] {
  const F = g.foundry.data.fields
  return Object.entries(fields).flatMap(([k, f]): FieldNode[] => {
    if (k.startsWith('_')) return []
    const key = prefix ? `${prefix}.${k}` : k
    if (f instanceof F.SchemaField) return recordFields(f.fields, key, path, doc)
    const tri = f instanceof F.BooleanField && !!f.nullable
    const cell = recordCell(formNow, path, key)
    const extra = registered(`${path}.${key}`, doc) ?? officialChoices(cell)
    const kind = tri ? 'select' : extra && f instanceof F.SetField ? 'multi' : extra && (f instanceof F.StringField || f instanceof F.NumberField) ? 'select' : kindOf(f)
    if (!kind) return []
    return [{ path: key, label: fieldText(f.label) ?? partialLabel(`${path}.${key}`) ?? officialLabel(cell), hint: fieldText(f.hint), kind, ...(tri ? { tri: true, choices: triChoices(path, k) } : extra ? { choices: extra, ...(f instanceof F.NumberField ? { numeric: true } : {}) } : {}) }]
  })
}

/** 一个字段（含子字段）摆成节点；值取存的底值。depth 防无穷。 */
function node(field: any, path: string, source: any, depth: number, doc: any): FieldNode | null {
  const F = g.foundry.data.fields
  const cell = formNow.get(path)
  const base = { path, label: fieldText(field.label) ?? partialLabel(path) ?? officialLabel(cell), hint: fieldText(field.hint) }
  if (field instanceof F.SchemaField && !(field instanceof F.EmbeddedDataField && !field.fields)) {
    if (depth > 4) return null
    const children = Object.entries(field.fields ?? {}).map(([k, f]) => node(f, `${path}.${k}`, source?.[k], depth + 1, doc)).filter((x): x is FieldNode => !!x)
    return children.length ? { ...base, children } : null
  }
  // 映射字段（dnd5e MappingField：六属性、技能、工具……一个键一组，子字段定义相同）：按这个人实际有的键展开
  if (field.model instanceof F.DataField && field instanceof F.ObjectField && source && typeof source === 'object') {
    if (depth > 4) return null
    const children = Object.keys(source).map((k) => node(field.model, `${path}.${k}`, source[k], depth + 1, doc)).filter((x): x is FieldNode => !!x)
    return children.length ? { ...base, children } : null
  }
  // 一行一条的结构数组：登记过的路径（自定义 AC 公式）+ 动作里的所有这类数组（伤害、消耗、恢复……，官方动作窗口都是一行一条）
  if ((RECORD_PATHS.some((r) => r.test(path)) || activityRef(path)) && field instanceof F.ArrayField && field.element instanceof F.SchemaField) {
    // 动作里「一行指向一份别的文档」的数组（应用效应、召唤 / 变形的档案……每行带官方编号 _id）：新建一行没有可指的东西，这一版不在这里改
    if (activityRef(path) && '_id' in field.element.fields) return null
    const fields = recordFields(field.element.fields, '', path, doc)
    if (!fields.length) return null
    const onPage = pageHas(path, doc)
    return { ...base, kind: 'records', fields, ...(activityRef(path) || path === 'system.uses.recovery' ? { keepOrder: true } : {}), ...(onPage !== undefined ? { onPage } : {}), blank: field.element.getInitialValue?.() ?? {}, value: (Array.isArray(source) ? source : []).map((r: any) => JSON.parse(JSON.stringify(r))) }
  }
  const extra = registered(path, doc, cell) ?? officialChoices(cell)
  const kind = extra && field instanceof F.SetField ? 'multi' : extra && (field instanceof F.StringField || field instanceof F.NumberField) ? 'select' : kindOf(field)
  if (!kind) return null
  // 官方不存的字段（persisted: false）是算出来的：只读，值取算好的
  const derived = field.options?.persisted === false
  const value = derived ? getProp(doc, path) : source
  const onPage = pageHas(path, doc)
  const out: FieldNode = { ...base, kind, value: value instanceof Set ? [...value] : value ?? null, ...(derived ? { derived: true } : {}), ...(onPage !== undefined ? { onPage } : {}) }
  if (extra) { out.choices = extra; if (field instanceof F.NumberField) out.numeric = true }
  else if (kind === 'select') out.choices = choicesOf(field)
  if (kind === 'multi' && !extra) out.choices = choicesOf(field.element)
  if (kind === 'multi' && CHIP_STATES[path] && Array.isArray(out.value)) out.chipStates = CHIP_STATES[path](doc, out.value as string[])
  const adjust = ADJUST_FIELDS.find((r) => r.path.test(path))
  if (adjust) { if (kind === 'formula') out.stepper = true; if (adjust.label) out.label = plugin(typeof adjust.label === 'function' ? adjust.label(path.match(adjust.path)!) : adjust.label) }
  if (kind === 'number') Object.assign(out, { min: field.min, max: field.max, step: field.step, integer: !!field.integer, nullable: !!field.nullable })
  return out
}

/** 沿路径取值；Foundry 的集合（动作表 system.activities 等，Map）按键取。 */
const getProp = (o: any, path: string): any => path.split('.').reduce((v, k) => (v == null ? undefined : v instanceof Map ? v.get(k) : v[k]), o)
/** 一个路径往上找到第一个有官方名字的字段（效果改的是哪一项）。 */
function fieldLabel(doc: any, path: string): string | null {
  const parts = path.split('.')
  for (let n = parts.length; n > 0; n--) {
    const p = parts.slice(0, n).join('.')
    const label = (p.startsWith('system.') ? doc.system?.schema?.getField(p.slice(7)) : doc.schema?.getField(p))?.label
    if (typeof label === 'string' && label) return label
  }
  return null
}

/** 改到某一人物字段的全部效果（FieldEditor 和属性面板共用；按 key 精确 / 前缀匹配）。 */
export function fieldEffects(a: any, path: string): FieldEffect[] {
  const TYPES: Record<string, { label: string }> = g.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {}
  const typeOf = (c: any): string => typeof c.type === 'string' ? c.type : (Object.entries(g.CONST.ACTIVE_EFFECT_MODES ?? {}).find(([, v]) => v === c.mode)?.[0] ?? '').toLowerCase()
  const typeLabel = (t: string): FrameText | null => fieldText(String(TYPES[t]?.label ?? t))
  return [...(a.allApplicableEffects?.() ?? [])].flatMap((e: any) => [...(e.system?.changes ?? e.changes ?? [])]
    .map((c: any, changeIndex: number) => ({ c, changeIndex }))
    .filter(({ c }) => c.key === path || c.key.startsWith(`${path}.`) || path.startsWith(`${c.key}.`))
    .map(({ c, changeIndex }) => {
      const origin = e.parent && e.parent !== a ? itemText(e.parent, []).name : null
      const type = typeOf(c)
      return {
        effect: e.id, itemId: e.parent && e.parent !== a ? e.parent.id : null, name: fieldText(e.name), origin,
        active: !e.disabled && !e.isSuppressed, disabled: !!e.disabled, manual: !!e.flags?.['tavern-trpg']?.manual,
        key: c.key, keyLabel: fieldText(fieldLabel(a, c.key)), mode: type ? typeLabel(type) : null, modeCode: type, value: c.value, changeIndex,
      }
    }))
}

/** 物品 / 动作的编辑窗先备基础物品编号，再让官方编辑窗在内存里拼整页，按同一套整理字段树（fieldInfo 和草稿共用）。 */
async function itemTree(doc: any, path: string, field: any, activityId?: string | null): Promise<FieldNode | null> {
  if (/^(weapon|equipment|tool)$/.test(doc.type)) baseIdsNow = await baseItemIds().catch((e: unknown) => { console.warn('[trpg-assistant] 基础物品编号没读出来，基础物品先不给下拉', e); return new Map<string, AuthorId>() })
  formNow = await officialForm(doc, activityId)
  return node(field, path, getProp(doc._source, path), 0, doc)
}
/** 合并界面上还没保存的值：嵌套对象逐层合，数组整个替换。 */
const plainObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v) && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null)
function mergeDraft(base: unknown, patch: unknown): any {
  if (!plainObject(base) || !plainObject(patch)) return patch === undefined ? base : patch
  const out: Record<string, unknown> = { ...base }
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue
    out[k] = plainObject(out[k]) && plainObject(v) ? mergeDraft(out[k], v) : v
  }
  return out
}

export function createFieldCommands(operate: Operate, actor: ActorGetter) {
  return {
    activityDraftFields: (actorId: string, itemId: string, type: string) => operate([], async () => {
      const item = actor(actorId).items.get(itemId)
      if (!item) throw Error(`没有这件物品：${itemId}`)
      const { doc, path } = draftActivity(item, type)
      const tree = await itemTree(doc, path, activityField(doc, path), activityRef(path)?.id)
      return { tree, effects: [], attribution: null, derived: null, modes: [] }
    }),
    /** 只读字段表（第 2 批）：物品卡 / 自定义物品小窗的字段。itemId = 这件物品的副本，type = 空白物品副本；system 是界面上还没保存的值。绝不写到真实物品。 */
    itemDraftFields: (actorId: string, target: { itemId: string } | { type: string }, system: Record<string, unknown>) => operate([], async () => {
      const a = actor(actorId)
      let data: Record<string, unknown>
      if ('itemId' in target) {
        const item = a.items.get(target.itemId)
        if (!item) throw Error(`没有这件物品：${target.itemId}`)
        data = item.toObject()
      } else {
        const id = g.foundry?.utils?.randomID?.() ?? String(crypto.randomUUID()).replace(/-/g, '').slice(0, 16)
        data = new g.CONFIG.Item.documentClass({ _id: id, name: '草稿', type: target.type }, { parent: a }).toObject()
      }
      data.system = mergeDraft(data.system ?? {}, system ?? {})
      const doc = new g.CONFIG.Item.documentClass(data, { parent: a })
      const tree = await itemTree(doc, 'system', doc.system?.schema)
      return { tree, effects: [], attribution: null, derived: null, modes: [] }
    }),
    /** 一块字段的编辑信息（见文件头）。path 以 system. / name / img 开头；itemId 给了就是这件物品上的字段。 */
    fieldInfo: (actorId: string, target: { itemId?: string; path: string }) => operate([], async () => {
      const a = actor(actorId)
      const doc = target.itemId ? a.items.get(target.itemId) : a
      if (!doc) throw Error(`没有这件物品：${target.itemId}`)
      const { path } = target
      // 落在某条动作里的路径，字段定义取这条动作自己的官方模型（activities.ts）；其余照旧
      const field = activityField(doc, path) ?? (path === 'system' ? doc.system?.schema : path.startsWith('system.') ? doc.system?.schema?.getField(path.slice(7)) : doc.schema?.getField(path))
      if (!field) throw Error(`官方没有这个字段：${path}`)
      // 物品 / 动作的编辑窗：先让官方编辑窗在内存里拼整页，格子名和选项按官方页面给（official-form.ts）；人物字段不用拼页
      const tree = target.itemId ? await itemTree(doc, path, field, activityRef(path)?.id) : (formNow = new Map(), node(field, path, getProp(doc._source, path), 0, doc))
      // 改到这一块的效果（人物身上生效的全部效果；物品上的字段不看效果）
      // Foundry 14：改动在 system.changes，写 type 字符串；改法清单与名字取官方 ActiveEffect.CHANGE_TYPES（核心 + 登记的，带语言键）
      const effects = target.itemId ? [] : fieldEffects(a, path)
      // 明细 = 官方不存、算出来的字段（AC 的护甲 / 盾牌 / 加值 / 掩护……，见 derived 节点）+ 上面的效果；
      // dnd5e 的 getAttributionData 会开官方窗口，小窗里当成等输入，不用
      // 效果的改法（官方常量 + 官方语言键），给“添加效果”选
      // 效果改法（给“添加条目 / 效果页”选）：官方 ActiveEffect.CHANGE_TYPES
      const TYPES: Record<string, { label: string }> = g.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {}
      const modes = Object.entries(TYPES).map(([value, t]) => ({ value, label: fieldText(String(t.label ?? value)) ?? asData(value) }))
      // 效果持续的单位（照 Foundry 14 自己的效果表 ActiveEffectConfig：CONST.ACTIVE_EFFECT_DURATION_UNITS，名字 = EFFECT.DURATION.UNITS.<单位>）
      const durationUnits = [...(g.CONST.ACTIVE_EFFECT_DURATION_UNITS ?? [])].map((value: string) => ({ value, label: fieldText(`EFFECT.DURATION.UNITS.${value}`) ?? asData(value) }))
      // 这件物品能新建的动作类型（官方「新建动作」小窗的清单）：物品的动作页签「添加动作」选类型用
      return { tree, effects, attribution: null, derived: null, modes, durationUnits, ...(target.itemId && doc.system?.activities ? { activityTypes: activityTypes(doc, fieldText) } : {}) }
    }),

    /**
     * 特殊特质页（照官方 _prepareSpecialTraitsContext，Tidy5e 同）：三栏，分组 group 标明哪栏——
     *   flags   = CONFIG.DND5E.characterFlags 逐项，按 section 分组（已弃用的项只有用着才列）；每项 名字 · 说明 · 类型 · 可选项 · 默认值提示（官方 placeholder）· 现值（存的值）· 带来这项的效果（种族 / 专长 / 职业等）。
     *   bonuses = 全局加值：官方 addBonus 的走法（bonuses 下全部字段 + rolls 下所有叫 bonus 的字段），名字过登记表统一叫「…调整值」。
     * active = 现在生效的项（含效果带来的，Tidy5e _getSpecialTraits 的做法）：给特质卡的「特殊特质」摘要行。文字过唯一出口。
     */
    specialTraits: (actorId: string) => operate([], async () => {
      const a = actor(actorId)
      formNow = new Map()
      const data = a._source?.flags?.dnd5e ?? {}
      const live = a.flags?.dnd5e ?? {}
      const sections = new Map<string, { group: 'flags' | 'bonuses'; label: FrameText | null; fields: any[] }>()
      const active: any[] = []
      for (const [key, cfg] of Object.entries<any>(g.CONFIG.DND5E.characterFlags ?? {})) {
        const value = g.foundry.utils.getProperty(data, key)
        const effective = g.foundry.utils.getProperty(live, key)
        if (cfg.deprecated && !value && !effective) continue
        const type = cfg.type === Boolean ? 'boolean' : cfg.type === Number ? 'number' : 'string'
        const choices = cfg.choices ? Object.entries<any>(cfg.choices).map(([v, l]) => ({ value: v, label: fieldText(String(typeof l === 'string' ? l : l?.label ?? v)) })) : null
        const section = String(cfg.section ?? '')
        if (!sections.has(section)) sections.set(section, { group: 'flags', label: fieldText(section), fields: [] })
        const granted = fieldEffects(a, `flags.dnd5e.${key}`).filter((e) => e.active).map((e) => ({ name: e.name, origin: e.origin }))
        const name = fieldText(String(cfg.name ?? key))
        sections.get(section)!.fields.push({ key, path: `flags.dnd5e.${key}`, name, hint: fieldText(String(cfg.hint ?? '')), type, choices, value: value ?? null, placeholder: cfg.placeholder ?? null, granted })
        if (effective !== undefined && effective !== null && effective !== '' && effective !== false) active.push({ key, name, value: type === 'boolean' ? null : effective, by: granted })
      }
      // 全局加值：官方 addBonus（bonuses 全部；rolls 只收叫 bonus 的）
      const F = g.foundry.data.fields
      const globals: any[] = []
      const addBonus = (field: any, path: string, checkName: boolean): void => {
        if (field instanceof F.SchemaField) { Object.entries<any>(field.fields).forEach(([k, f]) => addBonus(f, `${path}.${k}`, checkName)); return }
        if (checkName && !path.endsWith('.bonus')) return
        const n = node(field, path, getProp(a._source, path), 0, a)
        if (n?.kind) globals.push({ key: path, path, name: n.label, hint: n.hint, type: n.kind === 'formula' ? 'formula' : n.kind === 'number' ? 'number' : 'string', choices: null, value: n.value ?? null, placeholder: null, granted: fieldEffects(a, path).filter((e) => e.active).map((e) => ({ name: e.name, origin: e.origin })), stepper: !!n.stepper })
      }
      const schema = a.system?.schema?.fields ?? {}
      if (schema.bonuses) addBonus(schema.bonuses, 'system.bonuses', false)
      if (schema.rolls) addBonus(schema.rolls, 'system.rolls', true)
      const out = [...sections.values()]
      if (globals.length) out.push({ group: 'bonuses', label: plugin('全局调整值'), fields: globals })
      return { sections: out, active }
    }),

  }
}
