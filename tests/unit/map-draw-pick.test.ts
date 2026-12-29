/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 画图·选择里点中谁（6C-1b §1）：灯、点 → 线、墙 → 图块 → 面（小的在前）。要素走真实写入路径。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { pickAt, type PickSources } from '../../src/ui/map-next/canvas/draw-pick'

const A = 'sceneaaaaaaaaaaa'
const ring = (x: number, y: number, s: number): number[][] => [[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]]
async function table() {
  const b = await bench({})
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5 }, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: 'a.png' } }], tokens: [], walls: [] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const big = b.map.drawFeature('region', { type: 'Polygon', coordinates: [ring(0, 0, 900)] } as never, { name: '大区块' })
  const small = b.map.drawFeature('region', { type: 'Polygon', coordinates: [ring(400, 400, 100)] } as never, { name: '小面' })
  const point = b.map.drawFeature('place', { type: 'Point', coordinates: [200, 200] } as never, { name: '点' })
  const sources = (more: Partial<PickSources> = {}): PickSources => ({
    items: [b.map.pickItems, b.map.objectItems], behind: null,
    lamp: (p) => (Math.hypot(p.x - 300, p.y - 300) < 14 ? 'lamp' : null),
    wall: (p) => (Math.abs(p.y - 600) < 8 ? 'wall' : null),
    tile: (p) => (p.x > 700 && p.y > 700 && p.x < 800 && p.y < 800 ? 'tile' : null),
    regions: [{ id: 'zone', rings: [ring(100, 700, 200) as never] }, { id: 'stair', rings: [ring(420, 420, 40) as never] }],
    ...more,
  })
  const at = (x: number, y: number, more: Partial<PickSources> = {}) => pickAt(sources(more), { x, y }, 1)?.id ?? null
  return { b, big, small, point, at }
}

describe('点选先后', () => {
  it('大区块里：灯、点、墙、图块、小面、明暗区、楼梯各点各的；空地归大区块，区块外什么都没有', async () => {
    const t = await table()
    expect([t.at(300, 300), t.at(200, 200), t.at(550, 600), t.at(750, 750)]).toEqual(['lamp', t.point, 'wall', 'tile'])
    expect([t.at(480, 480), t.at(150, 750), t.at(440, 440), t.at(850, 100), t.at(950, 950)]).toEqual([t.small, 'zone', 'stair', t.big, null])
  })
  it('没画着的不在来源里，就点不中', async () => {
    const t = await table()
    expect([t.at(300, 300, { lamp: () => null }), t.at(440, 440, { regions: [] })]).toEqual([t.big, t.small])
  })
  it('左栏勾掉的要素点不中；正选着又只看的还点得到', async () => {
    const t = await table(), empty = { markers: [], streets: [], regions: [] } as never
    expect(t.at(200, 200, { items: [empty] })).toBeNull()
    expect(t.at(200, 200, { items: [empty], behind: t.b.map.pickItems })).toBe(t.point)
  })
})
