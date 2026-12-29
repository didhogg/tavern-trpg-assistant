// 【选择】里对墙做的事（墙门并进画图 §4.2、§4.3）：断开、并回、删窗、双击选串、认种类。
import { describe, expect, it } from 'vitest'
import { chainOf, chainWalls, cutPoint, deleteWindow, mergeAt, presetData, presetOf, splitWall, WALL_PRESETS, type Wall, type WallEdit } from '../../src/core/map/wall-edits'

let n = 0
const id = (): string => `w${++n}`
const p = (x: number, y: number) => ({ x, y })
const line = (pts: Array<[number, number]>, kind: Parameters<typeof chainWalls>[1] = 'wall'): Wall[] => chainWalls(pts.map((q) => p(...q)), kind, 5, id)
const apply = (walls: Wall[], e: WallEdit): Wall[] => [...walls.filter((w) => !e.remove.includes(w._id)).map((w) => e.update.find((u) => u._id === w._id) ?? w), ...e.create]
const flat = (walls: Wall[]) => walls.map((w) => `${w.c.join(',')}`).sort()
const ok = (r: WallEdit | { error: string }): WallEdit => { if ('error' in r) throw new Error(r.error); return r }

describe('断开与并回', () => {
  it('断开：长的那段留原编号，别的字段两段都带着；再并回等于原样', () => {
    const walls = [{ ...line([[0, 0], [400, 0]])[0]!, flags: { x: 1 } }]
    const two = apply(walls, ok(splitWall(walls[0]!, p(100, 3), id)))
    expect(flat(two)).toEqual(['0,0,100,0', '100,0,400,0'])
    expect(two.find((w) => w._id === walls[0]!._id)!.c).toEqual([100, 0, 400, 0])
    expect(two.every((w) => (w.flags as { x: number }).x === 1)).toBe(true)
    expect(apply(two, ok(mergeAt(two, p(100, 0), new Set())))).toEqual(walls)
  })
  it('切口贴着端头 = 不断', () => {
    expect(splitWall(line([[0, 0], [400, 0]])[0]!, p(0, 0), id)).toEqual({ error: 'end' })
  })
  it('开着网格吸附：切口停在格线上（斜墙也在墙上）', () => {
    const grid = { type: 1 as const, size: 100, distance: 5, units: 'ft', x: 0, y: 0 } as never
    expect(cutPoint(line([[0, 50], [400, 50]])[0]!, p(130, 60), grid)).toEqual(p(100, 50))
    expect(cutPoint(line([[0, 0], [400, 200]])[0]!, p(190, 100), grid)).toEqual(p(200, 100))
    expect(cutPoint(line([[0, 50], [400, 50]])[0]!, p(130, 60), null)).toEqual(p(130, 50))
  })
  it('有一处不同就不并：种类、楼层、插件数据、单向朝向、岔口、两边都挂笔记', () => {
    const at = p(100, 0), two = () => line([[0, 0], [100, 0], [200, 50]])
    const vary = (more: Record<string, unknown>) => { const w = two(); return [w[0]!, { ...w[1]!, ...more }] }
    expect(mergeAt(vary(presetData('door', 5)), at, new Set())).toEqual({ error: 'differs' })
    expect(mergeAt(vary({ sight: 10 }), at, new Set())).toEqual({ error: 'differs' })
    expect(mergeAt(vary({ levels: ['a'] }), at, new Set())).toEqual({ error: 'differs' })
    expect(mergeAt(vary({ flags: { plugin: 1 } }), at, new Set())).toEqual({ error: 'differs' })
    expect(mergeAt([...two(), ...line([[100, 0], [100, 90]])], at, new Set())).toEqual({ error: 'junction' })
    const w = two()
    expect(mergeAt(w, at, new Set(w.map((x) => x._id)))).toEqual({ error: 'noted' })
    expect(apply(w, ok(mergeAt(w, at, new Set([w[0]!._id])))).map((x) => [x._id, x.c])).toEqual([[w[0]!._id, [0, 0, 200, 50]]])
    const oneway = line([[0, 0], [100, 0], [200, 0]], 'oneway')
    expect(apply(oneway, ok(mergeAt(oneway, at, new Set())))).toHaveLength(1)
    expect(mergeAt([oneway[0]!, { ...oneway[1]!, dir: 2 }], at, new Set())).toEqual({ error: 'differs' })
    // 反着画、朝同一边的照样并得上
    const reversed = [oneway[0]!, { ...oneway[1]!, c: [200, 0, 100, 0], dir: 2 }]
    expect(apply(reversed, ok(mergeAt(reversed, at, new Set()))).map((x) => [x.c, x.dir])).toEqual([[[0, 0, 200, 0], 1]])
  })
})

describe('删窗', () => {
  const wallWindow = () => { const w = line([[0, 0], [100, 0], [200, 0], [300, 0]]); return [w[0]!, { ...w[1]!, ...presetData('window', 5) }, w[2]!] }
  it('两边同一直线、设置一样：接回一整段', () => {
    const w = wallWindow(), got = apply(w, deleteWindow(w, w[1]!._id, new Set()))
    expect([flat(got), got[0]!.sight]).toEqual([['0,0,300,0'], 20])
  })
  it('两边对不上：窗换成实墙；两边都没有墙才删', () => {
    const w = wallWindow(), odd = [w[0]!, w[1]!, { ...w[2]!, sight: 10 }]
    const got = apply(odd, deleteWindow(odd, w[1]!._id, new Set()))
    expect([got.length, got[1]!.sight, got[1]!.threshold]).toEqual([3, 20, undefined])
    expect(apply([w[1]!], deleteWindow([w[1]!], w[1]!._id, new Set()))).toEqual([])
    expect(apply(w, deleteWindow(w, w[1]!._id, new Set([w[1]!._id])))).toHaveLength(3)
  })
})

describe('双击选串、认种类', () => {
  it('只走到岔口、断头、别的种类；绕回自己就停', () => {
    const ring = line([[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]])
    expect(chainOf(ring, ring[0]!._id)).toHaveLength(4)
    const tee = [...line([[0, 0], [100, 0], [200, 0], [300, 0]]), ...line([[200, 0], [200, 100]])]
    expect(chainOf(tee, tee[0]!._id)).toEqual([tee[0]!._id, tee[1]!._id])
    const mixed = line([[0, 0], [100, 0], [200, 0], [300, 0]]); mixed[2] = { ...mixed[2]!, ...presetData('terrain', 5) }
    expect(chainOf(mixed, mixed[1]!._id).sort()).toEqual([mixed[0]!._id, mixed[1]!._id].sort())
  })
  it('七种各认得出（开锁状态、换边不影响）；对不上的 = 自定义组合', () => {
    for (const k of WALL_PRESETS) expect(presetOf({ _id: 'a', c: [0, 0, 1, 1], ...presetData(k.id, 5) })).toBe(k.id)
    expect(presetOf({ _id: 'a', c: [0, 0, 1, 1], ...presetData('door', 5), ds: 2 })).toBe('door')
    expect(presetOf({ _id: 'a', c: [0, 0, 1, 1], ...presetData('oneway', 5), dir: 2 })).toBe('oneway')
    expect(presetOf({ _id: 'a', c: [0, 0, 1, 1], ...presetData('wall', 5), sight: 40 })).toBeNull()
  })
})
