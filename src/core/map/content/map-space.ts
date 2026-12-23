// 地图空间（P8-rendering 单元 1，规划 §3「地图空间」）：一张图自己的坐标，建图时定一次，以后换底图、补底图都不变。纯函数。
//   笔记、队伍、手绘存的都是「在这张图的哪个位置」；底图只负责把自己放进这个空间，它有几级、能放多大只影响清不清楚。
//     有图片底图      就是那张图的像素尺寸（不在这里）
//     作者写了图幅    按图幅的长宽比，长边 4,096；以后补图铺满图幅
//     用经纬度的      EPSG:3857（和瓦片同一套），长边 4,096；范围：作者写明的 → 地点的范围四周留一圈 → 底图写的范围
import type { Georef } from '../georef'
import { MERC_C, lngLatToMeters } from '../tile-frame'

export const LONG_SIDE = 4096
/** 配准来源：地图空间（插件自动定的，不是用户手动对齐的）。 */
export const SPACE_SOURCE = 'map-space'
/** 还没真正定下来的空间：只有一份没写范围的链接底图，先按整个世界开。图上还没摆过东西时，第一份带经纬度的数据进来就按它定。 */
export const OPEN_SPACE = 'map-space-open'
export const isMapSpace = (source: unknown): boolean => source === SPACE_SOURCE || source === OPEN_SPACE
/** 插件自动定出来的配准（换掉、腾空一层时不算用户的内容）。 */
export const AUTO_GEOREFS: readonly string[] = ['tiles', 'gdal', 'data-extent', SPACE_SOURCE, OPEN_SPACE]
export interface MapSpace { width: number; height: number; georef: Georef | null }
export type LngLatRange = readonly [west: number, south: number, east: number, north: number]
const MAX_LAT = 85.0511287798066
/** 四周留的一圈：范围的一成；只有一个点时给大约一公里见方。 */
const MARGIN = 0.1, MIN_METERS = 1000

/** 只有图幅、没有地球坐标的空间：画布就按场景像素来（点按图幅的比例换算好了）。补上图片底图以后这个标记就去掉。 */
export const PLAIN: Georef = { kind: 'affine', a: 1, b: 0, c: 0, d: 0, e: 1, f: 0, source: SPACE_SOURCE }
/** 作者写的图幅 → 空间。 */
export function spaceOfFrame(f: { width: number; height: number }): MapSpace {
  const k = LONG_SIDE / Math.max(f.width, f.height)
  return { width: Math.max(1, Math.round(f.width * k)), height: Math.max(1, Math.round(f.height * k)), georef: PLAIN }
}
export const mercatorFits = (r: LngLatRange): boolean => r.every(Number.isFinite) && r[0] >= -180.0001 && r[2] <= 180.0001 && r[1] >= -MAX_LAT - 1e-6 && r[3] <= MAX_LAT + 1e-6
/** 经纬度范围 → 空间。size 给了 = 图已经有尺寸（用户建的空白图）：范围放进去、居中，尺寸不改。margin = 四周留一圈（地点的范围）。 */
export function spaceOfRange(r: LngLatRange, o: { margin?: boolean; size?: { width: number; height: number } } = {}): MapSpace | null {
  const lat = (v: number): number => Math.max(-MAX_LAT, Math.min(MAX_LAT, v))
  let [x0, y0] = lngLatToMeters(Math.max(-180, r[0]), lat(r[1])), [x1, y1] = lngLatToMeters(Math.min(180, r[2]), lat(r[3]))
  if (![x0, y0, x1, y1].every(Number.isFinite) || x1 < x0 || y1 < y0) return null
  const pad = (span: number): number => Math.max(o.margin ? span * MARGIN : 0, (MIN_METERS - span) / 2, 0)
  const px = pad(x1 - x0), py = pad(y1 - y0), half = MERC_C / 2
  x0 = Math.max(-half, x0 - px); x1 = Math.min(half, x1 + px); y0 = Math.max(-half, y0 - py); y1 = Math.min(half, y1 + py)
  const w = x1 - x0, h = y1 - y0
  const res = o.size ? Math.max(w / o.size.width, h / o.size.height) : Math.max(w, h) / LONG_SIDE
  const width = o.size?.width ?? Math.max(1, Math.round(w / res)), height = o.size?.height ?? Math.max(1, Math.round(h / res))
  const c = o.size ? (x0 + x1) / 2 - (width * res) / 2 : x0, f = o.size ? (y0 + y1) / 2 + (height * res) / 2 : y1
  return { width, height, georef: { kind: 'affine', a: res, b: 0, c, d: 0, e: -res, f, source: SPACE_SOURCE, crs: 'EPSG:3857' } }
}
export const unionRange = (list: readonly LngLatRange[]): LngLatRange | null => (list.length ? [Math.min(...list.map((b) => b[0])), Math.min(...list.map((b) => b[1])), Math.max(...list.map((b) => b[2])), Math.max(...list.map((b) => b[3]))] : null)
