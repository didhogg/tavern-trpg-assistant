/* eslint-disable @typescript-eslint/no-explicit-any -- 真实人物数据的测试台 */
import { beforeAll, describe, expect, it } from 'vitest'
import { applyOff, grantItemOf, grantOff, type OffRow } from '../../../src/rules/kernel/frame/off'

class FakeItems extends Map<string, any> {
  _source: any[]
  constructor(items: any[]) {
    super(items.map((x) => [String(x._id), x]))
    this._source = items
  }
  remove(id: string): void {
    this._source = this._source.filter((x) => x._id !== id)
    super.delete(id)
  }
}

function actorWith(items: any[]) {
  const it = new FakeItems(items)
  let resets = 0
  const deleted: string[][] = []
  const actor = {
    items: it,
    system: { details: { level: 3 } },
    _source: { items: it._source },
    reset() { resets++ },
    toObject() { return { items: it._source } },
    async deleteEmbeddedDocuments(type: string, ids: string[]) {
      if (type !== 'Item') throw new Error(`不该删 ${type}`)
      deleted.push([...ids])
      for (const id of ids) it.remove(id)
    },
  }
  return { actor, resets: () => resets, deleted }
}

describe('grant 取下记录与 applyOff', () => {
  it('grantOff 写入唯一 ref + label；grantItemOf 只认这一种', () => {
    expect(grantOff('spell1', '火球术')).toEqual({ ref: 'grant:spell1', label: '火球术' })
    expect(grantItemOf(grantOff('spell1', '火球术'))).toBe('spell1')
    expect(grantItemOf({ ref: 'class|PHB|wizard_phb' })).toBeNull()
    expect(grantItemOf({ ref: 'grant:spell1', advancement: 'adv' })).toBeNull()
    expect(grantItemOf({ ref: 'grant:' })).toBeNull()
  })

  it('拿掉以后 actor.items 和 toObject() 里都没有它（走官方 deleteEmbeddedDocuments）', async () => {
    const { actor, resets, deleted } = actorWith([
      { _id: 'cls', type: 'class', name: 'Wizard' }, { _id: 'feat', type: 'feat', name: 'Arcane Recovery' },
      { _id: 'spell1', type: 'spell', name: 'Fireball' }, { _id: 'other', type: 'spell', name: 'Shield' },
    ])
    const done = await applyOff(actor, [grantOff('spell1', '火球术')])
    expect(done).toEqual({ applied: true, choices: {}, problems: [] })
    expect(deleted).toEqual([['spell1']])
    expect(actor.items.has('spell1')).toBe(false)
    expect(actor.toObject().items.map((x: any) => x._id)).toEqual(['cls', 'feat', 'other'])
    expect(resets()).toBe(1)
  })

  it('人物身上没有这件物品：跳过不算问题，人物照样读得出', async () => {
    const { actor, deleted } = actorWith([{ _id: 'other', type: 'spell', name: 'Shield' }])
    expect(await applyOff(actor, [grantOff('missing', '虚假生命')])).toEqual({ applied: true, choices: {}, problems: [] })
    expect(deleted).toEqual([])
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
  system: { level: 1, prepared: 1 },
})

describe('§3 setOff：把取下法术现在的完整数据并进底本', () => {
  it('换掉同编号的整件、加上只在 state.itemAdded 里的、清掉 state.items 的键，再走原 restore → compact → 存', async () => {
    await withDb(async (db) => {
      const { campaign, clock } = await setup(db)
      await campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: 'grant setOff' })
      const saves = new KernelSaveService({ db, campaign, rules: makeRegistry(), now: clock, checkRefs: async () => [] })
      const base = {
        _id: 'a1', name: '法师', system: { details: { level: 3 } },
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
      const current: any = structuredClone(base)
      const grants = [{ cls: 'wizard', levels: [2], items: ['new1'] }] // 别的东西取下期间升的级：只在差别里，底本没有
      current.flags = { 'tavern-trpg': { grants } }
      current.items = [
        { ...spellItem('old1', '改名的火球术', 'fireball'), system: { level: 1, prepared: 2 } },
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
      expect(sent.base.items.find((i: any) => i._id === 'old1')).toMatchObject({ name: '改名的火球术', system: { prepared: 2 } })
      expect(sent.base.items.find((i: any) => i._id === 'new1')).toMatchObject({ name: '新法术', system: { level: 3, prepared: 1 } })
      expect(sent.base.items.find((i: any) => i._id === 'keep')).toBeTruthy()
      expect(sent.base.flags['tavern-trpg'].grants).toEqual(grants)
      expect(sent.state.items['ref:spell|fireball']).toBeUndefined()
      expect(sent.state.items['ref:spell|shield']).toEqual({ name: '另一件差别' })
      expect(sent.state.itemAdded.map((i: any) => i._id)).toEqual(['keepAdd'])
      // 存档里存的是新底本 + 新 off
      const after = (await saves.read(key))?.actors[0]
      expect(after?.off).toEqual(nextOff)
      expect((after?.doc as any).items.find((i: any) => i._id === 'old1')).toMatchObject({ name: '改名的火球术' })
      expect((after?.state as any).itemAdded.map((i: any) => i._id)).toEqual(['keepAdd'])
    })
  })
})

// —— §4 过期取下记录的纯函数与保存出口清理 ——
import { PreparedActors } from '../../../src/rules/kernel/prepared'
import { compactActors } from '../../../src/rules/kernel/runtime-open'
import { staleGrantOffs } from '../../../src/rules/kernel/frame/off'

const wizardGrant = { cls: 'wizard', levels: [1, 2, 3], items: ['spellW', 'spellKept', 'feat'] }
const otherOff: OffRow = { ref: 'race|PHB|elf', advancement: 'adv1', part: 'skills:prc' }
const baseSpell = (id: string, sourceItem: string) => ({ _id: id, name: id, type: 'spell', system: { level: 1, sourceItem }, flags: {} })

describe('§4 staleGrantOffs：职业变了后清掉过期的取下记录', () => {
  const base = { items: [
    baseSpell('spellW', 'class:wizard'), baseSpell('spellKept', 'class:wizard'),
    baseSpell('oldOk', 'class:wizard'), baseSpell('oldOrphan', 'class:sorcerer'),
  ] }
  it('原来在 grants 里现在不在 / 没记录且 sourceItem 的职业已经不在 = 过期；其余保留', () => {
    const oldGrants = [wizardGrant]
    const newGrants = [{ ...wizardGrant, items: ['spellKept', 'feat'] }]
    const off = [
      grantOff('spellW', '移除的职业法术'), { ref: 'race|PHB|elf' }, grantOff('spellKept', '还在的职业法术'),
      grantOff('oldOk', '没记等级但职业还在'), grantOff('oldOrphan', '没记等级且旧职业没了'),
    ]
    expect(staleGrantOffs(oldGrants, newGrants, ['wizard'], base, off)).toEqual([
      grantOff('spellW', '移除的职业法术'), grantOff('oldOrphan', '没记等级且旧职业没了'),
    ])
  })
  it('没有记录的老法术：职业标识还能对上就不清，职业不在才清', () => {
    const off = [grantOff('oldOk', '没记等级'), { ref: 'race|PHB|elf' }]
    expect(staleGrantOffs([], [], ['wizard'], base, off)).toEqual([])
    expect(staleGrantOffs([], [], ['fighter'], base, off)).toEqual([grantOff('oldOk', '没记等级')])
  })
})

describe('§4 保存出口：清理过期取下记录并重新准备再 compact', () => {
  const fakeLib = {} as any
  const makeO = (bases: PreparedActors, current: any) => ({ session: { call: async (fn: string) => fn === 'preparedActors' ? [{ source: current }] : {} }, bases, seeds: new Map(), cache: null, rule: 'dnd5e2014', cacheBase: '', brewFingerprint: undefined, cacheLang: 'cn' }) as any
  it('还有别的取下项：从底本删掉过期法术、去掉旧 off，保留本次命令改动在 state 里', async () => {
    const base: any = { _id: 'a1', name: '法师', system: { details: { level: 3 } }, flags: { 'tavern-trpg': { grants: [wizardGrant] } }, items: [
      { _id: 'cls', name: 'Wizard', type: 'class', system: { identifier: 'wizard', levels: 3 } },
      baseSpell('spellW', 'class:wizard'), baseSpell('spellKept', 'class:wizard'),
      { _id: 'feature', name: '特性', type: 'feat', system: {} },
    ] }
    // 旧视图（取下过 spellW 和别的项）
    const view: any = { ...structuredClone(base), items: base.items.filter((i: any) => i._id !== 'spellW') }
    // 本次降级后的现在：grant 少 spellW，特性也被退回
    const current: any = structuredClone(base)
    current.items[0] = { ...current.items[0], system: { ...current.items[0].system, levels: 1 } }
    current.flags = { 'tavern-trpg': { grants: [{ ...wizardGrant, items: ['spellKept', 'feat'] }] } }
    current.items = current.items.filter((i: any) => !['spellW', 'feature'].includes(i._id))
    const bases = new PreparedActors()
    bases.set('a1', base, view, {}, true, {}, [otherOff, grantOff('spellW', '移除的职业法术')])
    const [out] = await compactActors(makeO(bases, current), fakeLib, {} as any, ['a1'])
    expect(out.off).toEqual([otherOff])
    expect((out.doc as any).items.some((i: any) => i._id === 'spellW')).toBe(false)
    expect((out.state as any).itemRemoved).toEqual(['feature'])
    expect((out.state as any).items).toHaveProperty('cls')
    expect((out.state as any).items).not.toHaveProperty('spellW')
    expect(bases.offOf('a1')).toEqual([otherOff])
    expect((bases.base('a1') as any).items.some((i: any) => i._id === 'spellW')).toBe(false)
  })
  it('清理后 off 变空：按重新准备走无取下分支，doc=现在的人、state 为空，不叠旧 state', async () => {
    const base: any = { _id: 'a1', name: '法师', system: { details: { level: 3 } }, flags: { 'tavern-trpg': { grants: [wizardGrant] } }, items: [
      { _id: 'cls', name: 'Wizard', type: 'class', system: { identifier: 'wizard', levels: 3 } },
      baseSpell('spellW', 'class:wizard'), baseSpell('spellKept', 'class:wizard'),
    ] }
    const view: any = { ...structuredClone(base), items: base.items.filter((i: any) => i._id !== 'spellW') }
    const current: any = structuredClone(base)
    current.name = '降级后的法师'
    current.items[0] = { ...current.items[0], system: { ...current.items[0].system, levels: 1 } }
    current.flags = { 'tavern-trpg': { grants: [{ ...wizardGrant, items: ['spellKept'] }] } }
    current.items = current.items.filter((i: any) => i._id !== 'spellW')
    const bases = new PreparedActors()
    bases.set('a1', base, view, {}, true, {}, [grantOff('spellW', '移除的职业法术')])
    const [out] = await compactActors(makeO(bases, current), fakeLib, {} as any, ['a1'])
    expect(out.off).toEqual([])
    expect(out.doc).toMatchObject({ name: '降级后的法师' })
    expect((out.doc as any).items.some((i: any) => i._id === 'spellW')).toBe(false)
    expect(out.state).toMatchObject({ actor: {}, items: {}, itemAdded: [], itemRemoved: [], effects: {}, effectAdded: [], effectRemoved: [] })
    expect(bases.hasOff('a1')).toBe(false)
    expect(bases.offOf('a1')).toEqual([])
  })
})

// —— §5 originGrowth：每一级学的戏法和法术 ——
import { originGrowth } from '../../../src/rules/kernel/frame/origin-view'
import type { LevelRow } from '../../../src/rules/kernel/frame/sheet-levels'

const spell = (id: string, name: string, level: number, extra: Record<string, unknown> = {}) => ({
  _id: id, name, type: 'spell', system: { level, sourceItem: 'class:wizard', ...(extra.system as object) }, flags: {}, ...extra,
})
const plainActor = (items: any[], grants: any[] = []) => {
  const map = new Map(items.map((i) => [String(i._id), i]))
  Object.defineProperty(map, Symbol.iterator, { value: map.values.bind(map) })
  return Object.assign(map, { type: 'character', flags: grants.length ? { 'tavern-trpg': { grants } } : {}, system: { details: { level: 3 } }, items: map })
}
const fakeLevel = (items: Array<{ id: string; part?: string }> = [], extra: Partial<LevelRow> = {}): LevelRow => ({
  itemId: 'cls', itemType: 'class', ref: 'class|PHB|wizard', level: 1, advancement: 'adv', type: 'ItemGrant', title: null,
  gained: true, summary: null, hp: null, scale: [], complete: 'complete', keys: [], items: items.map((i) => ({ id: i.id, part: i.part ?? `p-${i.id}` })), ...extra,
})
const labelsOf = (row: any, field = 'spells') => (row?.[field] ?? []).map((s: any) => [s.id, s.label?.text ?? s.label])
const titleText = (v: any): string => v?.text ?? String(v)

describe('§5 originGrowth：职业导入记下的每一级戏法 / 法术', () => {
  beforeAll(() => {
    ;(globalThis as any).game = { i18n: { has: () => false, localize: (k: string) => k, translations: {}, _fallback: {} } }
  })
  it('1 级 / 1–3 级一次加 / 一级级升：放在最高级，标题带范围；同范围合并、不同范围各一行；特性和装备不混；子职业归子职业', () => {
    const cls = { _id: 'cls', type: 'class', name: '法师', system: { identifier: 'wizard', levels: 3 }, flags: {} }
    const sub = { _id: 'sub1', type: 'subclass', name: '塑能', system: { identifier: 'evocation', classIdentifier: 'wizard' }, flags: {} }
    const items = [
      cls, sub,
      spell('c1', '火焰箭', 0), spell('s1', '燃烧之手', 1),
      spell('c3', '翠炎剑', 0), spell('s3a', '火球术', 3), spell('s3b', '飞行术', 3), spell('s23', '迷踪步', 2),
      spell('subSpell', '灼热射线', 2),
      { _id: 'feat1', name: '奥术恢复', type: 'feat', system: {}, flags: {} },
      { _id: 'equip1', name: '法杖', type: 'equipment', system: {}, flags: {} },
      spell('official', '官方成长里已有的法术', 1),
    ]
    const actor = plainActor(items, [
      { cls: 'wizard', levels: [1], items: ['c1', 's1', 'feat1', 'equip1', 'official'] },
      { cls: 'wizard', levels: [1, 2, 3], items: ['c3', 's3a'] },
      { cls: 'wizard', levels: [1, 2, 3], items: ['s3b'] },
      { cls: 'wizard', levels: [2, 3], items: ['s23'] },
      { cls: 'wizard', sub: 'evocation', levels: [2], items: ['subSpell'] },
    ])
    const levels = [fakeLevel([{ id: 'official' }])]
    const out = originGrowth(actor, levels, [], [], undefined)
    const rows = out.cls ?? []
    // 官方成长里已有的编号不重复进导入行
    expect(rows.flatMap((r) => labelsOf(r)).map(([id]) => id)).not.toContain('official')
    // 1 级：戏法、法术各一行
    const lvl1 = rows.filter((r) => r.level === 1 && r.type === 'SpellGrant')
    expect(lvl1.map((r) => [titleText(r.title), labelsOf(r)])).toEqual([
      ['戏法', [['c1', '火焰箭']]], ['法术', [['s1', '燃烧之手']]],
    ])
    // 1-3 级一次加：放在最高 3 级，标题带范围；同范围合并，不同范围另起一行
    const lvl3 = rows.filter((r) => r.level === 3 && r.type === 'SpellGrant')
    expect(lvl3.map((r) => titleText(r.title)).sort()).toEqual(['戏法（1–3 级一起选的）', '法术（1–3 级一起选的）', '法术（2–3 级一起选的）'])
    expect(labelsOf(lvl3.find((r) => titleText(r.title) === '戏法（1–3 级一起选的）'))).toEqual([['c3', '翠炎剑']])
    expect(labelsOf(lvl3.find((r) => titleText(r.title) === '法术（1–3 级一起选的）'))).toEqual([['s3a', '火球术'], ['s3b', '飞行术']])
    expect(labelsOf(lvl3.find((r) => titleText(r.title) === '法术（2–3 级一起选的）'))).toEqual([['s23', '迷踪步']])
    // 特性和装备不混进来
    expect(rows.flatMap((r) => labelsOf(r)).map(([id]) => id)).not.toEqual(expect.arrayContaining(['feat1', 'equip1']))
    // 子职业的归子职业那件
    expect(out.sub1?.map((r) => [r.itemId, r.itemType, r.level, titleText(r.title), labelsOf(r)])).toEqual([
      ['sub1', 'subclass', 2, '法术', [['subSpell', '灼热射线']]],
    ])
  })

  it('一次加到 3 级后降到 1 级：这行放在现在的 1 级，标题仍写 1–3 级一起选的，不冒出 3 级组', () => {
    const cls = { _id: 'cls', type: 'class', name: '法师', system: { identifier: 'wizard', levels: 1 }, flags: {} }
    const actor = plainActor([cls, spell('s3', '火球术', 3)], [
      { cls: 'wizard', levels: [1, 2, 3], items: ['s3'] },
    ])
    const rows = originGrowth(actor, [], [], [], undefined).cls ?? []
    expect(rows.map((r) => [r.level, titleText(r.title), labelsOf(r)])).toEqual([
      [1, '法术（1–3 级一起选的）', [['s3', '火球术']]],
    ])
  })

  it('老人物没记录的进“没记等级”（level -1）；物品附带的不进', () => {
    const cls = { _id: 'cls', type: 'class', name: '法师', system: { identifier: 'wizard', levels: 3 }, flags: {} }
    const actor = plainActor([
      cls,
      spell('oldC', '次级幻影', 0), spell('oldS', '虚假生命', 1),
      spell('linked', '物品火球', 3, { system: { linkedActivity: { id: 'act' } } }),
      spell('cleric', '牧师法术', 1, { system: { sourceItem: 'class:cleric' } }),
    ])
    const rows = originGrowth(actor, [], [], [], undefined).cls ?? []
    expect(rows.every((r) => r.level === -1 && r.type === 'SpellGrant')).toBe(true)
    expect(rows.map((r) => [r.level, titleText(r.title), labelsOf(r)])).toEqual([
      [-1, '戏法', [['oldC', '次级幻影']]],
      [-1, '法术', [['oldS', '虚假生命']]],
    ])
  })

  it('取下的从底本读名字和环阶，放进同一行的 gone；整行都取下也留着', () => {
    const cls = { _id: 'cls', type: 'class', name: '法师', system: { identifier: 'wizard', levels: 3 }, flags: {} }
    const actor = plainActor([cls, spell('active', '燃烧之手', 1)], [
      { cls: 'wizard', levels: [1], items: ['active', 'gone'] },
      { cls: 'wizard', levels: [2], items: ['allGone'] },
    ])
    const base = { items: [spell('gone', '虚假生命', 1), spell('allGone', '迷踪步', 2)] }
    const off = [grantOff('gone', '虚假生命'), grantOff('allGone', '迷踪步')]
    const rows = originGrowth(actor, [], [], off, base).cls ?? []
    const one = rows.find((r) => r.level === 1 && r.type === 'SpellGrant')!
    expect(labelsOf(one, 'spells')).toEqual([['active', '燃烧之手']])
    expect(labelsOf(one, 'gone')).toEqual([['gone', '虚假生命']])
    expect(labelsOf(one, 'gone')[0]![0]).toBe('gone')
    expect((one.gone as any)[0].level).toBe(1)
    const two = rows.find((r) => r.level === 2 && r.type === 'SpellGrant')!
    expect(labelsOf(two, 'spells')).toEqual([])
    expect(labelsOf(two, 'gone')).toEqual([['allGone', '迷踪步']])
  })
})
