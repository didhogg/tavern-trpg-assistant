import { uidOf, type DeliveryPlan } from './delivery'
import { effectiveCompact, effectiveRecursion, effectiveTableShow, type AiChannel, type AiMode, type AiPartMode, type AiPool, type AiRecursion, type AiSendMode, type AiSettings } from './settings'
import type { AiText } from './texts'
import type { AiTableShow } from './roll-marks'
import { partId, type PartPlan } from './parts'
import { activePool, activeRules, effectiveMode, type AiNodeKind, type AiTree } from './tree'
import type { SystemAiSpec } from '../rules/system-modules'
import type { AiSentSnapshot } from '../host/ai-channel'

/**
 * 给界面的统一入口（P11-1 T4，执行文档 §4.7）——读的一半：一次给全「现在送了什么、为什么」。
 * 不按人物、资料、书分别开；界面只读这一份，写走 stores/ai.ts 的 set / setMode……
 *
 * 块的状态（§6.6 状态流转的最后一格）：
 *   off 不送 · constant 常驻（已注入）· names 只给名字 · waiting 提到才送、这一轮没提到 · triggered 这一轮触发了
 *   squeezed 这一轮命中但被预算挤掉 · skipped 本轮临时跳过 · empty 本来就没内容（没有特性、没写笔记……）
 *   missing 该送但文字出不来（reason 写原因）
 */
export type AiBlockStatus = 'off' | 'constant' | 'names' | 'waiting' | 'triggered' | 'squeezed' | 'skipped' | 'empty' | 'missing'

export interface AiViewBlock {
  id: string
  label: string
  parent: string | null
  mode: Exclude<AiSendMode, 'inherit'>
  /** 由手改决定（界面标 •）。 */
  overridden: boolean
  status: AiBlockStatus
  reason?: string
  title?: string
  text?: string
  tokens?: number
  /** 提到才送时实际用的触发词。 */
  keys?: string[]
  /** 触发词是不是手改的（否 = 从名字自动生成）。 */
  ownKeys?: boolean
  /** 资料条目里按作者分块的各块（P11-2 ④）：送法、token、提到才送的这一轮触发没有。 */
  parts?: AiViewPart[]
  /** 这一块里有能掷的骰表（P7-12）：现在怎么给 AI、是不是这一块单独设的。 */
  tableShow?: { mode: AiTableShow; overridden: boolean }
}

export interface AiViewPart {
  key: string
  name: string
  level: number | null
  mode: AiPartMode
  overridden: boolean
  tokens?: number
  /** 提到才送、这一轮触发了（算进合计）。 */
  triggered?: boolean
}

export interface AiViewNode {
  id: string
  label: string
  kind: AiNodeKind
  parent: string | null
  /** 覆盖的块都送 = on，都不送 = off，有送有不送 = mixed；没有块 = empty。 */
  check: 'on' | 'off' | 'mixed' | 'empty'
  mode: Exclude<AiSendMode, 'inherit'> | 'mixed' | null
  /** 节点自己的设置（规则节点 = 当前规则；具体节点 = 手改）；没设 = 跟上级。 */
  own: AiSendMode
  blocks: number
  overridden: number
  /** 已出文字的块的 token 合计（常驻 + 提到才送的全文；还没数完的不算）。 */
  tokens: number
  triggered: number
  squeezed: number
  missing: number
  /** 每种送法各几块、已数出的 token 合计（书的「已选：常驻 1 节 ~420 · 提到才送 4 节…」、阅读器「AI 3 节」读）。 */
  byMode: AiModeCount
}

export type AiModeCount = Record<'constant' | 'mention' | 'names', { n: number; tokens: number }>
const noModes = (): AiModeCount => ({ constant: { n: 0, tokens: 0 }, mention: { n: 0, tokens: 0 }, names: { n: 0, tokens: 0 } })
function countMode(into: AiModeCount, b: AiViewBlock): void {
  if (b.mode === 'off') return
  into[b.mode].n++
  into[b.mode].tokens += b.tokens ?? 0
}

