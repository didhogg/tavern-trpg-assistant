// 空白图上画墙（P8-6B 指令 §2 第 11 条）：临时画布不写存档；第一笔一起写入、撤销回空白；以后加底图墙不动。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useMapMovementStore } from '../../src/stores/map-movement'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const A = 'sceneaaaaaaaaaaa'
async function table() {
  const b = await bench({})
  b.load({ scenes: [{ _id: A, name: A, width: 4000, height: 3000, padding: 0.25, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: null } }], tokens: [], walls: [] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  return { b, movement: useMapMovementStore(), scene: () => b.raw().scenes[0] }
}
const line = [{ x: 100, y: 100 }, { x: 500, y: 100 }]

describe('空白图', () => {
  it('要画时才有画布，不写存档', async () => {
    const t = await table(), was = JSON.stringify(t.scene())
    expect([t.b.map.blankPlane, t.b.map.base.kind]).toEqual([false, 'none'])
    t.b.map.canvasWanted = true
    expect([t.b.map.blankPlane, t.b.map.base.kind, t.b.map.gridOn !== null]).toEqual([true, 'image', true])
    expect(JSON.stringify(t.scene())).toBe(was)
  })
  it('第一笔写进去，工具关了画布还在；撤销后又是空白', async () => {
    const t = await table()
    t.b.map.canvasWanted = true
    await t.movement.drawWalls(line, 'wall')
    expect([t.scene().padding, t.scene().walls[0].c]).toEqual([0, [100, 100, 500, 100]])
    t.b.map.canvasWanted = false
    expect(t.b.map.blankPlane).toBe(true)
    await t.b.map.undoDraw()
    expect([t.scene().walls, t.b.map.blankPlane]).toEqual([[], false])
  })
  it('用画图画的区域也算：工具关了画布还在；撤销后空白；以后加底图不缩放', async () => {
    const t = await table()
    t.b.map.canvasWanted = true
    const ring = [[100, 100], [600, 100], [600, 500], [100, 100]]
    t.b.map.drawFeature('region', { type: 'Polygon', coordinates: [ring] } as never, { name: '泥地' })
    t.b.map.canvasWanted = false
    expect(t.b.map.blankPlane).toBe(true)
    await t.b.map.setLevelImage(A, 'defaultLevel0000', { src: 'trpg-asset/abc.png', name: 'a', width: 2000, height: 1500 } as never)
    expect(t.b.raw().layers[0].data.features[0].geometry.coordinates[0]).toEqual(ring)
    await t.b.map.undoDraw()
  })
  it('以后添加底图：尺寸听底图的，墙不动不丢', async () => {
    const t = await table()
    t.b.map.canvasWanted = true
    await t.movement.drawWalls(line, 'wall')
    await t.b.map.setLevelImage(A, 'defaultLevel0000', { src: 'trpg-asset/abc.png', name: 'a', width: 2000, height: 1500 } as never)
    expect([t.scene().width, t.scene().height, t.scene().walls.map((w: { c: number[] }) => w.c)]).toEqual([2000, 1500, [[100, 100, 500, 100]]])
    expect(t.movement.walls()[0]!.c).toEqual([100, 100, 500, 100])
  })
  it('空的时候放不了位置，画过东西就能放队伍', async () => {
    const t = await table()
    expect(t.b.map.placeBlocker).toContain('空的')
    t.b.map.canvasWanted = true
    await t.movement.drawWalls(line, 'wall')
    t.b.map.canvasWanted = false
    expect(t.b.map.placeBlocker).toBe(null)
  })
  it('画完关掉工具，墙还看得见；没碰过的墙照旧听左栏', async () => {
    const t = await table()
    t.b.map.canvasWanted = true
    await t.movement.drawWalls(line, 'wall')
    await t.b.map.applyWallBatch({ create: [{ _id: 'wallbbbbbbbbbbbb', c: [100, 900, 500, 900] }], update: [], remove: [] })
    t.b.map.canvasWanted = false
    const shown = t.b.map.sceneObjects.items.filter((i) => i.collection === 'walls').map((i) => [i.id === 'wallbbbbbbbbbbbb', i.checked])
    expect(shown.sort()).toEqual([[false, true], [true, false]])
  })
  it('第一枚棋子放在点到的地方（不带默认留白的偏移）', async () => {
    const t = await table(), tokens = useMapTokensStore()
    t.b.map.canvasWanted = true
    await tokens.placeBlank({ x: 650, y: 850 })
    expect([t.scene().padding, t.scene().tokens[0].x, t.scene().tokens[0].y]).toEqual([0, 600, 800])
  })
})
