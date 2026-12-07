// 物品卡「详情」页签的字段清单（登记表）：每类物品列哪几栏、每栏有哪些字段（相对 system 的路径，「.*」= 这一组下所有能改的字段）。
// 清单照官方 dnd5e 6.1 `templates/items/details/details-<类型>.hbs` 逐个读出来的（武器 / 装备 / 消耗品 / 工具 / 容器 / 战利品），
// 字段名字、选项名由官方字段定义给；这里只决定「摆哪些、怎么分栏」。官方模板里「魔法才出现」的同调与加值，这里一律摆出来（没标魔法的物品也能手动设）。
// 官方模板里载具相关的字段（船员、速度、掩护…）不在人物手里的物品上摆。
export interface CardSection { title: string; paths: string[]; /** 默认折起来 */ fold?: boolean }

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
}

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