export interface AiView {
  enabled: boolean
  mode: AiMode
  preset: string | null
  presets: Array<{ id: string; label: string; hint: string }>
  pool: { pool: AiPool; kinds: string[] } | null
  channel: AiChannel
  /** 连锁、去累赘写法这一刻实际按什么走（通道参数没单独设 = 跟模式默认，P11-2）。 */
  effective: { recursion: AiRecursion; compact: boolean }
  /** 不当触发词（用户自己填的名单）。 */
  bannedKeys: string[]
  nodes: AiViewNode[]
  blocks: AiViewBlock[]
  /** 这一轮（最近一次生成或预演）的触发记录。 */
  run: { at: number; dryRun: boolean; triggered: number; squeezed: number } | null
  calibration: { at: number; missing: string[] } | null
  /** 最近一次重算的时间；还没算过 = null。 */
  at: number | null
  /** 本插件这一轮真正送进提示词的文字（最近一次预演或发送；AI 中心「本插件提示词」）；还没预演 / 发送过 = null。 */
  sent: AiSent | null
  /** 合计（顶栏、AI 中心页头与占比条读）：这一轮实际要送的 token = 常驻 + 本轮触发；每种状态几块。 */
  totals: AiTotals
}

export interface AiSent {
  at: number
  dryRun: boolean
  /** 按送进去的先后首尾相接的整篇（「复制全部」与页面正文同一份）。 */
  text: string
  pieces: Array<{ id: string; text: string; tokens: number | null }>
  /** 各段 token 加起来；有段还没数完 = null。 */
  tokens: number | null
  /** 本该进去却没在提示词里找到的块编号。 */
  missing: string[]
}

export interface AiTotals {
  /** 常驻（含名单）+ 本轮触发的 token；还没数完的块不算。 */
  sent: number
  constant: number
  triggered: number
  /** 提到才送、这一轮没提到的 token（不算进 sent）。 */
  waiting: number
  count: Record<AiBlockStatus, number>
}

const ALL_STATUS: readonly AiBlockStatus[] = ['off', 'constant', 'names', 'waiting', 'triggered', 'squeezed', 'skipped', 'empty', 'missing']
function totalsOf(blocks: readonly AiViewBlock[], names = 0): AiTotals {
  const count = Object.fromEntries(ALL_STATUS.map((s) => [s, 0])) as Record<AiBlockStatus, number>
  let constant = names
  let triggered = 0
  let waiting = 0
  for (const b of blocks) {
    count[b.status]++
    const t = b.tokens ?? 0
    if (b.status === 'constant') constant += t
    else if (b.status === 'triggered') triggered += t
    else if (b.status === 'waiting') waiting += t
    // 条目里单独「提到才送」、这一轮触发了的块，也是送出去的字
    for (const p of b.parts ?? []) if (p.triggered) triggered += p.tokens ?? 0
  }
  return { sent: constant + triggered, constant, triggered, waiting, count }
}

export interface AiViewInput {
  settings: AiSettings
  ai: SystemAiSpec | undefined
  snapshot: { at: number; tree: AiTree; plan: DeliveryPlan | null; texts: Map<string, AiText>; problems: Map<string, string>; empty: Set<string>; keys?: Map<string, string[]>; parts?: Map<string, PartPlan[]>; rollTables?: Set<string> } | null
  tokens: Map<string, number>
  run: { at: number; dryRun: boolean; activated: number[]; squeezed: number[] } | null
  skipped: readonly string[]
  calibration: { at: number; missing: string[] } | null
  sent?: AiSentSnapshot | null
}

/** 只给名字的那几行（names/<组>）与开头说明、分区标题（head/…，P7-12）的 token：也是常驻送出去的，算进常驻。 */
const namesTokens = (tokens: Map<string, number>): number => [...tokens].reduce((n, [id, t]) => (id.startsWith('names/') || id.startsWith('head/') ? n + t : n), 0)

/** 本插件这一轮送进去的文字 + 各段 token（和上下文面板同一份计数）。 */
function sentOf(sent: AiSentSnapshot | null | undefined, tokens: Map<string, number>): AiSent | null {
  if (!sent) return null
  const pieces = sent.pieces.map((p) => ({ ...p, tokens: tokens.get(p.id) ?? null }))
  const counted = pieces.every((p) => p.tokens !== null)
  return {
    at: sent.at, dryRun: sent.dryRun, missing: sent.missing, pieces,
    text: pieces.map((p) => p.text).join('\n'),
    tokens: counted ? pieces.reduce((n, p) => n + (p.tokens ?? 0), 0) : null,
  }
}

