// 瓦片包（P8-F B5）：MBTiles（SQLite，sql.js 读）、PMTiles（pmtiles 库读，BSD-3）→ 原有的「网墨卡托瓦片底图」（和 tavern-map / MapGenie 瓦片包同一套：
//   每张瓦片存进图片表，按 z/y/x 记地址，LayerTileConfig projection = webmercator，worldBounds = 包里写的经纬范围换成世界坐标）。
//   MBTiles 规范的行号是 TMS（y 从下往上）→ 换成 XYZ；PMTiles 本来就是 XYZ，按目录逐条列出包里真有的瓦片（不按范围猜）。
//   矢量瓦片（MVT / MLT）这条路画不了，拒收并写原因。
import type { LayerTileConfig } from './tavern-map/layer-types'
import { lngLatToWorld } from './mercator'
import type { PackageMap } from './feature-import'

export interface TileArchive {
  name: string
  tiles: LayerTileConfig
  files: Record<string, Blob>
  /** 包里写的说明（MBTiles metadata 表 / PMTiles JSON 元数据），原样。 */
  metadata: Record<string, unknown>
}

const MIME: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif' }

function config(minZoom: number, maxZoom: number, b: [number, number, number, number] | null, keys: string[]): LayerTileConfig {
  // 没写范围：用包里最粗一级瓦片拼起来的范围
  let wb: NonNullable<LayerTileConfig['worldBounds']>
  if (b) {
    const nw = lngLatToWorld(b[0], b[3]), se = lngLatToWorld(b[2], b[1])
    wb = { minX: nw.wx, maxX: se.wx, minY: nw.wy, maxY: se.wy }
  } else {
    const at = keys.map((k) => k.split('/').map(Number) as [number, number, number]).filter(([z]) => z === minZoom)
    const n = 2 ** minZoom
    wb = { minX: Math.min(...at.map((t) => t[2])) / n, maxX: (Math.max(...at.map((t) => t[2])) + 1) / n, minY: Math.min(...at.map((t) => t[1])) / n, maxY: (Math.max(...at.map((t) => t[1])) + 1) / n }
  }
  const n = 2 ** minZoom
  return { template: '', minZoom, maxZoom, xMin: Math.floor(wb.minX * n), yMin: Math.floor(wb.minY * n), count: 1, projection: 'webmercator', worldBounds: wb, coverageMinZoom: minZoom, coverageMaxZoom: maxZoom, expectedCount: keys.length }
}

/** MBTiles（metadata + tiles 两张表，规范 1.3）。 */
export async function readMbtiles(file: File): Promise<TileArchive> {
  const { openSqlite } = await import('./sqlite')
  const db = await openSqlite(new Uint8Array(await file.arrayBuffer()))
  try {
    const metadata: Record<string, unknown> = {}
    for (const [k, v] of db.exec('SELECT name, value FROM metadata')[0]?.values ?? []) metadata[String(k)] = v
    const format = String(metadata.format ?? 'png').toLowerCase()
    if (format === 'pbf' || format === 'mvt') throw new Error('这是矢量瓦片（pbf），底图只能用图片瓦片')
    const mime = MIME[format]
    if (!mime) throw new Error(`瓦片格式 ${format} 认不出`)
    const files: Record<string, Blob> = {}
    const stmt = db.prepare('SELECT zoom_level, tile_column, tile_row, tile_data FROM tiles')
    let minZ = Infinity, maxZ = -Infinity
    while (stmt.step()) {
      const [z, x, row, data] = stmt.get() as [number, number, number, Uint8Array]
      const y = 2 ** z - 1 - row // TMS → XYZ
      files[`${z}/${y}/${x}`] = new Blob([data as BlobPart], { type: mime })
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z)
    }
    stmt.free()
    const keys = Object.keys(files)
    if (!keys.length) throw new Error('包里没有瓦片')
    const bounds = typeof metadata.bounds === 'string' ? metadata.bounds.split(',').map(Number) : null
    const b = bounds && bounds.length === 4 && bounds.every(Number.isFinite) ? bounds as [number, number, number, number] : null
    return { name: String(metadata.name ?? file.name.replace(/\.[^.]+$/, '')), tiles: config(minZ, maxZ, b, keys), files, metadata }
  } finally { db.close() }
}

/** PMTiles（规范 v3）：按目录列出全部瓦片。 */
export async function readPmtiles(file: File): Promise<TileArchive> {
  const { PMTiles, FileSource, TileType, tileIdToZxy } = await import('pmtiles')
  const source = new FileSource(file)
  const p = new PMTiles(source)
  const h = await p.getHeader()
  const ext: Partial<Record<number, string>> = { [TileType.Png]: 'png', [TileType.Jpeg]: 'jpg', [TileType.Webp]: 'webp', [TileType.Avif]: 'avif' }
  const format = ext[h.tileType]
  if (!format) throw new Error(h.tileType === TileType.Mvt || h.tileType === TileType.Mlt ? '这是矢量瓦片，底图只能用图片瓦片' : '瓦片格式认不出')
  const ids: number[] = []
  const walk = async (offset: number, length: number, depth: number): Promise<void> => {
    const dir = await p.cache.getDirectory(source, offset, length, h)
    for (const e of dir) {
      if (e.runLength === 0) { if (depth < 3) await walk(h.leafDirectoryOffset + e.offset, e.length, depth + 1) }
      else for (let i = 0; i < e.runLength; i++) ids.push(e.tileId + i)
    }
  }
  await walk(h.rootDirectoryOffset, h.rootDirectoryLength, 0)
  const files: Record<string, Blob> = {}
  for (const id of ids) {
    const [z, x, y] = tileIdToZxy(id)
    const t = await p.getZxy(z, x, y)
    if (t) files[`${z}/${y}/${x}`] = new Blob([t.data], { type: MIME[format] })
  }
  const keys = Object.keys(files)
  if (!keys.length) throw new Error('包里没有瓦片')
  // 元数据（JSON）读不出不影响瓦片：原因记在元数据里交界面
  const metadata: Record<string, unknown> = await p.getMetadata().then((m) => m as Record<string, unknown>, (e: unknown) => ({ error: `元数据读不出：${e instanceof Error ? e.message : String(e)}` }))
  const valid = h.minLon < h.maxLon && h.minLat < h.maxLat
  return { name: String(metadata.name ?? file.name.replace(/\.[^.]+$/, '')), tiles: config(h.minZoom, h.maxZoom, valid ? [h.minLon, h.minLat, h.maxLon, h.maxLat] : null, keys), files, metadata }
}

/** 场景尺寸：最细一级瓦片拼起来的像素（同 tavern-map 瓦片包，mercator.ts）。 */
export function archiveSize(a: TileArchive): { width: number; height: number } {
  const wb = a.tiles.worldBounds!
  const scale = 256 * 2 ** a.tiles.maxZoom
  return { width: Math.max(1, Math.round((wb.maxX - wb.minX) * scale)), height: Math.max(1, Math.round((wb.maxY - wb.minY) * scale)) }
}

/** 瓦片包 + 数据层 → 原有导入包那条路（store.importPackage：存瓦片、建图、放数据）。 */
export function archiveToPackage(a: TileArchive, layers: PackageMap['layers']): PackageMap {
  return { name: a.name, ...archiveSize(a), base: { kind: 'tiles', tiles: a.tiles, files: a.files }, baseNote: null, layers, icons: {}, counts: { places: 0, regions: 0, roads: 0, customPins: 0, movedPins: 0 } }
}
