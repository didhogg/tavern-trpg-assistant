// PMTiles 的读法（P8-5B1，执行规划 §4.2）：建缓存不再整份展开目录——只读头和说明，数量取头里的 numAddressedTiles；
//   要查瓦片时才按需读目录：分页列出（按瓦片编号顺序）、按 z/x/y 取一块。全部走 pmtiles 官方库的目录缓存（PMTiles.cache.getDirectory）和 Hilbert 编号换算，不另写目录解析。
//   瓦片字节来自原件；原件在资产库里是整份存的（IndexedDB 一条记录只能整份读出），这里只在内存里按范围取片，不再复制整份。
import { PMTiles, tileIdToZxy, zxyToTileId, type Header, type RangeResponse, type Source } from 'pmtiles'

/** 内存字节的 PMTiles 来源（官方 Source 接口）：按范围取片不复制整份。 */
export class BytesSource implements Source {
  constructor(private readonly bytes: Uint8Array, private readonly key: string) {}
  getKey(): string { return this.key }
  async getBytes(offset: number, length: number): Promise<RangeResponse> {
    const part = this.bytes.subarray(offset, offset + length)
    // 官方库的目录解压等需要独立的 ArrayBuffer；这里只拷这一小段（目录或瓦片），不拷整份
    return { data: part.buffer.slice(part.byteOffset, part.byteOffset + part.byteLength) as ArrayBuffer }
  }
}

export interface PmtilesHandle { pm: PMTiles; header: Header; source: Source }
export async function openPmtiles(bytes: Uint8Array, key: string): Promise<PmtilesHandle> {
  const source = new BytesSource(bytes, key)
  const pm = new PMTiles(source)
  return { pm, header: await pm.getHeader(), source }
}

export interface TileRef { id: string; tileId: number; offset: number; length: number }

/** 按瓦片编号顺序列出一页瓦片（offset 个之后的 limit 个）。目录是树：根目录里 runLength = 0 的项指向叶目录；一项 runLength > 1 = 连续几个编号共用同一块数据。 */
export async function pageTiles(h: PmtilesHandle, offset: number, limit: number): Promise<TileRef[]> {
  const out: TileRef[] = []
  let skipped = 0
  const walk = async (dirOffset: number, dirLength: number, depth: number): Promise<boolean> => {
    const dir = await h.pm.cache.getDirectory(h.source, dirOffset, dirLength, h.header)
    for (const e of dir) {
      if (e.runLength === 0) {
        if (depth >= 4) continue // PMTiles 规范里目录最多两层；防坏文件无限下钻
        if (await walk(h.header.leafDirectoryOffset + e.offset, e.length, depth + 1)) return true
        continue
      }
      // 整项都在这一页之前：不展开
      if (skipped + e.runLength <= offset) { skipped += e.runLength; continue }
      for (let i = 0; i < e.runLength; i++) {
        if (skipped < offset) { skipped++; continue }
        const [z, x, y] = tileIdToZxy(e.tileId + i)
        out.push({ id: `${z}/${x}/${y}`, tileId: e.tileId + i, offset: e.offset, length: e.length })
        if (out.length >= limit) return true
      }
    }
    return false
  }
  await walk(h.header.rootDirectoryOffset, h.header.rootDirectoryLength, 0)
  return out
}

/** 按 z/x/y 取一块的原始字节（编码按头里的 tileType）；这一块不存在 = null。 */
export async function tileBytes(h: PmtilesHandle, z: number, x: number, y: number): Promise<{ bytes: Uint8Array; tileType: number } | null> {
  if (!Number.isInteger(z) || !Number.isInteger(x) || !Number.isInteger(y) || z < 0 || z > 26 || x < 0 || y < 0 || x >= 2 ** z || y >= 2 ** z) return null
  const r = await h.pm.getZxy(z, x, y)
  return r ? { bytes: new Uint8Array(r.data), tileType: h.header.tileType } : null
}
export { zxyToTileId }
