// 开关、上锁、解锁（P8-6B §3.3 第 1 条）：真实写入路径，各一步撤销，光影跟着变，别的字段原样。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useMapMovementStore } from '../../src/stores/map-movement'

const A = 'sceneaaaaaaaaaaa', D = 'door000000000000', S = 'secret0000000000'
const extra = { c: [400, 100, 400, 200], move: 20, sight: 20, light: 20, sound: 20, dir: 0, threshold: { light: 5 }, animation: { type: 'swing', texture: null }, flags: { some: { kept: 1 } } }
async function table() {
  const b = await bench({})
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100 }, environment: { darknessLevel: 1 }, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: 'a.png' } }], tokens: [], walls: [{ ...extra, _id: D, door: 1, ds: 0 }, { ...extra, _id: S, door: 2, ds: 0 }] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const movement = useMapMovementStore()
  const wall = (id = D) => b.raw().scenes[0].walls.find((w: { _id: string }) => w._id === id)
  const lit = () => b.map.sceneObjects.lighting!.walls.find((w) => w.id === D)!.doc.ds
  return { b, movement, wall, lit }
}

describe('开关门', () => {
  it('开 → 锁 → 解锁，各一步撤销；光影跟着；别的字段原样', async () => {
    const t = await table(), was = t.wall()
    for (const ds of [1, 2, 0] as const) {
      expect(await t.movement.setDoor(D, ds)).toBe(true)
      expect(t.wall()).toEqual({ ...t.wall(), ds })
      expect(t.lit()).toBe(ds)
    }
    const { ds: _a, ...now } = t.wall(), { ds: _b, ...before } = was
    expect(now).toEqual(before)
    for (const ds of [2, 1, 0] as const) { await t.b.map.undoDraw(); expect([t.wall().ds, t.lit()]).toEqual([ds, ds]) }
    expect(t.b.map.drawHistory.past).toHaveLength(0)
  })
  it('状态没变不写、不记步', async () => {
    const t = await table()
    expect(await t.movement.setDoor(D, 0)).toBe(false)
    expect(t.b.map.drawHistory.past).toHaveLength(0)
  })
  it('限知下暗门当墙：开不了', async () => {
    const t = await table()
    t.b.map.setSight('limited')
    expect(await t.movement.setDoor(S, 1)).toBe(false)
    expect(t.wall(S).ds).toBe(0)
  })
})
