// 图层样式和现有画法用的几个形状（类型，没有逻辑）。

/** 一个分类：编号 = 分类列里的值。 */
export interface LayerCategory {
  id: string
  name: string
  groupId?: string
  /** 空 = 作者没写颜色，用图层的颜色。 */
  color: string
  icon?: string
  order?: number
  /** 图钉上写的一个字，和它的颜色（作者写的）。 */
  symbol?: string
  symbolColor?: string
}
export interface LayerCategoryGroup { id: string; name: string; order?: number }
/** 一个区块（现有画法和「附近」用的形状，场景像素）。 */
export interface LayerRegion { id: string; name: string; parentId?: string; labelX?: number; labelY?: number; polygons: Array<Array<[number, number]>> }
/** 一条路（场景像素）。 */
export interface LayerStreet { id: string; name: string; type?: string; points: Array<[number, number]> }
/** 一条网页链接（存档里 links[] 的一项）。 */
export type LayerLinkKind = 'wikipedia' | 'official' | 'review' | 'source' | 'custom'
export interface LayerLink { id: string; kind: LayerLinkKind; title: string; url: string; /** 用户抄下来的正文。 */ text?: string; fetchedAt?: number; status?: string }
/** 楼层上直接写着的瓦片底图（0.6.93 以前的存档；新导入的瓦片都走来源记录）。 */
export interface LevelTiles {
  template: string; remoteTemplate?: string
  minZoom: number; maxZoom: number; xMin: number; yMin: number; count: number
  backgroundColor?: string
  projection?: 'grid' | 'webmercator'
  worldBounds?: { minX: number; maxX: number; minY: number; maxY: number }
}
