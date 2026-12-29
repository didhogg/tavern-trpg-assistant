// 移动方式和步速（P8-6B 指令 §3）。纯函数：有哪几种、叫什么由规则体系登记（rules/system-modules.ts），这里只算“这枚棋子能用哪几种、这次用哪种”。
export interface MoveModeSpec {
  id: string
  /** 界面上的叫法。 */
  label: string
  icon: string
  /** 没有专门速度时按默认方式走，每格多花一格（官方 walkFallback）。 */
  walkFallback?: true
  /** 离地：不吃手绘的困难地形。 */
  airborne?: true
}
export interface MovementSpec { /** 第一种是默认方式。 */ modes: readonly MoveModeSpec[] }
export interface MoveOption { id: string; label: string; icon: string; feet: number; surcharge: boolean; airborne: boolean }

const feetOf = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

/** 这枚棋子能选的移动方式。moves = 各方式的尺数；一个都读不到 = 空（只写距离、不变色）。 */
export function moveOptions(spec: MovementSpec | null | undefined, moves: Record<string, number> | null | undefined): MoveOption[] {
  if (!spec || !moves) return []
  const base = feetOf(moves[spec.modes[0]?.id ?? ''])
  return spec.modes.flatMap((m): MoveOption[] => {
    const own = feetOf(moves[m.id]), feet = own || (m.walkFallback ? base : 0)
    return feet ? [{ id: m.id, label: m.label, icon: m.icon, feet, surcharge: !own, airborne: !!m.airborne }] : []
  })
}
/** 这次按哪种算：棋子上记的（官方 token.movementAction）；没记 = 默认方式；默认方式是 0 又有别的 = 最快的那种。 */
export function chosenMove(options: readonly MoveOption[], spec: MovementSpec | null | undefined, action: unknown): MoveOption | null {
  return options.find((o) => o.id === action) ?? options.find((o) => o.id === spec?.modes[0]?.id) ?? [...options].sort((a, b) => b.feet - a.feet)[0] ?? null
}
/** 步速是尺：地图单位是尺才能拿来比。 */
export const isFeet = (units: string): boolean => ['ft', 'feet', 'foot', '尺', '英尺'].includes(units.trim().toLowerCase())
/** 走了多远（尺）对这个步速：一倍以内、疾走（两倍以内）、超步速。 */
export type SpeedBand = 'normal' | 'dash' | 'over'
export const speedBand = (used: number, feet: number): SpeedBand => (used <= feet + 1e-6 ? 'normal' : used <= feet * 2 + 1e-6 ? 'dash' : 'over')
