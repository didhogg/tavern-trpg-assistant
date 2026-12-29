/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 拐点、挡住的出路、自动跟随、位置不分裂（P8-6B 指令 §6 第 13、14、17、18 条）。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { MAP_FLAG } from '../../src/core/map/data'
import { allTokens, tokenFlags } from '../../src/core/map/token-data'
import { followRoute, trailOf } from '../../src/core/map/party-follow'
import { useAppStore } from '../../src/stores/app'
import { useMapMovementStore } from '../../src/stores/map-movement'
import { useMapTokensStore } from '../../src/stores/map-tokens'
import { useRosterStore } from '../../src/stores/roster'

const A = 'sceneAAAAAAAAAAA', B = 'sceneBBBBBBBBBBB', L1 = 'defaultLevel0000'
const IDS = ['p1', 'p2', 'p3']
const wall = (id: string, c: number[], more: Record<string, unknown> = {}) => ({ _id: id.padEnd(16, '0'), c, move: 20, sight: 20, light: 20, sound: 20, door: 0, ds: 0, dir: 0, levels: [], ...more })
const scene = (id: string, walls: unknown[] = []) => ({ _id: id, name: id, width: 2000, height: 1000, padding: 0, shiftX: 0, shiftY: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: L1, name: L1, background: { src: 'https://img.example/a.png' } }], walls, flags: { [MAP_FLAG]: { gridCalibrated: true } } })

