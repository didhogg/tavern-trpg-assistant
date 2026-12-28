/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// P8-6A 开发指令 §3.4：棋子动作走真的地图 store 写入和撤销（不 mock 写入）；只有内核人物那一头换成台子。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useAppStore } from '../../src/stores/app'
import { tokenFlags } from '../../src/core/map/token-data'

const scene = (id: string, tokens: unknown[] = []) => ({ _id: id, name: id, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: 'defaultLevel0000', name: '一层', sort: 0 }], tokens, walls: [], notes: [], tiles: [], drawings: [], regions: [], lights: [], sounds: [], flags: {} })
const SCENE_A = 'sceneaaaaaaaaaaa', SCENE_B = 'scenebbbbbbbbbbb'
async function table(more: Record<string, unknown> = {}) {
  const b = await bench({})
  const edits: Array<{ actor: string; edits: unknown[] }> = []
  ;(useAppStore().svc().backend as any).kernelSave = { libraryOf: async () => ({ rule: 'none' }) }
  ;(useAppStore().svc().backend as any).people = {
    glossary: async () => ({ statuses: [] }),
    sheet: async () => ({ status: 'complete', result: { flags: {}, effects: [], shellRows: { effects: [] }, system: {} } }),
    edit: async (_k: string, actor: string, list: unknown[]) => { edits.push({ actor, edits: list }); return { outcome: { status: 'complete' } } },
  }
  b.load({ scenes: [scene(SCENE_A), scene(SCENE_B)], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [], ...more })
  b.map.open(SCENE_A)
  const { useMapTokensStore } = await import('../../src/stores/map-tokens')
  const { useRosterStore } = await import('../../src/stores/roster')
  const tokens = useMapTokensStore(), roster = useRosterStore()
  vi.spyOn(roster, 'refresh').mockResolvedValue(undefined as never)
  const on = (s: string) => (b.raw().scenes.find((x: any) => x._id === s).tokens as any[])
  return { b, tokens, roster, on, edits }
}
const goblin = { set: 'x', prop: 'monster', hash: 'gob' }

describe('放、搬、撤销', () => {
  it('同一人物只有一枚：再放是搬过来，跨图也是搬；一步撤销回原图', async () => {
    const t = await table()
    const id = (await t.tokens.placePerson('p1', { x: 150, y: 150 }))!
    await t.tokens.placePerson('p1', { x: 450, y: 250 })
    expect(t.on(SCENE_A).map((x) => [x._id, x.x, x.y])).toEqual([[id, 400, 200]])
    t.b.map.open(SCENE_B)
    await t.tokens.placePerson('p1', { x: 50, y: 50 })
    expect([t.on(SCENE_A).length, t.on(SCENE_B).map((x) => x._id)]).toEqual([0, [id]])
    await t.b.map.undoDraw()
    expect([t.on(SCENE_A).map((x) => x._id), t.on(SCENE_B).length]).toEqual([[id], 0])
  })
  it('收在队伍标记里的人物也算有棋子：不另建', async () => {
    const t = await table({ positions: [{ who: 'party', scene: SCENE_B, x: 0, y: 0, folded: [{ _id: 'foldedtoken00001', name: '甲', flags: { 'trpg-assistant': { personId: 'p1' } } }] }] })
    expect(await t.tokens.placePerson('p1', { x: 150, y: 150 })).toBeNull()
    expect(t.on(SCENE_A)).toEqual([])
  })
  it('临时棋子可复制、有人物卡的不能；锁定整批搬不动它', async () => {
    const t = await table()
    const blank = (await t.tokens.placeBlank({ x: 150, y: 150 }))!, person = (await t.tokens.placePerson('p1', { x: 350, y: 150 }))!
    expect(await t.tokens.duplicate(SCENE_A, person)).toBeNull()
    expect(await t.tokens.duplicate(SCENE_A, blank)).not.toBeNull()
    expect(t.on(SCENE_A)).toHaveLength(3)
    await t.tokens.setOfficial(SCENE_A, person, null, { locked: true })
    t.tokens.setMulti([blank, person])
    await t.tokens.moveMany(100, 0)
    expect(t.on(SCENE_A).filter((x) => [blank, person].includes(x._id)).map((x) => x.x)).toEqual([200, 300])
    await t.tokens.removeMany()
    expect(t.on(SCENE_A)).toHaveLength(1)
  })
  it('同种怪各记各的血：改第 2 只不影响第 1 只；撤销回来', async () => {
    const t = await table()
    for (const x of [150, 350]) await t.tokens.placeBlank({ x, y: 150 })
    const [a, b] = t.on(SCENE_A).map((x) => x._id)
    for (const id of [a!, b!]) await t.tokens.setFlags(SCENE_A, id, null, { entryRef: goblin, runtime: { hp: { value: 7, max: 7 } } })
    await t.tokens.setHp(SCENE_A, b!, { value: 4 })
    expect(t.on(SCENE_A).map((x) => tokenFlags(x).runtime?.hp?.value)).toEqual([7, 4])
    await t.b.map.undoDraw()
    expect(t.on(SCENE_A).map((x) => tokenFlags(x).runtime?.hp?.value)).toEqual([7, 7])
  })
})

