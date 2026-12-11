import { effectiveMode, makeTree, type AiNode, type AiTree } from './tree'
import { isBannedKey, type AiChannel, type AiOverride, type AiRecursion, type AiSendMode, type AiSettings } from './settings'

/**
 * 送达（P11-1 T3，执行文档 §4.5）：开关树上每块的有效送法 → 酒馆的三条路。只算，不碰酒馆（host/ai-channel.ts 去做）。
 *
 *   常驻     → 扩展注入，每块一个键 trpg-assistant.<块编号>。**不参与世界书扫描**（scan = false，12-11 真机预演后改，驾驶员当天定保留）：
 *              名单列着所有人、人物核心块第一行就是自己的名字，参与扫描会把这些人「提到才送」的详情全部触发（实测 240 → 122 块），
 *              提到才送就失去意义；现在只有聊天里真的提到才触发
 *   提到才送 → 虚拟世界书条目（world = tavern-trpg-assistant，uid 由块编号算出、稳定），由酒馆自己的世界书判断关键词、预算、粘滞
 *   只给名字 → 每个上级分组合成一行名单，常驻注入（人物 = 分类；资料 = 类别；书的小节 = 章的目录大纲）；本身就是名单的块（分类名单）照常送自己
 */
export const KEY_PREFIX = 'trpg-assistant.'
/** 酒馆世界书位置「出口」（world_info_position.outlet，真机 1.19.0 = 7）：条目不直接插进提示词，由 {{outlet::名字}} 放到指定位置（P7-12 排版）。 */
export const WI_OUTLET_POSITION = 7
export const WI_WORLD = 'tavern-trpg-assistant'

export interface DeliveryPlan {
  constant: AiNode[]
  mention: AiNode[]
  /** 只给名字：上级分组编号 → 这一组里要列名字的节点（人物 = 人那个节点，不是分区块；同一个人只列一次）。 */
  names: Map<string, AiNode[]>
}

/** 名字归到哪一组、列哪个节点：块的上级是「具体的东西」（人、书的章）就列那个东西、归到它的上级；否则列块自己、归到它的上级。 */
function nameSlot(tree: AiTree, block: AiNode): { group: string; item: AiNode } | null {
  const parent = block.parent ? tree.byId.get(block.parent) : undefined
  if (!parent) return null
  if (parent.kind === 'item' && parent.parent) return { group: parent.parent, item: parent }
  return { group: parent.id, item: block }
}

/** 按有效送法把块分三条路。 */
export function planDelivery(tree: AiTree, settings: AiSettings, rules: Record<string, AiSendMode>): DeliveryPlan {
  const plan: DeliveryPlan = { constant: [], mention: [], names: new Map() }
  const listed = new Set<string>()
  for (const b of tree.blocks) {
    const { mode } = effectiveMode(b, settings, rules)
    if (mode === 'constant' || (mode === 'names' && b.nameList)) plan.constant.push(b)
    else if (mode === 'mention') plan.mention.push(b)
    else if (mode === 'names') {
      const slot = nameSlot(tree, b)
      if (!slot || listed.has(slot.item.id)) continue
      listed.add(slot.item.id)
      const list = plan.names.get(slot.group) ?? []
      list.push(slot.item)
      plan.names.set(slot.group, list)
    }
  }
  return plan
}

/** 开着的库里的候选条目（树上只有类别节点）：送达时按类别展开成块，送法走这个类别的规则；存档池里已有的不重复。 */
export function withCandidates(tree: AiTree, candidates: ReadonlyArray<{ nodeId: string; prop: string; label: string }>): AiTree {
  const extra: AiNode[] = []
  for (const c of candidates) {
    const parent = `entry/library/${c.prop}`
    if (tree.byId.has(c.nodeId) || !tree.byId.has(parent)) continue
    extra.push({ id: c.nodeId, label: c.label, kind: 'block', parent, overrideChain: [c.nodeId], ruleChain: [parent, 'entry/library', 'entry'] })
  }
  return extra.length ? makeTree([...tree.nodes, ...extra]) : tree
}

/** 名字的几种叫法：全名；括号里外分开（「凝视者眼魔（Gazer）」→ 凝视者眼魔、Gazer）。 */
export function nameVariants(name: string): string[] {
  const out = [name.trim()]
  const m = /^(.+?)\s*[（(]\s*(.+?)\s*[)）]\s*$/.exec(name.trim())
  if (m) out.push(m[1], m[2])
  return [...new Set(out.filter(Boolean))]
}

/**
 * 提到才送的触发词（§4.4）：手改填了就用手改的；否则自动——块的上级是具体的东西（人、书的章）就用那个东西的名字，
 * 外加调用方给的叫法（资料 = 中文名 + 英文名；书的小节 = 小节标题）。
 */
