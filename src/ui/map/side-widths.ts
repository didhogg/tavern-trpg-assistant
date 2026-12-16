// 地图页左右栏宽度（P8-3 A1，设计 v5 §4、执行规划 §4 A1）：纯计算，不碰存档。
// 记住的是用户亲手拖出的宽度；窗口变窄时只临时压窄显示，不改记住的值。
// 画布保底 300：宽档先压左栏到最小，再压右栏到最小；中档（440–719）只有右栏常驻，
// 页宽 501 以下右栏保持最小 200、画布让出余宽（驾驶员 12-16 批），换回宽页自动恢复。

export type MapLayout = 'wide' | 'mid' | 'stack'
export type Side = 'left' | 'right'

export const SIDE_LIMITS: Record<Side, { min: number; max: number; def: number }> = {
  left: { min: 180, max: 340, def: 208 },
  right: { min: 200, max: 360, def: 220 },
}
/** 画布最窄保底。 */
export const CANVAS_MIN = 300
/** 每条分隔线实际占宽（侧栏内侧 1px 边线）。 */
export const SIDE_BORDER = 1
/** 中 / 窄档临时盖出来的左栏至少给画布留这么宽（点外面能关）。 */
export const OVERLAY_GAP = 40
/** 键盘微调一步。 */
export const KEY_STEP = 16

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

/** 记住的宽度 → 合法宽度（没记过 = 默认值）。 */
export function preferred(side: Side, saved: number | null | undefined): number {
  const { min, max, def } = SIDE_LIMITS[side]
  return typeof saved === 'number' && Number.isFinite(saved) ? clamp(Math.round(saved), min, max) : def
}

export interface SideInput {
  page: number
  layout: MapLayout
  saved: { left: number | null; right: number | null }
  /** 现在真正并排占宽的栏（宽档的左栏、宽 / 中档的右栏；盖在画布上的左栏不算）。 */
  docked: { left: boolean; right: boolean }
}

/** 这一刻实际画出来的宽度（左栏在中 / 窄档是盖层宽度）。 */
export function sideWidths(i: SideInput): { left: number; right: number } {
  let left = preferred('left', i.saved.left)
  let right = preferred('right', i.saved.right)
  if (i.layout !== 'wide') {
    // 中 / 窄档：左栏是盖层，宽度跟记住的值，但至少给画布留 40
    left = Math.max(0, Math.min(left, i.page - OVERLAY_GAP))
    if (i.layout === 'mid' && i.docked.right) right = Math.max(SIDE_LIMITS.right.min, Math.min(right, i.page - CANVAS_MIN - SIDE_BORDER))
    return { left, right }
  }
  const borders = (i.docked.left ? SIDE_BORDER : 0) + (i.docked.right ? SIDE_BORDER : 0)
  let over = (i.docked.left ? left : 0) + (i.docked.right ? right : 0) + borders + CANVAS_MIN - i.page
  if (over > 0 && i.docked.left) { const cut = Math.min(over, left - SIDE_LIMITS.left.min); left -= cut; over -= cut }
  if (over > 0 && i.docked.right) { const cut = Math.min(over, right - SIDE_LIMITS.right.min); right -= cut }
  return { left, right }
}

/** 拖动 / 键盘时这一侧能到的范围：不超过上限，也不把画布挤到保底以下（另一侧按当前实际宽度算）。 */
export function dragRange(side: Side, i: SideInput, other: number): { min: number; max: number } {
  const { min, max } = SIDE_LIMITS[side]
  const otherSide: Side = side === 'left' ? 'right' : 'left'
  const otherTaken = i.layout === 'wide' && i.docked[otherSide] ? other + SIDE_BORDER : 0
  const room = i.page - CANVAS_MIN - SIDE_BORDER - otherTaken
  return { min, max: Math.max(min, Math.min(max, room)) }
}
