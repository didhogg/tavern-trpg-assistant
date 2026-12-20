// 地理栅格怎么上色（P8-5B1，设计 §8A.1）：自动显示，不加波段配置面板。纯函数，不碰 Leaflet / GDAL。
//   1 个波段 → 灰度（按整张图数值的最小最大拉伸）；带调色板 → 按调色板；3 或 4 个波段且 GDAL 报的颜色含义是红绿蓝（透明）→ 彩色；
//   其它多波段（作者没写哪几个是颜色）→ 只用第 1 个波段灰度，并写一句说明；无数据值一律画成透明。显示用的着色只影响画面，原值不变。
import type { RasterBand } from './sources/readers/gdal'

export type RasterMode =
  | { kind: 'gray'; band: number; note?: string }
  | { kind: 'palette'; band: number; colors: number[][] }
  | { kind: 'rgb'; r: number; g: number; b: number; a?: number }

export function rasterModeOf(bands: readonly RasterBand[]): RasterMode | null {
  if (!bands.length) return null
  const interp = (b: RasterBand): string => b.interp.toLowerCase()
  const first = bands[0]!
  if (bands.length === 1) return first.palette && first.colors.length ? { kind: 'palette', band: first.band, colors: first.colors } : { kind: 'gray', band: first.band }
  const r = bands.find((b) => /^red/.test(interp(b))), g = bands.find((b) => /^green/.test(interp(b))), b = bands.find((x) => /^blue/.test(interp(x)))
  const a = bands.find((x) => /^alpha/.test(interp(x)))
  if (r && g && b) return { kind: 'rgb', r: r.band, g: g.band, b: b.band, ...(a ? { a: a.band } : {}) }
  if (first.palette && first.colors.length) return { kind: 'palette', band: first.band, colors: first.colors }
  return { kind: 'gray', band: first.band, note: `这张影像有 ${bands.length} 个波段，没写明哪几个是颜色，暂时只用第 1 个波段灰度显示；查数值不受影响。` }
}

export interface Stretch { min: number; max: number }
/** 从一份数值里取拉伸范围（忽略 NaN / 无数据）；全是无数据 = null。 */
export function stretchOf(values: Float32Array): Stretch | null {
  let min = Infinity, max = -Infinity
  for (const v of values) if (!Number.isNaN(v)) { if (v < min) min = v; if (v > max) max = v }
  return Number.isFinite(min) ? { min, max } : null
}

/** 把一块数值上成 RGBA（长度 4 × w × h）；NaN = 透明。bands 的顺序按 mode：gray / palette = [band]；rgb = [r, g, b, (a)]。 */
export function paint(mode: RasterMode, data: readonly Float32Array[], stretch: Stretch | null, out: Uint8ClampedArray): void {
  const n = data[0]!.length
  const span = stretch && stretch.max > stretch.min ? stretch.max - stretch.min : 1
  for (let i = 0; i < n; i++) {
    const o = i * 4
    if (mode.kind === 'gray') {
      const v = data[0]![i]!
      if (Number.isNaN(v)) { out[o + 3] = 0; continue }
      const g = ((v - (stretch?.min ?? 0)) / span) * 255
      out[o] = out[o + 1] = out[o + 2] = g; out[o + 3] = 255
    } else if (mode.kind === 'palette') {
      const v = data[0]![i]!
      const c = Number.isNaN(v) ? undefined : mode.colors[Math.round(v)]
      if (!c) { out[o + 3] = 0; continue }
      out[o] = c[0]!; out[o + 1] = c[1]!; out[o + 2] = c[2]!; out[o + 3] = c[3] ?? 255
    } else {
      const r = data[0]![i]!, g = data[1]![i]!, b = data[2]![i]!
      if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) { out[o + 3] = 0; continue }
      out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = data[3] ? (Number.isNaN(data[3][i]!) ? 0 : data[3][i]!) : 255
    }
  }
}

/** 一块要读哪几个波段（和 paint 的 data 顺序一致）。 */
export const bandsFor = (m: RasterMode): number[] => (m.kind === 'rgb' ? [m.r, m.g, m.b, ...(m.a ? [m.a] : [])] : [m.band])
