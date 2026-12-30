/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 谁在看（6C-2 §3）：走真实 store。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { getActivePinia, setActivePinia } from 'pinia'
import { bench } from '../helpers/map-bench'

const A = 'sceneaaaaaaaaaaa'
async function table(tokens: Array<Record<string, unknown>>) {
  const b = await bench({})
  b.load({ scenes: [{ _id: A, name: '洞', width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, environment: { darknessLevel: 0 }, levels: [{ _id: 'defaultLevel0000', name: '地面', background: { src: 'a.png' } }], walls: [{ _id: 'wallaaaaaaaaaaaa', c: [500, 0, 500, 800], sight: 20, light: 20, move: 20 }], tokens: tokens.map((t) => ({ width: 1, height: 1, elevation: 0, flags: {}, ...t })) }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const pinia = getActivePinia()!
  const { useMapSightStore } = await import('../../src/stores/map-sight'), { useAppStore } = await import('../../src/stores/app')
  setActivePinia(pinia)
  ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) }
  const sight = useMapSightStore()
  b.map.setSight('limited')
  return { b, sight }
}
const friend = (id: string, x: number, more: object = {}) => ({ _id: id, x, y: 350, disposition: 1, sight: { enabled: true }, ...more })
const enemy = (id: string, x: number) => ({ _id: id, x, y: 350, disposition: -1, sight: { enabled: true } })

describe('谁在看', () => {
  it('敌人不给视野：只有敌人 = 什么都看不见', async () => {
    const t = await table([enemy('enemyaaaaaaaaaaa', 100)])
    expect([t.sight.on, t.sight.view?.sight.all, t.sight.view?.sight.regions, [...t.b.map.unseen]]).toEqual([true, false, [], ['tokens:enemyaaaaaaaaaaa']])
  })
  it('友善的给视野，墙后的敌人藏起来；同一个人两枚只算一次', async () => {
    const me = { 'trpg-assistant': { personId: 'p1', sight: true } }
    const t = await table([friend('friendaaaaaaaaaa', 100, { flags: me }), friend('friendbbbbbbbbbb', 700, { flags: me }), enemy('enemyaaaaaaaaaaa', 800)])
    expect(t.sight.view?.areas.length).toBe(1)
    expect([...t.b.map.unseen]).toEqual(['tokens:enemyaaaaaaaaaaa'])
    expect([...t.b.map.inDark]).toEqual(['tokens:friendbbbbbbbbbb']) // 第二枚没当眼睛（墙后那半边没人看），自己人照样在，补轮廓
  })
  it('走一步：没动的人和灯沿用上次算好的，只重算动了的', async () => {
    const t = await table([friend('friendaaaaaaaaaa', 100), friend('friendbbbbbbbbbb', 300)])
    const poly = (id: string) => t.sight.view!.sight.regions.find((r: { tokenId: string }) => r.tokenId === id)!.polygon
    const a = poly('friendaaaaaaaaaa'), b2 = poly('friendbbbbbbbbbb')
    const scene = structuredClone(JSON.parse(JSON.stringify(t.b.map.current))) as { _id: string; tokens: Array<{ _id: string; x: number }> }
    const moved = { ...scene.tokens.find((x) => x._id === 'friendbbbbbbbbbb')!, x: 200 }
    await t.b.map.writeTokens([{ scene: A, id: moved._id, token: moved as never }])
    expect(poly('friendaaaaaaaaaa')).toBe(a)
    expect(poly('friendbbbbbbbbbb')).not.toBe(b2)
  })
})
