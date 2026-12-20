// 导入时给瓦片底图层定「场景大小 + 配准」（P8-5B1）：瓦片底图没有图片宽高，大小和位置全由瓦片头里的缩放范围、经纬度范围决定。
//   算法在 core/map/tile-frame.ts（纯函数）；这里只把导入分析里读到的瓦片事实（content/facts.ts）和计划里的层对上。
import type { Georef } from '../georef'
import { frameForRanges, type TileRange } from '../tile-frame'
import type { ImportAnalysis } from './import'
import type { PlanLevel } from './plan'

/** 瓦片头没写范围时按整个网墨卡托世界算。 */
const WORLD: [number, number, number, number] = [-180, -85.0511287798066, 180, 85.0511287798066]

/** 这一层的几份瓦片底图的范围（只算栅格瓦片；矢量瓦片、视频没有这套框架）。 */
export function tileRangesOf(a: ImportAnalysis, l: Pick<PlanLevel, 'bases'>): TileRange[] {
  return (l.bases ?? []).flatMap((id) => {
    const t = a.facts?.[id]?.tile
    return t && !/MVT|矢量/i.test(t.format) ? [{ minZoom: t.min, maxZoom: t.max, bounds: t.bounds ?? WORLD }] : []
  })
}

/** 这一层该有的场景大小和配准；这一层没有栅格瓦片底图、或范围不合理 = null。 */
export function tileLevelFrame(a: ImportAnalysis, l: Pick<PlanLevel, 'bases'>): { width: number; height: number; georef: Georef } | null {
  const r = frameForRanges(tileRangesOf(a, l))
  return r ? { width: r.width, height: r.height, georef: r.georef } : null
}
