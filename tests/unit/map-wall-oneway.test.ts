// 单向墙挡哪边（墙门并进画图 §3.5、§3.6）。
import { describe, expect, it } from 'vitest'
import { blockedSide } from '../../src/core/map/wall-props'
import { chainWalls, orientOneway, type Wall } from '../../src/core/map/wall-edits'

let n = 0
const id = (): string => `w${++n}`
const p = (x: number, y: number) => ({ x, y })
describe('单向墙挡哪边', () => {
  const side = (w: Wall): [number, number] => { const s = blockedSide(w)!; return [Math.round(s.x) + 0, Math.round(s.y) + 0] }
  it('线：左 / 右按画的方向说（屏幕上朝右画，左 = 上边）', () => {
    const line = chainWalls([p(0, 0), p(100, 0)], 'oneway', 5, id)
    expect([side(orientOneway(line, 'left')[0]!), side(orientOneway(line, 'right')[0]!)]).toEqual([[0, -1], [0, 1]])
  })
})
