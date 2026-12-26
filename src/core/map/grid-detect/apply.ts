// 识别结果 → 本插件的带小数格子（grid.ts ExactGrid）。
//   识别是在「把图拉正、拉伸之后」的坐标里给的（mapStretch.ts imageToWorld：图绕中心转正，再沿一个方向拉长），这里换回原图像素，
//   再按底图在画布上摆多大（场景宽高 ÷ 原图宽高）换成插件画布坐标。
import { homeExact, normalExact, officialHexTopLeft, type ExactGrid, type GridSpec, type GridType } from '../grid'
import { NO_STRETCH, worldToImage, type ImageSize } from './mapStretch'
import type { AlignmentResult } from './types'

/** 把握低于它当没认出来（实测认对的最低 0.31，认错的都在 0.25 以下，执行规划 §7.2）。 */
export const MIN_CONFIDENCE = 0.3

/** 认出来的能不能用：只收六边形，把握够。认成方格也当没认出来。 */
export const usable = (r: AlignmentResult | null | undefined): r is AlignmentResult =>
  !!r && (r.gridType === 'hex-horizontal' || r.gridType === 'hex-vertical') && (r.confidence ?? 0) >= MIN_CONFIDENCE && r.cellSize > 0

/**
 * image = 识别时说的原图宽高；scene = 这张图在画布上铺多大；now = 现在的网格种类（同一朝向、原来是「偶」的继续写「偶」，别的一律「奇」）。
 */
export function detectedGrid(r: AlignmentResult, image: ImageSize, scene: ImageSize, now: GridType): ExactGrid {
  const rows = r.gridType === 'hex-vertical' // hex-horizontal = 平顶（官方「列」），hex-vertical = 尖顶（官方「行」）
  const type: GridType = rows ? (now === 3 ? 3 : 2) : (now === 5 ? 5 : 4)
  const stretch = r.mapStretch ?? NO_STRETCH
  // 识别给的偏移 = 某一格外框左上角；换成官方第 (0,0) 格的左上角：减掉一个没有错开的格子的左上角（奇 = 第 (1,1) 格，偶 = 第 (0,0) 格）
  const at = type === 2 || type === 4 ? { i: 1, j: 1 } : { i: 0, j: 0 }
  const tl = officialHexTopLeft({ type, size: r.cellSize, exact: { type, size: r.cellSize, x: 0, y: 0, stretchX: 1, stretchY: 1, rotation: 0 } } as GridSpec, at)
  const origin = worldToImage({ x: r.offsetX - tl.x, y: r.offsetY - tl.y }, image, stretch)
  const kx = scene.width / image.width, ky = scene.height / image.height
  return homeExact(normalExact({ type, size: r.cellSize, x: origin.x * kx, y: origin.y * ky, stretchX: kx / stretch.x, stretchY: ky / stretch.y, rotation: stretch.rotation ?? 0 }))
}
