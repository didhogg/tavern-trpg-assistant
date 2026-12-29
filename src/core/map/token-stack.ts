// 叠在一起的棋子（P8-6B §12.2、§12.3）：画的次序、哪几枚算一堆、同一处连点轮到谁。纯函数；只管画面，不写存档。

export interface Stacked { key: string; x: number; y: number; width: number; height: number }

/** 下到上。raised = 要提到最上面的，越靠后越上。 */
export function drawOrder<T extends { key: string }>(list: readonly T[], raised: readonly string[]): T[] {
  const up = new Map(raised.map((key, i) => [key, i]))
  return [...list].sort((a, b) => (up.get(a.key) ?? -1) - (up.get(b.key) ?? -1))
}
/** 重叠面积占较小那枚一半以上才算叠着；碰到边不算。 */
function stackedOn(a: Stacked, b: Stacked): boolean {
  const w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
  return w > 0 && h > 0 && w * h > Math.min(a.width * a.height, b.width * b.height) / 2 + 1e-6
}
/** 连着叠的算一堆（两枚以上）；堆里的次序照传进来的（下到上）。 */
export function piles<T extends Stacked>(list: readonly T[]): T[][] {
  const root = list.map((_, i) => i)
  const find = (i: number): number => (root[i] === i ? i : (root[i] = find(root[i]!)))
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (stackedOn(list[i]!, list[j]!)) root[find(j)] = find(i)
  const out = new Map<number, T[]>()
  list.forEach((item, i) => { const at = find(i); out.set(at, [...(out.get(at) ?? []), item]) })
  return [...out.values()].filter((p) => p.length > 1)
}

/** 同一处接着点隔多久、挪多远算重新开始。 */
export const CYCLE_MS = 2000, CYCLE_PX = 6
export interface Cycle { x: number; y: number; time: number; ids: string[]; at: number }
/** ids = 指针底下的棋子，上到下。交回这次该选谁和记下的状态。 */
export function cyclePick(last: Cycle | null, ids: readonly string[], x: number, y: number, time: number): { state: Cycle; pick: string } {
  const same = !!last && time - last.time < CYCLE_MS && Math.hypot(last.x - x, last.y - y) < CYCLE_PX && last.ids.length === ids.length && ids.every((id) => last.ids.includes(id))
  // 接着点时沿用第一次记下的次序：选中的那枚会被提到最上面，现排的次序会变
  const order = same ? last!.ids : [...ids], at = same ? (last!.at + 1) % order.length : 0
  return { state: { x, y, time, ids: order, at }, pick: order[at]! }
}
