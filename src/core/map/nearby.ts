// tavern-map 0.16.21 layer-map.ts buildNearby / nearbyRoadHits / buildNearbyAreas。
// drawItems 已换成等比例场景像素并剔除隐藏项，两个轴的单位相同。
import type { DrawItems } from './layers'
import type { Point } from './positions'
import { buildRoadIndex, roadsNearPoint, nearestSegment } from './tavern-map/layer-roads'
import { regionChain, regionNeighborhood, regionsAtPoint } from './tavern-map/layer-regions'
import { projectOnPolyline, polylineCumulative } from './tavern-map/layer-polyline'

export const nearbyRadiusFraction = (radius = 0.08) => Math.min(0.8, Math.max(0.001, radius))
export function directionFor(dx: number, dy: number) {
  if (Math.hypot(dx, dy) <= 1e-10) return '原地'
  const directions = ['东', '东南', '南', '西南', '西', '西北', '北', '东北']
  return directions[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]
}

export function nearbyIndex(items: DrawItems) {
  const regions = items.regions.map(r => ({ ...r, id: r.key, parentId: r.parentId && r.layerId + '/' + r.parentId }))
  return { ...items, regions, roads: buildRoadIndex(items.streets) }
}
type Index = ReturnType<typeof nearbyIndex>
export interface NearbyRow {
  key: string; name: string; kind: 'place' | 'road' | 'region'
  distancePercent: number; direction: string; location?: Point; areas?: string[]; adjacent?: boolean
}

function poiAreaNames(index: Index, marker: Point, sceneName: string) {
  const hit = regionsAtPoint(index.regions, marker.x, marker.y)[0]?.region
  const chain = regionChain(index.regions, hit, marker.x, marker.y)
  const normalized = (name: string) => name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()
  if (chain.length && normalized(chain.at(-1)!.name) === normalized(sceneName)) chain.pop()
  return chain.map(r => r.name.trim()).filter(Boolean).slice(0, 2)
}

export function buildNearby(index: Index, anchor: Point, width: number, radius?: number, sceneName = ''): NearbyRow[] {
  if (!(width > 0)) return []
  const range = nearbyRadiusFraction(radius) * width
  const rows: NearbyRow[] = []
  const metrics = (p: Point) => {
    const dx = p.x - anchor.x, dy = p.y - anchor.y
    return { distancePercent: Math.hypot(dx, dy) / width * 100, direction: directionFor(dx, dy) }
  }
  for (const marker of index.markers) {
    if (Math.hypot(marker.x - anchor.x, marker.y - anchor.y) > range) continue
    rows.push({ key: marker.key, name: marker.name, kind: 'place', ...metrics(marker), areas: poiAreaNames(index, marker, sceneName) })
  }
  for (const hit of roadsNearPoint(index.roads, anchor.x, anchor.y, range)) {
    const road = index.streets[hit.streetIndex]
    rows.push({ key: road.key, name: road.name, kind: 'road', location: { x: hit.x, y: hit.y }, ...metrics(hit) })
  }
  const { adjacent, nearby } = regionNeighborhood(index.regions, anchor, range)
  const neighbors = new Set(adjacent.flatMap(row => row.neighbors))
  for (const region of [...neighbors, ...nearby]) {
    // 距离取到边界的最短距离，避免狭长区块中心远在半径外。
    const closest = region.polygons.filter(r => r.length >= 3).map(ring => {
      const points = [...ring, ring[0]].map(([x, y]) => ({ x, y }))
      return projectOnPolyline(anchor, points, polylineCumulative(points))
    }).sort((a,b) => a.distance - b.distance)[0]
    if (closest) rows.push({ key: region.id, name: region.name, kind: 'region', ...metrics(closest.point), adjacent: neighbors.has(region) })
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
  if (area) return regionsAtPoint([area], p.x, p.y).length ? p : null
  const roads = items.streets.filter(s => s.key === key)
  const hit = nearestSegment(buildRoadIndex(roads), p.x, p.y, tolerance)
  return hit ? { x: hit.x, y: hit.y } : null
}
