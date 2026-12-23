// 导入预览里每份来源的「实际读出了什么」（P8-5B0，设计 §1「数量分开写」）：数据项数、可画对象数、有没有位置、瓦片的缩放范围和编码、缺的配套文件、只读出一部分。
//   全部来自读取器这次读出来的目录（和少量对象的核对），不按文件名、不凭格式印象写；读不出的写 null（未知），不写 0。
import { declaredGeometry, type LoadedSource } from './views'
import type { MapContentService, SourceState } from './service'
import type { CatalogItem } from '../sources/types'
import { isObject } from '../../saves/state'

export interface ImportFact {
  /** 数据项数合计（表的行数也算）；报不出 = null。 */
  count: number | null
  /** 其中有位置、能画的对象数；没核对过 = null。 */
  drawn: number | null
  geometry: 'yes' | 'no' | 'unknown'
  /** 现在能不能在画布上显示（读取器报的「可显示」，按项合并）。 */
  draws: boolean
  /** 不能显示时读取器给的原因。 */
  why?: string
  /** 瓦片包：缩放范围、编码（来自瓦片头里的真实字段）。 */
  tile?: { min: number; max: number; format: string; /** 瓦片头里的范围（经纬度，西南东北）；头里没写 = 没有。 */ bounds?: [number, number, number, number] }
  /** 图片 / SVG 底图的尺寸。 */
  size?: { width: number; height: number }
  /** 数据分几个图层；作者写了几个分类。 */
  layers?: number
  categories?: number
  /** 底图子层的名字（作者写了名字的）；内容在网上。 */
  baseNames?: string[]
  /** 这几张底图是作者写好上下叠着的（不是几选一）。 */
  stacked?: true
  online?: true
  /** 缺的配套文件（原件没存全）。 */
  missing: string[]
  /** 只读出一部分：子层里有读不全的（read = 读得完整的子层数，total = 全部子层数）。 */
  partial?: { read: number; total: number; problems: string[] }
}

/** PMTiles 头里的瓦片类型编号（PMTiles 规范 v3：1 = MVT，2 = PNG，3 = JPEG，4 = WebP，5 = AVIF）。 */
const TILE_FORMATS: Readonly<Record<number, string>> = { 1: 'MVT 矢量', 2: 'PNG', 3: 'JPEG', 4: 'WebP', 5: 'AVIF' }
/** 逐个核对对象有没有几何的上限：超过就不核（预览要快），写「没核对」。 */
const PROBE_MAX = 50_000

const hasGeometry = (v: unknown): boolean => isObject(v) && isObject(v.geometry) && typeof v.geometry.type === 'string'

/** 一份来源的事实（geometry 核对要读对象，所以是异步；只读目录能回答的不读）。 */
export async function factOf(svc: Pick<MapContentService, 'withItem'>, st: SourceState, l: LoadedSource | undefined): Promise<ImportFact> {
  const items: CatalogItem[] = l?.items ?? []
  const data = items.filter((i) => i.what === 'thing')
  const counts = data.map((i) => i.count)
  const count = data.length && counts.every((n): n is number => typeof n === 'number') ? counts.reduce((s, n) => s + n, 0) : null
  const declared = data.map(declaredGeometry)
  let geometry: ImportFact['geometry'] = 'unknown'
  let drawn: number | null = null
  if (data.length) {
    if (declared.every((g) => g === false)) { geometry = 'no'; drawn = 0 }
    else if (declared.some((g) => g === true)) { geometry = 'yes'; drawn = null }
    else if (l && data.every((i) => typeof i.count === 'number' && i.count <= PROBE_MAX)) {
      let n = 0
      for (const it of data) { const got = await svc.withItem(l, it.key); n += (got.objects.get(it.key) ?? []).filter((o) => hasGeometry(o.value)).length }
      drawn = n
      geometry = n > 0 ? 'yes' : 'no'
    }
  }
  const shown = st.items.filter((i) => i.display.ok)
  const firstWhy = st.items.map((i) => (i.display.ok ? '' : i.display.reason)).find(Boolean)
  const tile = tileFactOf(items)
  const pics = items.filter((i) => i.what === 'picture'), names = pics.filter((i) => i.detail.service && i.name !== i.key).map((i) => i.name)
  const cats = data.reduce((sum, i) => { const c = i.detail.category as { list?: unknown[] } | undefined; return sum + (c?.list?.length ?? 0) }, 0)
  const img = items.find((i) => typeof i.detail.width === 'number' && typeof i.detail.height === 'number')
  const bad = st.items.filter((i) => i.problems.length)
  return {
    count, drawn, geometry,
    draws: shown.length > 0,
    ...(!shown.length && firstWhy ? { why: firstWhy } : {}),
    ...(tile ? { tile } : {}),
    ...(data.length ? { layers: data.filter((i) => i.count !== 0).length } : {}), ...(cats ? { categories: cats } : {}),
    ...(names.length ? { baseNames: names } : {}), ...(pics.some((i) => typeof i.detail.baseOrder === 'number') ? { stacked: true as const } : {}), ...(pics.some((i) => i.detail.service) ? { online: true as const } : {}),
    ...(img ? { size: { width: img.detail.width as number, height: img.detail.height as number } } : {}),
    missing: st.saved.missing,
    ...(bad.length ? { partial: { read: st.items.length - bad.length, total: st.items.length, problems: bad.flatMap((i) => i.problems) } } : {}),
  }
}

