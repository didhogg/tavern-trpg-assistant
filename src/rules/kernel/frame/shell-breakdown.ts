// 战斗卡三项（AC / 先攻 / 专注）的「组成」：照官方引擎自己的算法，把它算好的几个数整理成一行一项，各行加起来 = 引擎给的合计。
//   AC：官方 prepareArmorClass + Actor#_prepareArmorClassAttribution（护甲 / 公式里的属性项 / 盾牌 / 效果加值 / 掩护 / 覆盖）；
//   先攻：官方 AttributesFields.prepareInitiative（属性调整值 + 熟练 + 先攻加值，其余检定加值、状态并成「其他加值」）；
//   专注：官方 AttributesFields.prepareConcentration（属性豁免 + 专注加值）。
// 只整理官方算好的数，不自己算规则；名字都标好来路，主线交唯一显示出口换成本战役语言。合计一律取引擎自己的值，对不上的差额明写成一行，不悄悄吞掉。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
import { asData, plugin, type FrameText } from '../shown'
import type { BreakdownRow, StatBreakdown } from '../person-views'
import { fieldText } from './commands-fields'
import { keyText } from './system-text'
import { itemText } from './sheet-texts'

const g = globalThis as any
const text = (key: string, fallback: string): FrameText => keyText(key) ?? asData(fallback)
const abilityName = (key: string): FrameText => fieldText(g.CONFIG?.DND5E?.abilities?.[key]?.label) ?? asData(key)
const isAbility = (key: string): boolean => !!g.CONFIG?.DND5E?.abilities?.[key]
const row = (id: string, label: FrameText, n: number, of: FrameText | null = null, value?: string): BreakdownRow => ({ id, label, of, n, value: value ?? String(n) })
const sum = (rows: BreakdownRow[]): number => rows.reduce((s, r) => s + r.n, 0)
const simple = (formula: unknown, data: unknown): number => Number(g.dnd5e?.utils?.simplifyBonus?.(formula, data) ?? 0)

/** 公式里的一项（@attributes.ac.clamped.dex 之类）→ 一行：认得出属性的写「敏捷 · 属性调整值」，其余原样当数据。 */
function termRow(term: string, value: string, n: number): BreakdownRow {
  const m = term.match(/^(?:attributes\.ac\.clamped\.([a-z]+)|attributes\.ac\.(dex)|abilities\.([a-z]+)\.mod)$/i)
  const key = m ? (m[1] ?? m[2] ?? m[3]).toLowerCase() : null
  if (key && isAbility(key)) return row(`term:${term}`, text('DND5E.AbilityModifier', ''), n, abilityName(key), value)
  if (term === 'attributes.ac.flat') return row('flat', text('DND5E.Flat', ''), n, null, value)
  if (term === 'attributes.prof') return row('prof', text('DND5E.ProficiencyBonus', ''), n, null, value)
  return row(`term:${term}`, asData(`@${term}`), n, null, value)
}

export function armorClassBreakdown(a: any, entries: unknown[]): StatBreakdown | null {
  const ac = a.system?.attributes?.ac
  if (!ac) return null
  const total = Number(ac.value ?? 0)
  const field = (k: string): FrameText => text(`DND5E.ARMORCLASS.FIELDS.attributes.ac.${k}.label`, k)
  if (Number.isFinite(ac.override)) return { total, formula: null, override: true, rows: [row('override', field('override'), Number(ac.override))] }
  const rollData = a.getRollData({ deterministic: true })
  const live = rollData.attributes?.ac ?? ac
  const rows: BreakdownRow[] = []
  // 底（护甲值 / 公式的常数部分）+ 公式里的属性等项：官方归因的取法，逐项从底里扣掉
  let base = Number(live.base ?? 0)
  const terms: BreakdownRow[] = []
  for (const [, term] of String(live.formula ?? '').matchAll(/@([a-z.0-9_-]+)/gi)) {
    const value = String(g.foundry.utils.getProperty(rollData, term))
    if (term === 'attributes.ac.armor' || value === '0') continue
    const n = Number(value)
    if (Number.isFinite(n)) { base -= n; terms.push(termRow(term, value, n)) } else terms.push(termRow(term, value, 0))
  }
  const armorInFormula = String(live.formula ?? '').includes('@attributes.ac.armor')
  const armor = ac.equippedArmor
  const formulaLabel = ac.activeFormula?.label ?? ac.label
  const baseLabel: FrameText = armorInFormula
    ? (armor ? itemText(armor, entries).name : text('DND5E.ARMORCLASS.Calculation.Unarmored', 'Unarmored'))
    : (fieldText(String(ac.label ?? '')) ?? text('DND5E.PropertyBase', 'Base'))
  if (base) rows.push(row('base', baseLabel, base))
  else if (terms[0]?.id === 'flat') terms[0] = { ...terms[0], label: baseLabel, of: null }
  rows.push(...terms)
  if (Number(ac.shield)) rows.push(row('shield', ac.equippedShield ? itemText(ac.equippedShield, entries).name : text('DND5E.EquipmentShield', 'Shield'), Number(ac.shield)))
  if (Number(ac.bonus)) {
    const effects = (a._prepareActiveEffectAttributions?.('system.attributes.ac.bonus') ?? []).filter((e: any) => e.type === 'add')
    for (const e of effects) rows.push(row(`effect:${e.document?.id ?? rows.length}`, fieldText(String(e.document?.name ?? e.label ?? '')) ?? asData(String(e.label ?? '')), Number.isFinite(Number(e.value)) ? Number(e.value) : 0, null, String(e.value)))
    const rest = Number(ac.bonus) - sum(effects.length ? rows.filter((r) => r.id.startsWith('effect:')) : [])
    if (rest) rows.push(row('bonus', field('bonus'), rest))
  }
  if (Number(ac.cover)) rows.push(row('cover', field('cover'), Number(ac.cover)))
  // 引擎合计 = max(最低值, 上面各项相加)：不够最低值时那一差额就是「最低护甲等级」；其余对不上的明写「其他」
  const diff = total - sum(rows)
  if (diff) rows.push(row(Number(ac.min) === total ? 'min' : 'other', Number(ac.min) === total ? field('min') : plugin('其他'), diff))
  return { total, formula: formulaLabel ? fieldText(String(formulaLabel)) : null, override: false, rows }
}

