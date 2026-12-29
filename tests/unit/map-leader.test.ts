/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 选领队（P8-6B §11.4）：每队各记各的、一步撤销、不在场时下一个人代、换领队不算领队换图。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { MAP_FLAG } from '../../src/core/map/data'
import { allTokens, tokenFlags } from '../../src/core/map/token-data'
import { leaderAmong, type Team } from '../../src/core/map/party-effective'
import { useAppStore } from '../../src/stores/app'
import { useMapMovementStore } from '../../src/stores/map-movement'
import { useMapTokensStore } from '../../src/stores/map-tokens'
import { useRosterStore } from '../../src/stores/roster'

const A = 'sceneAAAAAAAAAAA', B = 'sceneBBBBBBBBBBB', L1 = 'defaultLevel0000', IDS = ['p1', 'p2', 'p3']
const scene = (id: string) => ({ _id: id, name: id, width: 2000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: L1, name: L1, background: { src: 'https://img.example/a.png' } }], walls: [], flags: { [MAP_FLAG]: { gridCalibrated: true } } })

async function table() {
  const b = await bench({})
  const svc = useAppStore().svc() as any
  svc.rules = { get: () => ({ family: 'dnd5e' }) }
  svc.backend.kernelSave = { libraryOf: async () => ({ rule: 'none' }) }
  svc.backend.people = { glossary: async () => ({ statuses: [] }), sheet: async () => ({ status: 'complete', result: { flags: {}, effects: [], shellRows: { effects: [] }, system: {} } }), edit: async () => ({ outcome: { status: 'complete' } }) }
  b.load({ scenes: [scene(A), scene(B)], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  const actors = IDS.map((id) => ({ id, name: `名-${id}`, adjustments: {}, doc: { type: 'character' } }))
  ;(b.data().kernel as any).actors = actors
  const roster = useRosterStore()
  vi.spyOn(roster, 'refresh').mockResolvedValue(undefined as never)
  roster.rows = actors.map((a) => ({ id: a.id, name: a.name, img: null, category: 'party', adjustments: {}, classes: [], hp: { value: 5, max: 9 }, speed: 30, moves: { walk: 30 } })) as never
  b.map.open(A)
  const tokens = useMapTokensStore(), movement = useMapMovementStore()
  const idOf = (p: string) => allTokens(b.raw() as any).find((x) => tokenFlags(x.token).personId === p)!.token._id
  const where = (p: string) => { const t = allTokens(b.raw() as any).find((x) => tokenFlags(x.token).personId === p)!.token; return `${t.x},${t.y}` }
  for (const [i, p] of IDS.entries()) await tokens.placePerson(p, { x: 150 + i * 100, y: 250 })
  movement.follow = true
  const go = (p: string, x: number, y: number) => movement.moveTokens([{ id: idOf(p), points: [{ x, y }] }], { tactical: true, snap: true })
  return { b, tokens, movement, idOf, where, go }
}

describe('选领队', () => {
  it('没选过是名单第一个；选的人不在场由他后面那个代，回来就还他', () => {
    const team: Team = { who: 'party', name: '队伍', ids: ['a', 'b', 'c'] }, map = { leaders: { party: 'b' } }
    const among = (m: unknown, present: string[]) => leaderAmong(m, team, (id) => present.includes(id))
    expect([among({}, ['a', 'b', 'c']), among(map, ['a', 'b', 'c']), among(map, ['a', 'c']), among(map, ['a']), among(map, [])]).toEqual(['a', 'b', 'c', 'a', undefined])
  })
  it('换了领队跟随不断、不弹提示；一步撤销', async () => {
    const t = await table(), shown = t.b.toast.toasts.length
    await t.tokens.chooseLeader('party', 'p3')
    expect([t.movement.follow, t.b.toast.toasts.length, (t.b.raw() as any).leaders]).toEqual([true, shown, { party: 'p3' }])
    await t.b.map.undoDraw()
    expect((t.b.raw() as any).leaders ?? {}).toEqual({})
    await t.b.map.redoDraw()
    expect((t.b.raw() as any).leaders).toEqual({ party: 'p3' })
  })
  it('跟着选的领队走，其余按名单次序排在后面；拖原来的第一个人 = 单拖队员', async () => {
    const t = await table()
    await t.tokens.chooseLeader('party', 'p3')
    await t.go('p3', 1050, 250)
    expect([t.where('p3'), t.where('p1'), t.where('p2')]).toEqual(['1000,200', '900,200', '800,200'])
    await t.go('p1', 550, 750)
    expect(t.movement.follow).toBe(false)
  })
  it('选的领队换图：跟随结束；代带的人在场时他回来不结束', async () => {
    const t = await table()
    await t.tokens.chooseLeader('party', 'p2')
    t.b.map.open(B)
    await t.movement.sendHere([{ scene: A, id: t.idOf('p2') }], { x: 450, y: 450 })
    expect(t.movement.follow).toBe(false)
    t.b.map.open(A)
    t.movement.follow = true
    await t.go('p3', 1050, 250)
    expect([t.movement.follow, t.where('p1')]).toEqual([true, '900,200'])
    await t.movement.sendHere([{ scene: B, id: t.idOf('p2') }], { x: 450, y: 650 })
    expect(t.movement.follow).toBe(true)
  })
})
