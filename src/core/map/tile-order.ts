// 组合底图里几份的缩放范围重叠时「谁在上」的说明（设计 §4.6.2，纯函数）：按用户排好的顺序（第 1 个在最上面），
//   每个整数缩放级里有 ≥ 2 份有真实瓦片的，显示的是排在最前的那份（同 tile-frame.ts layerStatesAt 的规则）；相邻级里「同一组份、同一个赢家」合成一段。
export interface OrderRange { name: string; min: number; max: number }
export interface OverlapSpan { from: number; to: number; winner: string; names: string[] }

export function overlapSpans(items: readonly OrderRange[]): OverlapSpan[] {
  if (items.length < 2) return []
  const lo = Math.min(...items.map((i) => i.min)), hi = Math.max(...items.map((i) => i.max))
  const out: OverlapSpan[] = []
  for (let z = lo; z <= hi; z++) {
    const here = items.filter((i) => z >= i.min && z <= i.max)
    if (here.length < 2) continue
    const key = here.map((i) => i.name).join('\n')
    const last = out[out.length - 1]
    if (last && last.to === z - 1 && last.names.join('\n') === key) last.to = z
    else out.push({ from: z, to: z, winner: here[0]!.name, names: here.map((i) => i.name) })
  }
  return out
}
export const zText = (a: number, b: number): string => (a === b ? `z${a}` : `z${a}–${b}`)
export const overlapLine = (s: OverlapSpan): string => `${zText(s.from, s.to)} 重叠：显示「${s.winner}」`
