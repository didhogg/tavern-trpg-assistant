// 画笔画墙（墙门并进画图 §4.1、§7）：走真实的工具和写入路径。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useMapTools } from '../../src/ui/map-next/tools'
import { blockersOf, sweep } from '../../src/core/map/wall-collision'

const A = 'sceneaaaaaaaaaaa'
vi.stubGlobal('matchMedia', () => ({ matches: false }))
async function table() {
  const b = await bench({})
  const level = (id: string, name: string) => ({ _id: id, name, background: { src: 'a.png' } })
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100, distance: 5 }, levels: [level('defaultLevel0000', '一层'), level('upper00000000000', '二层')], tokens: [], walls: [] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const tools = useMapTools()
  Object.assign(tools.env, { mode: 'blank', phase: 'ready', viewportReady: true })
  tools.select('draw'); tools.setDrawMode('line'); tools.setTypeSet('line', 'tactic')
  const walls = (): Array<{ _id: string; c: number[]; levels?: string[] }> => b.raw().scenes[0].walls
  const click = (x: number, y: number) => tools.drawClick({ x, y }, { alt: true, touch: false, toFirst: null, zoom: 1 })
  const settled = () => new Promise((r) => setTimeout(r, 20))
  return { b, tools, walls, click, settled }
}

describe('描到一半离开', () => {
  it('换层：墙先写在原来那层，写成才切；没收口的不补最后一段', async () => {
    const t = await table()
    expect(t.tools.active).toBe('draw')
    for (const [x, y] of [[100, 100], [500, 100], [500, 500]]) t.click(x!, y!)
    t.b.map.openLevel('upper00000000000')
    await t.settled()
    expect(t.walls().map((w) => [w.c, w.levels])).toEqual([[[100, 100, 500, 100], ['defaultLevel0000']], [[500, 100, 500, 500], ['defaultLevel0000']]])
    expect(t.b.map.level?._id).toBe('upper00000000000')
  })
  it('写不成：不切换，点还在', async () => {
    const t = await table()
    t.click(100, 100); t.click(500, 100)
    const movement = (await import('../../src/stores/map-movement')).useMapMovementStore()
    const real = movement.drawWalls
    movement.drawWalls = async () => false
    t.tools.exit()
    await t.settled()
    movement.drawWalls = real
    expect([t.tools.active, t.tools.dPts.length, t.walls().length]).toEqual(['draw', 2, 0])
  })
  it('换类型先写成；自定类型叫“门”只是一条线，不挡路', async () => {
    const t = await table()
    t.click(100, 300); t.click(900, 300)
    t.tools.setTypeSet('line', 'custom')
    await t.settled()
    expect(t.walls()).toHaveLength(1)
    await t.b.map.undoDraw()
    t.tools.addDrawType('门')
    t.click(100, 300); t.click(900, 300); t.tools.finishStroke()
    await t.settled()
    expect(t.walls()).toHaveLength(0)
    expect(sweep(blockersOf(t.walls(), null, false), { x: 500, y: 200 }, { x: 500, y: 400 }).by).toBeNull()
    expect(t.b.map.allLayers.flatMap((l) => l.features).map((f) => f.properties?.category)).toContain('门')
  })
})
