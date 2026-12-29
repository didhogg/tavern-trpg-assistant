// 棋子朝向（P8-6A §8.4）。照官方：rotation 0 = 朝下，顺时针加（vendor/foundry 里光源和视野角都是 rotation + 90 换成画布角）。
//   手柄画在哪、指针指向换成多少度，只用这两个函数。
import { MAP_FLAG } from './data'

export const turnAngle = (deg: number): number => ((deg % 360) + 360) % 360
/** 朝向 → 离中心 radius 远的那一点（画布坐标，y 向下）。 */
export function facingPoint(centre: { x: number; y: number }, rotation: number, radius: number): { x: number; y: number } {
  const a = ((rotation + 90) * Math.PI) / 180
  return { x: centre.x + Math.cos(a) * radius, y: centre.y + Math.sin(a) * radius }
}
/** 从中心指向这一点 = 朝向多少度。 */
export const facingOf = (centre: { x: number; y: number }, point: { x: number; y: number }): number => turnAngle((Math.atan2(point.y - centre.y, point.x - centre.x) * 180) / Math.PI - 90)
/** 松手记下的角度：15 度一档，free = 随意转。 */
export const snapTurn = (deg: number, free: boolean): number => turnAngle(Math.round(free ? deg : Math.round(deg / 15) * 15))
/**
 * 图是不是保持正的（只有箭头在转）。默认跟着转（驾驶员 2026-12-29）；锁住只认两种：用户亲手关了「图片跟着转」，或导入的棋子原件就写着 lockRotation。
 * 本插件放的棋子没碰过那个开关 = 一律跟着转（早先放的有框棋子默认写了 lockRotation，不算数）。
 */
export function artLocked(token: object): boolean {
  const t = token as { lockRotation?: unknown; flags?: Record<string, { turnSet?: boolean; appearance?: { base?: { appearance?: unknown } } } | undefined> }
  if (t.lockRotation !== true) return false
  const own = t.flags?.[MAP_FLAG]
  return own?.turnSet === true || !own?.appearance || own.appearance.base?.appearance === null
}
export const artRotation = (token: object): number => (artLocked(token) ? 0 : Number((token as { rotation?: unknown }).rotation ?? 0) || 0)
