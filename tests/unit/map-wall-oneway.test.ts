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
    expect([side(orientOneway(line, { line: 'left' })[0]!), side(orientOneway(line, { line: 'right' })[0]!)]).toEqual([[0, -1], [0, 1]])
  })
  it('面：“从外面进不来”顺着画、逆着画结果一样，挡的一侧朝外；反过来朝里', () => {
    const cw = [p(0, 0), p(100, 0), p(100, 100), p(0, 100), p(0, 0)], out = (walls: Wall[]) => walls.map((w) => { const [x, y] = side(w), mx = (w.c[0]! + w.c[2]!) / 2 - 50, my = (w.c[1]! + w.c[3]!) / 2 - 50; return Math.sign(x * mx + y * my) })
    for (const ring of [cw, [...cw].reverse()]) {
      expect(out(orientOneway(chainWalls(ring, 'oneway', 5, id), { area: 'out' }))).toEqual([1, 1, 1, 1])
      expect(out(orientOneway(chainWalls(ring, 'oneway', 5, id), { area: 'in' }))).toEqual([-1, -1, -1, -1])
    }
  })
})