describe('和人物卡的关系', () => {
  const links = (id: string) => ({
    noteLinks: [{ holder: { kind: 'embedded', scene: SCENE_A, field: 'tokens', id }, note: 'n1' }],
    relLinks: [{ holder: { kind: 'scene', scene: SCENE_A }, type: 'entity', to: { kind: 'embedded', scene: SCENE_A, field: 'tokens', id }, say: '在这', secret: true }],
  })
  const ID = 'importedtoken001'
  const imported = () => ({ scenes: [scene(SCENE_A, [{ _id: ID, name: '哨兵', x: 100, y: 100, width: 1, height: 1, flags: {} }]), scene(SCENE_B)], ...links(ID) })
  it('关联：笔记和指向它的关联一起迁到人物，一步撤销全回来', async () => {
    const t = await table(imported())
    expect((await t.tokens.link(SCENE_A, ID, 'p1')).ok).toBe(true)
    const m = t.b.raw()
    expect(m.noteLinks).toEqual([{ holder: { kind: 'actor', actor: 'p1' }, note: 'n1' }])
    expect(m.relLinks).toEqual([{ holder: { kind: 'scene', scene: SCENE_A }, type: 'entity', to: { kind: 'actor', actor: 'p1' }, say: '在这', secret: true }])
    await t.b.map.undoDraw()
    expect([t.b.raw().noteLinks, t.b.raw().relLinks]).toEqual([links(ID).noteLinks, links(ID).relLinks])
    expect(tokenFlags(t.on(SCENE_A)[0]).personId).toBeUndefined()
  })
  it('对方已经有棋子：不关联，交回那一枚', async () => {
    const t = await table(imported())
    t.b.map.open(SCENE_B); const other = await t.tokens.placePerson('p1', { x: 50, y: 50 })
    const done = await t.tokens.link(SCENE_A, ID, 'p1')
    expect(done.ok).toBe(false)
    expect((done as any).taken.token._id).toBe(other)
    expect(t.b.raw().noteLinks).toEqual(links(ID).noteLinks)
  })
  it('人物要删了：删成以后棋子变独立；没删成（不调回调）棋子不动', async () => {
    const t = await table()
    const id = (await t.tokens.placePerson('p1', { x: 150, y: 150 }))!
    const after = await t.tokens.beforeRemovePeople(['p1'])
    expect(tokenFlags(t.on(SCENE_A)[0]).personId).toBe('p1')
    await after()
    expect(t.on(SCENE_A)[0]._id).toBe(id)
    expect(tokenFlags(t.on(SCENE_A)[0]).personId).toBeUndefined()
  })
  it('转人物两种失败：建不出来棋子不变；建出来了绑定失败交回人物编号、不重复建', async () => {
    const t = await table(imported())
    const add = vi.spyOn(t.roster, 'addBlank').mockResolvedValueOnce(null)
    expect(await t.tokens.convert(SCENE_A, ID, '哨兵', 'npc')).toEqual({ actorId: null, linked: false })
    expect(t.on(SCENE_A)[0].flags).toEqual({})
    add.mockImplementationOnce(async () => { t.b.map.open(SCENE_B); await t.tokens.placePerson('p9', { x: 50, y: 50 }); return 'p9' })
    expect(await t.tokens.convert(SCENE_A, ID, '哨兵', 'npc')).toEqual({ actorId: 'p9', linked: false })
    expect(add).toHaveBeenCalledTimes(2)
  })
})
