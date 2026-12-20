// 读栅格原值的结果怎么说（设计 §8A.2；和 P8-4 B2-3 读数值小窗同一口径）：有值（有 / 没有单位）、0、无数据、不在影像范围内、读不出。纯函数。
export interface BandMeta { noData: number | null; unit: string | null }

/** 一个波段在一个位置的结果文字；v = 读到的原值（NaN / undefined = 读不出）。 */
export function bandResultText(v: number | undefined, meta: BandMeta | undefined): string {
  if (v === undefined || Number.isNaN(v)) return '读不出这个位置的数值'
  if (meta && meta.noData !== null && v === meta.noData) return `这个位置在文件里标记为无数据（无数据值 = ${meta.noData}）`
  if (v === 0) return '0（文件里就是 0，不是无数据）'
  return meta?.unit ? `${v} ${meta.unit}` : String(v)
}

/** 点在图上的场景像素 → 栅格像素（场景大小和栅格大小不一样时按比例）；不在影像范围内 = null。 */
export function rasterPixelAt(p: { x: number; y: number }, scene: { width: number; height: number }, raster: { width: number; height: number }): { x: number; y: number } | null {
  if (!(scene.width > 0 && scene.height > 0 && raster.width > 0 && raster.height > 0)) return null
  const x = Math.floor((p.x * raster.width) / scene.width), y = Math.floor((p.y * raster.height) / scene.height)
  return x >= 0 && x < raster.width && y >= 0 && y < raster.height ? { x, y } : null
}

/** 引导条上的一行：每个波段「第 N 个波段：…」，全部列出（不收进「更多」）。 */
export const bandsLine = (name: string, results: readonly string[]): string => `点地图读数值 · ${name} · ${results.map((r, i) => `第 ${i + 1} 个波段：${r}`).join(' · ')}`
