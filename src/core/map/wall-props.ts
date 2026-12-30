// 墙和门的属性只在这里读、只在这里解释（P8-6B §2.1、§2.3①）：画法、左栏、详情、光影、摆位、移动、以后的视野都问它。纯函数。
//   官方字段：door 0 无 / 1 门 / 2 暗门；ds 0 关 / 1 开 / 2 锁；move 0 不挡 / 20 挡；sight light sound 0 10 20 30 40；dir 0 双向 / 1 左 / 2 右；levels 空 = 每层都有。
//   只读不改：原始墙里的字段一个都不动。
import { wallNormal } from './vendor/atlas-lighting/app/vision/visionGeometry'

type Row = Record<string, unknown>
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const one = (v: number): 0 | 1 | 2 => (v === 1 || v === 2 ? v : 0)

export interface WallProps { door: 0 | 1 | 2; ds: 0 | 1 | 2; move: number; sight: number; light: number; sound: number; dir: 0 | 1 | 2; levels: string[] }
export function wallProps(w: Row): WallProps {
  return {
    door: one(num(w.door, 0)), ds: one(num(w.ds, 0)), move: num(w.move, 20), sight: num(w.sight, 20), light: num(w.light, 20), sound: num(w.sound, 20),
    dir: one(num(w.dir, 0)), levels: Array.isArray(w.levels) ? w.levels.filter((l): l is string => typeof l === 'string') : [],
  }
}
/** 端点齐全的墙段；坏的（缺坐标、缩成一个点）当没有。 */
export function wallSegment(w: Row): [number, number, number, number] | null {
  const c = w.c
  if (!Array.isArray(c) || c.length !== 4 || !c.every((n) => typeof n === 'number' && Number.isFinite(n))) return null
  const [a, b, x, y] = c as number[]
  return a === x && b === y ? null : [a!, b!, x!, y!]
}
export const onLevel = (w: Row, level: string | null | undefined): boolean => { const { levels } = wallProps(w); return !level || !levels.length || levels.includes(level) }

/**
 * 这面墙在当前看法下是什么样：限知下没公开的暗门就是一面普通实墙——不管它开着还是能穿过，
 * 画布、门标、左栏、详情、右键、光影、移动全按这个来，哪里都看不出是门。
 */
export function asSeen(w: Row, limited: boolean): Row {
  if (!limited || num(w.door, 0) !== 2) return w
  const { animation: _a, doorSound: _s, threshold: _t, ...rest } = w
  return { ...rest, door: 0, ds: 0, move: 20, sight: 20, light: 20, sound: 20, dir: 0 }
}

export type WallKind = 'secret' | 'door' | 'window' | 'wall'
/** 暗门、门、窗（视线「近距」30；或挡路但视线和光都不挡 = 透明屏障）、其余是墙。 */
export function wallKind(w: Row): WallKind {
  const p = wallProps(w)
  if (p.door === 2) return 'secret'
  if (p.door === 1) return 'door'
  return p.sight === 30 || (p.move === 20 && p.sight === 0 && p.light === 0) ? 'window' : 'wall'
}
export type WallSub = 'plain' | 'terrain' | 'oneway' | 'ethereal'
/** 墙的小类：能穿过（虚墙）、单向、地形、普通。 */
export function wallSub(w: Row): WallSub {
  const p = wallProps(w)
  if (p.move === 0) return 'ethereal'
  if (p.dir) return 'oneway'
  return [p.move, p.sight, p.light, p.sound].includes(10) ? 'terrain' : 'plain'
}
export const WALL_SUB_NAMES: Record<WallSub, string> = { plain: '普通墙', terrain: '地形墙', oneway: '单向墙', ethereal: '可穿过的墙' }

/** 挡不挡移动（不含单向墙的方向，见 blockedSide）：开着的门放行，move = 0 放行。先过 asSeen 再问。 */
export function blocksMove(w: Row): boolean {
  const p = wallProps(w)
  return !(p.door > 0 && p.ds === 1) && p.move !== 0
}
/** 单向墙只挡哪一侧：指向那一侧的单位向量；双向墙 = null。和光影用同一个方向口径（scene-lighting.ts）。 */
export function blockedSide(w: Row): { x: number; y: number } | null {
  const p = wallProps(w), c = wallSegment(w)
  if (!p.dir || !c) return null
  return wallNormal({ x: c[0], y: c[1] }, { x: c[2], y: c[3] }, p.dir === 1 ? 'right' : 'left')
}

const SEEN = 'trpg-assistant'
/** 看不见的时候被开关过的门：最后看见时是什么样（没记 = null，照现在的画）。 */
export function doorSeenOf(w: Record<string, unknown>): 0 | 1 | 2 | null {
  const v = (w.flags as Record<string, { seenAs?: unknown } | undefined> | undefined)?.[SEEN]?.seenAs
  return v === 0 || v === 1 || v === 2 ? v : null
}
export function withDoorSeen(w: Record<string, unknown>, ds: 0 | 1 | 2 | null): Record<string, unknown> {
  const flags = (w.flags ?? {}) as Record<string, Record<string, unknown> | undefined>, { seenAs: _old, ...mine } = flags[SEEN] ?? {}
  // 和现在一样就不用记；去掉以后我们这一格空了也一起去掉，墙回到原样
  if (ds !== null && ds !== Number(w.ds ?? 0)) return { ...w, flags: { ...flags, [SEEN]: { ...mine, seenAs: ds } } }
  const { [SEEN]: _ours, ...others } = flags
  return { ...w, ...(w.flags ? { flags: Object.keys(mine).length ? { ...others, [SEEN]: mine } : others } : {}) }
}
