// 职业与出身单元的逐级细节（驾驶员 11-25：点职业的某一级，右边看这一级得到了什么，能取下 / 补回）。只读官方成长记录，不算规则：
//   每条成长（职业 / 子职业 / 种族 / 背景身上，按级一行）：作者 / 官方给的标题，这一级给了哪些物品（授予的特性、法术…）、哪些键（熟练、语言…）。
//   取下单项的写法 = { 来源, 成长编号, 等级, 那一项 }（frame/off.ts 同一个入口）；文字都标好来路交唯一显示出口。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
import { asData, fromAuthor, fromEntry, named, type FrameText } from '../shown'
import type { KernelRefFlags } from '../../../core/saves/split'
import { authorIdsOf } from './author-ids'
import { advancementTitle } from './advancement-title'
import { advancementRows, appliedParts, type AdvRow } from './off'
import { nameText } from './registry-keys'
import { keyText } from './system-text'

const g = globalThis as any

export interface LevelRow {
  /** 人物身上这件条目（职业 / 子职业 / 种族 / 背景）的编号，和取下记录里的作者来源。 */
  itemId: string; itemType: string; ref: string
  level: number; advancement: string; type: string; title: FrameText | null
  /** 这一级已经升到（true）/ 还没到（false）；1～20 都返回，界面把没到的折起来。 */
  gained: boolean
  /** 官方这一级的摘要（去掉 HTML；查不到 / 为空就是 null）。 */
  summary: FrameText | null
  /** 生命值成长：[取平均 / 掷骰 / 最大 / 最小 / 自定义 / 不增加] 与数值。 */
  hp: { value: number; mode: 'average' | 'roll' | 'max' | 'min' | 'custom' | 'none' } | null
  /** 数值成长：如 狂暴次数 2 → 3。没有数值成长就是空数组。 */
  scale: Array<{ label: FrameText | null; from: number | string | null; to: number | string }>
  /** 官方这条成长在这一级是否已经配好。 */
  complete: 'complete' | 'partial' | 'unconfigured'
  /** 这一级授予的人物物品（名字界面按人物页统一取好的显示）；part = 取下这一件时交的写法。 */
  items: Array<{ id: string; part: string }>
  /** 这一级记下的键（熟练、语言、抗性…）与名字；value = 记录里这一键的数（属性提升：力量 +2）；
   *  author = 这个键对应的库条目作者编号（和建卡选项同一个认法 authorIdsOf），主线显示出口据此配上 ref（点了看资料）。 */
  keys: Array<{ key: string; label: FrameText | null; value?: number; author?: KernelRefFlags }>
}

/** 官方 / 作者的字：语言键或已翻好的字，都过显示出口（commands-fields text 同一个认法）。 */
export function text(v: unknown): FrameText | null {
  if (typeof v !== 'string' || !v.trim()) return null
  return keyText(v) ?? nameText(v, null) ?? fromAuthor(v, null)
}
/** 键的原文名：官方特质键（skills:prc…）用 dnd5e Trait.keyLabel；属性键（str…）用 dnd5e 属性表。 */
function keyLabel(key: string): string {
  const T = g.dnd5e?.documents?.Trait
  const label = typeof T?.keyLabel === 'function' ? T.keyLabel(key) : null
  return label && label !== key ? label : g.CONFIG?.DND5E?.abilities?.[key]?.label ?? key
}

const htmlText = (value: unknown): string => String(value ?? '')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/\s+/g, ' ')
  .trim()

type HpMode = 'average' | 'roll' | 'max' | 'min' | 'custom' | 'none'
/** 官方 ScaleValueTypeCR 的 display 是 HTML entity（&frac14; 等）；这里只把显示值转成普通文字，规则仍由官方给。 */
const scaleText = (value: unknown): string | number | null => {
  if (value === null || value === undefined) return null
  if (typeof value === 'number') return value
  return String(value)
    .replace(/&frac18;/g, '⅛').replace(/&frac14;/g, '¼').replace(/&frac12;/g, '½')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/<[^>]*>/g, '').trim()
}
const hpMode = (raw: unknown): HpMode => {
  if (raw === 'avg') return 'average'
  if (raw === 'max') return 'max'
  if (raw === 'min') return 'min'
  if (typeof raw === 'number') return 'roll'
  return raw == null ? 'none' : 'custom'
}

async function rowDetail(adv: any, level: number): Promise<Pick<LevelRow, 'summary' | 'hp' | 'scale' | 'complete'>> {
  const type = adv.constructor?.typeName ?? adv.type
  const summaryRaw = typeof adv.summaryForLevel === 'function' ? await adv.summaryForLevel(level) : ''
  const summaryText = htmlText(summaryRaw)
  const summary = summaryText ? fromEntry(summaryText, asData(summaryText)) : null
  const complete = typeof adv.configuredForLevel === 'function' ? adv.configuredForLevel(level) ? 'complete' as const : 'unconfigured' as const : 'complete' as const
  let hp: LevelRow['hp'] = null
  if (type === 'HitPoints' && typeof adv.valueForLevel === 'function') {
    const value = adv.valueForLevel(level)
    if (value != null) hp = { value: Number(value), mode: hpMode(adv.value?.[level]) }
  }
  let scale: LevelRow['scale'] = []
  if (type === 'ScaleValue' && typeof adv.valueForLevel === 'function') {
    const to = scaleText(adv.valueForLevel(level)?.display)
    if (to != null) {
      const from = scaleText(adv.valueForLevel(level - 1)?.display)
      scale = [{ label: advancementTitle(adv), from, to }]
    }
  }
  return { summary, hp, scale, complete }
}

export type TraitGrowth = Pick<LevelRow, 'itemId' | 'itemType' | 'ref' | 'level' | 'advancement' | 'gained' | 'keys'>

async function appliedGrowth(a: any, keep?: (row: AdvRow) => boolean) {
  const current = Number(a.system?.details?.level ?? 1)
  const all = advancementRows(a, true)
  const rows = (keep ? all.filter(keep) : all).map(r => ({ r, parts: appliedParts(r.adv, r.level) }))
  const ids = await authorIdsOf([...new Set(rows.flatMap(x => x.parts.keys))])
  const keyOf = (key: string) => {
    const label = keyLabel(key), found = ids[key] ?? []
    return found.length ? { key, label: named(label, found, true), ...(found.length === 1 ? { author: found[0] } : {}) } : { key, label: text(label) }
  }
  return rows.map(({ r, parts }) => ({
    r, items: parts.items,
    growth: {
      itemId: r.item.id, itemType: String(r.item.type ?? ''), ref: r.key, level: r.level, advancement: r.adv.id,
      gained: r.level === 0 || r.level <= current,
      keys: [...parts.keys.map(keyOf), ...parts.amounts.map(x => ({ key: x.key, label: text(keyLabel(x.key)), value: x.value }))],
    } satisfies TraitGrowth,
  }))
}

/** 页头只用已获得的来源和取下目标。正文与未来等级留给成长页。 */
export async function traitGrowth(a: any): Promise<TraitGrowth[]> {
  const current = Number(a.system?.details?.level ?? 1)
  return (await appliedGrowth(a, r => r.level === 0 || r.level <= current)).map(row => row.growth)
}

export async function sheetLevels(a: any, keep?: (row: AdvRow) => boolean): Promise<LevelRow[]> {
  const rows = await appliedGrowth(a, keep)
  return Promise.all(rows.map(async ({ r, items, growth }) => ({
    ...growth, type: r.type, title: advancementTitle(r.adv), ...await rowDetail(r.adv, r.level),
    items: items.filter(x => a.items.has(x.id)),
  })))
}
