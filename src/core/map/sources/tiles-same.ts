// 几份瓦片是不是同一张图（P8-5-R R1 第 2 步，规划 §4.5）：范围相同只是线索，比内容才算数。后台线程里跑（瓦片包有几百 MB，不搬来搬去）。
//   拿浅的那份最深一级的瓦片，和深的那份同一位置（同级直接比；深一级就拼四块）缩成小图比；再拿错开一块的做反例。
export type GetTile = (z: number, x: number, y: number) => Promise<Blob | null>
export interface TileSet { min: number; max: number; bounds: readonly [number, number, number, number]; get: GetTile }
export interface TilesSame { n: number; same: number; off: number; ok: boolean }

export const THUMB = 64
const WANT = 40, TRIES = 400, AT_ONCE = 8
type Draw = { c: OffscreenCanvas; g: OffscreenCanvasRenderingContext2D }
const sheet = (): Draw => { const c = new OffscreenCanvas(THUMB, THUMB); return { c, g: c.getContext('2d', { willReadFrequently: true })! } }

/** 灰度小图的相似度（归一化互相关，1 = 一样）；几乎纯色的没法比 = null。 */
export function alike(a: Uint8ClampedArray, b: Uint8ClampedArray): number | null {
  const n = a.length / 4
  const grey = (d: Uint8ClampedArray, i: number): number => d[i * 4]! * 0.299 + d[i * 4 + 1]! * 0.587 + d[i * 4 + 2]! * 0.114
  let ma = 0, mb = 0
  for (let i = 0; i < n; i++) { ma += grey(a, i); mb += grey(b, i) }
  ma /= n; mb /= n
  let ab = 0, aa = 0, bb = 0
  for (let i = 0; i < n; i++) { const u = grey(a, i) - ma, v = grey(b, i) - mb; ab += u * v; aa += u * u; bb += v * v }
  return Math.sqrt(aa / n) < 6 ? null : ab / Math.sqrt(aa * bb || 1)
}
const middle = (v: readonly number[]): number => [...v].sort((x, y) => x - y)[v.length >> 1] ?? 0

/** null = 缩放级接不上，没法比。 */
export async function sameTiles(p: TileSet, q: TileSet): Promise<TilesSame | null> {
  const [a, b] = p.max <= q.max ? [p, q] : [q, p]
  const z = a.max, step = z >= b.min && z <= b.max ? 0 : b.min === z + 1 ? 1 : -1
  if (step < 0) return null
  const pic = async (get: GetTile, s: 0 | 1, x: number, y: number): Promise<Uint8ClampedArray | null> => {
    const { g } = sheet(), k = s ? 2 : 1
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
      const t = await get(z + s, x * k + i, y * k + j)
      if (!t) return null
      const m = await createImageBitmap(t)
      g.drawImage(m, (i * THUMB) / k, (j * THUMB) / k, THUMB / k, THUMB / k); m.close()
    }
    return g.getImageData(0, 0, THUMB, THUMB).data
  }
  const n = 2 ** z, X = (l: number): number => Math.floor(((l + 180) / 360) * n), Y = (l: number): number => { const r = (l * Math.PI) / 180; return Math.floor(((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2) * n) }
  const [w, s, e, nn] = a.bounds, x0 = X(w), x1 = X(e), y0 = Y(nn), y1 = Y(s)
  let seed = 7
  const next = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647 // 固定种子：同一批再导一次结果一样
  const same: number[] = [], off: number[] = [], seen = new Set<string>()
  // 几处一起取（其中一份可能是链接，一块要一两秒，排队取太久）；次序照抽到的次序，结果每次一样
  for (let t = 0; t < TRIES && same.length < WANT;) {
    const spots: Array<[number, number]> = []
    for (; t < TRIES && spots.length < Math.min(AT_ONCE, WANT - same.length); t++) {
      const x = x0 + Math.floor(next() * (x1 - x0 + 1)), y = y0 + Math.floor(next() * (y1 - y0 + 1))
      if (!seen.has(`${x}/${y}`)) { seen.add(`${x}/${y}`); spots.push([x, y]) }
    }
    for (const [r, o] of await Promise.all(spots.map(async ([x, y]): Promise<[number | null, number | null]> => {
      const one = await pic(a.get, 0, x, y)
      if (!one || alike(one, one) === null) return [null, null] // 没有这一块、或几乎纯色：没法比，不用再去取另一份
      const [two, beside] = await Promise.all([pic(b.get, step as 0 | 1, x, y), pic(b.get, step as 0 | 1, x + 1, y)])
      return [two && alike(one, two), beside && alike(one, beside)]
    }))) { if (r === null) continue; same.push(r); if (o !== null) off.push(o) }
  }
  // 错开一块的也看中间那个值，不看最像的那一处：图的边上都是半块空白，错开一块也会很像；整张图到处都差不多的（错开也像），中间值照样高，不算数
  const out = { n: same.length, same: middle(same), off: middle(off) }
  return { ...out, ok: out.n >= Math.min(WANT, 10) && off.length > 0 && out.same >= 0.9 && out.off <= 0.5 }
}
