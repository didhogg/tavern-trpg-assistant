// 墙线怎么连着画（P8-6B §12.6）：样子相同、端点相接的几段连成一串，虚线和小齿沿整串排，拐角不断开。纯函数；只管画，不动数据。

export interface ChainPiece { c: readonly number[]; style: string }
/** 串里的一段：按串的走向从 (ax, ay) 到 (bx, by)；i = 传进来的第几段。 */
export interface Link { i: number; ax: number; ay: number; bx: number; by: number }
export interface Chain { style: string; links: Link[]; closed: boolean }

const node = (x: number, y: number): string => `${Math.round(x * 100)},${Math.round(y * 100)}`

export function wallChains(pieces: readonly ChainPiece[]): Chain[] {
  const at = new Map<string, number[]>()
  const ends = pieces.map((p) => {
    const a = `${p.style}|${node(p.c[0]!, p.c[1]!)}`, b = `${p.style}|${node(p.c[2]!, p.c[3]!)}`
    return [a, b] as const
  })
  ends.forEach(([a, b], i) => { for (const k of [a, b]) { const list = at.get(k); if (list) list.push(i); else at.set(k, [i]) } })
  const used = new Array<boolean>(pieces.length).fill(false), out: Chain[] = []
  /** 从这一端出发，一路接到岔口（相接的不是两段）或接不下去。 */
  const walk = (first: number, from: string): void => {
    const links: Link[] = []
    let i: number | undefined = first, end = from
    while (i !== undefined && !used[i]) {
      used[i] = true
      const c = pieces[i]!.c, forward = ends[i]![0] === end
      links.push(forward ? { i, ax: c[0]!, ay: c[1]!, bx: c[2]!, by: c[3]! } : { i, ax: c[2]!, ay: c[3]!, bx: c[0]!, by: c[1]! })
      end = forward ? ends[i]![1] : ends[i]![0]
      const next: number[] = at.get(end)!
      i = next.length === 2 ? next.find((n) => !used[n]) : undefined
    }
    out.push({ style: pieces[first]!.style, links, closed: links.length > 2 && end === from })
  }
  // 先从端头和岔口起步，剩下的是首尾相接的圈
  for (const [key, list] of at) if (list.length !== 2) for (const i of list) if (!used[i]) walk(i, key)
  pieces.forEach((_, i) => { if (!used[i]) walk(i, ends[i]![0]) })
  return out
}
