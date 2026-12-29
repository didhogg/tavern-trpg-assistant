// 抠门、删门、拖拐点（P8-6B §2.2）：原墙的字段一个不少。
import { describe, expect, it } from 'vitest'
import { chainWalls, cutOpening, deleteDoor, moveJoint, presetData, type Wall, type WallEdit } from '../../src/core/map/wall-edits'

let n = 0
const id = () => `new${++n}`
const extra = { move: 20, sight: 10, light: 20, sound: 20, dir: 0, threshold: { sight: 5 }, levels: ['l'], animation: null, flags: { a: { b: 1 } }, future: 'x' }
const wall = (_id: string, c: number[], more: Record<string, unknown> = {}): Wall => ({ _id, c, door: 0, ds: 0, ...structuredClone(extra), ...more })
const apply = (walls: Wall[], e: WallEdit): Wall[] => [...walls.filter((w) => !e.remove.includes(w._id)).map((w) => e.update.find((u) => u._id === w._id) ?? w), ...e.create]
const none = new Set<string>()

describe('抠门窗', () => {
  it('切成两段加一扇门，三段都带着原墙的全部字段，原编号留给最长的一截', () => {
    const w = wall('a', [0, 0, 1000, 0]), e = cutOpening(w, { x: 300, y: 4 }, 100, 'door', 5, id) as WallEdit
    const all = apply([w], e).sort((a, b) => a.c[0]! - b.c[0]!)
    expect(all.map((x) => [x.c, x.door])).toEqual([[[0, 0, 250, 0], 0], [[250, 0, 350, 0], 1], [[350, 0, 1000, 0], 0]])
    expect(all[2]!._id).toBe('a')
    for (const x of all) { const { _id: _a, c: _b, door: _c, ds: _d, ...rest } = x; expect(rest).toEqual(extra) }
  })
  it('抠窗只改视线、光和阈值', () => {
    const e = cutOpening(wall('a', [0, 0, 1000, 0]), { x: 500, y: 0 }, 100, 'window', 5, id) as WallEdit
    expect(e.create.concat(e.update).find((x) => x.sight === 30)).toMatchObject({ light: 30, move: 20, door: 0, future: 'x', threshold: { sight: 10, light: 10, attenuation: true } })
  })
  it('墙太短、已经是门：说一声，不写', () => {
    expect(cutOpening(wall('a', [0, 0, 30, 0]), { x: 10, y: 0 }, 100, 'door', 5, id)).toEqual({ error: '墙段太短，抠不下' })
    expect(cutOpening(wall('a', [0, 0, 300, 0], { door: 1 }), { x: 10, y: 0 }, 100, 'door', 5, id)).toEqual({ error: '这里已经是门了' })
  })
})

describe('删门', () => {
  const cut = () => { const w = wall('a', [0, 0, 1000, 0]), e = cutOpening(w, { x: 500, y: 0 }, 100, 'door', 5, id) as WallEdit; const all = apply([w], e); return { all, door: all.find((x) => x.door === 1)!._id } }
  it('两边完全一样：接回原来那一段', () => {
    const { all, door } = cut(), after = apply(all, deleteDoor(all, door, none))
    expect(after).toHaveLength(1)
    expect([after[0]!.c, after[0]!.door, after[0]!.future]).toEqual([[0, 0, 1000, 0], 0, 'x'])
  })
  it.each([['一边设置不同', (all: Wall[]) => { all.find((x) => x.door === 0)!.sight = 20; return none }], ['一边挂着笔记', (all: Wall[]) => new Set([all.find((x) => x.door === 0)!._id])]])('%s：只变回普通墙', (_n, spoil) => {
    const { all, door } = cut(), noted = spoil(all), e = deleteDoor(all, door, noted)
    expect([e.remove, e.update.length, e.update[0]!._id, e.update[0]!.door]).toEqual([[], 1, door, 0])
    expect(apply(all, e)).toHaveLength(3)
  })
  it('单独的门直接删；只有垂直墙挨着也算单独', () => {
    expect(deleteDoor([wall('d', [0, 0, 100, 0], { door: 1 })], 'd', none).remove).toEqual(['d'])
    expect(deleteDoor([wall('d', [0, 0, 100, 0], { door: 1 }), wall('s', [0, 0, 0, 200])], 'd', none).remove).toEqual(['d'])
  })
})

describe('拖拐点、画墙', () => {
  it('接在一点上的墙一起动；会缩成一个点的拖不过去', () => {
    const walls = [wall('a', [0, 0, 100, 0]), wall('b', [100, 0, 100, 100]), wall('c', [300, 0, 400, 0])]
    expect(moveJoint(walls, { x: 100, y: 0 }, { x: 150, y: 20 })!.update.map((w) => [w._id, w.c])).toEqual([['a', [0, 0, 150, 20]], ['b', [150, 20, 100, 100]]])
    expect(moveJoint(walls, { x: 100, y: 0 }, { x: 0, y: 0 })).toBeNull()
  })
  it('一串点画成几段，重点不出段，多层图记层', () => {
    const got = chainWalls([{ x: 0, y: 0 }, { x: 10.4, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 50 }], 'door', 5, id, 'l2')
    expect(got.map((w) => [w.c, w.door, w.levels])).toEqual([[[0, 0, 10, 0], 1, ['l2']], [[10, 0, 10, 50], 1, ['l2']]])
    expect(presetData('ethereal', 5)).toMatchObject({ move: 0, sight: 20, light: 20, sound: 0 })
  })
})
