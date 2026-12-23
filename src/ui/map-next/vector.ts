// 画布矢量绘制的纯计算（P8-3 1B M1，设计 a5fe6510 「仅数据画布最小绘制样式」）：颜色轮换、数据范围、大数据抽稀、(多)面转环。
// 完整制图规则（聚合、避让、标注、样式面板）归 P8-5，这里只管「最小可看」。
import type { DrawItems, FeatureStyle } from '../../core/map/layer-draw'

/** 羊皮纸协调色盘：图层自己没有颜色时，按图层顺序轮换。 */
export const PALETTE = ['#8A3529', '#3A5A78', '#3E6B48', '#A6752B', '#6B4C7A', '#5B4B3E'] as const
/** 单层超过这个对象数才抽稀；抽稀格 8px×8px。 */
export const THIN_OVER = 2000
export const THIN_CELL = 8
/** 数据范围四周留白比例（12%）。 */
export const DATA_PAD = 0.12

export const layerColor = (style: { color?: unknown }, index: number): string =>
  typeof style.color === 'string' && style.color ? style.color : PALETTE[index % PALETTE.length]!

export function colorMap(layers: ReadonlyArray<{ id: string; style: { color?: unknown } }>): Map<string, string> {
  return new Map(layers.map((l, i) => [l.id, layerColor(l.style, i)]))
}

export interface Extent { minX: number; minY: number; maxX: number; maxY: number }

/** 要画的东西在场景像素里的外框；一样都没有 = null。 */
export function extentOf(items: Pick<DrawItems, 'regions' | 'streets' | 'markers'>): Extent | null {
  let e: Extent | null = null
  const add = (x: number, y: number): void => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return
    e = e ? { minX: Math.min(e.minX, x), minY: Math.min(e.minY, y), maxX: Math.max(e.maxX, x), maxY: Math.max(e.maxY, y) } : { minX: x, minY: y, maxX: x, maxY: y }
  }
  for (const r of items.regions) for (const ring of r.polygons) for (const [x, y] of ring) add(x, y)
  for (const s of items.streets) for (const [x, y] of s.points) add(x, y)
  for (const m of items.markers) add(m.x, m.y)
  return e
}

/** 四周各留 ratio 比例的白；宽或高几乎为 0（只有一个点 / 一条横线）时撑成 minSize 的方块，避免缩成一点。 */
export function padExtent(e: Extent, ratio = DATA_PAD, minSize = 200): Extent {
  const w = Math.max(e.maxX - e.minX, minSize * 0.2), h = Math.max(e.maxY - e.minY, minSize * 0.2)
  const sw = Math.max(w, minSize), sh = Math.max(h, minSize)
  const cx = (e.minX + e.maxX) / 2, cy = (e.minY + e.maxY) / 2
  return { minX: cx - sw / 2 - sw * ratio, maxX: cx + sw / 2 + sw * ratio, minY: cy - sh / 2 - sh * ratio, maxY: cy + sh / 2 + sh * ratio }
}

/**
 * 点太多时按屏幕格抽稀：scale = 屏幕像素 / 场景像素。每个 cell×cell 的屏幕格只画第一个点；
 * 不丢数据（放大后格子变细，自动完整显现），数量没超过 over 时原样返回。
 */
export function thin<T extends { x: number; y: number }>(pts: readonly T[], scale: number, over = THIN_OVER, cell = THIN_CELL): readonly T[] {
  if (pts.length <= over || !(scale > 0)) return pts
  const seen = new Set<string>()
  const out: T[] = []
  for (const p of pts) {
    const k = `${Math.floor((p.x * scale) / cell)},${Math.floor((p.y * scale) / cell)}`
    if (seen.has(k)) continue
    seen.add(k)
    out.push(p)
  }
  return out
}

