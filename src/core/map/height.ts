// 查高度（P8-F，勘测 §5.3 ③）：全插件只有这一个口子——平面着色、测距爬升、行程耗时、AI 位置文字、以后的 3D 视图都调它。
//   高度 = 这一点所在的高度栅格层（rasters.ts，role = 'height'）读出的像素值 × scale + offset；单位记在栅格层 units。
//   读像素交给「取样器」（按文件格式登记：GeoTIFF / 灰度 PNG 等，F-C 接上）；没有取样器、没有高度层、落在范围外、无值 = null。
import type { MapRaster } from './rasters'
import { rastersOn } from './rasters'

/** 取样器：给栅格层和归一化位置（u 左→右 0..1，v 上→下 0..1），交回原始像素值；读不了 = null（换下一个取样器）。 */
export type HeightSampler = (raster: MapRaster, u: number, v: number) => number | null

const samplers: HeightSampler[] = []
/** 登记一个取样器（按格式各登一个；先登的先试）。 */
export function registerHeightSampler(s: HeightSampler): () => void {
  samplers.push(s)
  return () => { const i = samplers.indexOf(s); if (i >= 0) samplers.splice(i, 1) }
}

/** 场景像素 (x, y) 的高度；没有 = null。 */
export function heightAt(rasters: readonly MapRaster[], scene: string, level: string | null, x: number, y: number): { value: number; units: string | null; raster: string } | null {
  const here = rastersOn(rasters, scene, level).filter((r) => r.role === 'height')
  // 后加的层盖在前面（同 layers 的画法顺序）
  for (const r of [...here].reverse()) {
    const { x: bx, y: by, w, h } = r.bounds
    const u = (x - bx) / w, v = (y - by) / h
    if (u < 0 || u > 1 || v < 0 || v > 1) continue
    for (const s of samplers) {
      const raw = s(r, u, v)
      if (raw === null || !Number.isFinite(raw)) continue
      const enc = r.encoding
      if (enc?.nodata !== undefined && enc.nodata !== null && raw === enc.nodata) return null
      return { value: enc ? raw * enc.scale + enc.offset : raw, units: r.units ?? null, raster: r.id }
    }
  }
  return null
}
