// 棋子高度（P8-6B 指令 §3.1）。纯函数。存官方字段 token.elevation（单位跟地图）；界面上的数字是离这一层地面的高度。
import { levelsOf } from './data'
import type { TokenDoc } from './token-data'

/** 这一层的地面（官方 level.elevation.bottom）；没写 = 0。 */
export function groundOf(scene: unknown, levelId: string | null | undefined): number {
  const level = levelsOf(scene as never).find((l) => l._id === levelId) as { elevation?: { bottom?: unknown } } | undefined
  return Number(level?.elevation?.bottom) || 0
}
/** 换层时保留离地高度。 */
export const carried = (elevation: unknown, from: number, to: number): number => (Number(elevation) || 0) - from + to
/** 放到这一层：height = 离地多高（收着的、新做的棋子都这么记）。 */
export const landed = (token: TokenDoc, scene: unknown, levelId: string | null | undefined): TokenDoc => ({ ...token, elevation: (Number(token.elevation) || 0) + groundOf(scene, levelId) })
/** 从这一层拿起来：只记离地多高，放到别的图别的层才不会带着那一层的地面高度走。 */
export const lifted = (token: TokenDoc, scene: unknown, levelId: string | null | undefined): TokenDoc => ({ ...token, elevation: (Number(token.elevation) || 0) - groundOf(scene, levelId) })
/** 画布角标上写的：高于地面 ↑15，低于 ↓10，在地面不写。 */
export const badgeText = (above: number): string => (above > 0 ? `↑${above}` : above < 0 ? `↓${-above}` : '')
/** 高度数字框（照官方 token HUD）：纯数字 = 设成它；+10 / -5 = 在现在基础上加减；=-5 = 设成负数。认不出 = null（框里还原）。 */
export function readHeight(text: string, now: number): number | null {
  const t = text.trim().replace(/−/g, '-')
  if (!/^(=-?|[+-])?\d+(\.\d+)?$/.test(t)) return null
  if (t.startsWith('=')) return Number(t.slice(1))
  return /^[+-]/.test(t) ? now + Number(t) : Number(t)
}