export function aiView(input: AiViewInput): AiView {
  const { settings, ai, snapshot, tokens, run, calibration } = input
  const base = {
    enabled: settings.enabled,
    mode: settings.mode,
    preset: settings.preset,
    presets: (ai?.presets ?? []).map((p) => ({ id: p.id, label: p.label, hint: p.hint })),
    pool: activePool(settings, ai),
    channel: settings.channel,
    effective: { recursion: effectiveRecursion(settings), compact: effectiveCompact(settings) },
    bannedKeys: settings.bannedKeys,
    calibration,
    sent: sentOf(input.sent, input.tokens),
  }
  if (!snapshot) return { ...base, nodes: [], blocks: [], run: null, at: null, totals: totalsOf([]) }
  const { tree, plan, texts, problems, empty } = snapshot
  const rules = activeRules(settings, ai)
  const activated = new Set(run?.activated ?? [])
  const squeezedSet = new Set(run?.squeezed ?? [])
  const skipped = new Set(input.skipped)
  const delivered = new Set([...(plan?.constant ?? []), ...(plan?.mention ?? [])].map((b) => b.id))

  const blocks: AiViewBlock[] = tree.blocks.map((b) => {
    const { mode, overridden } = effectiveMode(b, settings, rules)
    const text = texts.get(b.id)
    let status: AiBlockStatus
    if (!settings.enabled || mode === 'off') status = 'off'
    else if (mode === 'names' && !b.nameList) status = 'names'
    else if (!text && empty.has(b.id)) status = 'empty'
    else if (!text || !delivered.has(b.id)) status = 'missing'
    else if (skipped.has(b.id)) status = 'skipped'
    else if (mode === 'mention') {
      const uid = uidOf(b.id)
      status = activated.has(uid) ? 'triggered' : squeezedSet.has(uid) ? 'squeezed' : 'waiting'
    } else status = 'constant'
    return {
      id: b.id, label: b.label, parent: b.parent, mode, overridden, status,
      ...(status === 'missing' ? { reason: problems.get(b.id) ?? '还没算到这一块' } : {}),
      ...(text ? { title: text.title, text: text.text } : {}),
      ...(tokens.has(b.id) ? { tokens: tokens.get(b.id) } : {}),
      ...(mode === 'mention' && snapshot.keys?.has(b.id) ? { keys: snapshot.keys.get(b.id) } : {}),
      ...(settings.overrides[b.id]?.keys?.length ? { ownKeys: true } : {}),
      ...(snapshot.rollTables?.has(b.id) ? { tableShow: { mode: effectiveTableShow(settings, settings.overrides[b.id]), overridden: !!settings.overrides[b.id]?.tableShow } } : {}),
      ...(snapshot.parts?.has(b.id) ? {
        parts: snapshot.parts.get(b.id)!.map((p) => {
          const id = partId(b.id, p.key)
          const delivered = status === 'constant' || status === 'triggered' || status === 'waiting' || status === 'squeezed'
          return {
            key: p.key, name: p.name, level: p.level, mode: p.mode, overridden: p.overridden,
            ...(tokens.has(id) ? { tokens: tokens.get(id) } : {}),
            ...(delivered && p.mode === 'mention' && activated.has(uidOf(id)) ? { triggered: true } : {}),
          }
        }),
      } : {}),
    }
  })

  // 汇总：每块往上走父节点链，并算进规则链里的分区规则节点（和 tree.ts blocksOf 同一口径：分区 = 规则链里有它；其余 = 树上的后代）
  type Acc = { on: number; total: number; modes: Set<string>; overridden: number; tokens: number; triggered: number; squeezed: number; missing: number; byMode: AiModeCount }
  const acc = new Map<string, Acc>()
  const add = (id: string, b: AiViewBlock): void => {
    let a = acc.get(id)
    if (!a) { a = { on: 0, total: 0, modes: new Set(), overridden: 0, tokens: 0, triggered: 0, squeezed: 0, missing: 0, byMode: noModes() }; acc.set(id, a) }
    countMode(a.byMode, b)
    a.total++
    if (b.mode !== 'off') a.on++
    a.modes.add(b.mode)
    if (b.overridden) a.overridden++
    if (b.tokens && (b.status === 'constant' || b.status === 'triggered' || b.status === 'waiting' || b.status === 'squeezed')) a.tokens += b.tokens
    if (b.status === 'triggered') a.triggered++
    if (b.status === 'squeezed') a.squeezed++
    if (b.status === 'missing') a.missing++
  }
  tree.blocks.forEach((node, i) => {
    const b = blocks[i]
    add(node.id, b)
    for (let cur = node.parent; cur; cur = tree.byId.get(cur)?.parent ?? null) add(cur, b)
    for (const z of node.ruleChain ?? []) if (tree.byId.get(z)?.kind === 'zone') add(z, b)
  })

  const nodes: AiViewNode[] = tree.nodes.map((n) => {
    const a = acc.get(n.id)
    const isRule = n.kind === 'group' || n.kind === 'zone'
    const own: AiSendMode = isRule ? rules[n.id] ?? 'inherit' : settings.overrides[n.id]?.mode ?? 'inherit'
    if (!a) return { id: n.id, label: n.label, kind: n.kind, parent: n.parent, check: 'empty', mode: null, own, blocks: 0, overridden: 0, tokens: 0, triggered: 0, squeezed: 0, missing: 0, byMode: noModes() }
    const mode = a.modes.size === 1 ? ([...a.modes][0] as AiViewNode['mode']) : 'mixed'
    return {
      id: n.id, label: n.label, kind: n.kind, parent: n.parent,
      check: a.on === 0 ? 'off' : a.on === a.total ? 'on' : 'mixed',
      mode, own, blocks: a.total, overridden: a.overridden, tokens: a.tokens, triggered: a.triggered, squeezed: a.squeezed, missing: a.missing, byMode: a.byMode,
    }
  })

  return {
    ...base, nodes, blocks, at: snapshot.at, totals: totalsOf(blocks, snapshot.plan ? namesTokens(tokens) : 0),
    run: run ? { at: run.at, dryRun: run.dryRun, triggered: blocks.filter((b) => b.status === 'triggered').length, squeezed: blocks.filter((b) => b.status === 'squeezed').length } : null,
  }
}

