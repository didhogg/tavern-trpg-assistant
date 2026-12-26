// 附近。drawItems 已换成等比例场景像素并剔除隐藏项，两个轴的单位相同。
//   面（区块，含洞、多面）和道路（按线段算距离，多线已拆成各段）的计算都走 spatial.ts（JSTS）。
import type { DrawItems } from './layers'
import type { Point } from './positions'
import { areaChain, areaIndex, areaNeighborhood, areasAt, lineIndex, linesNear, nearestOnBoundary } from './spatial'

/** 半径是占图宽的比例；上限放开到 3（够盖住很扁的图的整张对角线），真正的「整张图」上限由界面按图的尺寸算（nearby-radius.ts）。 */
export const nearbyRadiusFraction = (radius = 0.08) => Math.min(3, Math.max(0.001, radius))
export function directionFor(dx: number, dy: number) {
  if (Math.hypot(dx, dy) <= 1e-10) return '原地'
  const directions = ['东', '东南', '南', '西南', '西', '西北', '北', '东北']
  return directions[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]
}

export function nearbyIndex(items: DrawItems) {
  const areas = areaIndex(items.regions.map(r => ({ key: r.key, name: r.name, ...(r.parentId ? { parent: r.layerId + '/' + r.parentId } : {}), geometry: r.geometry })))
  return { ...items, areas, roads: lineIndex(items.streets) }
}
type Index = ReturnType<typeof nearbyIndex>
export interface NearbyRow {
  key: string; name: string; kind: 'place' | 'road' | 'region'
  /** 所属图层（右栏附近按图层分组，组名、组序取自左栏同一份图层列表；M4 B4）。 */
  layerId: string
  distancePercent: number; direction: string; location?: Point; areas?: string[]; adjacent?: boolean
}

function poiAreaNames(index: Index, marker: Point, sceneName: string, own: string) {
  const hit = areasAt(index.areas, marker.x, marker.y).find((r) => r.key !== own) // 图钉在自己的区块里，不写自己
  const chain = areaChain(index.areas, hit, marker.x, marker.y).filter((r) => r.key !== own)
  const normalized = (name: string) => name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()
  if (chain.length && normalized(chain.at(-1)!.name) === normalized(sceneName)) chain.pop()
  return chain.map(r => r.name.trim()).filter(Boolean).slice(0, 2)
}

/** measure = 图上一段位移有多长（图宽的那种像素）；拉伸、斜着的六边形给「换回正的再量」，没给就是直线长。 */
export function buildNearby(index: Index, anchor: Point, width: number, radius?: number, sceneName = '', measure: (dx: number, dy: number) => number = Math.hypot): NearbyRow[] {
  if (!(width > 0)) return []
  const range = nearbyRadiusFraction(radius) * width
  const rows: NearbyRow[] = []
  const metrics = (p: Point) => {
    const dx = p.x - anchor.x, dy = p.y - anchor.y
    return { distancePercent: measure(dx, dy) / width * 100, direction: directionFor(dx, dy) }
  }
  for (const marker of index.markers) {
    if (measure(marker.x - anchor.x, marker.y - anchor.y) > range) continue
    rows.push({ key: marker.key, name: marker.name, kind: 'place', layerId: marker.layerId, ...metrics(marker), areas: poiAreaNames(index, marker, sceneName, marker.key) })
  }
  for (const hit of linesNear(index.roads, anchor.x, anchor.y, range)) {
    const road = index.streets[hit.index]
    rows.push({ key: road.key, name: road.name, kind: 'road', layerId: road.layerId, location: { x: hit.x, y: hit.y }, ...metrics(hit) })
  }
  const { adjacent, nearby } = areaNeighborhood(index.areas, anchor.x, anchor.y, range)
  const neighbors = new Set(adjacent.flatMap(row => row.neighbors))
  const regionLayer = new Map(index.regions.map(r => [r.key, r.layerId]))
  // 一个地点只算一个：带区块的图钉按图钉算一行
  const pinned = new Set(index.markers.map((m) => m.key))
  for (const region of [...neighbors, ...nearby]) {
    if (pinned.has(region.key)) continue
    // 距离取到边界（含洞的边界）的最短距离，避免狭长区块中心远在半径外。
    const closest = nearestOnBoundary(index.areas, region.key, anchor.x, anchor.y)
    if (closest) rows.push({ key: region.key, name: region.name, kind: 'region', layerId: regionLayer.get(region.key) ?? '', ...metrics(closest), adjacent: neighbors.has(region) })
  }
  const seen = new Set<string>()
  return rows.sort((a, b) => a.distancePercent - b.distancePercent).filter(row => {
    if (seen.has(row.key)) return false
    seen.add(row.key)
    return true
  })
}

/** 从选中要素的几何范围取合法落点，线段只吸附当前要素。 */
export function landing(items: DrawItems, key: string, p: Point, tolerance: number): Point | null {
  const area = items.regions.find(r => r.key === key)
  if (area) return areasAt(areaIndex([{ key: area.key, name: area.name, geometry: area.geometry }]), p.x, p.y).length ? p : null
  const roads = items.streets.filter(s => s.key === key)
  const hit = linesNear(lineIndex(roads), p.x, p.y, tolerance)[0]
  return hit ? { x: hit.x, y: hit.y } : null
}
