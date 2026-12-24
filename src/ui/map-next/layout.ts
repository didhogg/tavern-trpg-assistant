// 地图页布局常量与纯计算（P8-3 1A；设计稿 §4.1–4.5、D01、§3.3）。
// 所有数字都来自设计稿，只在这里写一份；界面只读这里，不在组件里散写像素。
//   w = 地图页自己的实际宽度（量容器，不是整个窗口）。

/** 三档：宽 ≥720（含默认 960×640 里的 758）、中窄 440–719、极窄 <440（最小 360）。§4.2 */
export const BREAK_WIDE = 720
export const BREAK_MID = 440
/** 比例尺极窄再精简的宽度。§4.5 / §3.3 */
export const BREAK_SCALE_SHORT = 380

export type Tier = 'wide' | 'mid' | 'narrow'
export const tierOf = (w: number): Tier => (w >= BREAK_WIDE ? 'wide' : w >= BREAK_MID ? 'mid' : 'narrow')

/** 顶栏固定 40px 单行。§4.3 */
export const TOPBAR_H = 40

/** 左右栏默认宽与可拖范围；中央画布宽档保底 300。§4.1、§4.2 */
export const LEFT_DEFAULT = 264
export const RIGHT_DEFAULT = 220
export const LEFT_RANGE = { min: 180, max: 340 } as const
export const RIGHT_RANGE = { min: 200, max: 360 } as const
export const CANVAS_MIN = 300
/** 中窄 440–499 过渡带：右栏下限放宽到 180，画布保底 min(300, w-180)。设计 1A 单元卡·正常 */
export const MID_NARROW_BAND = 500
export const RIGHT_MIN_BAND = 180
export const rightMin = (w: number): number => (w >= BREAK_MID && w < MID_NARROW_BAND ? RIGHT_MIN_BAND : RIGHT_RANGE.min)
export const canvasMin = (w: number): number => Math.min(CANVAS_MIN, w - RIGHT_MIN_BAND)
/** 分隔线隐形拖宽热区 8px（左右各 4px）；键盘微调步长 16px。§4.1、§4.4 */
export const SASH_HOT = 8
export const SASH_KEY_STEP = 16

/** 中窄 / 极窄左栏覆盖抽屉宽：min(264px, 78%)。§4.4 */
export const DRAWER_MAX = 264
export const DRAWER_RATIO = 0.78

/** 极窄下栏三态：折起 40px 摘要条、默认半展 45%、最高 65%；上方画布保底 140px。§4.5 */
export const SHEET_COLLAPSED_H = 40
export const SHEET_HALF_RATIO = 0.45
export const SHEET_MAX_RATIO = 0.65
export const SHEET_MIN_RATIO = 0.1
export const SHEET_CANVAS_MIN = 140

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n))

export interface SideInput { w: number; left: boolean | null; right: boolean | null; leftWidth: number | null; rightWidth: number | null }
export interface Sides {
  tier: Tier
  /** 左栏作为常驻栏占的宽（宽档）；中窄 / 极窄左栏是覆盖抽屉，不占画布，这里为 0。 */
  leftW: number
  /** 右栏作为常驻栏占的宽（宽 / 中窄档）；极窄档右栏下移，这里为 0。 */
  rightW: number
  /** 宽档左栏是否展开；中窄 / 极窄恒为 false（只有临时抽屉）。 */
  leftOpen: boolean
  rightOpen: boolean
  canvasW: number
}

/** 按宽度和用户记忆算两侧栏宽。用户收起的栏程序不擅自弹出（null = 按档默认）。 */
export function sideLayout(i: SideInput): Sides {
  const tier = tierOf(i.w)
  if (tier === 'narrow') return { tier, leftW: 0, rightW: 0, leftOpen: false, rightOpen: false, canvasW: i.w }
  let rightOpen = i.right !== false
  let rightW = rightOpen ? clamp(i.rightWidth ?? RIGHT_DEFAULT, rightMin(i.w), RIGHT_RANGE.max) : 0
  if (tier === 'mid') {
    // 中窄：左栏恒为抽屉；右栏常驻，宽度只在画布还能保持保底时放大
    if (rightOpen) rightW = clamp(rightW, rightMin(i.w), Math.max(rightMin(i.w), i.w - canvasMin(i.w)))
    return { tier, leftW: 0, rightW, leftOpen: false, rightOpen, canvasW: i.w - rightW }
  }
  const leftOpen = i.left !== false
  let leftW = leftOpen ? clamp(i.leftWidth ?? LEFT_DEFAULT, LEFT_RANGE.min, LEFT_RANGE.max) : 0
  // 画布保底 300：先压右栏（到其下限），再压左栏（到其下限）；都压到底仍不够时收起右栏（只是临时显示，不改记忆）
  let over = leftW + rightW + CANVAS_MIN - i.w
  if (over > 0 && rightOpen) { const cut = Math.min(over, rightW - RIGHT_RANGE.min); rightW -= cut; over -= cut }
  if (over > 0 && leftOpen) { const cut = Math.min(over, leftW - LEFT_RANGE.min); leftW -= cut; over -= cut }
  if (over > 0 && rightOpen) { rightW = 0; rightOpen = false }
  return { tier, leftW, rightW, leftOpen, rightOpen, canvasW: i.w - leftW - rightW }
}

