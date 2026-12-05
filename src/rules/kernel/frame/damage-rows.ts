// 受伤明细（P6 生命模块）：官方 calculateDamage 算好每一项被抗性 / 免疫 / 易伤 / 调整 / 伤害阈值改成了多少，
// 这里只把它整理成界面能显示的行，一条一项；说明文字用官方「伤害应用」卡自己的语言键（「{type} 抗性」等）。
// 说明文字是官方语言包（本战役语言）已经取好的字，操作结果不经显示出口，所以直接交字符串。
// 不自己算任何减半或翻倍。纯数字的伤害官方当作「忽略一切」，没有明细，调用方不要给它。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
const g = globalThis as any
/** 官方 active 里记着的影响种类，对应语言键 DND5E.DamageApplication.Change.<后缀>。 */
const CATEGORIES: Record<string, string> = { immunity: 'Immunity', resistance: 'Resistance', vulnerability: 'Vulnerability', modification: 'Modification' }

export interface DamageRow { type: string; from: number; to: number; notes: string[] }

const labelOf = (label: unknown, fallback: string): string => String(g.game.i18n.localize(String(label ?? fallback)))

/** 一项伤害被改了的原因（官方 active：类型 / 全部 / 特殊分支下的 immunity、resistance……、threshold）。 */
function notesOf(d: any): string[] {
  const notes: string[] = []
  const say = (category: string, label: string): void => {
    const suffix = CATEGORIES[category]
    if (suffix) notes.push(String(g.game.i18n.format(`DND5E.DamageApplication.Change.${suffix}`, { type: label })))
  }
  const own = labelOf(g.CONFIG.DND5E.damageTypes?.[d.type]?.label, String(d.type ?? ''))
  for (const node of Object.values(d.active ?? {})) {
    if (!node || typeof node !== 'object') continue
    for (const [key, value] of Object.entries(node)) {
      if (value === true) say(key, own)
      else if (value && typeof value === 'object') for (const [category, flag] of Object.entries(value)) if (flag === true) say(category, labelOf(g.CONFIG.DND5E.damageResistanceTypes?.[key]?.label, key))
    }
  }
  if (d.active?.threshold) notes.push(String(g.game.i18n.localize('DND5E.DamageApplication.Change.Threshold')))
  return notes
}

/** 带类型的伤害：官方在副本上算一遍（不改人物），交回每项的原值、结算值和原因；算不出来（被官方钩子拦下）交回 null。 */
export function damageRows(a: any, damages: Array<{ value: number; type?: string }>, options: any): DamageRow[] | null {
  const calculated = a.calculateDamage(g.foundry.utils.deepClone(damages), { ...options })
  if (!calculated) return null
  return [...calculated].map((d: any, i: number) => ({ type: String(d.type ?? ''), from: Number(damages[i]?.value ?? 0), to: Number(d.value ?? 0), notes: notesOf(d) }))
}
