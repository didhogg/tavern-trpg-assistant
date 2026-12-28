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
  /** 官方页不画也照样摆的（路径）。 */
  always?: string[]
  /** 自定义物品小窗里只摆这几个；不给 = 和物品卡一样；空数组 = 小窗里没有这一栏。 */
  quick?: string[]
  /** 几个字段并成一行：label = 这一行的名字。没并进来的照旧一个一行。 */
  rows?: Array<{ label: string; paths: string[] }>
  /** 默认折起来的栏，什么时候改成默认展开（has = 官方页有没有画这个字段）。 */
  openWhen?: (has: (path: string) => boolean) => boolean
  /** 这些字段要有某项属性才起作用（字段相对路径 → 属性键）：改成有值时自动勾上，取消后给提示。 */
  needs?: Record<string, string>
}

/** 六类物品的登记助手：统一带「官方页不画也照样摆」的路径。 */
const ALWAYS = ['rarities', 'attunement', 'magicalBonus', 'armor.magicalBonus', 'uses.max', 'uses.recovery', 'uses.autoDestroy']
const NEEDS = { attunement: 'mgc', magicalBonus: 'mgc', 'armor.magicalBonus': 'mgc' }
const itemSection = (sec: Omit<CardSection, 'always' | 'needs'>): CardSection => ({ ...sec, always: ALWAYS, needs: NEEDS })
/** 内部编号这一栏玩家一般不用动：折起来，写明是什么（驾驶员 12-07：识别符对玩家毫无意义，不摆在正文里）。 */
const ADVANCED: CardSection = { title: '高级（内部编号，一般不用改）', paths: ['identifier'], fold: true }
const ITEM_ADVANCED: CardSection = { ...ADVANCED, quick: [], always: ALWAYS, needs: NEEDS }
/** 伤害栏的七个字段（武器基础 / 两用、消耗品弹药伤害共用）。 */
const damagePaths = (base: string, types = true): string[] => ['number', 'denomination', 'bonus', ...(types ? ['types'] : []), 'modifiers', 'custom.enabled', 'custom.formula'].map((k) => `${base}.${k}`)
const damageRow = (base: string, label: string): { label: string; paths: string[] } => ({ label, paths: [`${base}.number`, `${base}.denomination`, `${base}.bonus`] })

/** 物品卡详情 / 自定义物品小窗：这几格一变就重新取字段表（相对 system 的路径）。 */
export const DETAIL_STRUCTURAL = ['type.value', 'properties', 'damage.base.custom.enabled', 'damage.versatile.custom.enabled']

