/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 楼层高度（6C-1 §6）：这一层的东西离地不变，撤销还原；收着的队伍不平移两次。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'

const A = 'sceneaaaaaaaaaaa', L1 = 'level1level1leve', L2 = 'level2level2leve'
const band = (bottom: number, top: number) => ({ flags: { 'wall-height': { bottom, top } } })
const wall = (id: string, levels: string[], more = {}) => ({ _id: id, c: [0, 0, 100, 0], levels, ...more })
async function table() {
  const b = await bench({})
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: L1, name: '一层', elevation: { bottom: 0, top: 10 } }, { _id: L2, name: '二层', elevation: { bottom: 10, top: 20 } }],
    tokens: [{ _id: 't1', level: L1, elevation: 0 }, { _id: 't2', level: L2, elevation: 15 }],
    lights: [{ _id: 'l2', levels: [L2], elevation: 12, config: {} }, { _id: 'both', elevation: 3, config: {} }],
    walls: [wall('w2', [L2], band(10, 15)), wall('plain', [L2]), wall('all', [], band(0, 5))] }], layers: [], folders: [], journal: [], sources: [], positions: [{ who: 'party', scene: A, level: L2, point: { x: 1, y: 1 }, folded: [{ _id: 'f1', level: L2, elevation: 5 }] }], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  return { b, scene: (): any => (b.raw() as any).scenes[0] }
}
const heights = (s: any) => [s.tokens.map((t: any) => t.elevation), s.lights.map((l: any) => l.elevation), s.walls.map((w: any) => w.flags?.['wall-height'] ?? null)]

describe('改楼层高度', () => {
  it('二层从 10 抬到 20：二层的棋子、灯、写了高度的墙一起抬；共用的和没写高度的不动；撤销还原', async () => {
    const t = await table(), before = JSON.stringify(t.scene())
    await t.b.map.setFloorHeight(A, L2, { bottom: 20, top: 30 })
    expect(t.scene().levels[1].elevation).toEqual({ bottom: 20, top: 30 })
    expect(heights(t.scene())).toEqual([[0, 25], [22, 3], [{ bottom: 20, top: 25 }, null, { bottom: 0, top: 5 }]])
    await t.b.map.undoDraw()
    expect(t.scene()).toEqual(JSON.parse(before))
    await t.b.map.redoDraw()
    expect(heights(t.scene())[0]).toEqual([0, 25])
  })
  it('收在队伍标记里的人记的是离地高度：改底高不动它，不会平移两次', async () => {
    const t = await table()
    await t.b.map.setFloorHeight(A, L2, { bottom: 20, top: 30 })
    expect((t.b.raw() as any).positions[0].folded[0].elevation).toBe(5)
  })
  it('只改顶：别的都不动；底高过顶不让', async () => {
    const t = await table(), was = JSON.stringify(heights(t.scene()))
    await t.b.map.setFloorHeight(A, L2, { bottom: 10, top: 40 })
    expect(JSON.stringify(heights(t.scene()))).toBe(was)
    await expect(t.b.map.setFloorHeight(A, L2, { bottom: 50, top: 40 })).rejects.toThrow('底不能高过顶')
  })
})