export function triggerKeys(tree: AiTree, block: AiNode, override: AiOverride | undefined, extra: readonly string[] = [], banned: readonly string[] = []): string[] {
  if (override?.keys?.length) return [...new Set(override.keys.map((k) => k.trim()).filter(Boolean))]
  // 资料条目有作者给的叫法（中英文名）就只用它们：树上的显示名可能只是编号（从库里单独点亮、不在存档里的条目）
  if (block.id.startsWith('ref:') && extra.length) return autoKeys(extra.flatMap(nameVariants), banned)
  const parent = block.parent ? tree.byId.get(block.parent) : undefined
  const owner = parent?.kind === 'item' ? parent.label : block.label
  return autoKeys([...nameVariants(owner), ...extra.flatMap(nameVariants)], banned)
}

/** 自动生成的触发词去重、去掉用户列进「不当触发词」的词（P11-2 ②；手填的不经过这里）。 */
export function autoKeys(keys: readonly string[], banned: readonly string[]): string[] {
  return [...new Set(keys.map((k) => k.trim()).filter((k) => k && !isBannedKey(banned, k)))]
}

/** 人物分区块（actor/<编号>/<分区>）：连锁「只一层」时只有它们能带出别的条目。 */
export const isPersonZone = (id: string): boolean => /^actor\/[^/]+\/[^/]+$/.test(id) && !id.includes('/own/')

/**
 * 连锁三档 → 酒馆世界书条目的两个开关（P11-2 ①）：
 *   excludeRecursion = 不会被别的条目的正文带出来（只认聊天）；preventRecursion = 自己的正文不去带出别的。
 *   off：两样都开；all：两样都关；one：人物分区块只认聊天、能带出身上的东西，其余块能被带出、但不再往下带。
 */
export function recursionFlags(level: AiRecursion, blockId: string): { excludeRecursion: boolean; preventRecursion: boolean } {
  if (level === 'all') return { excludeRecursion: false, preventRecursion: false }
  if (level === 'off') return { excludeRecursion: true, preventRecursion: true }
  return isPersonZone(blockId) ? { excludeRecursion: true, preventRecursion: false } : { excludeRecursion: false, preventRecursion: true }
}

/** 块编号 → 稳定的世界书条目编号（正整数，同一编号每次一样）。 */
export function uidOf(id: string): number {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619) }
  return (h >>> 0) % 2147483647 || 1
}

export const extensionKey = (id: string): string => `${KEY_PREFIX}${id}`

/** 一块的送达文字：标题行 + 正文。 */
export const blockText = (title: string, text: string): string => `${title}\n${text}`.trim()

/** 只给名字的一行：【分组（只给名字）】甲、乙、丙。 */
export const namesLine = (groupLabel: string, names: readonly string[]): string => `【${groupLabel}（只给名字）】${names.join('、')}`

/**
 * 虚拟世界书条目：照酒馆的新条目模板（newWorldInfoEntryTemplate）复制一份再填，不手抄字段表（T0 试1）。
 * 扫描深度 / 粘滞先看这块的手改，再看通道参数；连锁按 recursionFlags。
 */
export function worldInfoEntry(template: Record<string, unknown>, block: AiNode, text: string, keys: string[], channel: AiChannel, recursion: AiRecursion, override?: AiOverride): Record<string, unknown> {
  const scanDepth = override?.scanDepth ?? channel.scanDepth
  const sticky = override?.sticky ?? channel.sticky
  return {
    ...structuredClone(template),
    uid: uidOf(block.id),
    world: WI_WORLD,
    key: keys,
    keysecondary: [],
    comment: block.id,
    content: text,
    constant: false,
    disable: false,
    scanDepth: scanDepth ?? null,
    sticky: sticky ?? 0,
    ...recursionFlags(recursion, block.id),
  }
}

/** 世界书扫描结束（WORLDINFO_SCAN_DONE）里本插件的条目：触发了哪些、哪些命中了却被预算挤掉（T0 试5：new.successful 有、activated.entries 没有、overflowed）。 */
export function scanResult(payload: unknown): { activated: number[]; squeezed: number[] } {
  const p = (payload && typeof payload === 'object' ? payload : {}) as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- 酒馆事件参数
  const ours = (list: unknown): number[] => (Array.isArray(list) ? list : [])
    .filter((e) => e && typeof e === 'object' && (e as { world?: unknown }).world === WI_WORLD)
    .map((e) => Number((e as { uid?: unknown }).uid))
  const activatedRaw = p.activated?.entries instanceof Map ? [...p.activated.entries.values()] : p.activated?.entries
  const activated = ours(activatedRaw)
  const hit = ours(p.new?.successful)
  const squeezed = p.budget?.overflowed ? hit.filter((uid) => !activated.includes(uid)) : []
  return { activated: [...new Set(activated)], squeezed: [...new Set(squeezed)] }
}

/** 实发校准：最终消息里有没有这段字（比对去掉空白差异后的正文开头一段，避免酒馆合并换行时误判）。 */
export function containedIn(haystack: string, text: string): boolean {
  const norm = (s: string) => s.replace(/\s+/g, ' ').trim()
  const probe = norm(text).slice(0, 200)
  return !!probe && norm(haystack).includes(probe)
}
