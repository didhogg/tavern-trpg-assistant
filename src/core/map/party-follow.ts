// 极简单列跟随（P8-6B §2.7）：只沿领队刚走过的路，一个接一个排在后面，不做寻路和阵型。纯函数。
import type { Pt } from './grid'

/** 领队走过的路按一格一个点取样（含起点、终点）。 */
export function trailOf(path: readonly Pt[], step: number): Pt[] {
  const out: Pt[] = path[0] ? [path[0]] : []
  for (let k = 1; k < path.length; k++) {
    const a = path[k - 1]!, b = path[k]!, n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / step))
    for (let i = 1; i <= n; i++) out.push({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n })
  }
  return out
}
/**
 * 第 n 个跟随者（从 1 数）要走的点：沿领队的路停在领队身后第 n 格。
 * 路太短轮不到他（键盘一格一格走）= 往前面那位队员原来站的地方补位，一个接一个。line = 跟随者们走之前的位置，按排位。
 */
export function followRoute(trail: readonly Pt[], n: number, line: readonly Pt[] = []): Pt[] | null {
  const steps = trail.length - 1, at = steps - n
  if (at >= 0) return trail.slice(0, at + 1)
  const ahead = line[n - steps - 1]
  return steps > 0 && ahead ? [ahead] : null
}
