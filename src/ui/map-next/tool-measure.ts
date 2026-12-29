// T1 测距的纯计算（设计 D03 T1、D03-M3 第 3 条）。不虚构尺数：没校准只说「占图宽 X.X%」。
import { formatCellDistance, type GridSpec, type Pt } from '../../core/map/grid'
import { pathCost, ruledCells } from '../../core/map/path-cost'

export const pathPx = (pts: readonly Pt[]): number => { let n = 0; for (let k = 1; k < pts.length; k++) n += Math.hypot(pts[k]!.x - pts[k - 1]!.x, pts[k]!.y - pts[k - 1]!.y); return n }
export const widthPercent = (px: number, sceneW: number): string => (sceneW > 0 ? `占图宽 ${((px / sceneW) * 100).toFixed(1)}%` : '比例未校准')

/** 读数：已校准 =「≈ 45 尺（9.0 格）」或无单位「9.0 格」；没校准 =「占图宽 12.4%」。distance = 体系规则算好的距离，没有就按这张图的对角线规则。 */
export function measureText(pts: readonly Pt[], grid: GridSpec | null, sceneW: number, distance?: number, rise: { from: number; to: number } | null = null): string {
  if (pts.length < 2) return ''
  // 端点落在棋子上、两头高度不一样：算立体距离（高差记在最后一段）
  if (grid && rise && rise.from !== rise.to) {
    const step = grid.distance || 5, cells = pathCost(grid, pts, grid.diagonals ?? 'equidistant', () => 1, false, pts.map((_, i) => (i === pts.length - 1 ? rise.to : rise.from) / step)).cells
    return `${formatCellDistance(cells, grid)}（高差 ${Math.abs(rise.to - rise.from)}）`
  }
  if (grid) return formatCellDistance(ruledCells(grid, pts), grid, distance)
  return widthPercent(pathPx(pts), sceneW)
}
/** 分段读数（折线 ≥2 段时标在各段中点）：比总读数短，不带「≈」。 */
export function segmentText(a: Pt, b: Pt, grid: GridSpec | null, sceneW: number): string {
  if (grid) return formatCellDistance(ruledCells(grid, [a, b]), grid).replace(/^≈ /, '')
  const px = Math.hypot(b.x - a.x, b.y - a.y)
  return `${((px / Math.max(1, sceneW)) * 100).toFixed(1)}%`
}
/** 分段明细（底部工作台）：① 起点 → 拐点1：15 尺（3.0 格）… */
export function segmentLines(pts: readonly Pt[], grid: GridSpec | null, sceneW: number): string[] {
  const out: string[] = []
  for (let k = 1; k < pts.length; k++) {
    const from = k === 1 ? '起点' : `拐点${k - 1}`
    const to = k === pts.length - 1 ? '终点' : `拐点${k}`
    out.push(`${'①②③④⑤⑥⑦⑧⑨⑩'[k - 1] ?? `(${k})`} ${from} → ${to}：${segmentText(pts[k - 1]!, pts[k]!, grid, sceneW)}`)
  }
  return out
}
