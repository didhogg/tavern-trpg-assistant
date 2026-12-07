/** 人物页组头「＋ 从库添加」带给选择页的分类限制：物品按作者算的官方类型（kind），法术按环（level）；label 是「只看…」那句里的名字。 */
export interface PickScope { label: string; kind?: string; level?: number }
