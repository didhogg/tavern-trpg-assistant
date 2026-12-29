/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 跟随不叠（P8-6B §12.1）：落点先看有没有人，有人沿领队的路往后排，路上满了在附近找走得到的空格。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { MAP_FLAG } from '../../src/core/map/data'
import { allTokens, tokenFlags } from '../../src/core/map/token-data'
import { useAppStore } from '../../src/stores/app'
import { useMapMovementStore } from '../../src/stores/map-movement'
import { useMapTokensStore } from '../../src/stores/map-tokens'
import { useRosterStore } from '../../src/stores/roster'

const A = 'sceneAAAAAAAAAAA', L1 = 'defaultLevel0000', IDS = ['p1', 'p2', 'p3', 'p4']
const wall = (id: string, c: number[]) => ({ _id: id.padEnd(16, '0'), c, move: 20, sight: 20, light: 20, sound: 20, door: 0, ds: 0, dir: 0, levels: [] })

async function table(walls: unknown[] = []) {
  const b = await bench({})
  const svc = useAppStore().svc() as any
  svc.rules = { get: () => ({ family: 'dnd5e' }) }
  svc.backend.kernelSave = { libraryOf: async () => ({ rule: 'none' }) }
  svc.backend.people = { glossary: async () => ({ statuses: [] }), sheet: async () => ({ status: 'complete', result: { flags: {}, effects: [], shellRows: { effects: [] }, system: {} } }), edit: async () => ({ outcome: { status: 'complete' } }) }
  b.load({ scenes: [{ _id: A, name: A, width: 2000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: L1, name: L1, background: { src: 'https://img.example/a.png' } }], walls, flags: { [MAP_FLAG]: { gridCalibrated: true } } }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  const actors = IDS.map((id) => ({ id, name: `名-${id}`, adjustments: {}, doc: { type: 'character' } }))
  ;(b.data().kernel as any).actors = actors
  const roster = useRosterStore()
  vi.spyOn(roster, 'refresh').mockResolvedValue(undefined as never)
  roster.rows = actors.map((a) => ({ id: a.id, name: a.name, img: null, category: 'party', adjustments: {}, classes: [], hp: { value: 5, max: 9 }, speed: 30, moves: { walk: 30 } })) as never
  b.map.open(A)
  const tokens = useMapTokensStore(), movement = useMapMovementStore()
  movement.autoRoute = true
  const tokenOf = (p: string) => allTokens(b.raw() as any).find((x) => tokenFlags(x.token).personId === p)!.token
  const where = (p: string): string => `${tokenOf(p).x},${tokenOf(p).y}`
  const spread = () => new Set(IDS.map(where)).size
  const place = async (at: Array<[number, number]>) => { for (const [i, p] of IDS.entries()) await tokens.placePerson(p, { x: at[i]![0], y: at[i]![1] }) ; for (const [i, p] of IDS.entries()) await movement.teleport([{ id: tokenOf(p)._id, at: { x: at[i]![0], y: at[i]![1] } }]) }
  const lead = (x: number, y: number) => movement.moveTokens([{ id: tokenOf('p1')._id, points: [{ x, y }] }], { tactical: true, snap: true })
  return { b, tokens, movement, where, spread, place, lead, tokenOf }
}
const row: Array<[number, number]> = [[450, 450], [350, 450], [250, 450], [150, 450]]

describe('跟随不叠', () => {
  it('一开始就叠着的四个人，领队走一趟以后排开；同样的输入结果一样', async () => {
    const run = async () => {
      const t = await table()
      await t.place([[250, 450], [250, 450], [250, 450], [250, 450]])
      expect(t.spread()).toBe(1)
      t.movement.follow = true
      await t.lead(1050, 450)
      return IDS.map(t.where)
    }
    const a = await run()
    expect(new Set(a).size).toBe(4)
    expect(await run()).toEqual(a)
  })
  it('领队只走一格，叠着的也排开', async () => {
    const t = await table()
    await t.place([[250, 450], [250, 450], [250, 450], [250, 450]])
    t.movement.follow = true
    await t.lead(350, 450)
    expect(t.spread()).toBe(4)
  })
  it('身后那一格站着别人：往后再退一格', async () => {
    const t = await table()
    await t.place(row)
    await t.tokens.placeBlank({ x: 950, y: 450 })
    t.movement.follow = true
    await t.lead(1050, 450)
    expect([t.where('p2'), t.where('p3'), t.where('p4')]).toEqual(['800,400', '700,400', '600,400'])
  })
  it('窄路走到头站不下：在附近找走得到的空格，不叠、不隔墙', async () => {
    // 一条一格宽的横走廊 y=400~500
    const t = await table([wall('n', [0, 400, 900, 400]), wall('s', [0, 500, 900, 500])])
    await t.place(row)
    t.movement.follow = true
    await t.lead(550, 450)
    expect(t.spread()).toBe(4)
    for (const p of IDS) expect(t.where(p).split(',')[1]).toBe('400')
  })
  it('被挡住没动的人，别人不站到他身上', async () => {
    const t = await table()
    await t.place(row)
    await t.tokens.setOfficial(A, t.tokenOf('p3')._id, '锁', { locked: true })
    t.movement.follow = true
    await t.lead(650, 450)
    expect(t.spread()).toBe(4)
  })
})

describe('走走停停很多趟（曲折的墙）', () => {
  // 石柱阵：脚印常常贴着墙，队员沿脚印会半路被挡
  const maze = [0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1, 2].map((j) => wall(`m${i}${j}`, [230 + i * 300, 110 + j * 300, 410 + i * 300, 290 + j * 300 + (i % 2) * 40])))
  for (const snap of [true, false]) it(`${snap ? '吸附' : '不吸附'}：谁也不压着谁；领队没动，队员也不动`, async () => {
    const t = await table(maze)
    await t.place(row.map(([x]) => [x, 50]))
    t.movement.follow = true
    let seed = snap ? 11 : 101
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (let k = 0; k < 60; k++) {
      const before = IDS.map(t.where)
      await t.movement.moveTokens([{ id: t.tokenOf('p1')._id, points: [{ x: 60 + rnd() * 1880, y: 60 + rnd() * 880 }] }], { tactical: true, snap })
      if (t.where('p1') === before[0]) expect(IDS.map(t.where)).toEqual(before)
      const at = IDS.map((p) => t.where(p).split(',').map(Number))
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) expect(Math.max(Math.abs(at[i]![0]! - at[j]![0]!), Math.abs(at[i]![1]! - at[j]![1]!)), `第 ${k} 趟 ${IDS[i]} 和 ${IDS[j]}`).toBeGreaterThan(30)
    }
  })
})

describe('散开', () => {
  it('留下一枚，其余摆到附近空格，不隔墙；锁着的不动；一步撤销', async () => {
    const t = await table([wall('w', [500, 0, 500, 1000])])
    await t.place([[450, 450], [450, 450], [450, 450], [450, 450]])
    await t.tokens.setOfficial(A, t.tokenOf('p4')._id, '锁', { locked: true })
    const before = IDS.map(t.where)
    expect(await t.movement.spread(IDS.map((p) => t.tokenOf(p)._id), t.tokenOf('p1')._id)).toBe(0)
    expect([t.where('p1'), t.where('p4')]).toEqual([before[0], before[3]])
    expect(new Set([t.where('p1'), t.where('p2'), t.where('p3')]).size).toBe(3)
    for (const p of IDS) expect(Number(t.where(p).split(',')[0])).toBeLessThan(500)
    await t.b.map.undoDraw()
    expect(IDS.map(t.where)).toEqual(before)
  })
})
