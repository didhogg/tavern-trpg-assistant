// 吸附开关和 Alt（P8-6A §8.3）：Alt 临时反过来；没校准网格一律不吸；关着时棋子落在松手处。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useMapTools } from '../../src/ui/map-next/tools'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const A = 'sceneaaaaaaaaaaa'
async function table(grid: Record<string, unknown>) {
  const b = await bench({})
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding: 0, grid, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: 'a.png' } }], tokens: [], walls: [], flags: { 'trpg-assistant': { gridCalibrated: true } } }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  return { b, tools: useMapTools(), tokens: useMapTokensStore() }
}

describe('吸附', () => {
  it('开着时 Alt 放开，关着时 Alt 吸上', async () => {
    const t = await table({ type: 1, size: 100 })
    t.tools.setSnap(true)
    expect([t.tools.snapFor(false), t.tools.snapFor(true)]).toEqual([true, false])
    t.tools.setSnap(false)
    expect([t.tools.snapFor(false), t.tools.snapFor(true)]).toEqual([false, true])
  })
  it('没校准网格：按没按 Alt 都不吸', async () => {
    const t = await table({ type: 0, size: 100 })
    expect([t.tools.snapFor(false), t.tools.snapFor(true)]).toEqual([false, false])
  })
  it('关着时落在松手处，吸着时落进格子', async () => {
    const t = await table({ type: 1, size: 100 })
    expect(t.tokens.placeAt(A, { x: 263, y: 187 }, { width: 1, height: 1 }, false)).toEqual({ x: 213, y: 137 })
    expect(t.tokens.placeAt(A, { x: 263, y: 187 }, { width: 1, height: 1 }, true)).toEqual({ x: 200, y: 100 })
  })
})
