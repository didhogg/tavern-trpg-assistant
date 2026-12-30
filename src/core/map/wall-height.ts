// 墙高（6C-1 §5）：标准写法 flags['wall-height'].bottom / top（场景高度单位的绝对高度）。没写 = 整层高。纯函数。
// 过不过得去只在这里判（移动、灯光、第 2 批视线同一套）：
//   棋子高度 ≥ 墙顶 = 飞过；棋子高度 + 身高 ≤ 墙底 = 钻过；
//   普通墙、墙顶高出棋子不超过可翻高度 = 能翻（每翻一段多花登记的数）；其余照旧挡。
//   身高、可翻高度认不出（没体系、单位不是尺或米）：只按数字看飞没飞过墙顶。
import type { ExploreSpec } from './sight-types'
import { isFeet } from './movement'

type Doc = Record<string, unknown>
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const KEY = 'wall-height'

/** [墙底, 墙顶]；只写了一头的另一头不封顶 / 不封底。 */
export type Band = readonly [number, number]
export function bandOf(wall: Doc): Band | null {
  const own = isObj(wall.flags) ? (wall.flags as Doc)[KEY] : undefined
  if (!isObj(own)) return null
  const bottom = typeof own.bottom === 'number' ? own.bottom : null, top = typeof own.top === 'number' ? own.top : null
  return bottom === null && top === null ? null : [bottom ?? -Infinity, top ?? Infinity]
}

/** 写上或清掉（null = 整层高，删键）。同一个键下作者的别的东西原样。 */
export function withBand<T extends Doc>(wall: T, band: { bottom: number; top: number } | null): T {
  const flags = isObj(wall.flags) ? (wall.flags as Doc) : {}
  const { bottom: _b, top: _t, ...rest } = isObj(flags[KEY]) ? (flags[KEY] as Doc) : {}
  const own = band ? { ...rest, bottom: band.bottom, top: band.top } : rest
  const { [KEY]: _old, ...others } = flags
  return { ...wall, flags: Object.keys(own).length ? { ...others, [KEY]: own } : others }
}

/** 过墙的那一位。height、vault 一律按场景单位；认不出 = null。 */
export interface Mover { elevation: number; height: number | null; vault: { max: number; cost: number } | null }

/** 尺换场景单位；认不出的单位 = null（不推断身高，也不给翻）。 */
export function feetIn(feet: number, units: unknown): number | null {
  const u = typeof units === 'string' ? units : ''
  if (isFeet(u)) return feet
  return /^\s*(m|meters?|metres?|米)\s*$/i.test(u) ? Math.round(feet * 0.3 * 1000) / 1000 : null
}

/** 占这么多格的人有多高 = 眼睛和手上的灯离脚下多高（体系登记的那张表，换成场景单位；认不出单位按原数，没登记按 5）。眼高、灯高只用这一处。 */
export function eyeHeight(explore: ExploreSpec | null | undefined, units: unknown, cells: number): number {
  const ft = (explore?.heights.find((h) => cells <= h.maxCells) ?? explore?.heights.at(-1))?.ft ?? 5
  return feetIn(ft, units) ?? ft
}
/** cells = 棋子占地的长边（格）。 */
export function moverOf(explore: ExploreSpec | null | undefined, units: unknown, elevation: number, cells: number): Mover {
  const size = explore ? (explore.heights.find((h) => cells <= h.maxCells) ?? explore.heights.at(-1)) : undefined
  const max = explore ? feetIn(explore.vault.maxFt, units) : null, cost = explore ? feetIn(explore.vault.costFt, units) : null
  return { elevation, height: size ? feetIn(size.ft, units) : null, vault: max !== null && cost !== null ? { max, cost } : null }
}

export type Verdict = 'pass' | 'vault' | 'block'
/** plain = 普通墙（不是门、窗、单向墙）。 */
export function verdictOf(band: Band | null | undefined, plain: boolean, who: Mover): Verdict {
  if (!band) return 'block'
  if (who.elevation >= band[1]) return 'pass'
  if (who.height !== null && who.elevation + who.height <= band[0]) return 'pass'
  if (plain && who.vault && band[1] - who.elevation <= who.vault.max) return 'vault'
  return 'block'
}
