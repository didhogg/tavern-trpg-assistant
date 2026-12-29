// 墙在拐弯处不断开（P8-6B §12.6）：样子相同、端点相接的连成一串；限知下的暗门和实墙连成一条。
import { describe, expect, it } from 'vitest'
import { sceneView } from '../../src/core/map/scene-view'
import { wallChains } from '../../src/core/map/wall-chains'
import { wallStyle } from '../../src/ui/map-next/canvas/wall-paint'

const piece = (c: number[], style = 'wall') => ({ c, style })

describe('连成串', () => {
  it('折线一串、顺序和方向对；不同样子分开；岔口断开；首尾相接是圈', () => {
    const [bent] = wallChains([piece([0, 0, 100, 0]), piece([100, 100, 100, 0]), piece([100, 100, 200, 100])])
    expect(bent!.links.map((l) => [l.ax, l.ay, l.bx, l.by])).toEqual([[0, 0, 100, 0], [100, 0, 100, 100], [100, 100, 200, 100]])
    expect(wallChains([piece([0, 0, 100, 0]), piece([100, 0, 100, 100], 'door')])).toHaveLength(2)
    expect(wallChains([piece([0, 0, 100, 0]), piece([100, 0, 200, 0]), piece([100, 0, 100, 100])])).toHaveLength(3)
    const ring = wallChains([piece([0, 0, 100, 0]), piece([100, 0, 100, 100]), piece([100, 100, 0, 0])])
    expect([ring.length, ring[0]!.closed, ring[0]!.links.length]).toEqual([1, true, 3])
  })
  it('限知下没公开的暗门和旁边实墙同一种样子、连成一条；全知下分得开', () => {
    const wall = (id: string, c: number[], more: Record<string, unknown> = {}) => ({ _id: id, c, move: 20, sight: 20, light: 20, sound: 20, door: 0, ds: 0, dir: 0, ...more })
    const scene = { _id: 's', width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'l', name: '一层' }], walls: [wall('a', [0, 0, 100, 0]), wall('s', [100, 0, 200, 0], { door: 2 }), wall('b', [200, 0, 200, 100])] }
    const chains = (limited: boolean) => {
      const items = sceneView(scene, { level: 'l', version: null, limited, marks: new Set(['+obj:wall', '+obj:secret']) } as never).paint.filter((i) => i.shape.type === 'segment' && i.line !== false)
      return wallChains(items.map((i) => ({ c: (i.shape as { c: number[] }).c, style: wallStyle(i) })))
    }
    expect([chains(true).length, chains(true)[0]!.links.length, chains(false).length]).toEqual([1, 3, 3])
  })
})