/**
 * 几块合成一颗眼睛（T6：人物页一个分页管好几个分区，例如「属性」页 = 属性 + 技能 + 特质）：和树上节点同一个口径汇总。
 * 一块都没有（还没算到）= null。
 */
export function summarize(view: Pick<AiView, 'blocks'>, ids: readonly string[]): AiViewNode | null {
  const set = new Set(ids)
  const bs = view.blocks.filter((b) => set.has(b.id))
  if (!bs.length) return null
  const on = bs.filter((b) => b.mode !== 'off').length
  const modes = new Set(bs.map((b) => b.mode))
  const sent = (b: AiViewBlock): boolean => b.status === 'constant' || b.status === 'triggered' || b.status === 'waiting' || b.status === 'squeezed'
  return {
    id: bs.map((b) => b.id).join(','), label: bs.map((b) => b.label).join('、'), kind: 'zone', parent: null,
    check: on === 0 ? 'off' : on === bs.length ? 'on' : 'mixed',
    mode: modes.size === 1 ? [...modes][0] : 'mixed',
    own: 'inherit', blocks: bs.length,
    overridden: bs.filter((b) => b.overridden).length,
    tokens: bs.reduce((s, b) => s + (b.tokens && sent(b) ? b.tokens : 0), 0),
    triggered: bs.filter((b) => b.status === 'triggered').length,
    squeezed: bs.filter((b) => b.status === 'squeezed').length,
    missing: bs.filter((b) => b.status === 'missing').length,
    byMode: bs.reduce((m, b) => { countMode(m, b); return m }, noModes()),
  }
}


/** 几块里最多的送法（人物页分页小标记的比较基准：和整个人「大多数块」不一样的分页才标出来）；没有块 = null。 */
export function dominantMode(view: Pick<AiView, 'blocks'>, ids: readonly string[]): AiViewBlock['mode'] | null {
  const set = new Set(ids)
  const count = new Map<AiViewBlock['mode'], number>()
  for (const b of view.blocks) if (set.has(b.id)) count.set(b.mode, (count.get(b.mode) ?? 0) + 1)
  let best: AiViewBlock['mode'] | null = null
  for (const [m, n] of count) if (best === null || n > (count.get(best) ?? 0)) best = m
  return best
}
