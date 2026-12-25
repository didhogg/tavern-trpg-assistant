// 导入预览里的「上下翻过来」（稿 §10.1）：文件写了图幅、没写哪边朝上的，用户看着缩略图挑。
//   翻 = 这份来源在那张图上的位置（uses[].place，图幅像素 ↔ 数据坐标）记成 y 朝上；不翻 = 不写。原件坐标一个不改，画的时候在换算图幅那一步读（views.ts）。
import { georefFromRanges, type Georef } from '../georef'
import type { ImportAnalysis } from './import'
import type { ImportPlan } from './plan'

export interface Flip {
  source: string
  /** 图幅（数据坐标的单位）。 */
  frame: { width: number; height: number }
  /** 要看哪几项的点。 */
  items: string[]
  flipped: boolean
  /** 现在不能在这里翻的原因；能翻 = 空。 */
  why: string
}

/** 图幅里 y 朝上的位置：data.y = 高 - 图上 y。 */
export const flippedPlace = (f: { width: number; height: number }): Georef => georefFromRanges({ minX: 0, minY: 0, maxX: f.width, maxY: f.height }, { x: 0, y: 0, width: f.width, height: f.height }, false)

const frameOf = (v: unknown): { width: number; height: number } | null => {
  const f = v as { width?: unknown; height?: unknown } | undefined
  return typeof f?.width === 'number' && typeof f.height === 'number' && f.width > 0 && f.height > 0 ? { width: f.width, height: f.height } : null
}

export function flipsOf(a: ImportAnalysis, plan: ImportPlan): Flip[] {
  return [...new Set(plan.puts.flatMap((p) => (p.as === 'data' ? [p.source] : [])))].flatMap((source): Flip[] => {
    const unknown = (a.loaded[source]?.items ?? []).filter((i) => i.detail.direction === 'unknown'), items = unknown.filter((i) => i.detail.coords === 'pixel' && frameOf(i.detail.pixelFrame))
    // 图幅都没写的：这里翻不了，写明去哪对，不让选项悄悄没了
    if (!items.length) return unknown.length ? [{ source, frame: { width: 0, height: 0 }, items: [], flipped: false, why: '没写图幅，位置要在对齐页里对' }] : []
    const frames = items.map((i) => frameOf(i.detail.pixelFrame)!), same = frames.every((f) => f.width === frames[0]!.width && f.height === frames[0]!.height)
    const flipped = plan.puts.some((p) => p.source === source && p.as === 'data' && p.place?.source === 'user-range')
    return [{ source, frame: frames[0]!, items: items.map((i) => i.key), flipped, why: same ? '' : '这份文件里几张地点表写的图幅不一样，先不能在这里翻' }]
  })
}

export function setFlip(plan: ImportPlan, flip: Flip, on: boolean): ImportPlan {
  return { ...plan, puts: plan.puts.map((p) => {
    if (p.source !== flip.source || p.as !== 'data') return p
    const { place, ...rest } = p
    // 别处算出来的位置不归这里管，只动自己写的那一种
    return on ? { ...rest, place: flippedPlace(flip.frame) } : place && place.source !== 'user-range' ? p : rest
  }) }
}
