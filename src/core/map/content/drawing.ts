// 绘制能力登记表（P8-1 架构 §3 第 9 条）：现在的地图画法能画哪些读取结果，和读取器登记（sources/registry.ts）分开。
//   读取器只管「读出了什么」；这里只管「读出来的这一项现在画不画得了、怎么画」。新增一种画法（例如以后的 3D、PDF 页底图）只在这里登记一条，
//   不改读取器；画不了的照样能保存、能查询，只是显示一栏写明原因（能保存 / 能解析 / 能查询 / 能显示 / 能互动分开判断）。
import type { CatalogItem } from '../sources/types'

export interface DrawSpec {
  id: string
  label: string
  what: 'picture' | 'thing'
  /** 能不能当一层楼的底图（导入放置按这个把它放成层级）。 */
  levelBackground?: boolean
  /** geometry = 这一项有没有可画的几何（读取器报的结构 / 看过的对象；报不出 = null）。 */
  draws: (item: CatalogItem, geometry: boolean | null) => boolean
}

/** 浏览器图片元素直接能显示的类型（楼层底图 = 官方 Level.background.src）。 */
const BROWSER_IMAGES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'])

export const DRAWERS: readonly DrawSpec[] = [
  { id: 'level-image', label: '楼层底图图片（浏览器显示）', what: 'picture', levelBackground: true, draws: (it) => BROWSER_IMAGES.has(it.kind) },
  // 地理栅格（GeoTIFF 等浏览器放不了的栅格）：画布按视野向 GDAL 要一块一块的像素再上色（ui/map-next/raster-layer.ts），原值不改
  { id: 'raster-gdal', label: '地理栅格（GDAL 按视野取块）', what: 'picture', draws: (it) => it.kind === 'raster' },
  // 栅格瓦片（PMTiles / 瓦片目录 / 在线瓦片服务，画布 ui/map-next/tile-layers.ts、online-tile-layer.ts）：瓦片头写明是栅格编码（PNG / JPEG / WebP / AVIF）或是在线服务；矢量瓦片（MVT）还不画
  { id: 'tile-layers', label: '栅格瓦片（按级别取块）', what: 'picture', draws: (it) => { const h = it.detail.header as { tileType?: unknown } | undefined; return (typeof h?.tileType === 'number' && h.tileType >= 2 && h.tileType <= 5) || (!!it.detail.service && typeof it.detail.service === 'object') } },
  // 视频底图（画布 ui/map-next 视频叠加）：浏览器自己能播的
  { id: 'video-element', label: '视频底图（浏览器视频元素）', what: 'picture', draws: (it) => it.key === 'video' && /^video\//.test(it.kind) },
  { id: 'vector', label: '点线面要素（Leaflet 矢量）', what: 'thing', draws: (_it, geometry) => geometry === true },
]

/** 这一项现在由哪种画法画；画不了 = null。 */
export function drawerOf(item: CatalogItem, geometry: boolean | null = null): DrawSpec | null {
  return DRAWERS.find((d) => d.what === item.what && d.draws(item, geometry)) ?? null
}
