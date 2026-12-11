import type { AiPresetSpec, SystemAiSpec } from '../rules/system-modules'
import type { AiMode, AiOverride, AiPool, AiSendMode, AiSettings, AiVisibleMode } from './settings'

/**
 * 开关树（P11-1 T2a，执行文档 §4.1 / D2 / D3）：一套计算，三种模式只是「规则从哪来」不同。
 *
 *   有效送法 = 手改链上第一个不是「跟上级」的 ?? 规则链上第一个不是「跟上级」的 ?? 不送
 *   规则来源：手动 = 无；半自动 = 你的骨架 rules；自动 = 预设 + 微调 presetTweaks
 *
 * 节点四种：
 *   group 分组（people、people/party……）、zone 分区规则（people/party/core：该分组所有人的这一分区）——这两种只挂规则；
 *   item 具体的东西（actor/<编号>）、block 能送的一块（actor/<编号>/core）——这两种只挂手改。
 * 规则节点编号按「/」分层，上级的编号是下级的前缀；具体节点挂在哪个分组下由来源现场算（人物换分组，手改跟人走）。
 */
export type AiNodeKind = 'group' | 'zone' | 'item' | 'block'

export interface AiNode {
  id: string
  /** 显示名；分组按体系的分组名单由界面给名字时，这里是分组编号。 */
  label: string
  kind: AiNodeKind
  /** 树上的父节点（显示用）。zone 挂在它的分组下；item 挂在所在分组下。 */
  parent: string | null
  /** block 专用：从近到远的手改链（自己、所属的东西）。 */
  overrideChain?: string[]
  /** block 专用：从近到远的规则链（分区规则、分组、上级分组……）。 */
  ruleChain?: string[]
  /** block 专用：这块本身就是一串名字（分类名单）。「只给名字」时照常送它自己，不再把它当一个名字列进上级名单。 */
  nameList?: true
}

export interface AiTree {
  nodes: AiNode[]
  byId: Map<string, AiNode>
  blocks: AiNode[]
}

export function makeTree(nodes: AiNode[]): AiTree {
  return { nodes, byId: new Map(nodes.map((n) => [n.id, n])), blocks: nodes.filter((n) => n.kind === 'block') }
}

const isRuleNode = (n: AiNode): boolean => n.kind === 'group' || n.kind === 'zone'
const under = (id: string, root: string): boolean => id === root || id.startsWith(`${root}/`)

/** 规则节点 / 具体节点覆盖到的块。zone = 规则链里有它的块；其余 = 树上的后代块。 */
export function blocksOf(tree: AiTree, nodeId: string): AiNode[] {
  const node = tree.byId.get(nodeId)
  if (!node) return []
  if (node.kind === 'block') return [node]
  if (node.kind === 'zone') return tree.blocks.filter((b) => b.ruleChain?.includes(nodeId))
  return tree.blocks.filter((b) => isDescendant(tree, b, nodeId))
}

function isDescendant(tree: AiTree, node: AiNode, ancestor: string): boolean {
  let cur = node.parent
  while (cur) {
    if (cur === ancestor) return true
    cur = tree.byId.get(cur)?.parent ?? null
  }
  return false
}

export function presetOf(ai: SystemAiSpec | undefined, id: string | null): AiPresetSpec | null {
  return (id && ai?.presets.find((p) => p.id === id)) || null
}

/** 当前模式下生效的规则表。 */
export function activeRules(settings: AiSettings, ai: SystemAiSpec | undefined): Record<string, AiSendMode> {
  if (settings.mode === 'manual') return {}
  if (settings.mode === 'semi') return settings.rules
  const preset = presetOf(ai, settings.preset)
  if (!preset) return {}
  const out: Record<string, AiSendMode> = { ...preset.rules }
  for (const [id, mode] of Object.entries(settings.presetTweaks[preset.id]?.rules ?? {})) {
    if (mode === 'inherit') delete out[id]
    else out[id] = mode
  }
  return out
}

/** 当前模式下的数据池；手动 = null（不自动扫池，只送手动点亮的）。 */
export function activePool(settings: AiSettings, ai: SystemAiSpec | undefined): { pool: AiPool; kinds: string[] } | null {
  if (settings.mode === 'manual') return null
  if (settings.mode === 'semi') return { pool: settings.semiPool, kinds: settings.semiKinds }
  const preset = presetOf(ai, settings.preset)
  if (!preset) return null
  const tweak = settings.presetTweaks[preset.id]
  return { pool: tweak?.pool ?? preset.pool, kinds: tweak?.kinds ?? [...preset.kinds] }
}

