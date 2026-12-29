/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 队伍（P8-6A 设计稿 §2.2）：7 条不变量和「地图被整张处理时」那张表，用真实写入函数。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { MAP_FLAG } from '../../src/core/map/data'
import { swapIn } from '../../src/core/map/content/again'
import { sliceForExport } from '../../src/core/map/library/export'
import { readSourceMaps } from '../../src/core/map/library/campaign-copy'
import { allTokens, tokenFlags } from '../../src/core/map/token-data'
import { markerOf, teamState } from '../../src/core/map/party-effective'
import { partyIdsOf, portableMap } from '../../src/core/map/token-carry'
import { useAppStore } from '../../src/stores/app'
import { useMapTokensStore } from '../../src/stores/map-tokens'
import { useRosterStore } from '../../src/stores/roster'
import { bench } from '../helpers/map-bench'

const A = 'sceneAAAAAAAAAAA', B = 'sceneBBBBBBBBBBB', L1 = 'defaultLevel0000', L2 = 'secondLevel00000'
const scene = (id: string, levels = [L1], extra: Record<string, unknown> = {}) => ({ _id: id, name: id, width: 2000, height: 1000, padding: 0, shiftX: 0, shiftY: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: levels.map((l) => ({ _id: l, name: l, background: { src: 'https://img.example/a.png' } })), flags: { [MAP_FLAG]: {} }, ...extra })
const IDS = ['p1', 'p2', 'p3', 'p4']
const PARTY = 'party'

