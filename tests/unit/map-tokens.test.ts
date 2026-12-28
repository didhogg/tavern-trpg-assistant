/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// P8-6A 开发指令 §3.4：棋子动作走真的地图 store 写入和撤销（不 mock 写入）；只有内核人物那一头换成台子。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useAppStore } from '../../src/stores/app'
import { tokenFlags } from '../../src/core/map/token-data'
import { sceneView } from '../../src/core/map/scene-view'
import { tokenLook } from '../../src/core/map/token-look'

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
  ;(b.data().kernel as any).actors = ['p1', 'p9'].map((id) => ({ id, name: `名-${id}`, adjustments: {} }))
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
  it('收在队伍标记里的人物也算有棋子：拖到图上是把那一枚放下，不另建', async () => {
    const t = await table({ positions: [{ who: 'party', scene: SCENE_B, point: { x: 0, y: 0 }, folded: [{ _id: 'foldedtoken00001', name: '甲', x: 0, y: 0, width: 1, height: 1, flags: { 'trpg-assistant': { personId: 'p1' } } }] }] })
    expect(await t.tokens.placePerson('p1', { x: 150, y: 150 })).toBe('foldedtoken00001')
    expect(t.on(SCENE_A).map((x) => x._id)).toEqual(['foldedtoken00001'])
    expect((t.b.raw() as any).positions[0].folded).toBeUndefined()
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

/** 内核人物那一头的台子：生命值记在这里，edit 照着改；写入顺序和真的一样是异步的。 */
function hpDesk(t: Awaited<ReturnType<typeof table>>, start: number) {
  const hp = { value: start, max: 20, effectiveMax: 20, temp: 0 }, sent: any[][] = [], fail = { next: false }
  const people = (useAppStore().svc().backend as any).people
  people.sheet = async () => ({ status: 'complete', result: { flags: {}, effects: [], shellRows: { effects: [] }, system: { attributes: { hp: { ...hp } } } } })
  people.edit = async (_k: string, _a: string, edits: any[]) => {
    await new Promise((r) => setTimeout(r, 5))
    if (fail.next) { fail.next = false; return { outcome: { status: 'failed', error: '台子故意失败' } } }
    sent.push(edits)
    for (const e of edits) if (e.path === 'system.attributes.hp.value') hp.value = e.value
    return { outcome: { status: 'complete' } }
  }
  vi.spyOn(t.b.campaign, 'backendWrite').mockImplementation(async (f: any) => f('bench'))
  return { hp, sent, fail }
}
const actorsOf = (t: Awaited<ReturnType<typeof table>>): any[] => (t.b.data().kernel as any).actors
const trash = (t: Awaited<ReturnType<typeof table>>, id: string) => t.b.campaign.updateData((d: any) => ({ ...d, kernel: { ...d.kernel, actors: d.kernel.actors.map((a: any) => (a.id === id ? { ...a, adjustments: { trashed: true } } : a)) } }))

describe('快审返工', () => {
  it('连点两下 -1 就扣 2：有卡的和没卡的都一样', async () => {
    const t = await table()
    const desk = hpDesk(t, 10)
    const person = (await t.tokens.placePerson('p1', { x: 150, y: 150 }))!
    await Promise.all([t.tokens.setHp(SCENE_A, person, { delta: -1 }), t.tokens.setHp(SCENE_A, person, { delta: -1 })])
    expect(desk.hp.value).toBe(8)
    const blank = (await t.tokens.placeBlank({ x: 350, y: 150 }))!
    await t.tokens.setHp(SCENE_A, blank, { value: 7, max: 7 })
    await Promise.all([t.tokens.setHp(SCENE_A, blank, { delta: -1 }), t.tokens.setHp(SCENE_A, blank, { delta: -1 })])
    expect(tokenFlags(t.on(SCENE_A).find((x) => x._id === blank)).runtime?.hp?.value).toBe(5)
  })
  it('人删进回收站以后撤销、重做，棋子不绑回他', async () => {
    const t = await table()
    const id = (await t.tokens.placePerson('p1', { x: 150, y: 150 }))!
    await t.tokens.moveTo(SCENE_A, id, { x: 450, y: 150 })
    trash(t, 'p1'); await t.tokens.settleGonePeople()
    await t.b.map.undoDraw(); await t.b.map.undoDraw()
    expect(tokenFlags(t.on(SCENE_A)[0]).personId).toBeUndefined()
    await t.b.map.redoDraw(); await t.b.map.redoDraw()
    expect(tokenFlags(t.on(SCENE_A)[0]).personId).toBeUndefined()
  })
  it('撤销撤回一枚旧棋子时，别处已经另有他的棋子：这枚按独立的回来', async () => {
    const t = await table()
    const first = (await t.tokens.placePerson('p1', { x: 150, y: 150 }))!
    await t.tokens.remove(SCENE_A, first)
    t.b.map.open(SCENE_B); await t.tokens.placePerson('p1', { x: 50, y: 50 })
    t.b.map.open(SCENE_A)
    // 历史里只留“撤下”那一步可撤：先撤“放到 B”，再撤“撤下”，再重做“放到 B”
    await t.b.map.undoDraw(); await t.b.map.undoDraw(); await t.b.map.redoDraw(); await t.b.map.redoDraw()
    const linked = [...t.on(SCENE_A), ...t.on(SCENE_B)].filter((x) => tokenFlags(x).personId === 'p1')
    expect(linked.length).toBeLessThanOrEqual(1)
  })
  it('带状态失败：不关联、棋子原样；“立即关联”先补带再绑，不重复建卡', async () => {
    const effects = [{ id: 'e1', name: '祝福', duration: '10 轮' }]
    const t = await table({ scenes: [scene(SCENE_A, [{ _id: 'importedtoken001', name: '哨兵', x: 100, y: 100, width: 1, height: 1, flags: { 'trpg-assistant': { runtime: { hp: { value: 7, max: 12, temp: 3 }, effects } } } }])] })
    const desk = hpDesk(t, 1)
    const add = vi.spyOn(t.roster, 'addBlank').mockResolvedValue('p9')
    desk.fail.next = true
    expect(await t.tokens.convert(SCENE_A, 'importedtoken001', '哨兵', 'npc')).toEqual({ actorId: 'p9', linked: false })
    expect(tokenFlags(t.on(SCENE_A)[0])).toEqual({ runtime: { hp: { value: 7, max: 12, temp: 3 }, effects } })
    expect(await t.tokens.finishConvert(SCENE_A, 'importedtoken001', 'p9', '哨兵')).toBe(true)
    expect(add).toHaveBeenCalledTimes(1)
    const set = Object.fromEntries(desk.sent[0]!.filter((e) => e.kind === 'set').map((e) => [e.path, e.value]))
    expect([set['system.attributes.hp.max'], set['system.attributes.hp.value'], set['system.attributes.hp.temp']]).toEqual([12, 7, 3])
    expect(desk.sent[0]!.find((e) => e.kind === 'effectCreate').data.duration).toEqual({ value: 10, units: 'rounds' })
    expect(tokenFlags(t.on(SCENE_A)[0])).toEqual({ personId: 'p9' })
  })
  it('没单独改过名的跟着人物卡现在的名字；改过的只改这一枚', async () => {
    const t = await table()
    const id = (await t.tokens.placePerson('p1', { x: 150, y: 150 }))!
    actorsOf(t)[0].name = '改了名的人'
    const token = () => t.on(SCENE_A)[0]
    expect(t.tokens.nameOf(token())).toBe('改了名的人')
    expect(sceneView(t.b.raw().scenes[0], { level: 'defaultLevel0000', limited: false, marks: new Set(), faces: { person: t.tokens.personName } }).items.find((i) => i.id === id)?.name).toBe('改了名的人')
    await t.tokens.setFlags(SCENE_A, id, null, { named: true }, { name: '蒙面人' })
    expect(t.tokens.nameOf(token())).toBe('蒙面人')
    expect(actorsOf(t)[0].name).toBe('改了名的人')
  })
})

describe('换皮：一次写入、一步撤销、恢复默认放回改之前的样子', () => {
  const imported = () => ({ scenes: [scene(SCENE_A, [{ _id: 'importedtoken001', name: '哨兵', x: 100, y: 100, width: 2, height: 2, disposition: -1, texture: { src: 'https://img.test/orig.webp', scaleX: 1.5 } }])] })
  const ID = 'importedtoken001'
  const raw = (t: Awaited<ReturnType<typeof table>>) => JSON.parse(JSON.stringify(t.on(SCENE_A)[0]))
  it('换图加框又改占格，撤销一步全回来', async () => {
    const t = await table(imported()), before = raw(t), depth = t.b.map.drawHistory.past.length
    expect(await t.tokens.applyLook(SCENE_A, ID, { face: { ring: '#4a7fb5' }, src: 'https://img.test/new.png', size: 3 })).toBe(true)
    expect([raw(t).width, raw(t).texture.src, tokenFlags(t.on(SCENE_A)[0]).appearance?.ring]).toEqual([3, 'https://img.test/new.png', '#4a7fb5'])
    expect(t.b.map.drawHistory.past.length).toBe(depth + 1)
    await t.b.map.undoDraw()
    expect(raw(t)).toEqual(before)
  })
  it('导入的换图加框后恢复：图和“没有 appearance”都回来；占格不跟着变', async () => {
    const t = await table(imported())
    await t.tokens.applyLook(SCENE_A, ID, { face: { shape: 'square' }, src: 'https://img.test/new.png' })
    await t.tokens.restoreLook(SCENE_A, ID)
    expect(raw(t).texture).toEqual({ src: 'https://img.test/orig.webp', scaleX: 1.5 })
    expect(tokenFlags(t.on(SCENE_A)[0]).appearance).toBeUndefined()
    expect([raw(t).width, raw(t).height]).toEqual([2, 2])
  })
  it('导入的只换图：不加框', async () => {
    const t = await table(imported())
    await t.tokens.applyLook(SCENE_A, ID, { src: 'https://img.test/new.png' })
    expect(tokenLook(t.on(SCENE_A)[0])).toMatchObject({ framed: false, src: 'https://img.test/new.png' })
  })
  it('资料库怪物换两次皮后恢复：回到资料库的图和圆框', async () => {
    const t = await table()
    const id = (await t.tokens.placeBlank({ x: 150, y: 150 }, 'https://img.test/lib.png'))!
    await t.tokens.applyLook(SCENE_A, id, { face: { shape: 'square' }, src: 'https://img.test/a.png' })
    await t.tokens.applyLook(SCENE_A, id, { face: { shape: 'none' }, src: 'https://img.test/b.png' })
    await t.tokens.restoreLook(SCENE_A, id)
    expect(tokenFlags(t.on(SCENE_A)[0]).appearance).toEqual({})
    expect(tokenLook(t.on(SCENE_A)[0])).toMatchObject({ src: 'https://img.test/lib.png', framed: true, shape: 'round' })
  })
  it('没改过的点恢复默认不写', async () => {
    const t = await table(imported()), depth = t.b.map.drawHistory.past.length
    expect(await t.tokens.restoreLook(SCENE_A, ID)).toBe(true)
    expect(t.b.map.drawHistory.past.length).toBe(depth)
  })
})

describe('恢复默认同时改占格', () => {
  it('还是一步撤销', async () => {
    const t = await table({ scenes: [scene(SCENE_A, [])] })
    const id = (await t.tokens.placeBlank({ x: 150, y: 150 }, 'https://img.test/lib.png'))!
    await t.tokens.applyLook(SCENE_A, id, { face: { shape: 'square' }, src: 'https://img.test/a.png' })
    const before = JSON.stringify(t.on(SCENE_A)[0]), depth = t.b.map.drawHistory.past.length
    await t.tokens.restoreLook(SCENE_A, id, 2)
    expect([t.on(SCENE_A)[0].width, tokenLook(t.on(SCENE_A)[0]).src]).toEqual([2, 'https://img.test/lib.png'])
    expect(t.b.map.drawHistory.past.length).toBe(depth + 1)
    await t.b.map.undoDraw()
    expect(JSON.stringify(t.on(SCENE_A)[0])).toBe(before)
  })
})
