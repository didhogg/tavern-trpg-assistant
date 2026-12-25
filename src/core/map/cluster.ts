// 点的聚合（P8-5B2，设计 D22「智能聚合」）：缩小时挨得很近的点合成一个带数字的圆，放大到一定程度自动拆开。**只改显示，不改任何原对象**（点的坐标、属性、编号一个都不动）。
//   复用：supercluster（Mapbox 的点聚合库，ISC；Leaflet.markercluster 的思路同源，但它只吃 Leaflet 的 Marker，我们的点画在自己的画布上，所以用没有界面的 supercluster）。
//   supercluster 按经纬度 + 墨卡托缩放算，这里把场景像素当「世界」：x / S、y / S 当 0..1 的世界坐标（S = 场景最大边），换成经纬度喂进去；输出再原样换回像素。
//   自写的只有这层换算和「有作者图标的点优先露面」（同一簇里挑一个代表：优先级数字小的先露）。
import Supercluster from 'supercluster'
import { lngLatToWorld, worldToLngLat } from './mercator'

export interface ClusterPoint { id: string; x: number; y: number; /** 越小越优先露面（有作者图标 = 0，普通点 = 1）。 */ rank?: number }
export type ClusterItem =
  | { kind: 'point'; id: string; x: number; y: number }
  /** 一簇：count = 里面有几个点；rep = 代表点（优先级最高的那个）的编号；x y = 簇的位置（成员的平均）。 */
  | { kind: 'cluster'; key: number; x: number; y: number; count: number; rep: string }

interface Props { rank: number; rep: string }
export interface ClusterIndex {
  at(box: { minX: number; minY: number; maxX: number; maxY: number }, zoom: number): ClusterItem[]
  /** 点开一簇该放大到哪一级（Leaflet 缩放）才会拆开。 */
  expansionZoom(key: number): number
  /** 簇里的成员编号。 */
  members(key: number): string[]
  /** 放大到哪一级，圆里就只剩位置完全相同的点了。 */
  separationZoom(): number
}

export function buildClusterIndex(points: readonly ClusterPoint[], extent: { width: number; height: number }, opts: { radius?: number; minPoints?: number; maxZoom?: number } = {}): ClusterIndex {
  const S = Math.max(1, extent.width, extent.height, ...points.map((p) => Math.max(p.x, p.y)))
  const toLL = (x: number, y: number): [number, number] => { const [lng, lat] = worldToLngLat(x / S, Math.min(1, Math.max(0, y / S))); return [(x / S) * 360 - 180 || lng, lat] }
  const fromLL = (lng: number, lat: number): [number, number] => { const w = lngLatToWorld(lng, lat); return [((lng + 180) / 360) * S, w.wy * S] }
  const maxZoom = opts.maxZoom ?? 16
  const idx = new Supercluster<Props, Props>({
    radius: opts.radius ?? 40, extent: 512, maxZoom, minPoints: opts.minPoints ?? 3,
    map: (p) => ({ rank: p.rank, rep: p.rep }),
    reduce: (acc, p) => { if (p.rank < acc.rank) { acc.rank = p.rank; acc.rep = p.rep } },
  })
  idx.load(points.map((p) => ({ type: 'Feature' as const, properties: { rank: p.rank ?? 1, rep: p.id }, geometry: { type: 'Point' as const, coordinates: toLL(p.x, p.y) } })))
  // Leaflet 缩放 s 下，世界（S 个场景像素）在屏幕上是 S·2^s 像素宽 → supercluster 的缩放级 z = s + log2(S / 256)
  const zOf = (s: number): number => Math.min(maxZoom + 1, Math.max(0, Math.round(s + Math.log2(S / 256))))
  const sOf = (z: number): number => z - Math.log2(S / 256)
  return {
    at(box, s) {
      const [west, north] = toLL(Math.max(0, box.minX), Math.max(0, box.minY)), [east, south] = toLL(Math.min(S, box.maxX), Math.min(S, box.maxY))
      return idx.getClusters([west, south, east, north], zOf(s)).map((f): ClusterItem => {
        const [x, y] = fromLL(f.geometry.coordinates[0]!, f.geometry.coordinates[1]!)
        const p = f.properties as { cluster?: boolean; cluster_id?: number; point_count?: number; rep: string }
        return p.cluster ? { kind: 'cluster', key: p.cluster_id!, x, y, count: p.point_count!, rep: p.rep } : { kind: 'point', id: p.rep, x, y }
      })
    },
    expansionZoom: (key) => sOf(idx.getClusterExpansionZoom(key)),
    members: (key) => idx.getLeaves(key, Infinity).map((f) => (f.properties as Props).rep),
    separationZoom() {
      const same = (id: number): boolean => new Set(idx.getLeaves(id, Infinity).map((f) => (f.geometry as { coordinates: number[] }).coordinates.join())).size < 2
      for (let z = 0; z <= maxZoom; z++) if (idx.getClusters([-180, -90, 180, 90], z).every((f) => { const p = f.properties as { cluster?: boolean; cluster_id?: number }; return !p.cluster || same(p.cluster_id!) })) return sOf(z)
      return sOf(maxZoom + 1)
    },
  }
}
