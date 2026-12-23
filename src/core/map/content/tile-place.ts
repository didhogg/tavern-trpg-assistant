// 导入时给瓦片底图层定「场景大小 + 配准」（P8-5B1）：瓦片底图没有图片宽高，大小和位置全由瓦片头里的缩放范围、经纬度范围决定。
//   算法在 core/map/tile-frame.ts（纯函数）；这里只把导入分析里读到的瓦片事实（content/facts.ts）和计划里的层对上。
import type { Georef } from '../georef'
import type { TileRange } from '../tile-frame'
import { spaceOfRange, unionRange } from './map-space'
import { baseItemOf, baseSource } from './bases'
import { tileFactOf } from './facts'
import { georefFromGdal, type ImportAnalysis } from './import'
import type { PlanLevel } from './plan'

/** 瓦片头没写范围时按整个网墨卡托世界算。 */
const WORLD: [number, number, number, number] = [-180, -85.0511287798066, 180, 85.0511287798066]

/** 这一层的几份瓦片底图的范围（只算栅格瓦片；矢量瓦片、视频没有这套框架）。 */
export function tileRangesOf(a: ImportAnalysis, l: Pick<PlanLevel, 'bases'>): TileRange[] {
  return (l.bases ?? []).flatMap((id) => {
    const it = baseItemOf(id, a.loaded[baseSource(id)]?.items), t = (it ? tileFactOf([it]) : undefined) ?? a.facts?.[baseSource(id)]?.tile
    return t && !/MVT|矢量/i.test(t.format) ? [{ minZoom: t.min, maxZoom: t.max, bounds: t.bounds ?? WORLD }] : []
  })
}

/** 这一层该有的场景大小和配准：栅格瓦片按瓦片头算（tile-frame.ts）；地理栅格（GeoTIFF 等）按它自己的尺寸和 GDAL 报的地理变换（场景 = 原图像素）。都不是 / 范围不合理 = null。 */
export function tileLevelFrame(a: ImportAnalysis, l: Pick<PlanLevel, 'bases'>, size?: { width: number; height: number }): { width: number; height: number; georef: Georef | null } | null {
  const range = unionRange(tileRangesOf(a, l).map((r) => r.bounds)), r = range && spaceOfRange(range, size ? { size } : {})
  if (r) return r
  for (const id of l.bases ?? []) {
    const it = a.loaded[baseSource(id)]?.items.find((x) => x.kind === 'raster')
    const gi = it?.detail as { size?: number[]; geoTransform?: unknown; coordinateSystem?: { wkt?: string } } | undefined
    const [width, height] = [gi?.size?.[0], gi?.size?.[1]]
    if (width && height) {
      const georef = georefFromGdal(gi!.geoTransform, gi!.coordinateSystem?.wkt)
      return { width, height, georef: georef ?? null }
    }
  }
  return null
}
