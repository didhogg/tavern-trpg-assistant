// 在墙上画门窗：两点落在哪分四种（墙门并进画图 §4.1-7）。
import { describe, expect, it } from 'vitest'
import { blockedSide } from '../../src/core/map/wall-props'
import { chainWalls, cutOpening, orientOneway, placeOpening, type Wall, type WallEdit } from '../../src/core/map/wall-edits'

let n = 0
const id = (): string => `w${++n}`
const p = (x: number, y: number) => ({ x, y })
const room = (): Wall[] => chainWalls([p(0, 0), p(600, 0), p(600, 400), p(0, 400), p(0, 0)], 'wall', 5, id)
const place = (walls: Wall[], a: [number, number], b: [number, number], kind: 'door' | 'window' | 'secret' = 'door') => placeOpening(walls, p(...a), p(...b), kind, 12, 5, id)
const apply = (walls: Wall[], e: WallEdit): Wall[] => [...walls.filter((w) => !e.remove.includes(w._id)).map((w) => e.update.find((u) => u._id === w._id) ?? w), ...e.create]
const shape = (walls: Wall[]) => walls.map((w) => `${w.c.join(',')}|${w.door}|${w.sight}`).sort()
const ok = (r: ReturnType<typeof place>): WallEdit => { if ('error' in r) throw new Error(r.error); return r }

describe('在墙上画门窗', () => {
  it('两点在同一段墙上：换掉中间一截，不叠；和按宽度抠的结果一样', () => {
    const walls = room(), top = walls[0]!
    const got = apply(walls, ok(place(walls, [250, 4], [350, -3])))
    const old = cutOpening(top, p(300, 0), 100, 'door', 5, id) as WallEdit
    expect(shape(got)).toEqual(shape(apply(walls, old)))
    expect(got.filter((w) => w.door === 1).map((w) => w.c)).toEqual([[250, 0, 350, 0]])
    expect(got.find((w) => w._id === top._id)!.door).toBe(0) // 原编号留给长的那截墙
  })
  it('点在墙头墙尾附近：吸到头，不留碎渣；整段换掉时编号不变', () => {
    const walls = room()
    const got = ok(place(walls, [3, 0], [598, 2], 'window'))
    expect([got.update.map((w) => [w._id, w.c, w.sight]), got.create]).toEqual([[[walls[0]!._id, [0, 0, 600, 0], 30]], []])
  })
  it('都不挨墙 = 单独的门；正好补在两个墙端之间也算', () => {
    expect(ok(place(room(), [200, 200], [300, 200])).create.map((w) => [w.c, w.door])).toEqual([[[200, 200, 300, 200], 1]])
    const gap = [...chainWalls([p(0, 0), p(200, 0)], 'wall', 5, id), ...chainWalls([p(300, 0), p(600, 0)], 'wall', 5, id)]
    const got = ok(place(gap, [201, 2], [299, -2]))
    expect([got.create.map((w) => w.c), got.update]).toEqual([[[200, 0, 300, 0]], []])
  })
  it('只有一头接墙端、另一头悬空也写（对面的墙还没画）', () => {
    const half = chainWalls([p(0, 0), p(200, 0)], 'wall', 5, id)
    const got = ok(place(half, [203, 3], [300, 0]))
    expect([got.create.map((w) => w.c), got.update]).toEqual([[[200, 0, 300, 0]], []])
  })
  it('从端点沿墙往回画 = 换掉那一截，不叠第二层；往回叠过头 = 不写', () => {
    const half = chainWalls([p(0, 0), p(200, 0)], 'wall', 5, id)
    const got = apply(half, ok(place(half, [200, 0], [100, 3])))
    expect(got.map((w) => `${w.c.join(',')}|${w.door}`).sort()).toEqual(['0,0,100,0|0', '100,0,200,0|1'])
    expect(place(half, [200, 0], [-100, 0])).toEqual({ error: 'unclear' })
    expect(place(half, [200, 0], [150, 100])).not.toHaveProperty('error')
  })
  it('跨两段、点在墙身上另一头悬空、横穿墙 = 不写', () => {
    const walls = room()
    for (const [a, b] of [[[550, 0], [600, 50]], [[300, 0], [300, 100]], [[300, -100], [300, 100]], [[100, 2], [100, 30]]] as Array<[[number, number], [number, number]]>) expect(place(walls, a, b)).toEqual({ error: 'unclear' })
  })
  it('那一截已经是门或窗 = 不写', () => {
    const walls = room(), once = apply(walls, ok(place(walls, [200, 0], [300, 0])))
    expect(place(once, [220, 0], [280, 0])).toEqual({ error: 'opening' })
    const win = apply(walls, ok(place(walls, [200, 0], [300, 0], 'window')))
    expect(place(win, [220, 0], [280, 0])).toEqual({ error: 'opening' })
  })
})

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
