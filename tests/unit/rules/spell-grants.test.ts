/* eslint-disable @typescript-eslint/no-explicit-any -- 真实人物数据的测试台 */
import { describe, expect, it } from 'vitest'
import { applyOff, grantItemOf, grantOff, type OffRow } from '../../../src/rules/kernel/frame/off'

/** Foundry EmbeddedCollection 的同一套行为：delete(id) 连 _source 一起改，且不触发文档钩子 / 清收藏。 */
class FakeItems extends Map<string, any> {
  _source: any[]
  constructor(items: any[]) {
    super(items.map((x) => [String(x._id), x]))
    this._source = items
  }
  override delete(id: string): boolean {
    this._source = this._source.filter((x) => x._id !== id)
    return super.delete(id)
  }
}

function actorWith(items: any[], favorites: any[] = []) {
  const it = new FakeItems(items)
  let resets = 0
  const actor = {
    items: it,
    system: { details: { level: 3 }, favorites },
    _source: { system: { favorites } },
    reset() { resets++ },
    toObject() { return { items: it._source, system: { favorites: actor.system.favorites } } },
    deleteEmbeddedDocuments() { throw new Error('grant 取下不能走 deleteEmbeddedDocuments（会触发 _clearFavorites）') },
    createEmbeddedDocuments() { throw new Error('grant 取下不该新建控制效果') },
  }
  return { actor, resets: () => resets }
}

describe('grant 取下记录与 applyOff', () => {
  it('grantOff 写入唯一 ref + label；grantItemOf 只认这一种', () => {
    expect(grantOff('spell1', '火球术')).toEqual({ ref: 'grant:spell1', label: '火球术' })
    expect(grantItemOf(grantOff('spell1', '火球术'))).toBe('spell1')
    expect(grantItemOf({ ref: 'class|PHB|wizard_phb' })).toBeNull()
    expect(grantItemOf({ ref: 'grant:spell1', advancement: 'adv' })).toBeNull()
    expect(grantItemOf({ ref: 'grant:' })).toBeNull()
  })

  it('拿掉以后 actor.items 和 toObject() 里都没有它，system.favorites 原样保留', async () => {
    const { actor, resets } = actorWith([{ _id: 'spell1', type: 'spell', name: 'Fireball' }, { _id: 'other', type: 'spell', name: 'Shield' }], [
      { type: 'item', id: '.Item.spell1' }, { type: 'item', id: '.Item.other' },
    ])
    const done = await applyOff(actor, [grantOff('spell1', '火球术')])
    expect(done).toEqual({ applied: true, choices: {}, problems: [] })
    expect(actor.items.has('spell1')).toBe(false)
    expect(actor.toObject().items.map((x: any) => x._id)).toEqual(['other'])
    expect(actor.system.favorites).toEqual([{ type: 'item', id: '.Item.spell1' }, { type: 'item', id: '.Item.other' }])
    expect(resets()).toBe(1)
  })

  it('人物身上没有这件物品：跳过不算问题，人物照样读得出', async () => {
    const { actor } = actorWith([{ _id: 'other', type: 'spell', name: 'Shield' }])
    expect(await applyOff(actor, [grantOff('missing', '虚假生命')])).toEqual({ applied: true, choices: {}, problems: [] })
    expect(actor.toObject().items.map((x: any) => x._id)).toEqual(['other'])
  })
})

// —— §3 setOff：取下前把物品现在的完整数据并进底本，别的东西取下时也成立 ——
import { KernelPeople } from '../../../src/rules/kernel/people'
import { KernelSaveService } from '../../../src/core/saves/kernel'
import { defaultCampaignLibrary } from '../../../src/library/scopes'
import { kernelCampaignSchema } from '../../../src/schemas/kernel'
import { OWNER, setup } from '../../helpers/harness'
import { makeRegistry, withDb } from '../../helpers/fixtures'

const key = OWNER.ownerKey
const emptyState = () => ({ actor: {}, items: {}, effects: {}, itemAdded: [], itemRemoved: [], effectAdded: [], effectRemoved: [] })
const spellItem = (id: string, name: string, hash: string) => ({
  _id: id, name, type: 'spell',
  flags: { plutonium: { propDroppable: 'spell', source: 'PHB', hash } },
  system: { level: 1, prepared: 1, favorites: [] },
})