/** 先攻：属性调整值 + 熟练 + 先攻加值；检定加值、状态、品质等其余项官方不单独存，并成「其他加值」（引擎合计 − 已列各项）。 */
export function initiativeBreakdown(a: any): StatBreakdown | null {
  const init = a.system?.attributes?.init
  if (!init) return null
  const key = String(init.ability || g.CONFIG?.DND5E?.defaultAbilities?.initiative || 'dex')
  const rows: BreakdownRow[] = [row('mod', text('DND5E.AbilityModifier', ''), Number(init.mod ?? 0), abilityName(key))]
  if ((Number as any).isNumeric?.(init.prof?.term) && Number(init.prof?.flat)) rows.push(row('prof', text('DND5E.ProficiencyBonus', ''), Number(init.prof.flat)))
  const own = simple(init.roll?.bonus, a.getRollData())
  if (own) rows.push(row('bonus', fieldText(a.system.schema?.getField?.('attributes.init.roll.bonus')?.label) ?? plugin('先攻加值'), own))
  const total = Number(init.total ?? 0)
  const rest = total - sum(rows)
  if (rest) rows.push(row('other', plugin('其他加值'), rest))
  return { total, formula: null, override: false, rows }
}

/** 专注：属性豁免 + 专注加值（官方 prepareConcentration）；limit = 同时能专注几个。 */
export function concentrationBreakdown(a: any): StatBreakdown | null {
  const c = a.system?.attributes?.concentration
  if (!c) return null
  const key = String(c.ability || g.CONFIG?.DND5E?.defaultAbilities?.concentration || 'con')
  const rows: BreakdownRow[] = [row('save', text('DND5E.SavingThrow', ''), Number(a.system?.abilities?.[key]?.save?.value ?? 0), abilityName(key))]
  const own = simple(c.roll?.bonus, a.getRollData())
  if (own) rows.push(row('bonus', fieldText(a.system.schema?.getField?.('attributes.concentration.roll.bonus')?.label) ?? plugin('专注加值'), own))
  const total = Number(c.save ?? 0)
  const rest = total - sum(rows)
  if (rest) rows.push(row('other', plugin('其他加值'), rest))
  return { total, formula: null, override: false, rows, limit: Number(c.limit ?? 1) }
}

/**
 * 技能的组成（官方 skills 准备结果：属性调整值 mod + 熟练 prof.flat + 检定调整值 roll.bonus，其余并成「其他调整值」，合计取引擎自己的值）。
 * 一次给全部技能（键 → 组成），技能设置窗口顶上的「总 = 属性 + 熟练 + 调整值」读它；界面只摆不算。
 */
export function skillBreakdowns(a: any): Record<string, StatBreakdown> | null {
  const skills = a.system?.skills
  if (!skills) return null
  const rollData = a.getRollData()
  const out: Record<string, StatBreakdown> = {}
  for (const [key, sk] of Object.entries<any>(skills)) {
    const rows: BreakdownRow[] = [row('mod', text('DND5E.AbilityModifier', ''), Number(sk.mod ?? 0), abilityName(String(sk.ability)))]
    if (Number(sk.prof?.flat)) rows.push(row('prof', text('DND5E.ProficiencyBonus', ''), Number(sk.prof.flat)))
    const own = simple(sk.roll?.bonus, rollData)
    if (own) rows.push(row('bonus', plugin('调整值'), own))
    const total = Number(sk.total ?? 0)
    const rest = total - sum(rows)
    if (rest) rows.push(row('other', plugin('其他调整值'), rest))
    out[key] = { total, formula: null, override: false, rows }
  }
  return out
}

/** 熟练加值是算出来的：玩家按总等级，怪物按「挑战等级 / 总等级 / 1」里最大的那个（官方 character.mjs / npc.mjs）。n = 用的那个数，没有挑战等级的怪物没有。 */
export function proficiencyBasis(a: any): { kind: 'level' | 'cr'; n: number } | null {
  const d = a.system?.details
  if (a.type === 'npc') {
    if (d?.cr === null || d?.cr === undefined) return null
    const level = Number(d.level ?? 0)
    return Number(d.cr) >= level ? { kind: 'cr', n: Math.max(Number(d.cr), 1) } : { kind: 'level', n: level }
  }
  return typeof d?.level === 'number' ? { kind: 'level', n: d.level } : null
}