export interface BlockMode { mode: Exclude<AiSendMode, 'inherit'>; overridden: boolean }

/** 一块的有效送法；overridden = 由手改决定（界面标 •）。 */
export function effectiveMode(block: AiNode, settings: AiSettings, rules: Record<string, AiSendMode>): BlockMode {
  for (const id of block.overrideChain ?? []) {
    const m = settings.overrides[id]?.mode
    if (m && m !== 'inherit') return { mode: m, overridden: true }
  }
  for (const id of block.ruleChain ?? []) {
    const m = rules[id]
    if (m && m !== 'inherit') return { mode: m, overridden: false }
  }
  return { mode: 'off', overridden: false }
}

export interface NodeState {
  /** 覆盖的块都送 = on，都不送 = off，有送有不送 = mixed（⊟）。没有块 = empty。 */
  check: 'on' | 'off' | 'mixed' | 'empty'
  /** 覆盖的块送法都一样时就是那个送法，不一样 = mixed。 */
  mode: Exclude<AiSendMode, 'inherit'> | 'mixed' | null
  /** 节点自己的设置（规则节点 = 当前规则；具体节点 = 手改）；没设 = 跟上级。 */
  own: AiSendMode
  /** 覆盖的块里有几块由手改决定。 */
  overridden: number
  blocks: number
}

export function nodeState(tree: AiTree, nodeId: string, settings: AiSettings, rules: Record<string, AiSendMode>): NodeState {
  const node = tree.byId.get(nodeId)
  const own: AiSendMode = !node ? 'inherit' : isRuleNode(node) ? rules[nodeId] ?? 'inherit' : settings.overrides[nodeId]?.mode ?? 'inherit'
  const modes = blocksOf(tree, nodeId).map((b) => effectiveMode(b, settings, rules))
  if (!modes.length) return { check: 'empty', mode: null, own, overridden: 0, blocks: 0 }
  const on = modes.filter((m) => m.mode !== 'off').length
  const first = modes[0].mode
  return {
    check: on === 0 ? 'off' : on === modes.length ? 'on' : 'mixed',
    mode: modes.every((m) => m.mode === first) ? first : 'mixed',
    own,
    overridden: modes.filter((m) => m.overridden).length,
    blocks: modes.length,
  }
}

const VISIBLE: ReadonlySet<string> = new Set(['constant', 'mention', 'names'])

function withMode(prev: AiOverride | undefined, mode: AiSendMode | null): AiOverride | null {
  const next: AiOverride = { ...prev }
  if (mode === null) delete next.mode
  else {
    next.mode = mode
    if (VISIBLE.has(mode)) next.lastVisible = mode as AiVisibleMode
  }
  return Object.keys(next).length ? next : null
}

function putOverride(out: Record<string, AiOverride>, id: string, mode: AiSendMode | null): void {
  const next = withMode(out[id], mode)
  if (next) out[id] = next
  else delete out[id]
}

/** 直接写一个编号的手改送法（不在树上的库条目用；null = 去掉手改送法）。 */
export function setOverrideMode(settings: AiSettings, id: string, mode: AiSendMode | null): AiSettings {
  const overrides = { ...settings.overrides }
  putOverride(overrides, id, mode)
  return { ...settings, overrides }
}

/**
 * 树上改一个节点的送法（唯一写法，按当前模式落位）：
 * - 具体节点：写手改；它下面各层（章、小节、分区……）原来的手改送法清掉（勾大的 = 下面全跟它）。
 * - 规则节点：手动 = 当场写成「当前已有各块」的手改（不成为以后的规则）；
 *   半自动 = 写骨架规则并清掉下级规则；自动 = 写进该预设的微调，下级预设规则用「跟上级」盖掉。
 */
