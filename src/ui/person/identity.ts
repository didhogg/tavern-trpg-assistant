// 身份信息（驾驶员 12-08）：阵营 + 官方传记页给的特征（性别 · 年龄 · 身高 · 体重 · 眼睛 · 皮肤 · 头发 · 信仰）+ 玩家自己加的条目，
// 统一放在「名字」模块：名字弹窗里改，页头名字块里分行带标签显示。字段清单来自官方传记特征（后端 sheet.view.parts.biography.characteristics），
// 阵营是官方 system.details.alignment（怪物 / NPC 没有传记特征，只有阵营）；怎么填由登记表 bio-spec.ts 定。
import type { Displayed } from '../../rules/kernel/shown'
import type { SheetTraits } from '../../rules/kernel/frame/sheet-traits'
import type { PersonSheet } from '../../stores/person'
import { bioExtras, ruleOf, unitChoices, type BioExtra, type FieldKind, type UnitChoice } from './bio-spec'
import { alignment } from './view'
import { characteristics } from './view-tabs'

export const ALIGN_PATH = 'system.details.alignment'
/** 排列顺序（照 Tidy5e 传记页）：阵营 · 性别 · 年龄 · 身高 · 体重 · 眼睛 · 皮肤 · 头发 · 信仰；官方以后多给的别的项排在后面。 */
const ORDER = ['alignment', 'gender', 'age', 'height', 'weight', 'eyes', 'skin', 'hair', 'faith'].map((k) => `system.details.${k}`)
const rank = (path: string): number => { const i = ORDER.indexOf(path); return i < 0 ? ORDER.length : i }

export interface IdentityField { path: string; label: string; value: string; kind: FieldKind; units?: UnitChoice[] }
export interface IdentityShown { key: string; label: string; text: string }

/** 阵营显示的文字：作者阵营表给的中文（怪物写的英文 Neutral 也是中文），读不到再用显示出口的文字、最后用存的原文。 */
const alignmentText = (s: PersonSheet, stored: string): string => String((s as { traits?: Displayed<SheetTraits> }).traits?.alignmentLabel ?? '') || alignment(s) || stored

export function identityFields(s: PersonSheet, tables: Record<string, Record<string, unknown>> | undefined): IdentityField[] {
  const found = characteristics(s)
  const all = found.some((c) => c.path === ALIGN_PATH) ? found : [{ path: ALIGN_PATH, label: '阵营', value: '' }, ...found]
  return all.map((c) => {
    const rule = ruleOf(c.path)
    return { path: c.path, label: c.label, value: c.path === ALIGN_PATH ? alignmentText(s, c.value) : c.value, kind: rule.kind, units: rule.units ? unitChoices(tables?.[rule.units]) : undefined }
  }).sort((a, b) => rank(a.path) - rank(b.path))
}

/** 页头名字块里显示的：填了的身份项（分行带标签），后面接自己加的条目。 */
export function identityShown(s: PersonSheet): IdentityShown[] {
  const fields = identityFields(s, undefined).filter((f) => f.value.trim()).map((f) => ({ key: f.path, label: f.label, text: f.value.trim() }))
  const extras = bioExtras(s).filter((e: BioExtra) => e.text.trim()).map((e) => ({ key: e.id, label: e.title, text: e.text.trim() }))
  return [...fields, ...extras]
}
