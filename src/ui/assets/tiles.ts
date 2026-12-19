// 一格素材（A15 小卡 / 列表行 / 选择器共用）：就是素材目录交回的一格（CatalogItem），来源不同、点「使用」时怎么取不同，但画法、选中、灰禁一样。
import type { CatalogItem } from '../../core/assets/catalog'

export type Tile = CatalogItem
export const svgUrl = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
