// P8-5B1：PMTiles 的读法（sources/pmtiles-read.ts）。样本是测试里按 PMTiles v3 规范（github.com/protomaps/PMTiles/blob/main/spec/v3/spec.md）自己写出来的：
//   头 127 字节、目录 = 条目数 + 瓦片编号增量 + 连续个数 + 长度 + 偏移（0 = 紧接上一块，否则偏移 + 1），全部 varint；瓦片编号用官方库的 zxyToTileId（Hilbert 曲线，规范定义）。
//   预期值（数量、顺序、哪块有什么字节）按写样本时的输入手算，不从被测函数反推。
import { describe, expect, it } from 'vitest'
import { openPmtiles, pageTiles, tileBytes, zxyToTileId } from '../../src/core/map/sources/pmtiles-read'

const varint = (n: number): number[] => { const o: number[] = []; let v = n; while (v >= 128) { o.push((v % 128) | 128); v = Math.floor(v / 128) } o.push(v); return o }
interface E { tileId: number; run: number; offset: number; length: number }
function dir(entries: E[]): Uint8Array {
  const o: number[] = [...varint(entries.length)]
  let last = 0; for (const e of entries) { o.push(...varint(e.tileId - last)); last = e.tileId }
  for (const e of entries) o.push(...varint(e.run))
  for (const e of entries) o.push(...varint(e.length))
  let prevEnd = -1
  for (const e of entries) { o.push(...varint(e.run === 0 ? e.offset + 1 : e.offset === prevEnd ? 0 : e.offset + 1)); prevEnd = e.offset + e.length }
  return Uint8Array.from(o)
}
/** tiles：z/x/y → 内容字节；同样内容的相邻编号合成一项（runLength）。leaf = 把目录拆成叶目录（根目录只放指针）。 */
function make(tiles: Array<{ z: number; x: number; y: number; data: number[] }>, leafSize = 0): Uint8Array {
  const sorted = tiles.map((t) => ({ ...t, id: zxyToTileId(t.z, t.x, t.y) })).sort((a, b) => a.id - b.id)
  const data: number[] = []; const entries: E[] = []
  for (const t of sorted) {
    const prev = entries[entries.length - 1]
    const same = prev && prev.tileId + prev.run === t.id && JSON.stringify(data.slice(prev.offset, prev.offset + prev.length)) === JSON.stringify(t.data)
    if (same) prev.run++
    else { entries.push({ tileId: t.id, run: 1, offset: data.length, length: t.data.length }); data.push(...t.data) }
  }
  let root: Uint8Array, leaves = new Uint8Array(0)
  if (leafSize) {
    const parts: Uint8Array[] = [], ptrs: E[] = []
    for (let i = 0; i < entries.length; i += leafSize) { const d = dir(entries.slice(i, i + leafSize)); ptrs.push({ tileId: entries[i]!.tileId, run: 0, offset: parts.reduce((s, p) => s + p.length, 0), length: d.length }); parts.push(d) }
    leaves = Uint8Array.from(parts.flatMap((p) => [...p])); root = dir(ptrs)
  } else root = dir(entries)
  const meta = new TextEncoder().encode(JSON.stringify({ name: 'fixture' }))
  const rootOff = 127, metaOff = rootOff + root.length, leafOff = metaOff + meta.length, dataOff = leafOff + leaves.length
  const h = new DataView(new ArrayBuffer(127)); new TextEncoder().encodeInto('PMTiles', new Uint8Array(h.buffer)); h.setUint8(7, 3)
  const u64 = (at: number, v: number): void => h.setBigUint64(at, BigInt(v), true)
  u64(8, rootOff); u64(16, root.length); u64(24, metaOff); u64(32, meta.length); u64(40, leafOff); u64(48, leaves.length); u64(56, dataOff); u64(64, data.length)
  u64(72, tiles.length); u64(80, entries.length); u64(88, entries.length)
  h.setUint8(96, 1); h.setUint8(97, 1); h.setUint8(98, 1); h.setUint8(99, 2) // clustered、目录与说明不压缩、瓦片不压缩、PNG
  h.setUint8(100, Math.min(...tiles.map((t) => t.z))); h.setUint8(101, Math.max(...tiles.map((t) => t.z)))
  h.setInt32(102, -1800000000, true); h.setInt32(106, -850000000, true); h.setInt32(110, 1800000000, true); h.setInt32(114, 850000000, true)
  return Uint8Array.from([...new Uint8Array(h.buffer), ...root, ...meta, ...leaves, ...data])
}
const T = (z: number, x: number, y: number, data: number[]) => ({ z, x, y, data })
// z0 一块，z1 四块（其中 (1,0,0) 和 (1,1,0) 内容相同 → 编号相邻、合成一项），z2 里挑五块
const SAMPLE = [T(0, 0, 0, [1]), T(1, 0, 0, [2, 2]), T(1, 1, 0, [2, 2]), T(1, 1, 1, [3]), T(1, 0, 1, [4]), T(2, 0, 0, [5]), T(2, 3, 3, [6]), T(2, 1, 2, [7]), T(2, 2, 1, [8]), T(2, 3, 0, [9])]

describe('PMTiles 目录按需读（不展开整份）', () => {
  for (const leaf of [0, 3]) {
    const bytes = make(SAMPLE, leaf)
    const label = leaf ? '根目录只放指针、叶目录每 3 项' : '只有根目录'
    it(`${label}：头里的数量 = 写进去的块数；整页列出的编号顺序 = Hilbert 编号顺序；每块的 z/x/y 对`, async () => {
      const h = await openPmtiles(bytes, `k${leaf}`)
      expect(h.header.numAddressedTiles).toBe(SAMPLE.length)
      const all = await pageTiles(h, 0, 100)
      expect(all.map((t) => t.id)).toEqual([...SAMPLE].sort((a, b) => zxyToTileId(a.z, a.x, a.y) - zxyToTileId(b.z, b.x, b.y)).map((t) => `${t.z}/${t.x}/${t.y}`))
    })
    it(`${label}：分页（offset / limit）拼起来等于整页；页边界落在合并项（runLength > 1）中间也不丢不重`, async () => {
      const h = await openPmtiles(bytes, `p${leaf}`)
      const whole = (await pageTiles(h, 0, 100)).map((t) => t.id)
      for (const size of [1, 2, 3, 4, 7]) {
        const got: string[] = []
        for (let off = 0; off < whole.length; off += size) got.push(...(await pageTiles(h, off, size)).map((t) => t.id))
        expect(got).toEqual(whole)
      }
      expect(await pageTiles(h, whole.length, 5)).toEqual([])
    })
    it(`${label}：按 z/x/y 取一块的字节；没有的块 = null；越界的编号 = null`, async () => {
      const h = await openPmtiles(bytes, `g${leaf}`)
      for (const t of SAMPLE) expect([...(await tileBytes(h, t.z, t.x, t.y))!.bytes]).toEqual(t.data)
      expect(await tileBytes(h, 2, 2, 2)).toBeNull()
      expect(await tileBytes(h, 1, 5, 0)).toBeNull()
      expect(await tileBytes(h, 30, 0, 0)).toBeNull()
      expect((await tileBytes(h, 0, 0, 0))!.tileType).toBe(2)
    })
  }
})
