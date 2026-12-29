// 空白图上画一间带门的房，改，再一步步撤回空白（P8-6B §2.2、§3.2）：走真实写入路径。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useMapMovementStore } from '../../src/stores/map-movement'

const A = 'sceneaaaaaaaaaaa'
async function table(padding = 0) {
  const b = await bench({})
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding, grid: { type: 1, size: 100, distance: 5 }, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: 'a.png' } }], tokens: [], walls: [] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const walls = (): Array<Record<string, unknown> & { _id: string; c: number[] }> => b.raw().scenes[0].walls
  return { b, movement: useMapMovementStore(), walls }
}
const p = (x: number, y: number) => ({ x, y })

describe('画房', () => {
  it('四面墙 → 抠门、抠窗 → 拖墙角 → 删门 → 撤销到空白', async () => {
    const t = await table()
    expect(await t.movement.drawWalls([p(100, 100), p(600, 100), p(600, 500), p(100, 500), p(100, 100)], 'wall')).toBe(true)
    expect(t.walls()).toHaveLength(4)
    const top = t.walls().find((w) => w.c[1] === 100 && w.c[3] === 100)!._id
    expect(await t.movement.cut(top, p(350, 100), 'door', 1)).toBe(true)
    expect(t.walls()).toHaveLength(6)
    const bottom = t.walls().find((w) => w.c[1] === 500 && w.c[3] === 500)!._id
    expect(await t.movement.cut(bottom, p(350, 500), 'window', 1)).toBe(true)
    expect(t.walls().filter((w) => w.sight === 30)).toHaveLength(1)
    expect(await t.movement.moveCorner(p(600, 500), p(700, 600))).toBe(true)
    expect(t.walls().filter((w) => w.c.join().includes('700,600'))).toHaveLength(2)
    const door = t.walls().find((w) => w.door === 1)!._id
    expect(await t.movement.removeWall(door)).toBe(true)
    expect(t.walls().filter((w) => w.door)).toHaveLength(0)
    expect(t.walls()).toHaveLength(6)
    for (let n = 0; n < 5; n++) await t.b.map.undoDraw()
    expect(t.walls()).toHaveLength(0)
    expect(t.b.map.drawHistory.past).toHaveLength(0)
    for (let n = 0; n < 5; n++) await t.b.map.redoDraw()
    expect(t.walls()).toHaveLength(6)
  })
  it('带留白边的导入图：画在哪就在哪，存档按官方坐标', async () => {
    const t = await table(0.25)
    await t.movement.drawWalls([p(100, 100), p(400, 100)], 'wall')
    const at = t.b.map.sceneObjects.items.find((i) => i.collection === 'walls')!.shape as { c: number[] }
    expect(at.c).toEqual([100, 100, 400, 100])
    expect(t.walls()[0]!.c).not.toEqual([100, 100, 400, 100])
    expect(t.movement.walls()[0]!.c).toEqual([100, 100, 400, 100])
    await t.movement.cut(t.walls()[0]!._id, p(250, 100), 'door', 1)
    expect(t.movement.walls().map((w) => w.c[1])).toEqual([100, 100, 100])
  })
  it('改种类、换边、改阻挡：别的字段原样；限知下对暗门不说漏', async () => {
    const t = await table()
    await t.movement.drawWalls([p(0, 0), p(300, 0)], 'secret')
    const id = t.walls()[0]!._id
    await t.movement.setBlock(id, 'sight', false)
    expect(t.walls()[0]).toMatchObject({ door: 2, sight: 0, light: 20 })
    t.b.map.setSight('limited')
    expect(await t.movement.cut(id, p(150, 0), 'door', 1)).toBe(false)
    expect(JSON.stringify(t.b.toast.toasts)).not.toContain('已经是门')
    t.b.map.setSight('full')
    await t.movement.setKind(id, 'oneway')
    await t.movement.flip(id)
    expect(t.walls()[0]).toMatchObject({ door: 0, dir: 2, c: [0, 0, 300, 0] })
  })
})
