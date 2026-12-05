// 最大生命的组成（P6 生命模块）：官方「生命配置窗」自己的取数（不开窗口，见 commands-sheet.ts 的 rawConfig），
// 整理成界面能直接显示的形状：每个职业的生命合计、体质调整值（官方只在为正时单列，为负时已并进职业合计）、
// 每级加值 / 全局加值的底值、改到最大生命的效果条目（有名字、有来源）。
// 只整理官方算好的数，不自己算任何一项；名字标好来路，主线交唯一显示出口换成本战役语言。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
import { asData, type FrameText } from '../shown'
import type { HitPointBreakdown, HitPointEffect } from '../person-views'
import { fieldText } from './commands-fields'
import { itemText } from './sheet-texts'

const effectRows = (a: any, rows: any[] | undefined, entries: unknown[]): HitPointEffect[] => (rows ?? []).map((e: any) => {
  const host = e.document?.parent
  const name: FrameText = fieldText(String(e.document?.name ?? e.label ?? '')) ?? asData(String(e.label ?? ''))
  return { name, value: String(e.value ?? ''), origin: host && host !== a && host.documentName === 'Item' ? itemText(host, entries).name : null }
})

/** ctx = 官方生命配置窗的上下文（classes / ability / effects / levels / data）。拿不到官方窗口时交回 null。 */
export function hitPointBreakdown(a: any, ctx: Record<string, any> | null, entries: unknown[]): HitPointBreakdown | null {
  if (!ctx) return null
  const source = a.system?._source?.attributes?.hp ?? {}
  const data = ctx.data ?? {}
  const g = globalThis as any
  const mod = Number(a.system?.abilities?.[g.CONFIG?.DND5E?.defaultAbilities?.hitPoints ?? 'con']?.mod ?? 0)
  return {
    levels: Number(ctx.levels ?? 0),
    classes: (ctx.classes ?? []).map((c: any) => {
      const item = a.items.get(c.id)
      // 引擎真正相加的是各职业「已记录生命的那几级」的合计（体质调整值逐级加在这些级上，每级至少 1）：没记录的级数引擎按 0 算
      const adv = item?.advancement?.byType?.HitPoints?.[0]
      const levels = Number(item?.system?.levels ?? 0)
      return {
        id: String(c.id), name: item ? itemText(item, entries).name : asData(String(c.name ?? '')), total: Number(c.total ?? 0),
        levels, recorded: adv ? Object.keys(adv.value ?? {}).length : 0, adjusted: adv ? Number(adv.getAdjustedTotal(mod)) : Number(c.total ?? 0),
      }
    }),
    ability: ctx.ability ? { name: asData(String(ctx.ability.name ?? '')), mod: Number(ctx.ability.mod ?? 0) } : null,
    bonuses: { level: String(source.bonuses?.level ?? ''), overall: String(source.bonuses?.overall ?? '') },
    effects: { max: effectRows(a, ctx.effects?.max, entries), level: effectRows(a, ctx.effects?.bonuses, entries), overall: effectRows(a, ctx.effects?.overall, entries) },
    base: source.max ?? null,
    tempmax: Number(source.tempmax ?? 0),
    max: Number(data.max ?? 0),
    effectiveMax: Number(data.effectiveMax ?? data.max ?? 0),
    bloodiedPct: Number(data.bloodied ?? 0),
    isNPC: !!a.system?.isNPC,
    // 玩家角色设了「覆盖上限」（官方 hp.max 非空）：引擎直接用它，职业、体质、加值全部不参与
    overridden: !a.system?.isNPC && source.max !== null && source.max !== undefined ? Number(source.max) : null,
    mod,
  }
}
