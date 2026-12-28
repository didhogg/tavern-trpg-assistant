/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 人物没了只有一个收口（P8-6A 返工 §5.1）：走真的 campaign.backendWrite / 读档、真的人物与名单动作、真的地图写入。
//   只有内核那一头换成台子：照着后端的做法改名单、交回提交后的 workspace。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useAppStore } from '../../src/stores/app'
import { allTokens, tokenFlags } from '../../src/core/map/token-data'
import { useMapTokensStore } from '../../src/stores/map-tokens'
import { usePersonStore } from '../../src/stores/person'
import { useRosterStore } from '../../src/stores/roster'

vi.mock('../../src/ui/kit/confirm', () => ({ askConfirm: async () => true }))

const A = 'sceneaaaaaaaaaaa', L = 'defaultLevel0000'
const scene = { _id: A, name: A, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: L, name: '一层' }], tokens: [], walls: [], flags: {} }
const person = (id: string) => ({ id, name: `名-${id}`, adjustments: {}, doc: { system: { attributes: { hp: { value: 4 } } }, effects: [{ name: '自制记号', flags: { 'tavern-trpg': { manual: true } } }] } })

async function table() {
  const b = await bench({})
  const svc = useAppStore().svc() as any
  b.load({ scenes: [scene], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  ;(b.data().kernel as any).actors = [person('p1'), person('p2'), person('p3')]
  // 磁盘那一份：名单动作不交回 workspace 时，backendWrite 从这里读回
  let disk: any = null
  svc.campaign = new Proxy({}, { get: (_x, k) => (k === 'then' ? undefined : k === 'getWorkspace' ? async () => disk : k === 'putWorkspace' ? async (ws: any) => { disk = ws } : async () => null) })
  const change = (fn: (actors: any[]) => any[]) => async () => {
    disk = structuredClone(b.campaign.workspace)
    disk.data.kernel.actors = fn(disk.data.kernel.actors)
    return { workspace: disk }
  }
  const drop = (id: string) => change((a) => a.filter((x) => x.id !== id))
  const trash = (ids: string[], on = true) => change((a) => a.map((x) => (ids.includes(x.id) ? { ...x, adjustments: on ? { trashed: true } : {} } : x)))
  let onUndo = drop('p1')
  svc.backend.kernelSave = { libraryOf: async () => ({ rule: 'none' }) }
  svc.backend.people = {
    glossary: async () => ({ statuses: [] }),
    sheet: async () => ({ status: 'complete', result: { flags: {}, effects: [], shellRows: { effects: [] }, system: {} } }),
    edit: async () => ({ outcome: { status: 'complete' } }),
    undo: async () => onUndo(),
    undoTo: async () => drop('p1')(),
    adjust: async (_k: string, ids: string[], patch: any) => (patch.trashed !== undefined ? trash(ids, !!patch.trashed)() : undefined),
    purge: async (_k: string, ids: string[]) => change((a) => a.filter((x) => !ids.includes(x.id)))(),
  }
  b.map.open(A)
  const tokens = useMapTokensStore(), roster = useRosterStore(), people = usePersonStore()
  vi.spyOn(roster, 'refresh').mockResolvedValue(undefined as never)
  roster.rows = ['p1', 'p2', 'p3'].map((id) => ({ id, name: `名-${id}`, img: `https://img.test/${id}.png`, category: 'npc', adjustments: {}, classes: [], hp: { value: 9, max: 12 }, ac: 13, speed: 30 })) as never
  await tokens.placePerson('p1', { x: 150, y: 150 })
  await tokens.placePerson('p2', { x: 450, y: 150 })
  const raw = () => b.raw() as any
  const on = () => raw().scenes[0].tokens as any[]
  const depth = () => b.map.drawHistory.past.length
  const independent = (n = 1) => {
    const lost = on().filter((t) => !tokenFlags(t).personId)
    expect(lost).toHaveLength(n)
    for (const t of lost) {
      expect(tokenFlags(t).runtime).toMatchObject({ hp: { value: 4, max: 12 }, ac: 13 })
      expect(tokenFlags(t).runtime!.effects![0]!.name).toBe('自制记号')
      expect(t.texture.src).toMatch(/img\.test/)
    }
  }
  return { b, tokens, roster, people, raw, on, depth, independent, drop, setUndo: (f: any) => { onUndo = f }, setDisk: (ws: any) => { disk = ws } }
}

/** 照着内核的做法：带着改动一次建好一个人（名单多一个）；撤销一次就没了。 */
function converting(t: Awaited<ReturnType<typeof table>>) {
  const svc = useAppStore().svc() as any
  let next = 7
  const born = (edits: any[]) => {
    const doc: any = { system: { attributes: { hp: {} } }, effects: [], flags: {} }
    let name = ''
    for (const e of edits) {
      if (e.kind === 'effectCreate') doc.effects.push(e.data)
      else if (e.path === 'name') name = e.value
      else if (e.path.startsWith('system.attributes.hp.')) doc.system.attributes.hp[e.path.split('.').pop()] = e.value
    }
    return { id: `kernel${next++}`, name, adjustments: {}, doc }
  }
  const add = async (edits: any[]) => {
    const actor = born(edits), ws = structuredClone(t.b.campaign.workspace) as any
    ws.data.kernel.actors.push(actor)
    t.setDisk(ws)
    t.setUndo(async () => t.drop(actor.id)())
    return { kernel: ws.data.kernel, made: { actors: [{ id: actor.id }] }, built: { id: actor.id }, workspace: ws }
  }
  svc.backend.people.build = async (_k: string, _p: any, _a: any, edits: any[]) => add(edits)
  svc.backend.people.fromTemplate = async (_k: string, _r: any, _n: number, _a: any, edits: any[]) => add(edits)
}
const sick = { hp: { value: 3, max: 7 }, effects: [{ id: 'e1', name: '奥术枯萎病', kind: 'disease' as const }] }

describe('转成人物是一步', () => {
  it.each([
    ['空白临时棋子', undefined],
    ['资料库怪物', { set: 'cn', prop: 'monster', hash: 'goblin' }],
  ])('%s 3/7 带病：转成人物，撤销一次，棋子独立、还是 3/7、病还在', async (_n, entryRef) => {
    const t = await table()
    converting(t)
    ;(t.b.campaign.workspace as any).ruleId = 'dnd5e2014'
    const id = (await t.tokens.placeBlank({ x: 750, y: 550 }))!
    await t.tokens.setFlags(A, id, '备好', { runtime: sick, ...(entryRef ? { entryRef } : {}) })
    const done = await t.tokens.convert(A, id, '地精', 'enemy')
    expect(done.linked).toBe(true)
    await t.people.undo()
    const token = t.on().find((x) => x._id === id)
    expect(tokenFlags(token).personId).toBeUndefined()
    expect(tokenFlags(token).runtime?.hp).toMatchObject({ value: 3, max: 7 })
    expect(tokenFlags(token).runtime?.effects?.map((e) => [e.name, e.kind])).toEqual([['奥术枯萎病', 'disease']])
  })
})

describe('两个战役里人物编号一样', () => {
  it('甲里没了的人不把状态和脸带给乙里同号的棋子', async () => {
    const t = await table()
    await t.people.undo() // 甲：p1 没了，记下了他当时的样子
    t.independent()
    // 换到乙：同样的编号 p1，早就不在名单里
    const ws = structuredClone(t.b.campaign.workspace) as any
    ws.data.map.scenes[0].tokens = [{ _id: 'tokenofotherone', name: '乙的人', x: 0, y: 0, width: 1, height: 1, flags: { 'trpg-assistant': { personId: 'p1', appearance: {} } } }]
    t.roster.rows = [] as never
    ;(useAppStore().svc() as any).campaign = new Proxy({}, { get: (_x, k) => (k === 'then' ? undefined : k === 'loadSave' ? async () => ws : async () => null) })
    await t.b.campaign.load('乙')
    await new Promise((r) => setTimeout(r, 0))
    const token = t.on()[0]
    expect(tokenFlags(token).personId).toBeUndefined()
    expect(tokenFlags(token).runtime).toEqual({})
    expect(token.texture?.src).toBeUndefined()
  })
})

describe('人物没了，棋子变独立', () => {
  it('人物页撤销；不占地图撤销步数', async () => {
    const t = await table(), before = t.depth()
    await t.people.undo()
    t.independent()
    expect(t.depth()).toBe(before)
  })
  it('改动记录回退', async () => { const t = await table(); await t.people.undoTo(1); t.independent() })
  it('名册撤销（撤掉刚加的人）', async () => { const t = await table(); await t.roster.undoAdded(); t.independent() })
  it('进回收站：一次两人只写一次，撤销步数不变；恢复不绑回去', async () => {
    const t = await table(), before = t.depth()
    const writes = vi.spyOn(t.b.campaign, 'updateData')
    await t.roster.trashed(['p1', 'p2'], true)
    t.independent(2)
    expect([writes.mock.calls.length, t.depth()]).toEqual([1, before])
    await t.roster.trashed(['p1'], false)
    t.independent(2)
  })
  it('彻底删除', async () => { const t = await table(); await t.roster.purge(['p1']); t.independent() })
  it('读档：没有写入前的数据，只留名单里读得到的', async () => {
    const t = await table()
    const ws = structuredClone(t.b.campaign.workspace) as any
    ws.data.kernel.actors = ws.data.kernel.actors.filter((a: any) => a.id !== 'p1')
    ;(useAppStore().svc() as any).campaign = new Proxy({}, { get: (_x, k) => (k === 'then' ? undefined : k === 'loadSave' ? async () => ws : async () => null) })
    await t.b.campaign.load('s2')
    const lost = t.on().filter((x) => !tokenFlags(x).personId)
    expect(lost).toHaveLength(1)
    expect(tokenFlags(lost[0]).runtime).toEqual({ hp: { value: 9, max: 12 }, ac: 13, speed: '30 尺' })
  })
  it('收在队伍标记里的也处理', async () => {
    const t = await table()
    t.roster.rows = t.roster.rows.map((r) => ({ ...r, category: 'party' })) as never
    await t.tokens.foldTeam('party')
    await t.roster.trashed(['p1'], true)
    expect(t.raw().positions[0].folded.map((x: any) => tokenFlags(x).personId)).toEqual(['p2'])
    t.independent()
  })
  it('之后撤销旧的地图步骤，不会又绑回去', async () => {
    const t = await table()
    const [first] = t.on()
    await t.tokens.moveTo(A, first._id, { x: 750, y: 550 })
    await t.people.undo()
    await t.b.map.undoDraw(); await t.b.map.undoDraw(); await t.b.map.undoDraw()
    await t.b.map.redoDraw(); await t.b.map.redoDraw(); await t.b.map.redoDraw()
    expect(allTokens(t.raw()).filter((x) => tokenFlags(x.token).personId === 'p1')).toEqual([])
    const back = t.on().find((x) => x._id === first._id)
    expect(tokenFlags(back).runtime).toMatchObject({ hp: { value: 4, max: 12 } })
  })
  it('只读窗口不写，画面上当独立棋子', async () => {
    const t = await table()
    t.b.campaign.readOnly = true
    ;(t.b.data().kernel as any).actors = []
    const before = JSON.stringify(t.raw())
    await t.tokens.settleGonePeople()
    expect(JSON.stringify(t.raw())).toBe(before)
    expect((t.b.map.wholeMap as any).scenes[0].tokens.some((x: any) => tokenFlags(x).personId)).toBe(false)
  })
})