/** 瓦片包的缩放范围、编码、范围框（来自读取目录里瓦片头的真实字段）；不是瓦片包 = undefined。 */
/**
 * 在线瓦片服务（TileJSON / XYZ / TMS）：缩放范围和范围框来自服务描述。
 *   场景像素 = 最细一级瓦片像素，所以最细一级不能让场景边长大到失控：边长（范围占世界的比例 × 256 × 2^z）不超过 2^30 像素（约 10.7 亿，
 *   整个世界到 z22；双精度和 Leaflet 的坐标都装得下，e2e 实测过 z22 世界范围）。范围小的服务（城市级）最细一级可以到服务写的最大值。
 *   旧的「一律封顶 18」没有依据：它把 z19–22 的服务都按 18 级放大着看，细节白白糊掉。
 */
export const MAX_SCENE_SIDE = 2 ** 30
export function finestUsableZoom(maxzoom: number, bounds: readonly [number, number, number, number] | undefined): number {
  const [w, s, e, n] = bounds ?? [-180, -85.0511287798066, 180, 85.0511287798066]
  const fx = Math.max(1e-9, Math.min(1, (e - w) / 360)), fy = Math.max(1e-9, Math.min(1, (n - s) / 170.1022575596))
  const frac = Math.max(fx, fy)
  let z = Math.min(Math.floor(maxzoom), 30)
  while (z > 0 && frac * 256 * 2 ** z > MAX_SCENE_SIDE) z--
  return z
}
function onlineTileFact(items: readonly CatalogItem[]): NonNullable<ImportFact['tile']> | undefined {
  const sv = items.find((i) => i.what === 'picture' && isObject(i.detail.service))?.detail.service as { minzoom?: number; maxzoom?: number; bounds?: [number, number, number, number]; protocol?: string } | undefined
  if (!sv || typeof sv.minzoom !== 'number' || typeof sv.maxzoom !== 'number') return undefined
  const max = finestUsableZoom(sv.maxzoom, sv.bounds)
  return { min: Math.min(sv.minzoom, max), max, format: `在线 ${String(sv.protocol ?? '').toUpperCase()}`, ...(sv.bounds ? { bounds: sv.bounds } : {}) }
}
export function tileFactOf(items: readonly CatalogItem[]): NonNullable<ImportFact['tile']> | undefined {
  const online = onlineTileFact(items)
  if (online) return online
  const it = items.find((i) => i.what === 'picture' && isObject(i.detail.header) && typeof (i.detail.header as Record<string, unknown>).tileType === 'number')
  const h = it ? it.detail.header as { minZoom?: number; maxZoom?: number; tileType: number; minLon?: number; minLat?: number; maxLon?: number; maxLat?: number } : null
  if (!h || typeof h.minZoom !== 'number' || typeof h.maxZoom !== 'number') return undefined
  const box = [h.minLon, h.minLat, h.maxLon, h.maxLat].every((v) => typeof v === 'number') ? [h.minLon!, h.minLat!, h.maxLon!, h.maxLat!] as [number, number, number, number] : undefined
  return { min: h.minZoom, max: h.maxZoom, format: TILE_FORMATS[h.tileType] ?? `类型 ${h.tileType}`, ...(box ? { bounds: box } : {}) }
}
