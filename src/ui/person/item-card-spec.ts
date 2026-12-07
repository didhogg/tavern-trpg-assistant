// 物品卡「详情」页签的字段清单（登记表）：每类物品列哪几栏、每栏有哪些字段（相对 system 的路径，「.*」= 这一组下所有能改的字段）。
// 清单照官方 dnd5e 6.1 `templates/items/details/details-<类型>.hbs` 逐个读出来的（武器 / 装备 / 消耗品 / 工具 / 容器 / 战利品），
// 字段名字、选项名由官方字段定义给；这里只决定「摆哪些、怎么分栏」。官方模板里「魔法才出现」的同调与加值，这里一律摆出来（没标魔法的物品也能手动设）。
// 官方模板里载具相关的字段（船员、速度、掩护…）不在人物手里的物品上摆。
// 法术也用这台卡（12-07）：官方 details-spell.hbs / Tidy5e ItemSpellDetailsTab 的分栏，选项由小窗字段选项登记（commands-fields.ts）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
export interface CardSection {
  title: string; paths: string[]
  /** 默认折起来 */
  fold?: boolean
  /** 这一栏什么时候出现（不给 = 总是）：例 法术的「材料」栏只在有材料成分时出现（照官方 details-spell.hbs 的 {{#if properties.material}}）。 */
  when?: (system: any) => boolean
  /** 这一栏里按条件不摆的字段（路径）：例 不能准备的施法方式没有「准备状态」。ctx = 官方每件物品的显示上下文（preparation.applicable = 这件法术能准备）。 */
  omit?: (system: any, ctx: any) => string[]
}

const MAGIC = (...extra: string[]): CardSection => ({ title: '魔法', paths: ['attunement', 'attuned', ...extra], fold: true })
/** 内部编号这一栏玩家一般不用动：折起来，写明是什么（驾驶员 12-07：识别符对玩家毫无意义，不摆在正文里）。 */
const ADVANCED: CardSection = { title: '高级（内部编号，一般不用改）', paths: ['identifier'], fold: true }
const DAMAGE = (title: string, base: string): CardSection => ({ title, paths: [`${base}.*`] })

