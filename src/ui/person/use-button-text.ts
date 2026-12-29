// 施放 / 使用按钮的文字、提示句与变灰（§5.2）：纯函数，单独测。
import type { ActivityCost } from '../../rules/kernel/frame/activity-cost'

export type UseCost = Omit<ActivityCost, 'poolName'> & { poolName: string }
export type UseVerb = '施' | '用'

export interface UseButtonParts {
  verb: UseVerb
  /** 特性名不超过 3 个字时的写法（用 1 气）。 */
  named: string | null
  /** 价格（如 3、1d4），一个池一个；组件用 lightning 图标画 ⚡。 */
  prices: string[]
}

export interface UseButtonInput {
  verb: UseVerb
  costs?: UseCost[] | null
  /** 同一件物品的几条动作花费不一样时，花自己 1 的也写价格（§5.2）。 */
  showOwnOne?: boolean
  /** 行上几条动作花费不一样：不写价格（展开区每条各写各的）。 */
  hidePrice?: boolean
  name?: string
  recovery?: string[]
}

const amountText = (c: UseCost): string => (c.amount === null ? (c.formula || '?') : String(c.amount))

/** 只花自己 1 次：不写价格（剩几次在次数栏）。 */
export function isSelfOne(c: UseCost): boolean {
  return c.amount === 1 && (c.own || c.kind === 'activity')
}

const shortFeat = (c: UseCost): string | null => {
  if (c.poolType !== 'feat') return null
  const text = String(c.poolName ?? '').trim()
  return text && [...text].length <= 3 ? text : null
}

export function useButtonParts(input: UseButtonInput): UseButtonParts {
  const costs = (input.costs ?? []).filter(Boolean)
  if (!costs.length) return { verb: input.verb, named: null, prices: [] }
  if (input.hidePrice) return { verb: input.verb, named: null, prices: [] }
  const namedFeat = costs.length === 1 ? shortFeat(costs[0]!) : null
  if (namedFeat) return { verb: input.verb, named: namedFeat, prices: [amountText(costs[0]!)] }
  const prices: string[] = []
  for (const c of costs) {
    const hide = isSelfOne(c) && !(input.showOwnOne && c.own && c.amount === 1)
    if (hide) continue
    prices.push(amountText(c))
  }
  return { verb: input.verb, named: null, prices }
}

/** 按钮上写的字（纯文本版，测试与无障碍朗读用；组件里 ⚡ 画 SVG）。 */
export function buttonLabel(parts: UseButtonParts): string {
  if (parts.named) return `${parts.verb} ${parts.prices[0] ?? ''} ${parts.named}`.replace(/\s+/g, ' ').trim()
  return [parts.verb, ...parts.prices.map((p) => `⚡${p}`)].join(' ')
}

function recoverySuffix(recovery?: string[]): string {
  const list = (recovery ?? []).map((r) => String(r ?? '').trim()).filter(Boolean)
  if (!list.length) return ''
  const text = list.join('、')
  if (text === '掷骰恢复') return '，掷骰恢复'
  const m = /^(\d+(?:–\d+)?) 恢复$/.exec(text)
  if (m) return `，掷到 ${m[1]} 恢复`
  return `，${text}恢复`
}

export function costPhrase(c: UseCost, name: string, recovery?: string[]): string {
  if (!c.enough) {
    const self = c.kind === 'activity' || c.own
    if (self && c.left <= 0) return `${name}已用完${recoverySuffix(recovery)}`
    return `${c.poolName}剩 ${c.left}，这次用 ${amountText(c)}，不够`
  }
  if (isSelfOne(c)) return ''
  return `${c.poolName}剩 ${c.left}，这次用 ${amountText(c)}`
}

/** 悬停 / 手机 / 键盘读到的话（也写进朗读名）。只花自己 1 次而且够的不提示。 */
export function buttonHint(input: UseButtonInput): string {
  const costs = (input.costs ?? []).filter(Boolean)
  if (!costs.length) return ''
  return costs.map((c) => costPhrase(c, String(input.name ?? c.poolName ?? ''), input.recovery)).filter(Boolean).join('；')
}

/** 有一条不够就变灰。 */
export const isBlocked = (costs?: UseCost[] | null): boolean => (costs ?? []).some((c) => c && !c.enough)

export interface ActivityLike {
  id?: string
  hidden?: boolean
  canUse?: boolean
  costs?: UseCost[] | null
}

export interface RowUseState {
  costs: UseCost[]
  showPrice: boolean
  recovery: string[]
  /** 同一件物品的几条动作花费不一样：展开区花 1 的也要写价格。 */
  showOwnOne: boolean
}

const costSignature = (costs: UseCost[]): string => JSON.stringify(costs.map((c) => [
  c.kind, c.itemId, c.activityId, c.poolName, c.poolType, c.amount, c.formula, c.own, c.enough,
]))

/** 一件物品（行上）或展开区：取能用没隐藏的动作；花费都一样才写价格，所有动作都不够才变灰。 */
/* eslint-disable @typescript-eslint/no-explicit-any -- 界面读官方显示数据（item / ctx）原样字段 */
export function itemRowUseState(item: any, ctx: any): RowUseState {
  const all = Array.isArray(ctx?.allActivities) ? (ctx.allActivities as any[]).filter((a) => a && !a.hidden && a.canUse !== false) : []
  let acts = all
  if (String(item?.type ?? '') === 'spell' && ctx?.linked) {
    const raw = item?.system?.activities ?? {}
    const slotActs = all.filter((a) => raw?.[String(a.id)]?.consumption?.spellSlot)
    if (slotActs.length) acts = slotActs
  }
  const recovery = ctx?.linked?.uses ? (ctx.linked.recovery ?? []) : (ctx?.recovery ?? [])
  if (!acts.length) return { costs: [], showPrice: true, recovery, showOwnOne: false }
  const signatures = acts.map((a) => costSignature((a.costs ?? []) as UseCost[]))
  const same = signatures.every((s) => s === signatures[0])
  const blocked = acts.every((a) => ((a.costs ?? []) as UseCost[]).some((c) => !c.enough))
  const costs = same ? ((acts[0]!.costs ?? []) as UseCost[]) : blocked ? ((acts.find((a) => ((a.costs ?? []) as UseCost[]).some((c) => !c.enough))!.costs ?? []) as UseCost[]) : []
  const distinct = new Set(signatures)
  return { costs, showPrice: same, recovery, showOwnOne: distinct.size > 1 }
}

/** 动作列表（展开区 / 物品卡）里同一件物品几条动作花费不一样时，花自己 1 的也写价格。 */
export function activitiesShowOwnOne(acts: ActivityLike[]): boolean {
  const list = acts.filter((a) => !a.hidden && a.canUse !== false)
  return new Set(list.map((a) => costSignature((a.costs ?? []) as UseCost[]))).size > 1
}

/** 整张表里最宽的那颗按钮有几个价格（一个约 2.7、两个约 4；没有价格用原来的 1.1）。 */
export function maxPriceTokens(rows: Array<{ costs?: UseCost[] | null; hidePrice?: boolean; named?: boolean }>): number {
  let max = 0
  for (const r of rows) {
    if (r.hidePrice) continue
    const parts = useButtonParts({ verb: '施', costs: r.costs ?? [] })
    if (parts.named) { max = Math.max(max, 1); continue }
    const n = parts.prices.length
    if (n) max = Math.max(max, n)
  }
  return max
}
