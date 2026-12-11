import type { DeliveryPlan } from './delivery'
import type { AiNode, AiTree } from './tree'

/**
 * 本插件送给 AI 的内容怎么排（P7-12 ④，驾驶员 12-12 定）：
 *
 *   【跑团助手·资料说明】                         ← 开头一段，告诉 AI 两部分是什么、「本次骰出」怎么用
 *   ━━ 一、持久数据 ━━
 *     队伍名单 → 每个人一组（常驻的各块 + 他「提到才送」的块落在这里）
 *     NPC（有内容才有）→ 敌人（有内容才有）
 *   ━━ 二、触发资料 ━━
 *     资料（常驻的、只给名字的、提到才送的）→ 书
 *
 * 常驻块是酒馆的扩展提示词（同一位置 / 深度 / 角色的按键名排序、换行接起来），所以每一格的键名前面带序号；
 * 「提到才送」的世界书条目放进酒馆的「出口」（世界书位置 7 + outletName），在这里对应的格子写 {{outlet::名字}}，
 * 酒馆拼提示词时把这一轮触发了的条目原样接进来（真机 1.19.0：world_info_position.outlet = 7，宏 outlet 在 core-macros）。
 */
export type LayoutSlot =
  | { kind: 'text'; id: string; text: string }
  | { kind: 'outlet'; id: string; outlet: string }

export const OUTLET_PREFIX = 'trpg-assistant.'
export const actorOutlet = (actorId: string): string => `${OUTLET_PREFIX}actor.${actorId}`
export const LIBRARY_OUTLET = `${OUTLET_PREFIX}library`
export const BOOK_OUTLET = `${OUTLET_PREFIX}book`

export const HEAD_IDS = { intro: 'head/intro', persist: 'head/persist', trigger: 'head/trigger' } as const

export function introText(withDice: boolean): string {
  return [
    '【跑团助手·资料说明】',
    '以下是跑团助手插件提供的本场跑团数据，分两部分：',
    '一、持久数据：队伍名单与各成员（以及已开启的 NPC、敌人）的当前资料，这是人物的真实状态。',
    '二、触发资料：本轮对话提到的规则、法术、物品、怪物、书籍等参考资料（没有提到时为空）。',
    ...(withDice ? ['资料里骰式后面括号中的「本次骰出 N」，以及随机表的「本次骰出」，是系统在这一轮发送前掷好的骰点，需要时可直接取用；它们只是可用的骰点，不代表任何人物已有的特征、属性或经历。人物的真实情况以持久数据为准。'] : []),
  ].join('\n')
}
export const PERSIST_HEAD = '━━ 一、持久数据 ━━'
export const TRIGGER_HEAD = '━━ 二、触发资料（本轮对话提到才附上，可能为空）━━'

/** 这一块属于哪个人（人物分区块、身上的自建 / 效果都在 actor/<人物编号>/ 下面）；不属于人 = null。 */
export const actorOfBlock = (id: string): string | null => (/^actor\/([^/]+)\//.exec(id)?.[1] ?? null)
const isBook = (id: string): boolean => id.startsWith('book/')

/** 「提到才送」的条目放进哪个出口：人的块 → 这个人那一格；书 → 书；其余（资料、资料里单独的块）→ 资料。 */
export function outletOf(blockId: string): string {
  const actor = actorOfBlock(blockId)
  if (actor) return actorOutlet(actor)
  return isBook(blockId) ? BOOK_OUTLET : LIBRARY_OUTLET
}

export interface LayoutInput {
  tree: AiTree
  plan: DeliveryPlan
  /** 常驻块的送出文字（已掷好骰、已去累赘写法）。 */
  constants: Map<string, string>
  /** 只给名字的行：组编号 → 文字（书 = 每章一行，组编号用章编号）。 */
  names: Array<{ id: string; group: string; text: string }>
  /** 这一轮有「提到才送」条目的出口。 */
  outlets: Set<string>
  withDice: boolean
}

/** 排成一格一格（顺序 = 送进提示词的顺序）。 */
export function layout(input: LayoutInput): LayoutSlot[] {
  const { tree, plan, constants, names, outlets } = input
  const used = new Set<string>()
  const text = (id: string): LayoutSlot[] => {
    const t = constants.get(id)
    if (t === undefined || used.has(id)) return []
    used.add(id)
    return [{ kind: 'text', id, text: t }]
  }
  const outlet = (name: string): LayoutSlot[] => (outlets.has(name) && !used.has(name) ? (used.add(name), [{ kind: 'outlet', id: `outlet/${name}`, outlet: name }]) : [])
  const nameLines = (pred: (group: string) => boolean): LayoutSlot[] => names.filter((n) => pred(n.group) && !used.has(n.id)).map((n) => { used.add(n.id); return { kind: 'text', id: n.id, text: n.text } })
  const constantIds = plan.constant.map((b) => b.id)

  // 一、持久数据：按树上的分类顺序（队伍、NPC、敌人……），名单排头，再一人一组
  const persist: LayoutSlot[] = []
  const groups = tree.nodes.filter((n) => n.kind === 'group' && n.parent === 'people')
  for (const g of groups) {
    const part: LayoutSlot[] = []
    for (const b of tree.blocks) if (b.parent === g.id) part.push(...text(b.id))
    part.push(...nameLines((grp) => grp === g.id))
    const actors = tree.nodes.filter((n): n is AiNode => n.kind === 'item' && n.parent === g.id)
    for (const a of actors) {
      const actorId = a.id.slice('actor/'.length)
      for (const id of constantIds) if (actorOfBlock(id) === actorId) part.push(...text(id))
      part.push(...outlet(actorOutlet(actorId)))
    }
    persist.push(...part)
  }
  persist.push(...nameLines((grp) => grp === 'people' || grp.startsWith('people/')))

  // 二、触发资料：资料，再书
  const trigger: LayoutSlot[] = []
  for (const id of constantIds) if (!isBook(id)) trigger.push(...text(id))
  trigger.push(...nameLines((grp) => !grp.startsWith('book/') && !grp.startsWith('people')))
  trigger.push(...outlet(LIBRARY_OUTLET))
  for (const id of constantIds) if (isBook(id)) trigger.push(...text(id))
  trigger.push(...nameLines((grp) => grp.startsWith('book/')))
  trigger.push(...outlet(BOOK_OUTLET))
  // 没排进去的（不认识的编号、人已不在树上的出口）：放到资料区最后，不丢
  for (const [id] of constants) trigger.push(...text(id))
  for (const n of names) if (!used.has(n.id)) { used.add(n.id); trigger.push({ kind: 'text', id: n.id, text: n.text }) }
  for (const o of outlets) trigger.push(...outlet(o))

  if (!persist.length && !trigger.length) return []
  return [
    { kind: 'text', id: HEAD_IDS.intro, text: introText(input.withDice) },
    ...(persist.length ? [{ kind: 'text', id: HEAD_IDS.persist, text: PERSIST_HEAD } as LayoutSlot, ...persist] : []),
    ...(trigger.length ? [{ kind: 'text', id: HEAD_IDS.trigger, text: TRIGGER_HEAD } as LayoutSlot, ...trigger] : []),
  ]
}
