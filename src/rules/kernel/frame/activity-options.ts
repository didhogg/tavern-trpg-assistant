// P6-R 物品动作的字段选项表（E4）：官方动作模型里这些字段本身没带选项，官方动作设置窗口在各自的 *-sheet.mjs / activity-sheet.mjs 里另给
// （module/applications/activity/*.mjs 的 _prepare*Context）。这里照那几处登记：每行 = 一类字段的路径 + 取官方配置表 / 语言键的函数，不手写名字。
// 登记表并进 commands-fields.ts 的 FIELD_OPTIONS；加一类字段 = 加一行。
/* eslint-disable @typescript-eslint/no-explicit-any -- dnd5e 配置表没有类型声明。 */
import { activityRef } from './activities'

const g = globalThis as any
type Row = [string | number, unknown]
export interface OptionRule { path: RegExp; options: (path: string, doc?: any) => Row[] }

/** 官方配置表（{ 键: 名字串 } 或 { 键: { label } }）→ [键, 名字]。 */
const labelled = (table: any): Row[] => Object.entries<any>(table ?? {}).map(([v, x]) => [v, typeof x === 'string' ? x : x?.label ?? x?.name ?? v])
const abilities = (): Row[] => labelled(g.CONFIG.DND5E.abilities)
/** 动作里的字段路径：system.activities.<编号>.<tail>（tail 是正则片段）。 */
const at = (tail: string): RegExp => new RegExp(`^system\\.activities\\.[^.]+\\.${tail}$`)
/** 这条路径所在的那条动作（按编号取）。 */
const activityOf = (path: string, doc: any): any => doc?.system?.activities?.get?.(activityRef(path)?.id ?? '')

