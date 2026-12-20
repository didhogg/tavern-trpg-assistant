// 纯数据画布的范围（P8-5B，执行规划 §2.3 B.3）：没有底图、只有数据时，按数据范围定场景。几份数据坐标系不同时不能把米、度直接并起来：
//   同一种坐标系 → 原样并；不同 → 各自先用 crsConverter（proj4）换成经纬度，边上多取几个点（投影是非线性的）再并，结果用经纬度（EPSG:4326）。
//   认不出的投影不拖累别的层，跳过并记下原因（那一层之后会在地图树里说明「投影认不出」，不是静默丢）。
import { crsConverter } from '../crs'

export type Extent = [number, number, number, number]
export interface DataBox { box: Extent; crs?: string; /** 说明里用的名字。 */ name?: string }
export interface DataUnion { box: Extent; crs?: string; skipped: string[] }

/** 同一类坐标系的键：经纬度（没写 / 度）都算一类，投影按原文。 */
function keyOf(crs: string | undefined): string {
  const c = crsConverter(crs)
  return c.kind === 'degrees' ? 'deg' : c.kind === 'projected' ? `p:${crs}` : `?:${crs}`
}

export function unionDataBoxes(list: readonly DataBox[]): DataUnion | null {
  const usable = list.filter((x) => x.box.every((n) => Number.isFinite(n)))
  if (!usable.length) return null
  const keys = new Set(usable.map((x) => keyOf(x.crs)))
  const merge = (boxes: readonly Extent[]): Extent => [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))]
  if (keys.size === 1) return { box: merge(usable.map((x) => x.box)), ...(usable.find((x) => x.crs)?.crs ? { crs: usable.find((x) => x.crs)!.crs } : {}), skipped: [] }
  const skipped: string[] = []
  const out: Extent[] = []
  for (const x of usable) {
    const c = crsConverter(x.crs)
    if (c.kind === 'unknown') { skipped.push(x.name ?? x.crs ?? '未命名'); continue }
    if (c.kind === 'degrees') { out.push(x.box); continue }
    const [x0, y0, x1, y1] = x.box
    const pts: Array<[number, number]> = []
    for (let i = 0; i <= 4; i++) for (const [px, py] of [[x0 + ((x1 - x0) * i) / 4, y0], [x0 + ((x1 - x0) * i) / 4, y1], [x0, y0 + ((y1 - y0) * i) / 4], [x1, y0 + ((y1 - y0) * i) / 4]] as Array<[number, number]>) pts.push(c.fromCrs(px, py))
    out.push([Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))])
  }
  if (!out.length) return null
  return { box: merge(out), crs: 'EPSG:4326', skipped }
}
