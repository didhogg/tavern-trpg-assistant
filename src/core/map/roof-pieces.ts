// 整张前景分成一片片（一座屋顶 / 一棵树冠 = 一片），只淡队伍头上那片。
// 搬自 Atlas VTT（AGPL-3.0-only）src/app/levels/roofs.ts 的 roofPieces：不透明像素的八连通块，淡边并进最近的片。
export const ROOF_ALPHA_BYTE = 128
export const ROOF_EDGE_JOIN = 2
const OPEN_ALPHA_BYTE = 1
export const MAX_PIECES = 64

export interface RoofPieces { width: number; height: number; ids: Uint16Array; count: number }

export function roofPieces(alpha: Uint8Array, width: number, height: number): RoofPieces {
  const ids = new Uint16Array(width * height), parent = new Int32Array(width * height).fill(-1)
  const find = (i: number): number => {
    let root = i
    while (parent[root] !== root) root = parent[root]!
    while (parent[i] !== root) { const next = parent[i]!; parent[i] = root; i = next }
    return root
  }
  const join = (a: number, b: number): void => { const ra = find(a), rb = find(b); if (ra !== rb) parent[Math.max(ra, rb)] = Math.min(ra, rb) }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x
    if (alpha[i]! < ROOF_ALPHA_BYTE) continue
    parent[i] = i
    if (x > 0 && parent[i - 1]! >= 0) join(i, i - 1)
    if (y === 0) continue
    const up = i - width
    if (parent[up]! >= 0) join(i, up)
    if (x > 0 && parent[up - 1]! >= 0) join(i, up - 1)
    if (x < width - 1 && parent[up + 1]! >= 0) join(i, up + 1)
  }
  const numbers = new Map<number, number>()
  for (let i = 0; i < parent.length; i++) {
    if (parent[i]! < 0) continue
    const root = find(i)
    let id = numbers.get(root)
    if (id === undefined) { id = Math.min(numbers.size + 1, 0xffff); numbers.set(root, id) }
    ids[i] = id
  }
  // 淡边：一圈圈并进挨着的片
  let ring: number[] = []
  for (let i = 0; i < ids.length; i++) if (ids[i]) ring.push(i)
  for (let step = 0; step < ROOF_EDGE_JOIN && ring.length; step++) {
    const next: number[] = []
    for (const i of ring) {
      const x = i % width, y = (i - x) / width
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * width + nx
        if (nx < 0 || ny < 0 || nx >= width || ny >= height || ids[n] || alpha[n]! <= OPEN_ALPHA_BYTE) continue
        ids[n] = ids[i]!; next.push(n)
      }
    }
    ring = next
  }
  return { width, height, ids, count: numbers.size }
}
/** 这些点（按图片比例 0~1）头上是哪几片。 */
export function piecesUnder(p: RoofPieces, points: ReadonlyArray<{ u: number; v: number }>): Set<number> {
  const out = new Set<number>()
  for (const { u, v } of points) {
    const x = Math.floor(u * p.width), y = Math.floor(v * p.height)
    const id = x >= 0 && y >= 0 && x < p.width && y < p.height ? p.ids[y * p.width + x]! : 0
    if (id) out.add(id)
  }
  return out
}