type Ring = ReadonlyArray<readonly [number, number]>
/** (多)面 → 每个面一组环（第一个是外环，其余是洞），坐标仍是场景像素 [x, y]。 */
export function ringsOf(g: { type: string; coordinates: unknown }): Ring[][] {
  if (g.type === 'Polygon') return [g.coordinates as Ring[]]
  if (g.type === 'MultiPolygon') return g.coordinates as Ring[][]
  return []
}

// ───────── 单个要素的外观（设计 D03 T2，c22835b4）：_style 的档位 → 画布上的具体数值 ─────────
/** 点的半径（屏幕像素）：12-18 驾驶员改，比原来（5 / 7 / 10）整体缩小约 30%，不挡房间结构。 */
export const POINT_PX = { sm: 3.5, md: 5, lg: 7 } as const
/** 点的细边：暖白 1.5px（不是死白粗边），配合底部柔和投影让它「钉在地图上」。 */
export const POINT_EDGE = '#F8F5EE'
/** 低缩放倍率（< 0.6×）时点跟着等比缩小，最小到 60%，别把整张图糊满。k = 地图当前缩放倍数（比例胶囊上写的那个数）。 */
export function pointScale(k: number): number { return 0.6 + 0.4 * Math.min(1, Math.max(0, k) / 0.6) }
export const STROKE_PX = { sm: 2, md: 3.5, lg: 5.5 } as const
export const DASH = '8 6'
/** 没写外观的要素（导入的、旧的）按这一档画：点半径 5、线宽 2、面填充 15%、实线边。 */
export const FALLBACK = { pointSize: 'sm', strokeWidth: 'sm', fillOpacity: 0.15, strokeStyle: 'solid', borderStyle: 'solid' } as const
export interface PathLook { color: string; weight: number; opacity: number; dashArray?: string; fillColor?: string; fillOpacity?: number; stroke?: boolean }

export function pointLook(color: string, st: FeatureStyle | undefined, opacity: number): { radius: number; color: string; weight: number; fillColor: string; fillOpacity: number; opacity: number } {
  return { radius: POINT_PX[st?.pointSize ?? FALLBACK.pointSize], color: POINT_EDGE, weight: 1.5, fillColor: st?.color ?? color, fillOpacity: 1, opacity: Math.max(0.3, opacity) }
}
/**
 * 下面有作者的底图、作者和用户又都没给这个对象写线宽或填色时：只描一道细线、不填色，不把底图盖住。
 * 填色留百分之一，看不出来，但鼠标指在面里面照样认得出是哪一个。屏幕上不到 TINY 像素的不描：缩小看整座城时几千栋房子会糊成一团，放大自然出来。
 */
export const QUIET = { weight: 1, opacity: 0.6, fill: 0.01 } as const
export const TINY = 8
export function lineLook(color: string, st: FeatureStyle | undefined, opacity: number, quiet = false): PathLook {
  if (quiet && !st?.strokeWidth) return { color: st?.color ?? color, weight: QUIET.weight, opacity: Math.min(QUIET.opacity, Math.max(0.3, opacity)), ...(st?.strokeStyle === 'dashed' ? { dashArray: DASH } : {}) }
  return { color: st?.color ?? color, weight: STROKE_PX[st?.strokeWidth ?? FALLBACK.strokeWidth], opacity: Math.min(0.85, Math.max(0.3, opacity)), ...((st?.strokeStyle ?? FALLBACK.strokeStyle) === 'dashed' ? { dashArray: DASH } : {}) }
}
export function areaLook(color: string, st: FeatureStyle | undefined, quiet = false): PathLook {
  const c = st?.color ?? color, border = st?.borderStyle ?? FALLBACK.borderStyle, calm = quiet && st?.fillOpacity === undefined
  return { color: c, weight: calm ? QUIET.weight : 1.5, opacity: calm ? QUIET.opacity : 0.72, fillColor: c, fillOpacity: calm ? QUIET.fill : st?.fillOpacity ?? FALLBACK.fillOpacity, ...(border === 'dashed' ? { dashArray: DASH } : {}), ...(border === 'none' ? { stroke: false } : {}) }
}
