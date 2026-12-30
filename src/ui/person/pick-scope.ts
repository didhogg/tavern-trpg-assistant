/** 人物页组头「＋ 从库添加」带给选择页的分类限制：物品按作者算的官方类型（kind），法术按环（level）；label 是「只看…」那句里的名字。 */
export interface PickScope { label: string; kind?: string; level?: number }
/** 从施法卡的戏法 / 已学数字点进来的：归哪个职业、哪一类、标题里的职业名和最初的“还能学 N 个”。 */
export interface SpellPickTarget { itemId: string; kind: 'cantrips' | 'known'; label: string; remaining?: number }
