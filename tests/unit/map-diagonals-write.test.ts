// 网格面板改“对角线”：应用校准时写进场景，撤销还原（P8-6B §2.4）。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'

const A = 'sceneaaaaaaaaaaa'
describe('对角线设置', () => {
  it('应用后写进场景，撤销还原', async () => {
    const b = await bench({})
    b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, flags: { 'trpg-assistant': { gridCalibrated: true } }, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: 'trpg-asset/bg.png' } }] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
    b.map.open(A)
    b.map.setGrid({ diagonals: 'alternating' })
    expect([b.map.gridDirty, b.map.gridOn?.diagonals]).toEqual([true, 'alternating'])
    await b.map.flushGrid()
    const flag = () => (b.raw() as unknown as { scenes: Array<{ flags: Record<string, { diagonals?: string }> }> }).scenes[0]!.flags['trpg-assistant']!.diagonals
    expect(flag()).toBe('alternating')
    await b.map.undoDraw()
    expect(flag()).toBeUndefined()
  })
})
