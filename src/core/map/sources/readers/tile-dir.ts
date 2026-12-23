// 瓦片目录（P8-5B1，执行规划 §4.2「可靠网格及方向的瓦片目录」）：磁盘上 {z}/{x}/{y}.png|jpg|webp 的一整套瓦片，整个目录 = 一份底图来源（不是几千张图）。
//   方向（y 从北往南的 XYZ，还是从南往北的 TMS）不靠名字猜，只认「目录自己写明」的两种声明：
//     ① GDAL gdal2tiles 的 tilemapresource.xml（TMS 规范的瓦片地图描述，规范本身就是 y 从南往北；gdal2tiles --xyz 不生成它）；
//     ② 带 scheme 字段（xyz / tms）的 TileJSON 风格 JSON（TileJSON 3.0.0 规范的 scheme；本地文件不带 tiles 地址）。
//   没有这两种声明 = 方向不明：整个目录不导入，说明原因，不猜（猜错 = 整张图上下颠倒）。
//   范围 / 缩放级别不取描述里的写法（gdal2tiles 的 BoundingBox 单位不统一），取目录里实际有的瓦片：最低 / 最高级别、各级覆盖范围的并集。只支持网墨卡托网格（256 像素）。
import { tileBox } from '../../content/tiles'

export const TILE_FILE = /^(?:(.*)\/)?(\d{1,2})\/(\d{1,7})\/(\d{1,7})\.(png|jpe?g|webp)$/i
export interface DirTile { path: string; z: number; x: number; y: number; ext: string }
export interface DirGroup { root: string; tiles: DirTile[] }
/** 把一批文件里长得像 {z}/{x}/{y}.ext 的按所在目录分组（至少 2 块才算一个目录，免得误认零散的数字名图片）。 */
export function tileGroups(paths: readonly string[]): DirGroup[] {
  const by = new Map<string, DirTile[]>()
  for (const path of paths) {
    const m = TILE_FILE.exec(path)
    if (!m) continue
    const [, root = '', z, x, y, ext] = m
    const list = by.get(root) ?? []
    list.push({ path, z: Number(z), x: Number(x), y: Number(y), ext: ext!.toLowerCase().replace('jpeg', 'jpg') })
    by.set(root, list)
  }
  return [...by].filter(([, t]) => t.length >= 2).map(([root, tiles]) => ({ root, tiles }))
}

export interface DirDescription { scheme: 'xyz' | 'tms'; by: string }
export type DirDescribed = { ok: DirDescription } | { problem: string } | null
/** 读目录的描述文件：认得出的声明 → 方向；认得出但不支持（非网墨卡托）→ 原因；不是描述文件 → null。 */
export function describeDir(name: string, text: string, json?: unknown): DirDescribed {
  const base = name.split('/').pop()!.toLowerCase()
  if (base === 'tilemapresource.xml' || (/\.xml$/i.test(base) && /<TileMap[\s>]/.test(text))) {
    if (!/<TileMap[\s>]/.test(text)) return null
    const profile = /<TileSets[^>]*\bprofile="([^"]*)"/i.exec(text)?.[1]?.toLowerCase()
    const srs = /<SRS>([^<]*)<\/SRS>/i.exec(text)?.[1]
    if (profile && !['mercator', 'global-mercator'].includes(profile)) return { problem: `瓦片目录的网格是「${profile}」，目前只支持网墨卡托（mercator）` }
    if (srs && !/3857|900913|3785/.test(srs)) return { problem: `瓦片目录的坐标系是 ${srs}，目前只支持网墨卡托（EPSG:3857）` }
    return { ok: { scheme: 'tms', by: 'tilemapresource.xml（TMS 规范：y 从南往北）' } }
  }
  if (json && typeof json === 'object' && !Array.isArray(json)) {
    const o = json as Record<string, unknown>
    if ((o.scheme === 'xyz' || o.scheme === 'tms') && !Array.isArray(o.tiles)) return { ok: { scheme: o.scheme, by: `${base} 的 scheme = ${o.scheme}（TileJSON）` } }
  }
  return null
}

export const TILE_TYPE: Record<string, number> = { png: 2, jpg: 3, webp: 4 }
/**
 * 目录里实际有的瓦片 → 和 PMTiles 头同形状的字段（facts / 框架 / 画布共用，不另造一套）。y 按声明的方向换成 XYZ 再算范围。
 * 范围用最细一级的行列算：粗一级的一块盖得远比图大，照它算图会缩在中间。最细一级没铺满的（只有城区有细的）：粗一级去掉四周各一块以后还超出的部分一定有内容，补上。
 */
export function dirHeader(tiles: readonly DirTile[], scheme: 'xyz' | 'tms'): { minZoom: number; maxZoom: number; tileType: number; minLon: number; minLat: number; maxLon: number; maxLat: number; numAddressedTiles: number } {
  let minZoom = Infinity, maxZoom = -Infinity
  const levels = new Map<number, { x0: number; y0: number; x1: number; y1: number }>()
  const exts = new Map<string, number>()
  for (const t of tiles) {
    minZoom = Math.min(minZoom, t.z); maxZoom = Math.max(maxZoom, t.z)
    exts.set(t.ext, (exts.get(t.ext) ?? 0) + 1)
    const y = scheme === 'tms' ? 2 ** t.z - 1 - t.y : t.y
    const l = levels.get(t.z)
    levels.set(t.z, l ? { x0: Math.min(l.x0, t.x), y0: Math.min(l.y0, y), x1: Math.max(l.x1, t.x), y1: Math.max(l.y1, y) } : { x0: t.x, y0: y, x1: t.x, y1: y })
  }
  let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity
  for (const [z, l] of levels) {
    const cut = z === maxZoom ? 0 : 1
    if (l.x1 - l.x0 < 2 * cut || l.y1 - l.y0 < 2 * cut) continue
    const a = tileBox({ z, x: l.x0 + cut, y: l.y0 + cut }), b = tileBox({ z, x: l.x1 - cut, y: l.y1 - cut })
    west = Math.min(west, a.west); north = Math.max(north, a.north); east = Math.max(east, b.east); south = Math.min(south, b.south)
  }
  const main = [...exts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'png'
  return { minZoom, maxZoom, tileType: TILE_TYPE[main] ?? 0, minLon: west, minLat: south, maxLon: east, maxLat: north, numAddressedTiles: tiles.length }
}

/** 画布用的取块：和 PMTiles 类同样的 getHeader / getZxy（tile-layers.ts 只用这两个），按目录里的文件取，缺块 = undefined。y 是 XYZ 的，TMS 目录在这里翻成文件名里的 y。 */
export class TileDirSource {
  private readonly index = new Map<string, string>()
  constructor(tiles: readonly DirTile[], private readonly scheme: 'xyz' | 'tms', private readonly load: (path: string) => Promise<Uint8Array | null>) { for (const t of tiles) this.index.set(`${t.z}/${t.x}/${t.y}`, t.path) }
  async getZxy(z: number, x: number, y: number): Promise<{ data: ArrayBuffer } | undefined> {
    const path = this.index.get(`${z}/${x}/${this.scheme === 'tms' ? 2 ** z - 1 - y : y}`)
    if (!path) return undefined
    const b = await this.load(path)
    if (!b) return undefined
    return { data: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
  }
}
