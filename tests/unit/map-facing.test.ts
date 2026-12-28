// 朝向（P8-6A §8.4）：照官方，0 = 朝下，顺时针；手柄位置和指针换角度来回相等。图转不转看 lockRotation。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { artRotation, facingOf, facingPoint, snapTurn } from '../../src/core/map/facing'
import { newToken } from '../../src/core/map/token-data'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const A = 'sceneaaaaaaaaaaa', O = { x: 100, y: 100 }

describe('朝向换算', () => {
  it.each([[0, 100, 150], [90, 50, 100], [180, 100, 50], [270, 150, 100]])('%i 度', (deg, x, y) => {
    const p = facingPoint(O, deg, 50)
    expect([Math.round(p.x), Math.round(p.y)]).toEqual([x, y])
    expect(Math.round(facingOf(O, p))).toBe(deg)
  })
  it('15 度一档，Alt 随意', () => { expect(snapTurn(52, false)).toBe(45); expect(snapTurn(52, true)).toBe(52); expect(snapTurn(-7, false)).toBe(0) })
  it('锁着的图保持正', () => { expect(artRotation({ rotation: 90, lockRotation: true })).toBe(0); expect(artRotation({ rotation: 90 })).toBe(90) })
  it('新棋子：有框锁住，无框跟着转', () => {
    const t = (shape?: 'none' | 'square') => newToken({ id: 'x', name: 'x', x: 0, y: 0, flags: shape ? { appearance: { shape } } : {} }).lockRotation
    expect([t(), t('square'), t('none')]).toEqual([true, true, false])
  })
})

describe('换框形', () => {
  async function table() {
    const b = await bench({})
    b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'defaultLevel0000', name: '一层' }], tokens: [], walls: [], flags: {} }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
    b.map.open(A)
    const tokens = useMapTokensStore(), id = (await tokens.placeBlank({ x: 150, y: 150 }, 'https://img.test/a.png'))!
    const lock = () => (b.raw() as { scenes: Array<{ tokens: Array<{ lockRotation?: boolean }> }> }).scenes[0]!.tokens[0]!.lockRotation
    const shape = (s: 'none' | 'round') => tokens.applyLook(A, id, { face: { shape: s }, src: 'https://img.test/a.png' })
    return { tokens, id, lock, shape }
  }
  it('没亲手改过：跟着框形换', async () => {
    const t = await table()
    expect(t.lock()).toBe(true)
    await t.shape('none'); expect(t.lock()).toBe(false)
    await t.shape('round'); expect(t.lock()).toBe(true)
  })
  it('亲手改过：不动', async () => {
    const t = await table()
    await t.tokens.setTurns(A, t.id, true)
    await t.shape('none'); await t.shape('round')
    expect(t.lock()).toBe(false)
  })
})
