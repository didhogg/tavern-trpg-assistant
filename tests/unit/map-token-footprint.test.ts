/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 占地只听 tokenFootprint（P8-6A 返工 §5.2）：画出来的、点得到的、落下去的是同一个框。走真的画面名单和真的地图写入。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useAppStore } from '../../src/stores/app'
import { gridOf } from '../../src/core/map/grid'
import { sceneView } from '../../src/core/map/scene-view'
import { tokenFootprint } from '../../src/core/map/space-place'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const A = 'sceneaaaaaaaaaaa'
async function table(type: number) {
  const b = await bench({})
  ;(useAppStore().svc() as any).backend.kernelSave = { libraryOf: async () => ({ rule: 'none' }) }
  b.load({ scenes: [{ _id: A, name: A, width: 6000, height: 6000, padding: 0, grid: { type, size: 512 }, levels: [{ _id: 'defaultLevel0000', name: '一层' }], tokens: [], walls: [], flags: {} }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [] })
  b.map.open(A)
  const tokens = useMapTokensStore()
  const token = () => (b.raw() as any).scenes[0].tokens[0]
  const drawn = () => { const i = sceneView(b.raw().scenes[0], { level: 'defaultLevel0000', limited: false, marks: new Set() }).items.find((x) => x.category === 'token')!; return i.shape as { x: number; y: number; width: number; height: number } }
  return { b, tokens, token, drawn }
}

describe.each([0, 1, 2, 3, 4, 5])('网格类型 %i', (type) => {
  it.each([1, 2, 3])('%i 格：画出来的中心 = 落点中心；不吸附原地松手 10 次坐标不变', async (size) => {
    const t = await table(type)
    const want = { x: 2600, y: 2600 }
    await t.tokens.placeBlank(want, '', false)
    await t.tokens.resize(A, t.token()._id, size)
    await t.tokens.moveTo(A, t.token()._id, want, type !== 0)
    const shape = t.drawn(), foot = tokenFootprint({ x: t.token().x, y: t.token().y, width: size, height: size }, gridOf(t.b.raw().scenes[0]))
    expect([shape.width, shape.height]).toEqual([foot.width, foot.height])
    expect(Math.abs(shape.x + shape.width / 2 - foot.cx)).toBeLessThanOrEqual(1)
    const start = [t.token().x, t.token().y]
    for (let i = 0; i < 10; i++) { const s = t.drawn(); await t.tokens.moveTo(A, t.token()._id, { x: s.x + s.width / 2, y: s.y + s.height / 2 }, false) }
    expect(Math.abs(t.token().x - start[0]!)).toBeLessThanOrEqual(1)
    expect(Math.abs(t.token().y - start[1]!)).toBeLessThanOrEqual(1)
    vi.restoreAllMocks()
  })
})
