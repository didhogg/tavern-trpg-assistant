// 棋子高度（P8-6B 指令 §3.1）。纯函数。存官方字段 token.elevation（单位跟地图）；界面上的数字是离这一层地面的高度。
import { levelsOf } from './data'

/** 这一层的地面（官方 level.elevation.bottom）；没写 = 0。 */
export function groundOf(scene: unknown, levelId: string | null | undefined): number {
  const level = levelsOf(scene as never).find((l) => l._id === levelId) as { elevation?: { bottom?: unknown } } | undefined
  return Number(level?.elevation?.bottom) || 0
}
/** 换层时保留离地高度。 */
export const carried = (elevation: unknown, from: number, to: number): number => (Number(elevation) || 0) - from + to
