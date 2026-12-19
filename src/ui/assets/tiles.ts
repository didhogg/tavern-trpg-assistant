// 选择器里的一格（A15 素材小卡的数据）：来源不同、点「使用」时怎么取不同，但画法、选中、灰禁一样。
import type { AssetCard } from '../../core/assets/records'
import type { PickInput } from '../../core/assets/center'

export interface Tile {
  key: string
  /** 第一行：名字（条目名 / 卡名 / 图标名）。 */
  name: string
  /** 第二行：图题或角色（资料库）、分类（我的素材）。 */
  sub?: string
  /** 显示地址候选：本机文件 / 网址；资料库图有好几个（按顺序试）。 */
  srcs: string[]
  copy?: string
  /** 内置图标：直接给 SVG 文字，显示用 data: 地址。 */
  svg?: string
  /** 点「使用」时交给 AssetCenter.pick 的东西。 */
  input: PickInput
  card?: AssetCard
  /** 灰禁的原因（格式不合适、这个战役没开这本书……）；有就不能「使用」，但仍可看大图。 */
  disabled?: string
  /** 角标（在线 link / 资料库 / 内置）。 */
  badge?: 'link' | 'library' | 'builtin'
  /** 右下角最关键的一项（棋子 = 占格），其他用途不显示。 */
  corner?: string
  /** 已经存过卡了（资料库图的「已存」小字）。 */
  saved?: boolean
}

export const svgUrl = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