describe('§3 setOff：把取下法术现在的完整数据并进底本', () => {
  it('换掉同编号的整件、加上只在 state.itemAdded 里的、清掉 state.items 的键，再走原 restore → compact → 存', async () => {
    await withDb(async (db) => {
      const { campaign, clock } = await setup(db)
      await campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: 'grant setOff' })
      const saves = new KernelSaveService({ db, campaign, rules: makeRegistry(), now: clock, checkRefs: async () => [] })
      const favorites = [{ type: 'item', id: '.Item.old1' }, { type: 'skill', id: 'prc' }]
      const base = {
        _id: 'a1', name: '法师', system: { details: { level: 3 }, favorites },
        items: [spellItem('old1', '火球术', 'fireball'), { _id: 'keep', name: '护符', type: 'loot', system: {} }],
      }
      const otherOff: OffRow = { ref: 'race|PHB|elf', advancement: 'adv1', part: 'skills:prc' }
      const state = {
        ...emptyState(),
        items: { 'ref:spell|fireball': { name: '旧差别' }, 'ref:spell|shield': { name: '另一件差别' } },
        itemAdded: [{ _id: 'new1', name: '新增法术', type: 'spell', system: { level: 3 } }, { _id: 'keepAdd', name: '新增别件', type: 'feat', system: {} }],
      }
      await saves.bind(key, kernelCampaignSchema.parse({
        rule: 'dnd5e2014', kernelVersion: 1, library: defaultCampaignLibrary('dnd5e2014', 'cn'),
        actors: [{ id: 'a1', name: '法师', seed: '法师', refs: [], choices: {}, state, off: [otherOff], doc: base }],
      }))
      // 小窗里现在：火球术改过名 / 已准备，新增法术 new1 存在；state 里还留着旧差别
      const current = structuredClone(base)
      current.items = [
        { ...spellItem('old1', '改名的火球术', 'fireball'), system: { level: 1, prepared: 2, favorites } },
        { _id: 'keep', name: '护符', type: 'loot', system: {} },
        { ...spellItem('new1', '新法术', 'new-spell'), system: { level: 3, prepared: 1 } },
      ]
      let restoredArg: any = null
      const runtime = {
        session: async () => ({ session: { call: async (fn: string) => fn === 'preparedActors' ? [{ source: current, system: {} }] : {} } }),
        restore: async (_owner: string, _id: string, savedActor: any) => { restoredArg = structuredClone(savedActor); return { status: 'complete', id: 'a1', data: current, base: savedActor.base, view: current } },
        compact: async () => [{ id: 'a1', name: '法师', seed: '法师', refs: [], choices: {}, state: restoredArg.state, doc: restoredArg.base, off: restoredArg.off }],
      } as any
      const people = new KernelPeople({ runtime, saves })
      const nextOff: OffRow[] = [otherOff, grantOff('old1', '改名的火球术'), grantOff('new1', '新法术')]
      const done = await people.setOff(key, 'a1', nextOff)
      expect(done.ok).toBe(true)
      // restore 之前：底本已换掉 old1、加上 new1；state.items 的 old1 键拿掉且另一条差别保留；itemAdded 拿掉 new1 且保留 keepAdd
      const sent = restoredArg
      expect(sent.off).toEqual(nextOff)
      expect(sent.base.items.find((i: any) => i._id === 'old1')).toMatchObject({ name: '改名的火球术', system: { prepared: 2, favorites } })
      expect(sent.base.items.find((i: any) => i._id === 'new1')).toMatchObject({ name: '新法术', system: { level: 3, prepared: 1 } })
      expect(sent.base.items.find((i: any) => i._id === 'keep')).toBeTruthy()
      expect(sent.state.items['ref:spell|fireball']).toBeUndefined()
      expect(sent.state.items['ref:spell|shield']).toEqual({ name: '另一件差别' })
      expect(sent.state.itemAdded.map((i: any) => i._id)).toEqual(['keepAdd'])
      expect(sent.base.system.favorites).toEqual(favorites)
      // 存档里存的是新底本 + 新 off，收藏 unchanged
      const after = (await saves.read(key))?.actors[0]
      expect(after?.off).toEqual(nextOff)
      expect((after?.doc as any).items.find((i: any) => i._id === 'old1')).toMatchObject({ name: '改名的火球术' })
      expect((after?.doc as any).system.favorites).toEqual(favorites)
      expect((after?.state as any).itemAdded.map((i: any) => i._id)).toEqual(['keepAdd'])
    })
  })
})