export function setNode(settings: AiSettings, tree: AiTree, ai: SystemAiSpec | undefined, nodeId: string, mode: AiSendMode): AiSettings {
  const node = tree.byId.get(nodeId)
  if (!node) return settings
  if (!isRuleNode(node)) {
    const overrides = { ...settings.overrides }
    for (const n of tree.nodes) if (n.id !== nodeId && isDescendant(tree, n, nodeId)) putOverride(overrides, n.id, null)
    putOverride(overrides, nodeId, mode)
    return { ...settings, overrides }
  }
  if (settings.mode === 'manual') {
    const overrides = { ...settings.overrides }
    for (const b of blocksOf(tree, nodeId)) putOverride(overrides, b.id, mode === 'inherit' ? null : mode)
    return { ...settings, overrides }
  }
  if (settings.mode === 'semi') {
    const rules = Object.fromEntries(Object.entries(settings.rules).filter(([id]) => !under(id, nodeId)))
    if (mode !== 'inherit') rules[nodeId] = mode
    return { ...settings, rules }
  }
  const preset = presetOf(ai, settings.preset)
  if (!preset) return settings
  const tweak = settings.presetTweaks[preset.id] ?? {}
  const rules: Record<string, AiSendMode> = Object.fromEntries(Object.entries(tweak.rules ?? {}).filter(([id]) => !under(id, nodeId)))
  for (const id of Object.keys(preset.rules)) if (id !== nodeId && under(id, nodeId)) rules[id] = 'inherit'
  if (mode !== 'inherit' || preset.rules[nodeId]) rules[nodeId] = mode
  return { ...settings, presetTweaks: { ...settings.presetTweaks, [preset.id]: { ...tweak, rules } } }
}

/** 「↺ 清除手改」：去掉这个节点（不给 = 全部）覆盖到的手改送法；触发词等其它手改照留。 */
export function clearOverrides(settings: AiSettings, tree: AiTree, nodeId?: string): AiSettings {
  const overrides = { ...settings.overrides }
  const ids = nodeId ? [nodeId, ...blocksOf(tree, nodeId).flatMap((b) => b.overrideChain ?? [b.id])] : Object.keys(overrides)
  for (const id of ids) if (overrides[id]?.mode) putOverride(overrides, id, null)
  return { ...settings, overrides }
}

/** 「恢复此预设默认」：丢掉当前预设的全部微调。 */
export function resetPreset(settings: AiSettings): AiSettings {
  if (!settings.preset || !settings.presetTweaks[settings.preset]) return settings
  const presetTweaks = { ...settings.presetTweaks }
  delete presetTweaks[settings.preset]
  return { ...settings, presetTweaks }
}

/**
 * 切模式不丢配置（D4b）：
 * - 手动 → 半自动 / 自动：现有勾选原样带过去（成为手改），并记下手动清单以便以后「恢复我之前的手动清单」；
 *   半自动的骨架全空时预填体系的温和默认；自动没选过预设时用同一套。
 * - 半自动 / 自动 → 手动：keep = 'current' 把当前生效的各块写成手动白名单；'previous' = 恢复之前的手动清单。
 */
export function switchMode(settings: AiSettings, tree: AiTree, ai: SystemAiSpec | undefined, to: AiMode, keep: 'current' | 'previous' = 'current'): AiSettings {
  if (settings.mode === to) return settings
  if (settings.mode === 'manual') {
    const next: AiSettings = { ...settings, mode: to, manualSnapshot: { ...settings.overrides } }
    const starter = presetOf(ai, ai?.starter ?? null)
    if (to === 'semi' && !Object.keys(settings.rules).length && !Object.values(settings.overrides).some((o) => o.mode) && starter) next.rules = { ...starter.rules }
    if (to === 'auto' && !presetOf(ai, settings.preset)) next.preset = starter?.id ?? null
    return next
  }
  if (to !== 'manual') {
    return { ...settings, mode: to, preset: to === 'auto' && !presetOf(ai, settings.preset) ? ai?.starter ?? null : settings.preset }
  }
  if (keep === 'previous') return { ...settings, mode: 'manual', overrides: { ...(settings.manualSnapshot ?? {}) }, manualSnapshot: null }
  const rules = activeRules(settings, ai)
  const overrides = { ...settings.overrides }
  const modes = tree.blocks.map((b) => [b, effectiveMode(b, settings, rules)] as const)
  for (const id of Object.keys(overrides)) if (tree.byId.has(id)) putOverride(overrides, id, null)
  for (const [b, m] of modes) if (m.mode !== 'off') putOverride(overrides, b.id, m.mode)
  return { ...settings, mode: 'manual', overrides, manualSnapshot: null }
}