export const ACTIVITY_OPTIONS: OptionRule[] = [
  // activity-sheet._prepareActivationContext：activationTypes / durationUnits / rangeUnits
  { path: at('activation\\.type'), options: () => [...Object.entries<any>(g.CONFIG.DND5E.activityActivationTypes).map(([v, c]): Row => [v, c.label]), ['', 'DND5E.NoneActionLabel']] },
  { path: at('duration\\.units'), options: () => [['inst', 'DND5E.TimeInst'], ...labelled(g.CONFIG.DND5E.scalarTimePeriods), ...labelled(g.CONFIG.DND5E.permanentTimePeriods), ['spec', 'DND5E.Special']] },
  { path: at('range\\.units'), options: () => [...labelled(g.CONFIG.DND5E.rangeTypes), ...labelled(g.CONFIG.DND5E.movementUnits)] },
  { path: at('duration\\.expiry'), options: () => [['', 'DND5E.None'], ...((g.CONFIG.ActiveEffect?.documentClass?.expiryOptions ?? []) as Array<{ value: string; label: unknown }>).map((o): Row => [o.value, o.label])] },
  // field-targets.hbs：individualTargetTypes / areaTargetOptions / 区域单位
  { path: at('target\\.affects\\.type'), options: () => [['', 'DND5E.None'], ...labelled(g.CONFIG.DND5E.individualTargetTypes)] },
  { path: at('target\\.template\\.type'), options: () => [['', 'DND5E.None'], ...labelled(g.CONFIG.DND5E.areaTargetTypes)] },
  { path: at('target\\.template\\.units'), options: () => labelled(g.CONFIG.DND5E.movementUnits) },
  // attack-sheet：abilityOptions / attackTypeOptions / attackClassificationOptions
  { path: at('attack\\.ability'), options: () => [['', 'DND5E.Default'], ['none', 'DND5E.None'], ['spellcasting', 'DND5E.Spellcasting'], ...abilities()] },
  { path: at('attack\\.abilities'), options: () => abilities() },
  { path: at('attack\\.type\\.value'), options: () => [['', 'DND5E.Default'], ...labelled(g.CONFIG.DND5E.attackTypes)] },
  { path: at('attack\\.type\\.classification'), options: () => [['', 'DND5E.Default'], ...labelled(g.CONFIG.DND5E.attackClassifications)] },
  // save-sheet / check-sheet：abilityOptions / calculationOptions / onSaveOptions / associatedOptions
  { path: at('save\\.ability'), options: () => abilities() },
  { path: at('(save|check)\\.dc\\.calculation'), options: () => [['', 'DND5E.SAVE.FIELDS.save.dc.CustomFormula'], ['spellcasting', 'DND5E.SpellAbility'], ...abilities()] },
  { path: at('check\\.ability'), options: () => [['', 'DND5E.Default'], ['spellcasting', 'DND5E.SpellAbility'], ...abilities()] },
  { path: at('check\\.associated'), options: () => [...labelled(g.CONFIG.DND5E.skills), ...Object.keys(g.CONFIG.DND5E.tools ?? {}).map((k): Row => [k, g.dnd5e?.documents?.Trait?.keyLabel?.(k, { trait: 'tool' }) ?? k])] },
  { path: at('damage\\.onSave'), options: () => [['none', 'DND5E.SAVE.FIELDS.damage.onSave.None'], ['half', 'DND5E.SAVE.FIELDS.damage.onSave.Half'], ['full', 'DND5E.SAVE.FIELDS.damage.onSave.Full']] },
  // cast-sheet：abilityOptions / propertyOptions
  { path: at('spell\\.ability'), options: () => [['', 'DND5E.Default'], ...abilities()] },
  { path: at('spell\\.properties'), options: () => [...(g.CONFIG.DND5E.validProperties?.spell ?? [])].map((k: string): Row => [k, g.CONFIG.DND5E.itemProperties?.[k]?.label ?? k]) },
  // heal-sheet / activity-sheet._prepareEffectContext：伤害 / 治疗那一栏（damage.parts 一行一条，治疗是单个 healing）的类型与递增方式
  { path: at('damage\\.parts\\.types'), options: () => [...labelled(g.CONFIG.DND5E.damageTypes), ['maximum', 'DND5E.HEAL.Type.Maximum']] },
  { path: at('healing\\.types'), options: () => labelled(g.CONFIG.DND5E.healingTypes) },
  { path: at('(damage\\.parts|healing)\\.scaling\\.mode'), options: () => [['', 'DND5E.DAMAGE.Scaling.None'], ...Object.entries<any>(g.CONFIG.DND5E.damageScalingModes).map(([v, c]): Row => [v, c.label])] },
  // activity-sheet._prepareActivationContext：消耗（类型取这条动作自己能用的）与使用次数恢复
  { path: at('consumption\\.targets\\.type'), options: (p, doc) => { const ok = activityOf(p, doc)?.validConsumptionTypes; return labelled(g.CONFIG.DND5E.activityConsumptionTypes).filter(([k]) => !ok || ok.has(k)) } },
  { path: at('consumption\\.targets\\.scaling\\.mode'), options: () => [['', 'DND5E.CONSUMPTION.Scaling.None'], ['amount', 'DND5E.CONSUMPTION.Scaling.Amount']] },
  { path: at('uses\\.recovery\\.period'), options: () => [...Object.entries<any>(g.CONFIG.DND5E.limitedUsePeriods).filter(([, c]) => !c.deprecated).map(([v, c]): Row => [v, c.label]), ['recharge', 'DND5E.USES.Recovery.Recharge.Label']] },
  { path: at('uses\\.recovery\\.type'), options: () => [['recoverAll', 'DND5E.USES.Recovery.Type.RecoverAll'], ['loseAll', 'DND5E.USES.Recovery.Type.LoseAll'], ['formula', 'DND5E.USES.Recovery.Type.Formula']] },
  // forward-sheet：转发给这件物品里的哪条动作
  { path: at('activity\\.id'), options: (p, doc) => [...(doc?.system?.activities ?? [])].filter((a: any) => a.type !== 'forward' && a.id !== activityRef(p)?.id).map((a: any): Row => [a.id, a.name || a.constructor?.metadata?.title || a.id]) },
]
