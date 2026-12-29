// 画图·选择里“这一点点中了谁”（6C-1b §1）：按下、点击、Shift 加选都问这一个。
//   先后：灯、点 → 线、墙 → 图块 → 面；面叠着面先选小的。只点得中画着的。
import type { Pt } from '../../../core/map/grid'
import { hitFeature, hitStack } from '../tool-select'
import type { DrawItems } from '../../../core/map/layer-draw'

export type Picked = { kind: 'lamp' | 'wall' | 'tile' | 'region' | 'feature'; id: string }
type Ring = ReadonlyArray<readonly [number, number]>
export interface PickSources {
  /** 画着的要素：先勾着的，再带只看的。 */
  items: readonly DrawItems[]
  /** 正选着、但勾了只看的那一个：改到一半还点得到。 */
  behind: DrawItems | null
  lamp(p: Pt, touch: boolean): string | null
  wall(p: Pt, touch: boolean, alt: boolean): string | null
  tile(p: Pt): string | null
  /** 画着的场景区域（明暗区、楼梯）。 */
  regions: ReadonlyArray<{ id: string; rings: ReadonlyArray<Ring> }>
}

const inRing = (p: Pt, ring: Ring): boolean => ring.reduce((inside, a, i) => { const b = ring[(i + 1) % ring.length]!; return (a[1] > p.y) !== (b[1] > p.y) && p.x < ((b[0] - a[0]) * (p.y - a[1])) / (b[1] - a[1]) + a[0] ? !inside : inside }, false)
const areaOf = (ring: Ring): number => Math.abs(ring.reduce((n, [x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]!; return n + x * b - a * y }, 0)) / 2
/** 点中的那几圈里最小的一圈；都没点中 = 无穷大。 */
const smallest = (p: Pt, rings: ReadonlyArray<Ring>): number => Math.min(...rings.filter((r) => inRing(p, r)).map(areaOf), Infinity)

export function pickAt(from: PickSources, p: Pt, scale: number, touch = false, alt = false): Picked | null {
  const lamp = from.lamp(p, touch)
  if (lamp) return { kind: 'lamp', id: lamp }
  const all = [...from.items, ...(from.behind ? [from.behind] : [])]
  for (const items of all) {
    const key = hitFeature({ ...items, regions: [] }, p, scale, touch)
    if (key) return { kind: 'feature', id: key }
  }
  const wall = from.wall(p, touch, alt)
  if (wall) return { kind: 'wall', id: wall }
  const tile = from.tile(p)
  if (tile) return { kind: 'tile', id: tile }
  // 面：要素里的面和场景区域一起比大小
  const found: Array<{ hit: Picked; size: number }> = []
  for (const items of all) {
    for (const key of hitStack(items, p, scale, touch).regions) found.push({ hit: { kind: 'feature', id: key }, size: Math.min(...items.regions.filter((r) => r.key === key).map((r) => smallest(p, r.polygons as unknown as Ring[])), Infinity) })
    if (found.length) break
  }
  for (const r of from.regions) { const size = smallest(p, r.rings); if (size < Infinity) found.push({ hit: { kind: 'region', id: r.id }, size }) }
  // 一样大的后画的在上面
  return found.reverse().sort((a, b) => a.size - b.size)[0]?.hit ?? null
}
