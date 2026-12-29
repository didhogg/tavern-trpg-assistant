// 困难地形（P8-6B §2.4）：导入倍率照原样，勾选的按 2，停用的不算。
import { describe, expect, it } from 'vitest'
import { regionCosts, terrainMultiplierAt, type TerrainArea } from '../../src/core/map/move-cost'

const square = (x: number): TerrainArea['polygons'] => [[[[x, 0], [x + 100, 0], [x + 100, 100], [x, 100]]]]
const behavior = (difficulties: Record<string, unknown>, more: Record<string, unknown> = {}) => ({ behaviors: [{ type: 'modifyMovementCost', system: { difficulties }, ...more }] })
const at = (areas: TerrainArea[], x: number, mode = 'walk', airborne = false) => terrainMultiplierAt(areas, { x, y: 50 }, mode, airborne)

describe('困难地形', () => {
  it('导入区域：1 不加倍，1.5 按 1.5，各方式各算；停用、没有行为不算', () => {
    expect(regionCosts(behavior({ walk: 1, fly: 1 }))).toBeNull()
    expect(regionCosts(behavior({ walk: 2 }, { disabled: true }))).toBeNull()
    expect(regionCosts({ behaviors: [{ type: 'teleportToken' }] })).toBeNull()
    const areas: TerrainArea[] = [{ polygons: square(0), by: regionCosts(behavior({ walk: 1.5, fly: 1, swim: null })) }]
    expect([at(areas, 50), at(areas, 50, 'fly', true), at(areas, 50, 'swim'), at(areas, 250)]).toEqual([1.5, 1, 1, 1])
  })
  it('勾选的按 2，离地的不吃；叠着取大', () => {
    const drawn: TerrainArea = { polygons: square(0), by: null }
    expect([at([drawn], 50), at([drawn], 50, 'fly', true)]).toEqual([2, 1])
    expect(at([drawn, { polygons: square(0), by: { walk: 3 } }], 50)).toBe(3)
  })
})
