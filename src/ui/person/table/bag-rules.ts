// 背包物品的共用判断（第 4 批）：未鉴定只在这里认，所有地方都问这一处。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
export interface BagItemLike { type?: string; system?: any; labels?: any; flags?: any }

/** 物品自己的 system。 */
export const itemSystem = (item: any): any => item?.system ?? {}

/** 未鉴定：只认物品自己的 system.identified === false（全知 / 限知一样）。 */
export const isUnidentified = (item: any): boolean => itemSystem(item).identified === false

/** 能不能点开库资料：未鉴定一律不给入口。 */
export const canOpenLibrary = (item: any, hasRef: boolean): boolean => !!hasRef && !isUnidentified(item)

/** 物品是不是容器（只看 type）。 */
export const isContainer = (item: any): boolean => String(item?.type ?? '') === 'container'

/** 物品自己的大类（官方 item.type）。 */
export const itemKind = (item: any): string => String(item?.type ?? '')

/** 细分类的键：大类 + system.type.value（避免跨大类撞键）。 */
export const itemSubtypeKey = (item: any): string => `${itemKind(item)}:${String(itemSystem(item).type?.value ?? '')}`

/** 细分类的显示名：与官方副标题同一来源 system.type.label；没有归「其他」。 */
export function itemSubtypeLabel(item: any): string {
  const t = itemSystem(item).type
  return String(t?.label || t?.value || '').trim() || '其他'
}

/** 物品自己的魔法字段（官方物理物品属性 mgc）。 */
export const itemIsMagical = (item: any): boolean => {
  const props = itemSystem(item).properties
  const list = Array.isArray(props) ? props : props instanceof Set ? [...props] : props && typeof props === 'object' ? Object.keys(props) : []
  return list.map(String).includes('mgc')
}

/** 物品自己的需同调字段（attunement 有值就算）。 */
export const itemNeedsAttune = (item: any): boolean => {
  const v = itemSystem(item).attunement
  if (typeof v === 'string') return v.trim() !== ''
  return !!v
}

/** 已装备（官方 equipped 字段）。 */
export const itemIsEquipped = (item: any): boolean => itemSystem(item).equipped === true

/** 物品的稀有度原值（system.rarities 数组的第一项；没有 = 空串）。 */
export const itemRarityRaw = (item: any): string => {
  const r = itemSystem(item).rarities
  const list = Array.isArray(r) ? r : r instanceof Set ? [...r] : r ? [r] : []
  const first = list.find((x) => x !== null && x !== undefined && String(x).trim() !== '')
  return first === undefined ? '' : String(first)
}
