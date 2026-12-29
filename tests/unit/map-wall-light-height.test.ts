// 墙高和灯（6C 第 1 批 §0）：同一批灯和墙，地面灯被矮墙挡住，高处的灯照过去。显卡画出来的样子另在浏览器里量过。
import { describe, expect, it } from 'vitest'
import { LightReaches } from '../../src/core/map/vendor/atlas-lighting/app/vision/lightReaches'
import { wallsAt } from '../../src/core/map/vendor/atlas-lighting/app/lighting/segments'
import type { WallSegment } from '../../src/core/map/vendor/atlas-lighting/app/types/wallTypes'

const wall = (id: string, x: number, band?: [number, number]): WallSegment => ({ id, kind: 'wall', type: 'solid', p1: { x, y: -1000 }, p2: { x, y: 1600 }, ...(band ? { band } : {}) })
const light = (key: string, z: number) => ({ key, x: 300, y: 300, bright: 200, dim: 400, flame: 4, color: [1, 1, 1] as const, intensity: 1, animation: 'none' as const, z })
const farthest = (polygon: ReadonlyArray<{ x: number }>): number => Math.max(...polygon.map((p) => p.x))

describe('墙高与灯', () => {
  const walls = [wall('low', 400, [0, 5])]
  it('地面灯挡在矮墙上；到墙顶、高过墙顶的照过去', () => {
    const [ground, top, high] = new LightReaches().sync([light('g', 0), light('t', 5), light('h', 20)], walls)
    expect(farthest(ground!.polygon)).toBeLessThan(410)
    expect(farthest(top!.polygon)).toBeGreaterThan(600)
    expect(farthest(high!.polygon)).toBeGreaterThan(600)
  })
  it('悬在半空的墙：低于墙底的灯从下面照过去，正好在墙底算挡着', () => {
    expect(wallsAt([wall('hang', 400, [10, 20])], 5)).toHaveLength(0)
    expect(wallsAt([wall('hang', 400, [10, 20])], 10)).toHaveLength(1)
  })
  it('改了灯的高度重新算', () => {
    const reaches = new LightReaches()
    reaches.sync([light('l', 0)], walls)
    expect(farthest(reaches.sync([light('l', 20)], walls)[0]!.polygon)).toBeGreaterThan(600)
  })
  it('没有带高度的墙：原样交回同一份', () => {
    const plain = [wall('w', 400)]
    expect(wallsAt(plain, 20)).toBe(plain)
  })
})

describe('5e 登记的探索数值', () => {
  it('Atlas 的九种常用光源、翻越、身高都在体系里；没登记的体系拿不到', async () => {
    const { systemExplore } = await import('../../src/rules/system-modules')
    const spec = systemExplore('dnd5e')!
    expect(spec.lights.map((l) => [l.label, l.bright, l.dim])).toEqual([['蜡烛', 5, 10], ['火把', 20, 40], ['附盖提灯', 30, 60], ['光亮术', 20, 40], ['油灯', 15, 45], ['不灭明焰', 20, 40], ['昼明术', 60, 120], ['黑暗术', 0, 15], ['牛眼提灯', 60, 120]])
    expect(spec.vault).toEqual({ maxFt: 5, costFt: 5 })
    expect([1, 2, 3].map((n) => spec.heights.find((h) => n <= h.maxCells)!.ft)).toEqual([5, 10, 15])
    expect(systemExplore('unknown')).toBeNull()
  })
})
