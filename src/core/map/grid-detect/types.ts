// 识别结果和格子种类的写法，取自 Atlas VTT 0.12.1（AGPL-3.0-only）src/app/grid/GridSystem.ts 的 GridType、src/app/pixi/gridAlignmentMath.ts 的 AlignmentResult。
import type { MapStretch } from './mapStretch'

export type GridType = 'square' | 'hex-horizontal' | 'hex-vertical'

export interface AlignmentResult {
  cellSize: number
  offsetX: number
  offsetY: number
  /** hex-horizontal = 平顶（列），hex-vertical = 尖顶（行）。 */
  gridType?: GridType
  maxResidual?: number
  /** 认出的格线有几成压在图上的线上（0–1）。 */
  confidence?: number
  /** 图要这样拉正、拉伸，格子才是正的；大小和偏移都是在拉过的那张图上量的。 */
  mapStretch?: MapStretch
}