export const DETAIL_SECTIONS: Record<string, CardSection[]> = {
  weapon: [
    { title: '武器', paths: ['type.value', 'type.baseItem', 'proficient', 'mastery', 'properties'] },
    { title: '弹药与射程', paths: ['ammunition.type', 'range.value', 'range.long', 'range.reach', 'range.units'] },
    DAMAGE('伤害', 'damage.base'),
    DAMAGE('两用伤害', 'damage.versatile'),
    MAGIC('magicalBonus'),
    ADVANCED,
  ],
  equipment: [
    { title: '装备', paths: ['type.value', 'type.baseItem', 'proficient', 'properties'] },
    { title: '护甲', paths: ['armor.value', 'armor.dex', 'strength'] },
    MAGIC('armor.magicalBonus'),
    ADVANCED,
  ],
  consumable: [
    { title: '消耗品', paths: ['type.value', 'type.subtype', 'properties'] },
    { title: '弹药伤害', paths: ['damage.replace', 'damage.base.*'] },
    MAGIC('magicalBonus'),
    ADVANCED,
  ],
  tool: [
    { title: '工具', paths: ['type.value', 'type.baseItem', 'properties', 'proficient', 'ability', 'bonus'] },
    MAGIC(),
    ADVANCED,
  ],
  container: [
    { title: '容器', paths: ['properties'] },
    { title: '容量', paths: ['capacity.count', 'capacity.volume.value', 'capacity.volume.units', 'capacity.weight.value', 'capacity.weight.units'] },
    MAGIC(),
    ADVANCED,
  ],
  loot: [{ title: '战利品', paths: ['type.value', 'type.subtype', 'properties'] }, ADVANCED],
  // 法术：照 Tidy5e ItemSpellDetailsTab / 官方 details-spell.hbs（识别符折进高级；施放 = 官方的施放时间 / 射程 / 持续 / 目标四组）
  spell: [
    { title: '法术', paths: ['level', 'school', 'properties'] },
    { title: '材料', paths: ['materials.*'], when: (system) => hasProperty(system, 'material') },
    { title: '施放', paths: ['activation.*', 'range.*', 'duration.*', 'target.*'] },
    { title: '准备', paths: ['method', 'prepared', 'sourceItem', 'ability'], omit: (_system, ctx) => (ctx?.preparation?.applicable ? [] : ['prepared']) },
    ADVANCED,
  ],
  // 特性（专长 / 职业 / 种族 / 背景特性）：照官方 details-feat.hbs / Tidy5e ItemFeatDetailsTab；载具才有的「掩护 / crewed」不摆
  feat: [
    { title: '特性', paths: ['type.value', 'type.subtype', 'requirements', 'properties'] },
    { title: '次数', paths: ['uses.max', 'uses.spent', 'uses.recovery'] },
    ADVANCED,
  ],
}
const hasProperty = (system: any, key: string): boolean => (Array.isArray(system?.properties) ? system.properties : [...(system?.properties ?? [])]).includes(key)
/** 这一类有物品卡（登记在上面的 DETAIL_SECTIONS）：「编辑」「调整动作」开卡，没有的开通用的字段窗口。 */
export const hasCard = (type: string): boolean => type in DETAIL_SECTIONS
/** 这件物品现在要摆的详情栏：按每栏的 when / omit 筛（登记表里声明条件，模板里不写类型判断）。 */
export function visibleSections(type: string, system: any, ctx: any): CardSection[] {
  return (DETAIL_SECTIONS[type] ?? []).filter((sec) => !sec.when || sec.when(system)).map((sec) => {
    const off = new Set(sec.omit?.(system, ctx) ?? [])
    return off.size ? { ...sec, paths: sec.paths.filter((p) => !off.has(p)) } : sec
  })
}
/** 详情页开头那句说明里这一类叫什么（没登记 = 物品）。 */
export const KIND_NOUN: Record<string, string> = { spell: '法术', feat: '特性' }
/** 说那一类时用的量词（没登记 = 件）。 */
export const KIND_COUNTER: Record<string, string> = { spell: '个', feat: '条' }
/** 「这个法术 / 这条特性 / 这件物品」：菜单、按钮、窗口标题共用。 */
export const kindPhrase = (type: string): string => `这${KIND_COUNTER[type] ?? '件'}${KIND_NOUN[type] ?? '物品'}`

export type ItemTab = 'desc' | 'detail' | 'acts' | 'effects'
/**
 * 每类物品有哪几个页签（登记表，照 Tidy5e ItemSheetQuadroneRuntime 的 defaultTabs；官方数据模型也一致：
 * 战利品、容器的 system 里没有 activities，所以没有「活动」页；Tidy5e 给它们也不放「效果」）。没登记的类别只给说明 + 详情。
 */
export const ITEM_TABS: Record<string, ItemTab[]> = {
  weapon: ['desc', 'detail', 'acts', 'effects'],
  equipment: ['desc', 'detail', 'acts', 'effects'],
  consumable: ['desc', 'detail', 'acts', 'effects'],
  tool: ['desc', 'detail', 'acts', 'effects'],
  loot: ['desc', 'detail'],
  container: ['desc', 'detail'],
  spell: ['desc', 'detail', 'acts', 'effects'],
  feat: ['desc', 'detail', 'acts', 'effects'],
}
export const itemTabs = (type: string): ItemTab[] => ITEM_TABS[type] ?? ['desc', 'detail']

/** 「说明」页签的字段。 */
export const DESCRIPTION_SECTIONS: CardSection[] = [{ title: '说明', paths: ['description.value'] }]

/** 头部条与开关：每一项写到物品的哪个字段（物品卡先暂存，保存时一次写）。 */
export const HEAD_PATHS = {
  quantity: 'system.quantity', weight: 'system.weight.value', price: 'system.price.value', spent: 'system.uses.spent',
  equipped: 'system.equipped', attuned: 'system.attuned', identified: 'system.identified', container: 'system.container',
  actionList: 'flags.tavern-trpg.actionList',
} as const
export type HeadKey = keyof typeof HEAD_PATHS
