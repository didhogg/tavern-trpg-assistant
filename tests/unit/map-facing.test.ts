// 朝向（P8-6A §8.4）：照官方，0 = 朝下，顺时针；手柄位置和指针换角度来回相等。图转不转看 lockRotation。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { artLocked, artRotation, facingOf, facingPoint, snapTurn } from '../../src/core/map/facing'
import { MAP_FLAG } from '../../src/core/map/data'
import { newToken, tokenFlags } from '../../src/core/map/token-data'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const A = 'sceneaaaaaaaaaaa', O = { x: 100, y: 100 }

describe('朝向换算', () => {
  it.each([[0, 100, 150], [90, 50, 100], [180, 100, 50], [270, 150, 100]])('%i 度', (deg, x, y) => {
    const p = facingPoint(O, deg, 50)
    expect([Math.round(p.x), Math.round(p.y)]).toEqual([x, y])
    expect(Math.round(facingOf(O, p))).toBe(deg)
  })
  it('15 度一档，Alt 随意', () => { expect(snapTurn(52, false)).toBe(45); expect(snapTurn(52, true)).toBe(52); expect(snapTurn(-7, false)).toBe(0) })
  it('导入的原件写着锁图：保持正', () => { expect(artRotation({ rotation: 90, lockRotation: true })).toBe(0); expect(artRotation({ rotation: 90 })).toBe(90) })
  it('本插件放的：有没有框、早先写没写锁图，都跟着转；亲手关了才保持正', () => {
    for (const shape of [undefined, 'square', 'none'] as const) {
      const t = newToken({ id: 'x', name: 'x', x: 0, y: 0, flags: shape ? { appearance: { shape } } : {} })
      expect(artRotation({ ...t, rotation: 120 })).toBe(120)
      expect(artRotation({ ...t, rotation: 120, lockRotation: true })).toBe(120)
      expect(artRotation({ ...t, rotation: 120, lockRotation: true, flags: { [MAP_FLAG]: { ...tokenFlags(t), turnSet: true } } })).toBe(0)
    }
  })
  it('导入的换过样子，原件的锁图照样算数', () => {
    expect(artRotation({ rotation: 90, lockRotation: true, flags: { [MAP_FLAG]: { appearance: { base: { texture: null, appearance: null } } } } })).toBe(0)
  })
})

describe('换框形', () => {
  async function table() {
    const b = await bench({})
    b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'defaultLevel0000', name: '一层' }], tokens: [], walls: [], flags: {} }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
    b.map.open(A)
    const tokens = useMapTokensStore(), id = (await tokens.placeBlank({ x: 150, y: 150 }, 'https://img.test/a.png'))!
    const lock = () => artLocked((b.raw() as { scenes: Array<{ tokens: object[] }> }).scenes[0]!.tokens[0]!)
    const shape = (s: 'none' | 'round') => tokens.applyLook(A, id, { face: { shape: s }, src: 'https://img.test/a.png' })
    return { tokens, id, lock, shape }
  }
  it('没亲手改过：换什么框都跟着转', async () => {
    const t = await table()
    expect(t.lock()).toBe(false)
    await t.shape('none'); expect(t.lock()).toBe(false)
    await t.shape('round'); expect(t.lock()).toBe(false)
  })
  it('亲手关了：换框也不动，再打开又跟着转', async () => {
    const t = await table()
    await t.tokens.setTurns(A, t.id, false)
    await t.shape('none'); await t.shape('round'); expect(t.lock()).toBe(true)
    await t.tokens.setTurns(A, t.id, true); expect(t.lock()).toBe(false)
  })
})