async function table(levels = [L1, L2], floors: Record<string, number> = {}) {
  const b = await bench({})
  ;(useAppStore().svc().backend as any).kernelSave = { libraryOf: async () => ({ rule: 'none' }) }
  ;(useAppStore().svc().backend as any).people = { glossary: async () => ({ statuses: [] }), sheet: async () => ({ status: 'complete', result: { flags: {}, effects: [], shellRows: { effects: [] }, system: {} } }), edit: async () => ({ outcome: { status: 'complete' } }) }
  const low = scene(A, levels)
  for (const l of low.levels as any[]) if (floors[l._id] !== undefined) l.elevation = { bottom: floors[l._id], top: floors[l._id]! + 10 }
  b.load({ scenes: [low, scene(B)], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  const actors = [...IDS.map((id) => ({ id, name: `名-${id}`, adjustments: {}, doc: { type: 'character' } })), { id: 'n1', name: '守卫', adjustments: { category: 'npc' } }]
  ;(b.data().kernel as any).actors = actors
  const roster = useRosterStore()
  vi.spyOn(roster, 'refresh').mockResolvedValue(undefined as never)
  roster.rows = actors.map((a) => ({ id: a.id, name: a.name, img: null, category: a.id.startsWith('p') ? 'party' : 'npc', adjustments: a.adjustments, classes: [], hp: { value: 5, max: 9 } })) as never
  b.map.open(A)
  b.map.openLevel(L1)
  const tokens = useMapTokensStore()
  const raw = () => b.raw() as any
  const on = (s: string) => (raw().scenes.find((x: any) => x._id === s).tokens ?? []) as any[]
  const who = () => allTokens(raw()).flatMap((x) => tokenFlags(x.token).personId ?? []).sort()
  const team = () => tokens.teams[0]!
  const state = (level = L1, s = A) => teamState(raw(), team(), s, level)
  return { b, tokens, roster, raw, on, who, team, state }
}
/** 4 人围着 (500,500) 放好。 */
async function placed(levels?: string[]) {
  const t = await table(levels)
  expect(await t.tokens.placeTeamAt(PARTY, { x: 500, y: 500 })).toBe(true)
  return t
}
/** 把两个人挪到第二层。 */
async function twoUpstairs(t: Awaited<ReturnType<typeof table>>) {
  for (const token of t.on(A).slice(2)) await t.tokens.setOfficial(A, token._id, null, { level: L2 })
}
const spotOf = (list: any[]) => Object.fromEntries(list.map((x) => [tokenFlags(x).personId, [x.x, x.y, x.level, x.width, x.rotation]]))

describe('换图换层只带离地高度', () => {
  it('地下室地面 -10 的图来回搬：站着的还是站着，飞 15 尺的还是飞 15 尺', async () => {
    const t = await table([L1, L2], { [L1]: -10, [L2]: 15 })
    const high = () => Object.fromEntries(allTokens(t.raw()).map((x) => [tokenFlags(x.token).personId, x.token.elevation]))
    // 在地下室放下 = 站在 -10
    await t.tokens.placeTeamAt(PARTY, { x: 500, y: 500 })
    expect(high()).toEqual({ p1: -10, p2: -10, p3: -10, p4: -10 })
    await t.tokens.setOfficial(A, t.on(A).find((x) => tokenFlags(x).personId === 'p2')._id, null, { elevation: 5 })
    expect(await t.tokens.foldTeam(PARTY)).toBe(true)
    expect(high()).toEqual({ p1: 0, p2: 15, p3: 0, p4: 0 }) // 收着只记离地
    expect(await t.tokens.unfoldTeam(PARTY)).toBe(true)
    expect(high()).toEqual({ p1: -10, p2: 5, p3: -10, p4: -10 })
    t.b.map.open(B); t.b.map.openLevel(L1)
    await t.tokens.placePerson('p1', { x: 300, y: 300 })
    expect(high().p1).toBe(0)
    await t.tokens.placeTeamAt(PARTY, { x: 500, y: 500 })
    expect(high()).toEqual({ p1: 0, p2: 15, p3: 0, p4: 0 })
    t.b.map.open(A); t.b.map.openLevel(L2)
    await t.tokens.placePerson('p2', { x: 300, y: 300 })
    expect(high().p2).toBe(30)
    const blank = await t.tokens.placeBlank({ x: 700, y: 300 })
    expect(t.on(A).find((x) => x._id === blank).elevation).toBe(15)
  })
})

describe('队伍的不变量', () => {
  it('放置整队：一人一枚、不重叠；再放一次不会多出来', async () => {
    const t = await placed()
    expect(t.who()).toEqual(IDS)
    expect(new Set(t.on(A).map((x) => `${x.x},${x.y}`)).size).toBe(4)
    await t.tokens.placeTeamAt(PARTY, { x: 900, y: 500 })
    expect(t.who()).toEqual(IDS)
  })
  it('收拢只收本层；再展开时外观和朝向还在；别层的人不动', async () => {
    const t = await placed()
    await twoUpstairs(t)
    const [first] = t.on(A)
    await t.tokens.setOfficial(A, first._id, null, { rotation: 90 }) // 占格归人物身上，不在这里改
    const upstairs = spotOf(t.on(A).filter((x) => x.level === L2))
    expect(await t.tokens.foldTeam(PARTY)).toBe(true)
    expect(t.state().folded).toHaveLength(2)
    expect(spotOf(t.on(A))).toEqual(upstairs)
    expect(t.who()).toEqual(IDS)
    expect(await t.tokens.unfoldTeam(PARTY)).toBe(true)
    const back = t.on(A).find((x) => x._id === first._id)
    expect([back.rotation, back.level]).toEqual([90, L1])
    expect(spotOf(t.on(A).filter((x) => x.level === L2))).toEqual(upstairs)
  })
  it('标记在别处时不能收拢本层', async () => {
    const t = await placed()
    await twoUpstairs(t)
    t.b.map.open(A); t.b.map.openLevel(L2)
    await nextTick()
    expect(await t.tokens.foldTeam(PARTY)).toBe(false)
    expect(t.state(L2).here).toHaveLength(2)
  })
  it('拖水滴：本层本队的人收拢跟着走，别层的不动；一步撤销', async () => {
    const t = await placed()
    await twoUpstairs(t)
    const upstairs = spotOf(t.on(A).filter((x) => x.level === L2))
    t.b.map.dragParty({ x: 700, y: 500 })
    await vi.waitFor(() => expect(markerOf(t.raw(), PARTY)!.point).toEqual({ x: 700, y: 500 }), { timeout: 8000 })
    expect(markerOf(t.raw(), PARTY)!.folded).toHaveLength(2)
    expect(spotOf(t.on(A))).toEqual(upstairs)
    expect(t.who()).toEqual(IDS)
    await t.b.map.undoDraw()
    expect(t.on(A)).toHaveLength(4)
    expect(t.who()).toEqual(IDS)
  })
  it('带到这里：整组收拢到当前图，原图不留重影；一步撤销', async () => {
    const t = await placed()
    const before = spotOf(t.on(A))
    t.b.map.open(B); await nextTick()
    expect(await t.tokens.bringTeam(PARTY, { x: 300, y: 300 })).toBe(true)
    expect([t.on(A), t.on(B)]).toEqual([[], []])
    expect(markerOf(t.raw(), PARTY)!.folded).toHaveLength(4)
    expect(t.who()).toEqual(IDS)
    await t.b.map.undoDraw()
    expect(spotOf(t.on(A))).toEqual(before)
    expect(markerOf(t.raw(), PARTY)!.folded).toBeUndefined()
    await t.b.map.redoDraw()
    expect(t.on(A)).toEqual([])
    expect(t.who()).toEqual(IDS)
  })
  it('放置、收拢、展开各是一步撤销', async () => {
    const t = await placed()
    await t.tokens.foldTeam(PARTY)
    await t.tokens.unfoldTeam(PARTY)
    await t.b.map.undoDraw()
    expect([t.on(A).length, markerOf(t.raw(), PARTY)!.folded!.length]).toEqual([0, 4])
    await t.b.map.undoDraw()
    expect(t.on(A)).toHaveLength(4)
    await t.b.map.undoDraw()
    expect([t.on(A).length, markerOf(t.raw(), PARTY)]).toEqual([0, null])
  })
  it('分队只改名单；收拢着的另立小队标记；全部汇合收到主队处；都能撤销', async () => {
    const t = await placed()
    const where = spotOf(t.on(A))
    expect(await t.tokens.splitParty(['p3', 'p4'], '小队一')).toBe(true)
    expect(spotOf(t.on(A))).toEqual(where)
    expect(t.tokens.teams.map((x) => [x.name, x.ids])).toEqual([['主队', ['p1', 'p2']], ['小队一', ['p3', 'p4']]])
    await t.b.map.undoDraw()
    expect(t.tokens.teams).toHaveLength(1)
    await t.tokens.foldTeam(PARTY)
    await t.tokens.splitParty(['p3', 'p4'], '小队一')
    const group = t.tokens.teams[1]!
    expect(markerOf(t.raw(), group.who)!.folded).toHaveLength(2)
    expect(markerOf(t.raw(), PARTY)!.folded).toHaveLength(2)
    expect(await t.tokens.gatherTeams()).toBe(true)
    expect(t.tokens.teams).toHaveLength(1)
    expect([markerOf(t.raw(), PARTY)!.folded!.length, markerOf(t.raw(), group.who), t.who().length]).toEqual([4, null, 4])
    await t.b.map.undoDraw()
    expect(markerOf(t.raw(), group.who)!.folded).toHaveLength(2)
  })
  it('主队至少留一人；并回主队只改名单，收拢的人并进主队标记', async () => {
    const t = await placed()
    expect(await t.tokens.splitParty(IDS, '全走')).toBe(false)
    await t.tokens.foldTeam(PARTY)
    await t.tokens.splitParty(['p4'], '斥候')
    const id = t.tokens.teams[1]!.who.slice(6)
    await t.tokens.renameGroup(id, '前哨')
    expect(t.tokens.teams[1]!.name).toBe('前哨')
    await t.tokens.mergeGroup(id)
    expect([t.tokens.teams.length, markerOf(t.raw(), PARTY)!.folded!.length]).toEqual([1, 4])
  })
  it('收着的人拖到图上 = 放下，还是那一枚', async () => {
    const t = await placed()
    await t.tokens.foldTeam(PARTY)
    const id = markerOf(t.raw(), PARTY)!.folded![0]!._id
    expect(await t.tokens.placePerson('p1', { x: 1500, y: 500 })).toBeTruthy()
    expect(t.who()).toEqual(IDS)
    expect(t.on(A).map((x) => x._id)).toEqual([id])
  })
  it('切换坐标 / 棋子不写战役数据', async () => {
    const t = await placed()
    const before = JSON.stringify(t.raw())
    t.b.map.local!.partyMode[A] = 'mark'
    t.b.map.local!.partyFolded = true
    await nextTick()
    expect(JSON.stringify(t.raw())).toBe(before)
  })
  it('改了分类、不再是队员：图上的照旧，收着的放到标记旁边', async () => {
    const t = await placed()
    await t.tokens.foldTeam(PARTY)
    t.roster.rows = t.roster.rows.map((r) => (r.id === 'p2' ? { ...r, category: 'npc' } : r)) as never
    await vi.waitFor(() => expect(t.on(A).map((x) => tokenFlags(x).personId)).toEqual(['p2']), { timeout: 8000 })
    expect(markerOf(t.raw(), PARTY)!.folded).toHaveLength(3)
  })
})

describe('地图被整张处理时', () => {
  const tk = (id: string, personId?: string, level = L1) => ({ _id: id, name: '棋', x: 100, y: 100, width: 1, height: 1, level, ...(personId ? { flags: { 'trpg-assistant': { personId } } } : {}) })
  const kernel = { actors: [{ id: 'p1', name: '战士', adjustments: {}, doc: { type: 'character' } }, { id: 'n1', name: '守卫', adjustments: { category: 'npc' } }] }
  const whole = () => ({ scenes: [scene(A, [L1], { tokens: [tk('party00000000000', 'p1'), tk('guard00000000000', 'n1'), tk('beast00000000000')] })], positions: [{ who: PARTY, scene: A, level: L1, point: { x: 1, y: 1 }, folded: [tk('folded0000000000', 'p1')] }], groups: [] })
  const brief = (list: any[]) => list.map((x) => [x._id.slice(0, 5), tokenFlags(x).personId ?? null])
  it('覆盖导入：队员留在原位，层没了落第一层；其他换成新图的', () => {
    const before = whole()
    ;(before.scenes[0] as any).tokens[0] = tk('party00000000000', 'p1', 'goneLevel0000000')
    const after = { ...before, scenes: [...before.scenes, scene('freshAAAAAAAAAAA', [L1], { tokens: [tk('new0000000000000')] }) as (typeof before.scenes)[number]] }
    const out = swapIn(before, after, [['freshAAAAAAAAAAA', A]], [], partyIdsOf(kernel)) as any
    expect(brief(out.scenes[0].tokens)).toEqual([['new00', null], ['party', 'p1']])
    expect(out.scenes[0].tokens[1].level).toBe(L1)
    expect(out.positions[0].folded).toHaveLength(1)
  })
  it('复制到别的战役 / 存地图库：不带队员，别人的去掉人物编号', () => {
    const out = portableMap(whole(), kernel, () => false) as any
    expect(brief(out.scenes[0].tokens)).toEqual([['guard', null], ['beast', null]])
    expect(out.scenes[0].tokens[0].name).toBe('守卫')
    expect(out.positions[0].folded).toEqual([])
    const read = readSourceMaps({ id: 's', name: 's', ruleId: 'dnd5e-2014', updatedAt: 0, snapshot: { map: whole(), kernel } } as never, '旧战役')
    expect(read.state === 'ok' && brief(read.source.items[0]!.docs.scene.tokens as any[])).toEqual([['guard', null], ['beast', null]])
  })
  it('导出：队员跟着运行记录开关走', () => {
    const out = (state: boolean) => (sliceForExport(whole() as never, [{ id: A, base: false, notes: true, state }], () => undefined, undefined, kernel).block as any)
    const tokensIn = (block: any): string[] => JSON.stringify(block).match(/(party|guard|beast|folded)0{9,}/g)?.map((x) => x.replace(/0+$/, '')).sort() ?? []
    expect(tokensIn(out(false))).toEqual(['beast', 'guard'])
    expect(tokensIn(out(true))).toEqual(['beast', 'folded', 'guard', 'party'])
    expect(JSON.stringify(out(true))).not.toContain('personId')
  })
  it('删楼层：这一层的棋子和收着的队员一起移走，人物还在', async () => {
    const t = await placed()
    await twoUpstairs(t)
    await t.tokens.foldTeam(PARTY)
    await t.b.map.removeLevel(A, L1)
    expect([t.on(A).map((x) => x.level), markerOf(t.raw(), PARTY)]).toEqual([[L2, L2], null])
    expect((t.b.data().kernel as any).actors).toHaveLength(5)
  })
})

describe('删掉图、楼层以后撤销', () => {
  const noGhost = (t: Awaited<ReturnType<typeof table>>) => {
    const scenes = new Map<string, any>(t.raw().scenes.map((s: any) => [s._id, s]))
    for (const p of t.raw().positions) {
      expect(scenes.has(p.scene)).toBe(true)
      if (p.level) expect(scenes.get(p.scene).levels.map((l: any) => l._id)).toContain(p.level)
    }
  }
  it('删图：标记不回到没了的图上，收着的人算未放', async () => {
    const t = await table()
    t.b.map.open(B); await nextTick()
    await t.tokens.placeTeamAt(PARTY, { x: 500, y: 500 })
    await t.tokens.foldTeam(PARTY)
    t.b.map.placeParty({ x: 700, y: 500 })
    await vi.waitFor(() => expect(markerOf(t.raw(), PARTY)!.point).toEqual({ x: 700, y: 500 }), { timeout: 8000 })
    t.b.map.open(A)
    await t.b.map.remove(B)
    expect(markerOf(t.raw(), PARTY)).toBeNull()
    for (let i = 0; i < 3; i++) { await t.b.map.undoDraw(); noGhost(t) }
    for (let i = 0; i < 3; i++) { await t.b.map.redoDraw(); noGhost(t) }
  })
  it('删楼层：标记和棋子都不回到没了的那一层', async () => {
    const t = await placed()
    await twoUpstairs(t)
    await t.tokens.foldTeam(PARTY)
    await t.b.map.removeLevel(A, L1)
    for (let i = 0; i < 4; i++) {
      await t.b.map.undoDraw(); noGhost(t)
      expect(t.on(A).filter((x) => x.level === L1)).toEqual([])
    }
    expect(new Set(t.who()).size).toBe(t.who().length)
  })
  it('带过来以后原图删了：撤销不丢人、不留半份', async () => {
    const t = await placed()
    t.b.map.open(B); await nextTick()
    await t.tokens.bringTeam(PARTY, { x: 300, y: 300 })
    await t.b.map.remove(A)
    await t.b.map.undoDraw()
    noGhost(t)
    expect([markerOf(t.raw(), PARTY)!.scene, t.who()]).toEqual([B, IDS])
  })
})

/** §8.5：坐标和棋子两种画法。 */
describe('坐标和棋子', () => {
  // 撤销把删掉的棋子放回时可能排在后面：按编号排了再比
  const byId = (list: any[]) => [...(list ?? [])].sort((a, b) => String(a._id ?? a.who ?? a.id).localeCompare(String(b._id ?? b.who ?? b.id)))
  const stored = (t: Awaited<ReturnType<typeof table>>) => JSON.stringify([t.raw().scenes.map((x: any) => ({ ...x, tokens: byId(x.tokens) })), byId(t.raw().positions), byId(t.raw().groups)])
  const mode = (t: Awaited<ReturnType<typeof table>>, v: 'mark' | 'token', s = A) => { t.b.map.local!.partyMode[s] = v }
  const hidden = (t: Awaited<ReturnType<typeof table>>) => t.on(A).filter((x) => !t.b.map.sceneObjects.paint.some((i) => i.key === `tokens:${x._id}`)).map((x) => tokenFlags(x).personId).sort()
  const split = async (t: Awaited<ReturnType<typeof table>>) => { expect(await t.tokens.splitParty(['p3', 'p4'], '后卫')).toBe(true); return t.tokens.teams[1]!.who }

  it('切换画法不写数据', async () => {
    const t = await placed()
    const before = stored(t)
    mode(t, 'mark'); await nextTick(); mode(t, 'token'); await nextTick()
    expect(stored(t)).toBe(before)
  })
  it('坐标画法只藏当前这一队', async () => {
    const t = await placed()
    await split(t)
    mode(t, 'mark'); await nextTick()
    expect(hidden(t)).toEqual(['p1', 'p2'])
  })
  it('没有标记也有水滴：画在本层队员中心，不写数据', async () => {
    const t = await placed()
    mode(t, 'mark'); await nextTick()
    const before = stored(t)
    const pin = t.b.map.partyPin!
    expect(pin.x).toBeGreaterThan(300)
    expect(pin.x).toBeLessThan(700)
    expect(stored(t)).toBe(before)
    mode(t, 'token'); await nextTick()
    expect(t.b.map.partyPin).toBeNull()
  })
  it('收拢后切到棋子画法仍是收拢，展开回来', async () => {
    const t = await placed()
    mode(t, 'mark'); await nextTick()
    t.b.map.dragParty({ x: 900, y: 500 })
    await vi.waitFor(() => expect(t.on(A)).toHaveLength(0), { timeout: 8000 })
    mode(t, 'token'); await nextTick()
    expect(t.state().folded).toHaveLength(4)
    expect(markerOf(t.raw(), PARTY)!.point).toEqual({ x: 900, y: 500 })
    expect(await t.tokens.unfoldTeam(PARTY)).toBe(true)
    expect(t.on(A)).toHaveLength(4)
  })
  it('拖队伍棋子：只挪标记', async () => {
    const t = await placed()
    await t.tokens.foldTeam(PARTY)
    t.b.map.dragTeamToken(PARTY, { x: 1200, y: 300 })
    await vi.waitFor(() => expect(markerOf(t.raw(), PARTY)!.point).toEqual({ x: 1200, y: 300 }), { timeout: 8000 })
    expect(markerOf(t.raw(), PARTY)!.folded).toHaveLength(4)
    expect(t.on(A)).toHaveLength(0)
  })
  it('整队放到别的图：图上的、收着的、没放过的一起过去，旧图不留；一步撤销', async () => {
    const t = await placed()
    await t.tokens.setOfficial(A, t.on(A)[0]._id, null, { level: L2 })
    await t.tokens.remove(A, t.on(A)[1]._id)
    const before = stored(t)
    t.b.map.open(B); await nextTick()
    expect(await t.tokens.placeTeamAt(PARTY, { x: 600, y: 400 })).toBe(true)
    expect([t.on(A).length, t.on(B).length]).toEqual([0, 4])
    expect(t.who()).toEqual(IDS)
    expect(new Set(t.on(B).map((x) => `${x.x},${x.y}`)).size).toBe(4)
    await t.b.map.undoDraw()
    expect(JSON.parse(stored(t))).toEqual(JSON.parse(before))
  })
  it('坐标画法 [放置] 到别的图：收拢着过去', async () => {
    const t = await placed()
    t.b.map.open(B); await nextTick()
    mode(t, 'mark', B); await nextTick()
    t.b.map.placeParty({ x: 600, y: 400 })
    await vi.waitFor(() => expect(markerOf(t.raw(), PARTY)!.scene).toBe(B), { timeout: 8000 })
    expect(markerOf(t.raw(), PARTY)!.folded).toHaveLength(4)
    expect([t.on(A).length, t.on(B).length]).toEqual([0, 0])
  })
  it('撤下本队：图上的和收着的都撤掉，别的小队不动；一步撤销', async () => {
    const t = await placed()
    await split(t)
    await t.tokens.foldTeam(PARTY)
    const before = stored(t)
    t.b.map.choose(PARTY)
    t.b.map.clearParty()
    await vi.waitFor(() => expect(markerOf(t.raw(), PARTY)).toBeNull(), { timeout: 8000 })
    expect(t.who()).toEqual(['p3', 'p4'])
    await t.b.map.undoDraw()
    expect(stored(t)).toBe(before)
  })
})