/** 拖宽时某一侧允许的范围（另一侧按当前实际宽，画布保底 300）。 */
export function dragRange(side: 'left' | 'right', w: number, other: number): { min: number; max: number } {
  const r = side === 'left' ? LEFT_RANGE : RIGHT_RANGE
  const min = side === 'right' ? rightMin(w) : r.min
  return { min, max: Math.max(min, Math.min(r.max, w - other - (tierOf(w) === 'mid' ? canvasMin(w) : CANVAS_MIN))) }
}

/** 左栏覆盖抽屉宽（中窄 / 极窄）。 */
export const drawerWidth = (w: number): number => Math.min(DRAWER_MAX, Math.round(w * DRAWER_RATIO))

export type SheetState = 'collapsed' | 'half' | 'expanded'
/** 极窄下栏高度（px）。h = 地图页内容高。展开 / 半展按比例，但上方画布永远保底 140。 */
export function sheetHeight(state: SheetState, h: number, ratio: number | null): number {
  if (state === 'collapsed') return SHEET_COLLAPSED_H
  const want = state === 'expanded' ? SHEET_MAX_RATIO : clamp(ratio ?? SHEET_HALF_RATIO, SHEET_MIN_RATIO, SHEET_MAX_RATIO)
  const cap = Math.max(SHEET_COLLAPSED_H, h - TOPBAR_H - SHEET_CANVAS_MIN)
  return Math.round(Math.min(want * h, cap))
}

/** 顶左工具丸默认是否收起：宽 / 中窄展开，极窄收起；用户记忆分两档存。 */
export function toolCollapsed(tier: Tier, wide: boolean | null, narrow: boolean | null): boolean {
  return tier === 'narrow' ? (narrow ?? true) : (wide ?? false)
}

/**
 * 左下比例胶囊文字（设计 §3.3）：
 *  - 视口可缩放（底图已就绪 / 仅数据矢量已居中 / 底图失败但画布仍有可画要素）→ 「倍数 │ 刻度」；
 *  - 加载中，或失败且没有可画要素 → 隐去倍数，只显示本图真实刻度（不显虚假的 1×）；
 *  - 空白图 = 未设底图；暂不可绘的底图 = 暂不可绘；仅数据没有比例 = 未设比例。
 * 刻度：已校准显「5尺/格」（<380 精简成「5尺」），未校准显「比例未校准」。
 */
export type ScaleKind = { kind: 'none' } | { kind: 'unsupported' } | { kind: 'no-ratio' } | { kind: 'uncalibrated' } | { kind: 'grid'; label: string }
export function scaleText(factor: number | null, scale: ScaleKind, w: number): string {
  if (scale.kind === 'none') return '未设底图'
  if (scale.kind === 'unsupported') return '暂不可绘'
  const label = scale.kind === 'grid' ? (w < BREAK_SCALE_SHORT ? scale.label.replace(/\/格$/, '') : scale.label) : scale.kind === 'no-ratio' ? '未设比例' : '比例未校准'
  if (factor === null) return label
  const z = `${factor.toFixed(2).replace(/\.?0+$/, '')}×`
  return `${z} │ ${label}`
}

/** 底部工具工作台（D03-M3 第 2 条）：展开默认 136px，可拖高 96 ~ min(260, 45% 主区高)，且上方画布保底 140；收起条 30px。 */
export const BENCH_DEFAULT = 136
export const BENCH_MIN = 96
export const BENCH_FOLDED = 30
export const BENCH_STAGE_MIN = 140
export const benchMax = (mainH: number): number => Math.max(BENCH_MIN, Math.min(260, Math.floor(mainH * 0.45), mainH - BENCH_STAGE_MIN))
export const clampBench = (h: number, mainH: number, min = BENCH_MIN): number => Math.min(benchMax(mainH), Math.max(min, Math.round(h)))
