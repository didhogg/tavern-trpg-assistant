// 屋顶淡出（6C-2 §8）：己方棋子站到【头顶】图块或整张前景底下时怎么淡。纯函数。
//   官方 occlusion：modes 空 = 不淡；含 4 = 棋子周围一圈透开；1 / 2 / 8 = 整块淡到 occlusion.alpha。原字段原样不改。
import type { SceneTile } from './scene-frame'

export interface Walker { x: number; y: number; size: number; elevation: number }
export interface Hole { x: number; y: number; r: number }
/** alpha = 淡到多少；holes 有 = 只透开这几圈（图块自己的坐标，原点在没旋转的左上角）。 */
export interface Fade { alpha: number; holes?: Hole[] }

/** 场景点换到图块自己的坐标（去掉旋转）。 */
export function localPoint(t: Pick<SceneTile, 'x' | 'y' | 'px' | 'py' | 'rotation'>, p: { x: number; y: number }): { x: number; y: number } {
  const a = (-t.rotation * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), dx = p.x - t.px, dy = p.y - t.py
  return { x: t.px + dx * c - dy * s - t.x, y: t.py + dx * s + dy * c - t.y }
}
/** 在它底下的那几个：框里，而且没站到它上面去。 */
export function under<T extends Walker>(t: SceneTile, walkers: readonly T[]): T[] {
  return walkers.filter((w) => {
    const at = localPoint(t, w)
    return at.x >= 0 && at.y >= 0 && at.x <= t.width && at.y <= t.height && (t.order[0] <= 0 || w.elevation < t.order[0])
  })
}
export function tileFade(t: SceneTile, walkers: readonly Walker[]): Fade | null {
  const o = t.occlusion
  if (!o?.modes.length) return null
  const here = under(t, walkers)
  if (!here.length) return null
  if (o.modes.some((m) => m === 1 || m === 2 || m === 8)) return { alpha: o.alpha }
  return o.modes.includes(4) ? { alpha: o.alpha, holes: here.map((w) => ({ ...localPoint(t, w), r: w.size })) } : null
}
