// 物品卡「详情」页签的字段清单（登记表）：每类物品列哪几栏、每栏有哪些字段（相对 system 的路径，「.*」= 这一组下所有能改的字段）。
// 清单照官方 dnd5e 6.1 `templates/items/details/details-<类型>.hbs` 逐个读出来的（武器 / 装备 / 消耗品 / 工具 / 容器 / 战利品），
// 字段名字、选项名由官方字段定义给；这里只决定「摆哪些、怎么分栏」。官方模板里「魔法才出现」的同调与加值，这里一律摆出来（没标魔法的物品也能手动设）。
// 官方模板里载具相关的字段（船员、速度、掩护…）不在人物手里的物品上摆。
export interface CardSection { title: string; paths: string[] }

const MAGIC = (...extra: string[]): CardSection => ({ title: '魔法', paths: ['attunement', 'attuned', ...extra] })
const DAMAGE = (title: string, base: string): CardSection => ({ title, paths: [`${base}.*`] })

export const DETAIL_SECTIONS: Record<string, CardSection[]> = {
  weapon: [
    { title: '武器', paths: ['identifier', 'type.value', 'type.baseItem', 'proficient', 'mastery', 'properties'] },
    MAGIC('magicalBonus'),
    { title: '弹药与射程', paths: ['ammunition.type', 'range.value', 'range.long', 'range.reach', 'range.units'] },
    DAMAGE('伤害', 'damage.base'),
    DAMAGE('两用伤害', 'damage.versatile'),
  ],
  equipment: [
    { title: '装备', paths: ['identifier', 'type.value', 'type.baseItem', 'proficient', 'properties'] },
    { title: '护甲', paths: ['armor.value', 'armor.dex', 'strength'] },
    MAGIC('armor.magicalBonus'),
  ],
  consumable: [
    { title: '消耗品', paths: ['identifier', 'type.value', 'type.subtype', 'properties'] },
    MAGIC('magicalBonus'),
    { title: '弹药伤害', paths: ['damage.replace', 'damage.base.*'] },
  ],
  tool: [
    { title: '工具', paths: ['identifier', 'type.value', 'type.baseItem', 'properties', 'proficient', 'ability', 'bonus'] },
    MAGIC(),
  ],
  container: [
    { title: '容器', paths: ['identifier', 'properties'] },
    MAGIC(),
    { title: '容量', paths: ['capacity.count', 'capacity.volume.value', 'capacity.volume.units', 'capacity.weight.value', 'capacity.weight.units'] },
  ],
  loot: [{ title: '战利品', paths: ['identifier', 'type.value', 'type.subtype', 'properties'] }],
}

/** 「说明」页签的字段。 */
export const DESCRIPTION_SECTIONS: CardSection[] = [{ title: '说明', paths: ['description.value'] }]

/** 头部条与开关：每一项写到物品的哪个字段（物品卡先暂存，保存时一次写）。 */
export const HEAD_PATHS = {
  quantity: 'system.quantity', weight: 'system.weight.value', price: 'system.price.value', spent: 'system.uses.spent',
  equipped: 'system.equipped', attuned: 'system.attuned', identified: 'system.identified', container: 'system.container',
  actionList: 'flags.tavern-trpg.actionList',
} as const
export type HeadKey = keyof typeof HEAD_PATHS
