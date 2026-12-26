// 右栏「附近」的纯计算（设计 D20-B 规则表，M4）：距离文案、按图层分组（组序 = 左栏同一份图层顺序）、类别筛选、搜索。
//   数据来自 store 的 nearby（buildNearby 的行，已带 layerId，B4）；这里只管怎么显示，不改数据。
import { cellSizeOf, hasDistanceUnit, roundAmount, type GridSpec } from '../../core/map/grid'
import type { NearbyRow } from '../../core/map/nearby'

export interface NearbyCtx { width: number; grid: GridSpec | null }
/** 已校准的网格（方格、六边形）才按格数 / 单位说话；否则按 % 图宽（不虚构尺数）。 */
export const calibratedGrid = (g: GridSpec | null | undefined): g is GridSpec => !!g && g.calibrated && g.type !== 0 && g.size > 0

/** 一行的距离文案：「≈ 30 尺」/「6.0 格」/「约 8.0% 图宽」；道路显示后数值为 0 = 「穿过此处」；接壤的区块 = 「相邻」。 */
export function distanceOnly(row: Pick<NearbyRow, 'kind' | 'distancePercent' | 'adjacent'>, ctx: NearbyCtx): string {
  if (row.kind === 'region' && row.adjacent) return '相邻'
  const g = ctx.grid
  let text: string, zero: boolean
  if (calibratedGrid(g) && ctx.width > 0) {
    const cells = (row.distancePercent / 100) * ctx.width / cellSizeOf(g)
    if (hasDistanceUnit(g)) { const v = roundAmount(cells * g.distance); text = `≈ ${v} ${g.units.trim()}`; zero = Number(v) === 0 } else { text = `${cells.toFixed(1)} 格`; zero = cells.toFixed(1) === '0.0' }
  } else { const v = row.distancePercent.toFixed(1); text = `约 ${v}% 图宽`; zero = v === '0.0' }
  return row.kind === 'road' && zero ? '穿过此处' : text
}
/** 带方向的完整一句：「25 尺 · 东北」；穿过此处 / 原地不带方向。 */
export function distanceText(row: Pick<NearbyRow, 'kind' | 'distancePercent' | 'adjacent' | 'direction'>, ctx: NearbyCtx): string {
  const d = distanceOnly(row, ctx)
  return d === '穿过此处' || !row.direction || row.direction === '原地' ? d : `${d} · ${row.direction}`
}

export interface NearbyItem extends NearbyRow { text: string }
export interface NearbyGroup { id: string; name: string; items: NearbyItem[]; count: number }
export interface NearbyLayer { id: string; name: string }
export interface NearbyOpts { off: ReadonlySet<string>; query: string }
const norm = (s: string): string => s.normalize('NFKC').trim().toLowerCase()

/**
 * 分组：组 = 图层，顺序取 layers（左栏列表同一份）；组内由近到远；取消勾选的类别整组不出现。
 * categories = 类别筛选弹层要列的（半径内的全部图层，含已取消的）及各自条数；total = 筛选后总条数（搜索前，给「搜附近 N 项」）；
 * groups = 再叠搜索词后的结果（搜索只在已勾类别内按名称找）。
 */
export function nearbyGroups(rows: readonly NearbyRow[], layers: readonly NearbyLayer[], ctx: NearbyCtx, opts: NearbyOpts): { categories: Array<NearbyLayer & { count: number; on: boolean }>; total: number; groups: NearbyGroup[] } {
  const byLayer = new Map<string, NearbyRow[]>()
  for (const r of rows) byLayer.set(r.layerId, [...(byLayer.get(r.layerId) ?? []), r])
  const known = new Set(layers.map((l) => l.id))
  const order: NearbyLayer[] = [...layers, ...[...byLayer.keys()].filter((id) => !known.has(id)).map((id) => ({ id, name: '其他图层' }))]
  const present = order.filter((l) => byLayer.has(l.id))
  const categories = present.map((l) => ({ ...l, count: byLayer.get(l.id)!.length, on: !opts.off.has(l.id) }))
  const q = norm(opts.query)
  let total = 0
  const groups: NearbyGroup[] = []
  for (const l of present) {
    if (opts.off.has(l.id)) continue
    const all = byLayer.get(l.id)!.slice().sort((a, b) => a.distancePercent - b.distancePercent)
    total += all.length
    const shown = q ? all.filter((r) => norm(r.name).includes(q)) : all
    if (!shown.length) continue
    groups.push({ id: l.id, name: l.name, count: shown.length, items: shown.map((r) => ({ ...r, text: distanceText(r, ctx) })) })
  }
  return { categories, total, groups }
}
/** 类别筛选触发器上的字：全勾 = 「全部类别」，有没勾的 = 「3/4 类别」。 */
export const categoryLabel = (on: number, all: number): string => (all > 0 && on < all ? `${on}/${all} 类别` : '全部类别')

/** 半径框外的单位与步进（设计 D20-B）：未校准 = % 图宽；已校准有单位 = 单位名、每格距离；已校准无单位（或单位就叫「格」）= 格。内部都按「格 / 百分点」存，这里只管显示换算。 */
export function radiusUnit(g: GridSpec | null | undefined): { label: string; per: number } {
  if (!calibratedGrid(g)) return { label: '% 图宽', per: 1 }
  return hasDistanceUnit(g) ? { label: g.units.trim(), per: g.distance } : { label: '格', per: 1 }
}
/** 界面数值（格数 / 百分点）→ 框里显示的数字（有单位时 = 格数 × 每格距离）。 */
export const unitValueText = (display: number, per: number): string => roundAmount(display * per)
/** 框里输入的数字 → 界面数值（格数 / 百分点，取整）；不是正数 = NaN。 */
export function parseUnitValue(text: string, per: number): number {
  const v = Number(text.trim())
  return Number.isFinite(v) && v > 0 && per > 0 ? Math.round(v / per) : Number.NaN
}
