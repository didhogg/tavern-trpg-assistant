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

/**
 * 官方动作编辑窗的大部分选项现在直接读官方在内存里拼好的整页（official-form.ts，驾驶员 2026-12-10 选 A），不再在这里登记。
 * 这里只剩：官方页面在某些动作上不画这一格（例：没有范围模板时不画模板单位），但我们的字段树仍会列出来的格子；
 * 以及真机数据里还没有样本、没法核对官方页面是否给了选项的格子（恢复、攻击可用属性、消耗递增）。核对过的行已删。
 */
export const CASTING_OPTIONS: Record<string, () => Row[]> = {
  'target\\.template\\.units': () => labelled(g.CONFIG.DND5E.movementUnits),
}

/** 恢复周期 / 恢复方式：物品自己的次数（system.uses.recovery）和动作里的次数（system.activities.<编号>.uses.recovery）共用这一份官方表。 */
export const recoveryPeriodOptions = (): Row[] => [...Object.entries<any>(g.CONFIG.DND5E.limitedUsePeriods).filter(([, c]) => !c.deprecated).map(([v, c]): Row => [v, c.label]), ['recharge', 'DND5E.USES.Recovery.Recharge.Label']]
export const recoveryTypeOptions = (): Row[] => [['recoverAll', 'DND5E.USES.Recovery.Type.RecoverAll'], ['loseAll', 'DND5E.USES.Recovery.Type.LoseAll'], ['formula', 'DND5E.USES.Recovery.Type.Formula']]

export const ACTIVITY_OPTIONS: OptionRule[] = [
  ...Object.entries(CASTING_OPTIONS).map(([tail, options]): OptionRule => ({ path: at(tail), options })),
  { path: at('attack\\.abilities'), options: () => abilities() },
  { path: at('(damage\\.parts|healing)\\.scaling\\.mode'), options: () => [['', 'DND5E.DAMAGE.Scaling.None'], ...Object.entries<any>(g.CONFIG.DND5E.damageScalingModes).map(([v, c]): Row => [v, c.label])] },
  { path: at('consumption\\.targets\\.scaling\\.mode'), options: () => [['', 'DND5E.CONSUMPTION.Scaling.None'], ['amount', 'DND5E.CONSUMPTION.Scaling.Amount']] },
  { path: at('uses\\.recovery\\.period'), options: recoveryPeriodOptions },
  { path: at('uses\\.recovery\\.type'), options: recoveryTypeOptions },
  // forward-sheet：转发给这件物品里的哪条动作
  { path: at('activity\\.id'), options: (p, doc) => [...(doc?.system?.activities ?? [])].filter((a: any) => a.type !== 'forward' && a.id !== activityRef(p)?.id).map((a: any): Row => [a.id, a.name || a.constructor?.metadata?.title || a.id]) },
]
