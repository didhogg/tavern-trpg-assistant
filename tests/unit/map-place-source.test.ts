/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 从右栏放到图上（P8-6A §6）：能不能放只问 place-source.ts；左右两边放出来的一样。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useAppStore } from '../../src/stores/app'
import { useLibViewStore } from '../../src/stores/libview'
import { findPersonToken, tokenFlags } from '../../src/core/map/token-data'
import { useMapTokensStore } from '../../src/stores/map-tokens'
import { useRosterStore } from '../../src/stores/roster'
import { placeSource, refOfPill } from '../../src/ui/map-next/token/place-source'
import { relMenu } from '../../src/ui/map-next/related/rel-menu'

const A = 'sceneaaaaaaaaaaa'
const ITEMS: Record<string, any> = {
  monster: { name: '红标帮恶霸', hp: { average: 11 }, ac: [12], size: ['M'], speed: { walk: 30 } },
  vehicle: { name: '长船', hp: 300, ac: 15, size: ['G'], speed: { walk: 30 } },
  object: { name: '炸药桶', hp: 4, ac: 12, size: ['S'] },
  spell: { name: '火球术' }, condition: { name: '中毒' },
}
async function table() {
  const b = await bench({})
  const svc = useAppStore().svc() as any
  b.load({ scenes: [{ _id: A, name: '客栈', width: 3000, height: 2000, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'defaultLevel0000', name: '一层' }], tokens: [], walls: [], flags: {} }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [] })
  ;(b.data().kernel as any).actors = [{ id: 'p1', name: '阿岚', adjustments: {}, doc: {} }]
  svc.rules = { get: () => ({ family: 'dnd5e' }) }
  svc.backend.people = { glossary: async () => ({ statuses: [] }), sheet: async () => ({ status: 'complete', result: {} }) }
  svc.backend.kernelSave = { libraryOf: async () => ({ rule: 'dnd5e2014' }) }
  svc.backend.library.service = { generation: 1 }
  svc.backend.library.scoped = { detail: async (_l: unknown, ref: { prop: string }) => ({ item: ITEMS[ref.prop] }) }
  svc.backend.library.images = { token: async () => null, urls: () => [] }
  ;(b.campaign.workspace as any).ruleId = 'dnd5e2014'
  useLibViewStore().campaignLib = { rule: 'dnd5e2014' } as never
  b.map.open(A)
  const tokens = useMapTokensStore(), roster = useRosterStore()
  vi.spyOn(roster, 'refresh').mockResolvedValue(undefined as never)
  roster.rows = [{ id: 'p1', name: '阿岚', category: 'npc', adjustments: {}, classes: [] }] as never
  const on = () => (b.raw() as any).scenes[0].tokens as any[]
  const ref = (prop: string) => ({ kind: 'entry' as const, set: 'cn-official', prop, hash: `${prop}-x` })
  /** 右栏那样问：名字从资料库读，读到了才能放。 */
  const fromPane = async (prop: string) => { placeSource(ref(prop), { keep: true }); await vi.waitFor(() => { if (useLibViewStore() && !placeSource(ref(prop), { keep: true })) throw new Error('还没读出来') }) ; return placeSource(ref(prop), { keep: true })! }
  return { b, tokens, on, ref, fromPane }
}

describe('能不能放', () => {
  it('登记的类别和人物能放；法术、状态、只读不能', async () => {
    const t = await table()
    for (const prop of t.tokens.specs!.entries.map((e) => e.prop)) expect(await t.fromPane(prop)).toBeTruthy()
    for (const prop of ['spell', 'condition']) expect(placeSource(t.ref(prop), { name: 'x' })).toBeNull()
    expect(placeSource({ kind: 'actor', actor: 'p1' })).toBeTruthy()
    expect(placeSource({ kind: 'actor', actor: 'nobody' })).toBeNull()
    t.b.campaign.readOnly = true
    expect(placeSource({ kind: 'actor', actor: 'p1' })).toBeNull()
  })
  it('逐类：右栏放出来的大小、血量、态度和左栏一样，且不改选中', async () => {
    const t = await table()
    for (const e of t.tokens.specs!.entries) {
      await placeSource(t.ref(e.prop), { name: ITEMS[e.prop].name, size: 1 })!.run({ x: 500, y: 500 }, true)
      const left = t.on().at(-1)
      t.b.map.select('scene', A)
      const before = JSON.stringify(t.b.map.selected)
      await (await t.fromPane(e.prop)).run({ x: 1500, y: 1000 }, true)
      const right = t.on().at(-1)
      const same = (x: any) => ({ w: x.width, h: x.height, d: x.disposition, r: tokenFlags(x).runtime })
      expect(same(right)).toEqual(same(left))
      expect(JSON.stringify(t.b.map.selected)).toBe(before)
    }
  })
  it('同一只怪放三次：编号和血量各算各的', async () => {
    const t = await table()
    for (let i = 0; i < 3; i++) await (await t.fromPane('monster')).run({ x: 300 + i * 200, y: 300 }, true)
    expect(t.on().map((x) => x.name)).toEqual(['红标帮恶霸 1', '红标帮恶霸 2', '红标帮恶霸 3'])
    await t.tokens.setHp(A, t.on()[0]._id, { delta: -2 })
    expect(t.on().map((x) => tokenFlags(x).runtime?.hp?.value)).toEqual([9, 11, 11])
  })
  it('人物放两次还是一枚', async () => {
    const t = await table()
    await placeSource({ kind: 'actor', actor: 'p1' }, { keep: true })!.run({ x: 300, y: 300 }, true)
    await placeSource({ kind: 'actor', actor: 'p1' }, { keep: true })!.run({ x: 900, y: 300 }, true)
    expect(t.on()).toHaveLength(1)
    expect(findPersonToken(t.b.raw(), 'p1')!.token.x).toBeGreaterThan(700)
  })
  it('菜单：能放的行第一项是「放到图上」，笔记行和不能放的没有', () => {
    const item = { key: 'x', mentions: [], added: { to: {}, secret: false } } as never
    expect(relMenu(item, '', true)[0]).toMatchObject({ key: 'place', label: '放到图上' })
    expect(relMenu(item, '').some((m) => m.key === 'place')).toBe(false)
  })
})

describe('正文里的名字', () => {
  it('本插件链接直接认；书里的作者标签认出条目后能放', async () => {
    const t = await table()
    ;(useAppStore().svc() as any).backend.library.links = { resolveTag: async (_c: string, tag: string) => ({ located: { kind: 'entry', set: 'cn-official', prop: tag === 'creature' ? 'monster' : 'spell', hash: 'h' } }) }
    useLibViewStore().campaignLib = { rule: 'dnd5e2014', codeSet: 'cn' } as never
    for (const [raw, ok] of [['{@creature 红标帮恶霸|LMoP}', true], ['{@spell 火球术}', false]] as const) {
      expect(refOfPill(raw)).toBeNull()
      await vi.waitFor(() => { if (!refOfPill(raw)) throw new Error('还没认出来') })
      await vi.waitFor(() => { placeSource(refOfPill(raw)); if (ok && !placeSource(refOfPill(raw))) throw new Error('还没读出来') })
      expect(!!placeSource(refOfPill(raw))).toBe(ok)
    }
    expect(t.tokens.specs).toBeTruthy()
  })
})