export const DETAIL_SECTIONS: Record<string, CardSection[]> = {
  weapon: [
    itemSection({ title: '武器', paths: ['type.value', 'type.baseItem', 'proficient', 'mastery', 'properties'], quick: ['type.baseItem', 'properties'] }),
    itemSection({ title: '伤害', paths: damagePaths('damage.base'), rows: [damageRow('damage.base', '伤害')], quick: ['damage.base.number', 'damage.base.denomination', 'damage.base.bonus', 'damage.base.types'] }),
    itemSection({ title: '两用伤害', paths: damagePaths('damage.versatile', false), rows: [damageRow('damage.versatile', '两用伤害')], quick: ['damage.versatile.number', 'damage.versatile.denomination', 'damage.versatile.bonus'] }),
    itemSection({ title: '弹药与射程', paths: ['ammunition.type', 'range.value', 'range.long', 'range.units', 'range.reach'], rows: [{ label: '射程', paths: ['range.value', 'range.long', 'range.units'] }], quick: ['ammunition.type', 'range.value', 'range.long', 'range.units', 'range.reach'] }),
    itemSection({ title: '魔法、同调与次数', paths: ['rarities', 'attunement', 'attuned', 'magicalBonus', 'uses.max', 'uses.recovery'], fold: true, quick: ['attunement', 'magicalBonus', 'uses.max', 'uses.recovery'] }),
    ITEM_ADVANCED,
  ],
  equipment: [
    itemSection({ title: '装备', paths: ['type.value', 'type.baseItem', 'proficient', 'properties'], quick: ['type.baseItem', 'properties'] }),
    itemSection({ title: '护甲', paths: ['armor.value', 'armor.dex', 'strength'], quick: ['armor.value', 'armor.dex', 'strength'] }),
    itemSection({ title: '魔法、同调与次数', paths: ['rarities', 'attunement', 'attuned', 'armor.magicalBonus', 'uses.max', 'uses.recovery'], fold: true, openWhen: (has) => !has('armor.value'), quick: ['attunement', 'armor.magicalBonus', 'uses.max', 'uses.recovery'] }),
    ITEM_ADVANCED,
  ],
  consumable: [
    itemSection({ title: '消耗品', paths: ['type.value', 'type.subtype', 'properties'], quick: ['type.subtype', 'properties'] }),
    itemSection({ title: '次数', paths: ['uses.max', 'uses.recovery', 'uses.autoDestroy'], quick: ['uses.max', 'uses.recovery', 'uses.autoDestroy'] }),
    itemSection({ title: '弹药伤害', paths: ['damage.replace', ...damagePaths('damage.base')], rows: [damageRow('damage.base', '伤害')], quick: ['damage.replace', 'damage.base.number', 'damage.base.denomination', 'damage.base.bonus', 'damage.base.types'] }),
    itemSection({ title: '魔法与同调', paths: ['rarities', 'attunement', 'attuned', 'magicalBonus'], fold: true, quick: ['attunement', 'magicalBonus'] }),
    ITEM_ADVANCED,
  ],
  tool: [
    itemSection({ title: '工具', paths: ['type.value', 'type.baseItem', 'properties', 'proficient', 'ability', 'bonus'], quick: ['type.baseItem', 'properties', 'ability', 'bonus'] }),
    itemSection({ title: '魔法、同调与次数', paths: ['rarities', 'attunement', 'attuned', 'uses.max', 'uses.recovery'], fold: true, quick: ['attunement', 'uses.max', 'uses.recovery'] }),
    ITEM_ADVANCED,
  ],
  container: [
    itemSection({ title: '容器', paths: ['properties'], quick: ['properties'] }),
    itemSection({ title: '容量', paths: ['capacity.count', 'capacity.weight.value', 'capacity.weight.units', 'capacity.volume.value', 'capacity.volume.units'], rows: [{ label: '最多装重', paths: ['capacity.weight.value', 'capacity.weight.units'] }, { label: '最大容积', paths: ['capacity.volume.value', 'capacity.volume.units'] }], quick: ['capacity.count', 'capacity.weight.value', 'capacity.weight.units'] }),
    itemSection({ title: '魔法与同调', paths: ['rarities', 'attunement', 'attuned'], fold: true, quick: ['attunement'] }),
    ITEM_ADVANCED,
  ],
  loot: [
    itemSection({ title: '战利品', paths: ['type.value', 'properties', 'rarities'], quick: [] }),
    ITEM_ADVANCED,
  ],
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
/** 字段表交给登记表判断「这一格摆不摆」的两样：官方页画没画（undefined = 详情页没拼出来，当作显示）、有没有可选项。 */
export interface SectionProbe {
  onPage?: (path: string) => boolean | undefined
  hasChoices?: (path: string) => boolean
}
/**
 * 这件物品现在要摆的详情栏：按每栏的 when / omit 筛（登记表里声明条件，模板里不写类型判断）。
 * 给了 probe：一个字段摆不摆按登记表 → always → onPage === false 就不摆 → 有没有选项；空栏连标题一起不出现。
 */
export function visibleSections(type: string, system: any, ctx: any, probe?: SectionProbe): CardSection[] {
  return (DETAIL_SECTIONS[type] ?? []).filter((sec) => !sec.when || sec.when(system)).map((sec) => {
    const off = new Set(sec.omit?.(system, ctx) ?? [])
    let paths = sec.paths.filter((p) => !off.has(p))
    if (probe) {
      const always = new Set(sec.always ?? [])
      paths = paths.filter((p) => always.has(p) || probe.onPage?.(p) !== false)
      if (probe.hasChoices) paths = paths.filter((p) => probe.hasChoices!(p))
    }
    const rows = sec.rows?.map((r) => ({ ...r, paths: r.paths.filter((p) => paths.includes(p)) })).filter((r) => r.paths.length)
    return { ...sec, paths, ...(rows ? { rows } : {}) }
  }).filter((sec) => !probe || sec.paths.length > 0)
}
/** 这一栏默认展不展开（openWhen 的 has = 官方页有没有画这个字段；详情页没拼出来时按显示算）。 */
export function sectionOpen(sec: CardSection, probe?: SectionProbe): boolean {
  return sec.openWhen ? sec.openWhen((path) => probe?.onPage?.(path) !== false) : false
}
/** 自定义物品小窗里要摆的栏：每栏只留 quick（不给 = 和物品卡一样；空数组 = 小窗里没有这一栏）。 */
export function quickSections(type: string, system: any, ctx: any, probe?: SectionProbe): CardSection[] {
  return visibleSections(type, system, ctx, probe).flatMap((sec) => {
    const paths = (sec.quick ?? sec.paths).filter((p) => sec.paths.includes(p))
    if (!paths.length) return []
    const rows = sec.rows?.map((r) => ({ ...r, paths: r.paths.filter((p) => paths.includes(p)) })).filter((r) => r.paths.length)
    return [{ ...sec, paths, ...(rows ? { rows } : {}) }]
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
