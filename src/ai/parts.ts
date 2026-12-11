import type { SystemAiSpec } from '../rules/system-modules'
import type { AiOverride, AiPartMode, AiSettings } from './settings'
import type { AiSplit } from './texts'

/**
 * 资料条目按作者自己的分块送（P11-2 ④，执行文档 §2 第 4 条）：
 *
 *   【资料·法师（Wizard）】
 *   正文头 + 跟条目的各段（作者原文，一个字不改）
 *   描述（跟条目时）
 *   （另有：3级戏法公式、4级属性值提升……、描述）   ← 只给名字的块，让 AI 知道还有这些
 *   提到才送的块 → 各自一条虚拟世界书条目，用块名触发
 *
 * 铁律（§0）：不设上限、不截断。每块的送法由用户定；省 token 的默认（描述只给名字、高于持有者等级的只给名字）
 * 只在自动 / 半自动里生效，手动模式一律跟条目——所有块都跟条目时送的就是以前那整条，一字不差。
 */
export const FLUFF_KEY = 'fluff'
export const FLUFF_LABEL = '描述'

export interface PartPlan {
  /** 段名#第几个同名；描述 = fluff。 */
  key: string
  name: string
  level: number | null
  mode: AiPartMode
  /** 由手改决定（界面标 •）。 */
  overridden: boolean
  text: string
}

export interface EntryCompose {
  /** 条目本身送出去的正文（不含标题行）。 */
  text: string
  /** 条目里每一块（有名字的段 + 描述）的送法与原文，界面和数 token 用。 */
  parts: PartPlan[]
}

export interface PartCtx {
  settings: Pick<AiSettings, 'mode'>
  ai: Pick<SystemAiSpec, 'partDefaults'> | undefined
  /** 持有者等级（几个人共用取最高）；没有持有者 = null。 */
  holder: number | null
  override: AiOverride | undefined
}

/** 一块的有效送法：手改 → 手动一律跟条目 → 自动 / 半自动按体系登记的默认。 */
export function partMode(key: string, level: number | null, ctx: PartCtx): { mode: AiPartMode; overridden: boolean } {
  const own = ctx.override?.parts?.[key]
  if (own) return { mode: own, overridden: true }
  if (ctx.settings.mode === 'manual' || !ctx.ai) return { mode: 'with', overridden: false }
  if (key === FLUFF_KEY) return { mode: ctx.ai.partDefaults.fluff, overridden: false }
  if (level !== null && (ctx.holder === null || level > ctx.holder)) return { mode: ctx.ai.partDefaults.overLevel, overridden: false }
  return { mode: 'with', overridden: false }
}

/** 「只给名字」时的写法：带等级的前面写几级。 */
export const partLabel = (p: Pick<PartPlan, 'name' | 'level'>): string => (p.level !== null ? `${p.level}级${p.name}` : p.name)

/** 一条资料按各块送法拼出条目正文。没有分块信息（旧缓存、作者没拆）= 原样整条。 */
export function composeEntry(whole: string, split: AiSplit | undefined, ctx: PartCtx): EntryCompose {
  if (!split) return { text: whole, parts: [] }
  const parts: PartPlan[] = []
  for (const p of split.pieces ?? []) {
    if (!p.key || !p.name) continue
    parts.push({ key: p.key, name: p.name, level: p.level, text: p.text, ...partMode(p.key, p.level, ctx) })
  }
  if (split.fluff) parts.push({ key: FLUFF_KEY, name: FLUFF_LABEL, level: null, text: split.fluff, ...partMode(FLUFF_KEY, null, ctx) })
  if (parts.every((p) => p.mode === 'with')) return { text: whole, parts }
  // 从作者原文里只挖掉不跟条目的段，其余（正文头、作者在各段之后另接的内容，如种族的身高体重）原样留着；
  // 找不到原文位置的段不挖、当跟条目（宁可多送，不丢字）
  const byKey = new Map(parts.map((p) => [p.key, p]))
  const body = split.body
  const segs: string[] = []
  let cursor = 0
  for (const piece of split.pieces ?? []) {
    const plan = piece.key ? byKey.get(piece.key) : undefined
    if (!plan || plan.mode === 'with') continue
    const at = body.indexOf(piece.text, cursor)
    if (at < 0) { plan.mode = 'with'; continue }
    segs.push(body.slice(cursor, at))
    cursor = at + piece.text.length
  }
  segs.push(body.slice(cursor))
  const kept = segs.join('').replace(/\n{3,}/g, '\n\n').trim()
  const fluffPlan = byKey.get(FLUFF_KEY)
  const fluff = split.fluff && fluffPlan?.mode === 'with' ? split.fluff : ''
  const names = parts.filter((p) => p.mode === 'names').map(partLabel)
  const text = [kept, fluff, names.length ? `（另有：${names.join('、')}）` : ''].filter(Boolean).join('\n\n')
  return { text, parts }
}

/** 提到才送的那一块单独成条目时的标题：【资料·法师（Wizard）·施法】。 */
export const partTitle = (entryTitle: string, name: string): string => `${entryTitle.replace(/】$/, '')}·${name}】`

/** 块的编号（开关树块编号 + # + 段编号），世界书条目、token 表用。 */
export const partId = (blockId: string, key: string): string => `${blockId}#${key}`
