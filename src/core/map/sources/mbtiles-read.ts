// MBTiles 的读法（P8-rendering 单元 1；MBTiles 1.3 规范）：SQLite 文件，用 sql.js 打开。tiles 和 metadata 可以是表，也可以是视图。
//   行号从南往北数（TMS）。元数据可以不全：没写级别、范围就按 tiles 里实际有的算，图片类型看瓦片自己的文件头。
//   要哪几块查哪几块，不整份展开。界面线程（画布）和后台线程（建缓存、比内容）共用。
import type { Database, SqlJsStatic } from 'sql.js'
import { sniffImageMime } from '../../files/images'

let lib: Promise<SqlJsStatic> | null = null
const sql = (wasm?: URL): Promise<SqlJsStatic> => (lib ??= import('sql.js').then((m) => (m.default as unknown as (o?: object) => Promise<SqlJsStatic>)(wasm ? { locateFile: () => wasm.href } : undefined)).catch((e: unknown) => { lib = null; throw e }))
async function openDb(bytes: Uint8Array, wasm?: URL): Promise<Database> { return new (await sql(wasm)).Database(bytes) }
const rows = (db: Database, q: string): unknown[][] => db.exec(q)[0]?.values ?? []

/** 文件里的表和视图名；打不开 = 空。 */
export async function sqliteTables(bytes: Uint8Array, wasm?: URL): Promise<Set<string>> {
  let db: Database | null = null
  try { db = await openDb(bytes, wasm); return new Set(rows(db, "SELECT name FROM sqlite_master WHERE type IN ('table', 'view')").map((r) => String(r[0]))) } catch { return new Set() } finally { db?.close() } // 损坏的 SQLite：不算瓦片包，交给后面的读取器
}

/** 和 PMTiles 头同形状（facts、画布共用）；tileType 编号照 PMTiles 规范。 */
export interface TileHeader { minZoom: number; maxZoom: number; minLon: number; minLat: number; maxLon: number; maxLat: number; tileType: number; numAddressedTiles: number }
export interface Mbtiles { header: TileHeader; metadata: Record<string, string>; get(z: number, x: number, y: number): Uint8Array | null; close(): void }

const TYPES: Readonly<Record<string, number>> = { 'image/png': 2, 'image/jpeg': 3, 'image/webp': 4, 'image/avif': 5 }
const lonOf = (x: number, z: number): number => (x / 2 ** z) * 360 - 180
const latOf = (y: number, z: number): number => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** z))) * 180) / Math.PI

export async function openMbtiles(bytes: Uint8Array, wasm?: URL): Promise<Mbtiles> {
  const db = await openDb(bytes, wasm)
  try {
    const metadata = Object.fromEntries(rows(db, 'SELECT name, value FROM metadata').map((r) => [String(r[0]), String(r[1] ?? '')]))
    const [lo, hi, count] = (rows(db, 'SELECT min(zoom_level), max(zoom_level), count(*) FROM tiles')[0] ?? []) as [number | null, number | null, number]
    if (lo === null || hi === null || !count) throw new Error('这个瓦片包里一块瓦片都没有')
    const b = (metadata.bounds ?? '').split(',').map(Number)
    let box = b.length === 4 && b.every(Number.isFinite) && b[2]! > b[0]! && b[3]! > b[1]! ? b as [number, number, number, number] : null
    if (!box) {
      const [x0, x1, r0, r1] = rows(db, `SELECT min(tile_column), max(tile_column), min(tile_row), max(tile_row) FROM tiles WHERE zoom_level = ${hi}`)[0] as [number, number, number, number]
      const n = 2 ** hi
      box = [lonOf(x0, hi), latOf(n - r0, hi), lonOf(x1 + 1, hi), latOf(n - 1 - r1, hi)]
    }
    const first = rows(db, `SELECT tile_data FROM tiles WHERE zoom_level = ${hi} LIMIT 1`)[0]?.[0]
    const mime = first instanceof Uint8Array ? sniffImageMime(first) : null
    const one = db.prepare('SELECT tile_data FROM tiles WHERE zoom_level = ? AND tile_column = ? AND tile_row = ?')
    return {
      // 认不出是图片的 = 矢量瓦片（1）
      header: { minZoom: lo, maxZoom: hi, minLon: box[0], minLat: box[1], maxLon: box[2], maxLat: box[3], tileType: (mime ? TYPES[mime] : undefined) ?? 1, numAddressedTiles: count },
      metadata,
      get(z, x, y) { try { one.bind([z, x, 2 ** z - 1 - y]); const v = one.step() ? one.get()[0] : null; return v instanceof Uint8Array ? v : null } finally { one.reset() } },
      close() { one.free(); db.close() },
    }
  } catch (e) { db.close(); throw e }
}