async function table(walls: unknown[] = []) {
  const b = await bench({})
  const svc = useAppStore().svc() as any
  svc.rules = { get: () => ({ family: 'dnd5e' }) }
  svc.backend.kernelSave = { libraryOf: async () => ({ rule: 'none' }) }
  svc.backend.people = { glossary: async () => ({ statuses: [] }), sheet: async () => ({ status: 'complete', result: { flags: {}, effects: [], shellRows: { effects: [] }, system: {} } }), edit: async () => ({ outcome: { status: 'complete' } }) }
  b.load({ scenes: [scene(A, walls), scene(B)], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  const actors = IDS.map((id) => ({ id, name: `名-${id}`, adjustments: {}, doc: { type: 'character' } }))
  ;(b.data().kernel as any).actors = actors
  const roster = useRosterStore()
  vi.spyOn(roster, 'refresh').mockResolvedValue(undefined as never)
  roster.rows = actors.map((a) => ({ id: a.id, name: a.name, img: null, category: 'party', adjustments: {}, classes: [], hp: { value: 5, max: 9 }, speed: 30, moves: { walk: 30 } })) as never
  b.map.open(A)
  const tokens = useMapTokensStore(), movement = useMapMovementStore()
  const raw = () => b.raw() as any
  const tokenOf = (person: string) => allTokens(raw()).find((x) => tokenFlags(x.token).personId === person)!
  const where = (person: string): [number, number] => [tokenOf(person).token.x as number, tokenOf(person).token.y as number]
  const idOf = (person: string) => tokenOf(person).token._id
  /** 每个人全战役只有一处。 */
  const once = () => { const all = allTokens(raw()).flatMap((x) => tokenFlags(x.token).personId ?? []); expect(all.length).toBe(new Set(all).size) }
  const place = async () => { for (const [i, p] of IDS.entries()) await tokens.placePerson(p, { x: 150 + i * 100, y: 250 }) }
  return { b, tokens, movement, where, idOf, once, place, raw }
}
const go = (t: Awaited<ReturnType<typeof table>>, person: string, points: Array<{ x: number; y: number }>, tactical = true) => t.movement.moveTokens([{ id: t.idOf(person), points }], { tactical, snap: true })

describe('拐点和预览', () => {
  it('绕墙打两个拐点走得过去；只算不写', async () => {
    const t = await table([wall('w', [500, 0, 500, 600])])
    await t.place()
    const was = JSON.stringify(t.raw())
    const points = [{ x: 350, y: 750 }, { x: 650, y: 750 }, { x: 650, y: 250 }]
    const p = t.movement.plan(t.idOf('p3'), points, { tactical: true, snap: true })!
    expect([p.by, p.path.length]).toEqual([null, 4])
    expect(t.movement.plan(t.idOf('p3'), [{ x: 650, y: 250 }], { tactical: true, snap: true, route: false })!.by).not.toBeNull()
    expect(JSON.stringify(t.raw())).toBe(was)
    const r = (await go(t, 'p3', points))!
    expect([t.where('p3'), r.actors[0]!.path.length]).toEqual([[600, 200], 4])
    await t.b.map.undoDraw()
    expect(t.where('p3')).toEqual([300, 200])
  })
})

describe('永远不卡死', () => {
  it('挡住了给出路：直接过去、开门；点了能动', async () => {
    const t = await table([wall('door', [500, 0, 500, 1000], { door: 1 })])
    await t.place()
    await go(t, 'p3', [{ x: 750, y: 250 }])
    const toast = () => t.movement.stuck!
    expect(toast().text).toContain('前面的门关着')
    expect(toast().actions.map((a) => a.label)).toEqual(['直接过去', '开门'])
    toast().actions[0]!.run()
    await vi.waitFor(() => expect(t.where('p3')).toEqual([700, 200]))
    expect(t.movement.lastMove!.intent).toBe('teleport')
  })
  it('限知下暗门只说前方受阻', async () => {
    const t = await table([wall('s', [500, 0, 500, 1000], { door: 2, ds: 1 })])
    await t.place()
    t.b.map.setSight('limited')
    const had = t.b.toast.toasts.length
    await go(t, 'p3', [{ x: 750, y: 250 }])
    const last = t.movement.stuck!
    expect([last.text.includes('前方受阻'), JSON.stringify([last.text, last.actions.map((a) => a.label)]).includes('门'), t.b.toast.toasts.length]).toEqual([true, false, had])
  })
  it('挡路的门：影子留在想去的地方；开了门自己走完，一步撤销连门带人一起回去', async () => {
    const id = 'door'.padEnd(16, '0'), t = await table([wall('door', [500, 0, 500, 1000], { door: 1, ds: 2 })])
    await t.place()
    const was = t.where('p3')
    await go(t, 'p3', [{ x: 750, y: 250 }])
    const [ghost, door] = t.movement.stuck!.actions
    expect([ghost!.ghosts!.map((g) => g.to), door!.door, door!.label]).toEqual([[{ x: 750, y: 250 }], id, '解锁并打开'])
    const stopped = t.where('p3')
    await t.movement.setDoor(id, 0) // 只解锁：影子还在
    expect(t.movement.stuck).not.toBeNull()
    await t.movement.setDoor(id, 1)
    expect([t.where('p3'), t.movement.stuck]).toEqual([[700, 200], null])
    await t.b.map.undoDraw()
    expect([t.where('p3'), t.movement.wallById(id)!.ds]).toEqual([stopped, 0])
    expect(stopped).not.toEqual([700, 200]); expect(was).toEqual([300, 200])
  })
  it('走不到停下时身子不压墙：斜墙、不吸附也一样；窄缝里照样停得下', async () => {
    const line = [560, 0, 640, 1000], t = await table([wall('w', line)])
    await t.place()
    const off = (p: { x: number; y: number }, c: number[]): number => { const dx = c[2]! - c[0]!, dy = c[3]! - c[1]!; return Math.abs((p.x - c[0]!) * dy - (p.y - c[1]!) * dx) / Math.hypot(dx, dy) }
    for (const snap of [true, false]) for (const y of [50, 250, 450, 700, 950]) {
      const end = t.movement.plan(t.idOf('p3'), [{ x: 950, y }], { tactical: true, snap })!
      expect(end.by).not.toBeNull()
      expect(off(end.path.at(-1)!, line)).toBeGreaterThan(45)
    }
    const slot = await table([wall('a', [0, 220, 900, 220]), wall('b', [0, 280, 900, 280]), wall('c', [700, 220, 700, 280])])
    await slot.place()
    const tight = slot.movement.plan(slot.idOf('p3'), [{ x: 950, y: 250 }], { tactical: true, snap: false })!
    expect(tight.path.at(-1)!.x).toBeGreaterThan(550)
  })
  it('被几面墙紧紧围住：走不动时给 [直接过去]，点了能动', async () => {
    const t = await table([wall('n', [200, 230, 300, 230]), wall('s', [200, 270, 300, 270]), wall('w', [230, 200, 230, 300]), wall('e', [270, 200, 270, 300])])
    await t.place()
    const before = t.where('p2')
    await go(t, 'p2', [{ x: 750, y: 750 }])
    const last = t.movement.stuck!
    expect(last.actions.map((x) => x.label)).toContain('直接过去')
    last.actions[0]!.run()
    await vi.waitFor(() => expect(t.where('p2')).not.toEqual(before))
    expect(t.where('p2')).toEqual([700, 700])
  })
  it('收拢的队伍贴着锁门也过不去', async () => {
    const t = await table([wall('door', [500, 0, 500, 1000], { door: 1, ds: 2 })])
    await t.place()
    await t.tokens.foldTeam('party')
    await t.movement.moveTeam('party', [{ x: 475, y: 250 }], { tactical: false, snap: false })
    const p = t.movement.planTeam('party', [{ x: 750, y: 250 }], { tactical: true, snap: true })!
    expect([p.by !== null, p.path.at(-1)!.x < 500]).toEqual([true, true])
  })
})

describe('自动跟随', () => {
  it('取样和排位：跟着领队走过的格排在身后；路太短的原地不动', () => {
    const trail = trailOf([{ x: 0, y: 0 }, { x: 300, y: 0 }], 100)
    expect(trail.map((p) => p.x)).toEqual([0, 100, 200, 300])
    expect(followRoute(trail, 1)!.at(-1)).toEqual({ x: 200, y: 0 })
    expect(followRoute(trail, 4)).toBeNull()
    // 键盘一格一格走：后面的人往前面那位原来站的地方补
    const one = trailOf([{ x: 300, y: 0 }, { x: 400, y: 0 }], 100), line = [{ x: 200, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 0 }]
    expect([1, 2, 3].map((n) => followRoute(one, n, line)!.at(-1))).toEqual([{ x: 300, y: 0 }, { x: 200, y: 0 }, { x: 100, y: 0 }])
    expect(followRoute(trailOf([{ x: 0, y: 0 }], 100), 1, line)).toBeNull()
  })
  it('领队走，队员跟着，一步撤销；单拖别的队员就不跟了', async () => {
    const t = await table()
    await t.place()
    t.movement.follow = true
    const before = IDS.map(t.where)
    const r = (await go(t, 'p1', [{ x: 150, y: 750 }]))!
    expect(r.actors.length).toBe(3)
    expect([t.where('p1'), t.where('p2'), t.where('p3')]).toEqual([[100, 700], [100, 600], [100, 500]])
    await t.b.map.undoDraw()
    expect(IDS.map(t.where)).toEqual(before)
    await go(t, 'p2', [{ x: 950, y: 750 }])
    expect([t.movement.follow, t.where('p1'), t.where('p3')]).toEqual([false, before[0], before[2]])
  })
  it('领队一格一格走，后面每个人都跟着往前补位', async () => {
    const t = await table()
    await t.place()
    t.movement.follow = true
    await go(t, 'p1', [{ x: 850, y: 750 }])
    const line = IDS.map(t.where)
    await go(t, 'p1', [{ x: line[0]![0]! + 150, y: line[0]![1]! + 50 }])
    expect([t.where('p2'), t.where('p3')]).toEqual([line[0], line[1]])
  })
  it('领队自己被挡、又有人掉队：两边的出路都给', async () => {
    const t = await table([wall('w1', [500, 0, 500, 1000]), wall('w2', [900, 0, 900, 1000])])
    await t.place()
    t.movement.follow = true
    await t.movement.teleport([{ id: t.idOf('p1'), at: { x: 650, y: 250 } }])
    await go(t, 'p1', [{ x: 1250, y: 250 }])
    expect(t.movement.stuck!.actions.map((x) => x.label)).toEqual(['直接过去', '叫回 2 名队员'])
    expect(t.movement.stuck!.actions.map((x) => x.ghosts!.length)).toEqual([1, 2])
  })
  it('跟不上的停在墙前，给 [叫过来]', async () => {
    const t = await table([wall('door', [500, 0, 500, 1000], { door: 1, ds: 1 })])
    await t.place()
    t.movement.follow = true
    await t.movement.setDoor('door'.padEnd(16, '0'), 0)
    await t.movement.teleport([{ id: t.idOf('p1'), at: { x: 750, y: 250 } }])
    await go(t, 'p1', [{ x: 1050, y: 250 }])
    const last = t.movement.stuck!
    expect(last.text).toContain('没跟上')
    last.actions[0]!.run()
    await vi.waitFor(() => expect(t.where('p2')[0]).toBeGreaterThan(500))
    t.once()
  })
})

describe('跟随该结束的都结束', () => {
  const ready = async () => { const t = await table(); await t.place(); t.movement.follow = true; return t }
  const said = (t: Awaited<ReturnType<typeof table>>) => t.b.toast.toasts.some((x) => x.message === '自动跟随已关')
  it('领队用移到…换图', async () => {
    const t = await ready()
    t.b.map.open(B)
    await t.movement.sendHere([{ scene: A, id: t.idOf('p1') }], { x: 450, y: 450 })
    expect([t.movement.follow, said(t)]).toEqual([false, true])
  })
  it('领队换层', async () => {
    const t = await ready()
    ;(t.raw().scenes[0].levels as unknown[]).push({ _id: 'level00000000002', name: '二层' })
    await t.movement.toLevel([t.idOf('p1')], 'level00000000002')
    expect([t.movement.follow, said(t)]).toEqual([false, true])
  })
  it('单拖别的队员：提示一次', async () => {
    const t = await ready()
    await go(t, 'p2', [{ x: 950, y: 750 }])
    expect([t.movement.follow, said(t)]).toEqual([false, true])
  })
  it('领队在原地走、队员换图：照跟', async () => {
    const t = await ready()
    await go(t, 'p1', [{ x: 150, y: 750 }])
    t.b.map.open(B)
    await t.movement.sendHere([{ scene: A, id: t.idOf('p3') }], { x: 450, y: 450 })
    expect([t.movement.follow, said(t)]).toEqual([true, false])
  })
})

describe('收拢的队伍给 6C 的账', () => {
  it('走一趟有账；撤销时写清撤的是哪一次', async () => {
    const t = await table()
    await t.place()
    await t.tokens.foldTeam('party')
    const heard: any[] = []
    t.movement.onNotice((n) => heard.push(n))
    await t.movement.moveTeam('party', [{ x: 950, y: 750 }], { tactical: true, snap: true })
    const moved = heard.find((n) => n.kind === 'move')
    expect(moved.move.actors[0].subject.kind).toBe('party-marker')
    await t.b.map.undoDraw()
    expect([heard.at(-1).kind, heard.at(-1).move?.id]).toEqual(['undo', moved.move.id])
  })
})

describe('位置不分裂', () => {
  it('随机 500 串操作，每一步以后每个人全战役只有一处', { timeout: 60_000 }, async () => {
    const t = await table([wall('w', [1000, 0, 1000, 500])])
    await t.place()
    let seed = 3
    const rnd = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n }
    const at = () => ({ x: 50 + rnd(19) * 100, y: 50 + rnd(9) * 100 })
    const ops: Array<() => Promise<unknown>> = [
      async () => { const id = IDS[rnd(3)]!; if (allTokens(t.raw()).some((x) => !x.folded && x.scene === A && tokenFlags(x.token).personId === id)) await go(t, id, [at()], !!rnd(2)) },
      async () => { t.movement.setStyle(rnd(2) ? 'free' : 'tactical'); if (t.b.map.local) t.b.map.local.partyMode[t.b.map.current!._id] = rnd(2) ? 'mark' : 'token' },
      async () => { t.movement.follow = !!rnd(2) },
      async () => { await t.tokens.foldTeam('party') },
      async () => { await t.tokens.unfoldTeam('party') },
      async () => { await t.tokens.placeTeamAt('party', at()) },
      async () => { await t.tokens.bringTeam('party', at()) },
      async () => { t.b.map.open(rnd(2) ? A : B) },
      async () => { await t.tokens.placePerson(IDS[rnd(3)]!, at()) },
      async () => { await t.movement.moveTeam('party', [at()], { tactical: !!rnd(2), snap: true }) },
      async () => { await t.b.map.undoDraw() },
      async () => { await t.b.map.redoDraw() },
      async () => { const found = allTokens(t.raw()).filter((x) => !x.folded && tokenFlags(x.token).personId); const one = found[rnd(found.length || 1)]; if (one) await t.movement.sendHere([{ scene: one.scene, id: one.token._id }], at()) },
      async () => { const found = allTokens(t.raw()).filter((x) => !x.folded && x.scene === t.b.map.current?._id && tokenFlags(x.token).personId); const one = found[rnd(found.length || 1)]; if (one) await t.movement.teleport([{ id: one.token._id, at: at() }]) },
    ]
    for (let i = 0; i < 500; i++) { await ops[rnd(ops.length)]!(); t.once() }
    expect(allTokens(t.raw()).length).toBeGreaterThan(0)
  })
})

describe('提示', () => {
  it('正常走完（单枚、几枚、队伍）一个横幅都不弹，撤销照样一步', async () => {
    const t = await table()
    await t.place()
    const before = t.where('p1'), shown = t.b.toast.toasts.length
    for (let i = 0; i < 3; i++) await go(t, 'p1', [{ x: 150, y: 350 + i * 200 }])
    await t.movement.moveTokens([{ id: t.idOf('p2'), points: [{ x: 250, y: 650 }] }, { id: t.idOf('p3'), points: [{ x: 350, y: 650 }] }], { tactical: true, snap: true })
    await t.movement.setMode([t.idOf('p1')], 'walk')
    await t.movement.rise([t.idOf('p1')], 5)
    const quiet = t.b.toast.toasts.length
    await t.tokens.foldTeam('party')
    const folded = t.b.toast.toasts.length
    await t.movement.moveTeam('party', [{ x: 950, y: 750 }], { tactical: true, snap: true })
    expect([quiet, t.b.toast.toasts.length, t.movement.stuck]).toEqual([shown, folded, null])
    await t.b.map.undoDraw()
    expect(before).not.toEqual(t.where('p1'))
  })
  it('下一次走、换图，小条都收掉', async () => {
    const t = await table([wall('door', [500, 0, 500, 1000], { door: 1 })])
    await t.place()
    await go(t, 'p3', [{ x: 750, y: 250 }])
    expect(t.movement.stuck).not.toBeNull()
    await go(t, 'p3', [{ x: 350, y: 650 }])
    expect(t.movement.stuck).toBeNull()
    await go(t, 'p3', [{ x: 750, y: 650 }])
    t.b.map.open(B)
    await Promise.resolve()
    expect(t.movement.stuck).toBeNull()
  })
})
