// P8-6A 第 1 次交付：状态与效果的纯逻辑和内核读数（去掉手动来源、别的来源还在；疾病只开停同一条）。
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { activeRows, closable, dismissEdits, entryEdits, entryEffect, namedStatuses, officialOf, pickerBar, pickerTag, remains, upstairs, type LibStatus, type StatusMeta, type StatusSheet } from '../../src/core/status'
import { activeEffects, shellEffects } from '../../src/rules/kernel/frame/shell-rows'

const STATUSES: StatusMeta[] = [
  { id: 'prone', name: '倒地', hud: true, special: null, condition: true },
  { id: 'poisoned', name: '中毒', hud: true, special: null, condition: true },
  { id: 'unconscious', name: '昏迷', hud: true, special: null, condition: true },
  { id: 'exhaustion', name: '力竭', hud: true, special: null, condition: true, levels: 6 },
]
const g = globalThis as unknown as Record<string, unknown>
const reg = (id: string): string => `id-${id}`
beforeAll(() => {
  g.CONFIG = {
    specialStatusEffects: { CONCENTRATING: 'concentrating' },
    statusEffects: Object.fromEntries(STATUSES.map((s) => [s.id, { _id: reg(s.id), id: s.id }])),
    ActiveEffect: { documentClass: { ID: { BLOODIED: 'auto-bloodied', ENCUMBERED: 'auto-load', EXHAUSTION: reg('exhaustion') } } },
    DND5E: { conditionTypes: {} },
  }
  g.dnd5e = { utils: { staticID: (v: string) => `static-${v}` }, dataModels: { activeEffect: {} } }
  g.game = { i18n: { translations: {}, lang: 'en', has: () => false } }
})
afterAll(() => { delete g.CONFIG; delete g.dnd5e; delete g.game })

const actor = { id: 'a1', items: new Map() }
const item = { documentName: 'Item', id: 'i1', name: '毒刃', parent: actor, flags: {} }
const fx = (over: Record<string, unknown>) => ({ active: true, isConcealed: false, isTemporary: false, parent: actor, statuses: new Set<string>(), flags: {}, name: 'x', _source: {}, ...over })

describe('内核状态行', () => {
  it('手动的走官方开关；装备带来的停用那条效果；系统自动算的关不了；疾病停用', () => {
    const rows = shellEffects(actor, [
      fx({ id: reg('poisoned'), statuses: new Set(['poisoned']), name: 'Poisoned' }),
      fx({ id: 'w', parent: item, statuses: new Set(['poisoned']), name: 'Venom' }),
      fx({ id: 'auto-bloodied', statuses: new Set(['bloodied']), name: 'Bloodied' }),
      fx({ id: 'd', name: '腐热症', flags: { 'tavern-trpg': { kind: 'disease' } } }),
    ], [])
    expect(rows.map((r) => [r.id, r.dismiss, r.statusId, r.auto])).toEqual([
      [reg('poisoned'), 'status', 'poisoned', null], ['w', 'disable', null, null], ['auto-bloodied', null, null, 'hp'], ['d', 'disable', null, null],
    ])
  })
  it('装备的和手动建的常驻效果记成被动、能停用；名单读数不算它们', () => {
    const all = [fx({ id: 'cloak', parent: item, name: '防护' }), fx({ id: 'mine', name: '自己写的' })]
    expect(shellEffects(actor, all, []).map((r) => [r.id, r.itemId, r.dismiss, r.passive])).toEqual([['cloak', 'i1', 'disable', true], ['mine', null, 'disable', true]])
    expect(activeEffects(all)).toEqual([])
  })
  it('停用的、没装备（不生效）的都不上状态栏', () => {
    expect(shellEffects(actor, [fx({ id: 'q', active: false, parent: item }), fx({ id: 'd', active: false, flags: { 'tavern-trpg': { kind: 'disease' } } })], [])).toEqual([])
  })
  it('昏迷这种一条带多个状态的，仍能按昏迷关掉', () => {
    const [row] = shellEffects(actor, [fx({ id: reg('unconscious'), statuses: new Set(['unconscious', 'prone']), name: 'Unconscious' })], [])
    expect([row!.dismiss, row!.statusId, row!.statuses]).toEqual(['status', 'unconscious', ['unconscious', 'prone']])
  })
})

const shell = (over: Partial<NonNullable<StatusSheet['shellRows']>['effects'][number]>) => ({ id: 'e', itemId: null, kind: 'status' as const, name: 'n', source: null, duration: null, statusId: null, statuses: [], dismiss: null, ...over })

describe('状态栏的行', () => {
  const sheet: StatusSheet = { system: { attributes: { exhaustion: 2 } }, shellRows: { effects: [
    shell({ id: 'cloak', kind: 'effect', name: '防护', itemId: 'i2', source: '防护斗篷', dismiss: 'disable', passive: true }),
    shell({ id: 'rot', kind: 'effect', name: '腐热症', dismiss: 'disable' }),
    shell({ id: 'm', statusId: 'poisoned', statuses: ['poisoned'], dismiss: 'status' }),
    shell({ id: 'w', itemId: 'i1', source: '毒刃', statuses: ['poisoned'], dismiss: 'disable' }),
    shell({ id: 'u', statusId: 'unconscious', statuses: ['unconscious', 'prone'], dismiss: 'status' }),
    shell({ id: 'b', statuses: ['bloodied'], auto: 'hp' }),
  ] }, effects: [{ id: 'ex', statuses: ['exhaustion'] }] }
  const rows = activeRows(sheet, STATUSES)
  const of = (id: string) => rows.find((r) => r.statusId === id)!
  it('一件装备带两条被动效果只出一个药丸、用装备名，× 两条一起关', () => {
    const two = activeRows({ shellRows: { effects: ['x', 'y'].map((id) => shell({ id, kind: 'effect', name: `Bonus ${id}`, itemId: 'i2', source: '防护斗篷', dismiss: 'disable', passive: true })) } }, STATUSES)
    expect(two.map((r) => r.name)).toEqual(['防护斗篷'])
    expect(dismissEdits(two[0]!).map((e) => (e as { effectId: string }).effectId)).toEqual(['x', 'y'])
  })
  it('状态在前、常驻被动排最后', () => {
    expect(rows.at(-1)!.name).toBe('防护斗篷')
    expect(rows.map((r) => r.passive)).toEqual(rows.map((_, i) => i === rows.length - 1))
    expect(rows.findIndex((r) => r.name === '腐热症')).toBe(rows.length - 2)
  })
  it('手动加装备两处中毒：点一次全关，合成一批改动，装备不动', () => {
    expect(of('poisoned').sources.map((s) => s.label)).toEqual(['手动', '毒刃'])
    expect(dismissEdits(of('poisoned'))).toEqual([
      { kind: 'status', statusId: 'poisoned', active: false },
      { kind: 'effect', effectId: 'w', itemId: 'i1', path: 'disabled', value: true },
    ])
    expect(remains(of('poisoned'))).toBe('')
  })
  it('只由昏迷带出来的倒地、按生命自动的浴血：没有可关的，带原因', () => {
    expect([closable(of('prone')), dismissEdits(of('prone')), of('prone').sources[0]!.why]).toEqual([false, [], '来自昏迷'])
    expect([closable(of('bloodied')), of('bloodied').sources[0]!.why]).toEqual([false, '按生命自动'])
  })
  it('手动倒地加昏迷带的倒地：能关手动那份，关完提示还在', () => {
    const both = activeRows({ shellRows: { effects: [
      shell({ id: 'p', statusId: 'prone', statuses: ['prone'], dismiss: 'status' }),
      shell({ id: 'u', statusId: 'unconscious', statuses: ['unconscious', 'prone'], dismiss: 'status' }),
    ] } }, STATUSES).find((r) => r.statusId === 'prone')!
    expect(dismissEdits(both)).toEqual([{ kind: 'status', statusId: 'prone', active: false }])
    expect(remains(both)).toBe('倒地还在，来自昏迷')
  })
  it('力竭按人物的等级出一行，× 是清零', () => {
    const ex = rows.find((r) => r.kind === 'level')!
    expect([ex.level, dismissEdits(ex)]).toEqual([2, [{ kind: 'set', path: 'system.attributes.exhaustion', value: 0 }]])
  })
  it('效果页下面的表不重复列手动状态、系统自动和力竭；装备那条两边都有', () => {
    expect([...upstairs(sheet)].sort()).toEqual(['b', 'ex', 'm', 'u'])
  })
})

const disease: LibStatus = { prop: 'disease', name: '腐热症', english: 'Sewer Plague', source: 'DMG', refs: [{ set: 's', prop: 'disease', hash: 'h1' }, { set: 's', prop: 'disease', hash: 'h2' }] }
const made = { id: 'x1', disabled: false, mark: { kind: 'disease', sourceRef: { set: 's', prop: 'disease', hash: 'h2' } } }

describe('库条目', () => {
  it('首次加上建一条带记号的效果；开着再点停用，停了再点原地恢复，绝不建第二条', () => {
    const first = entryEdits({ effects: [] }, disease, true)
    expect(first).toMatchObject([{ kind: 'effectCreate', data: { name: '腐热症', flags: { 'tavern-trpg': { kind: 'disease', sourceRef: disease.refs[0] } } } }])
    expect(entryEdits({ effects: [made] }, disease, false)).toEqual([{ kind: 'effect', effectId: 'x1', path: 'disabled', value: true }])
    expect(entryEdits({ effects: [{ ...made, disabled: true }] }, disease, true)).toEqual([{ kind: 'effect', effectId: 'x1', path: 'disabled', value: false }])
    expect(entryEdits({ effects: [made] }, disease, true)).toEqual([])
    expect(entryEffect({ effects: [{ ...made, mark: null }] }, disease)).toBeNull()
  })
  it('按英文名对官方状态，不按中文名；疾病永远不对', () => {
    const e = { prop: 'condition', name: '别的叫法', english: 'Prone', source: 'PHB', refs: [] }
    expect(officialOf(e, STATUSES)?.id).toBe('prone')
    expect(officialOf({ ...e, english: 'Sewer Plague', name: '倒地' }, STATUSES)).toBeNull()
    expect(officialOf({ ...e, prop: 'disease' }, STATUSES)).toBeNull()
  })
})

describe('名字', () => {
  it('用库条目的叫法，内核名和英文名仍搜得到；没有条目的用内核的', () => {
    const lib: LibStatus = { prop: 'condition', name: '倒地', english: 'Prone', source: 'PHB', refs: [] }
    const [prone, poisoned] = namedStatuses([{ ...STATUSES[0]!, name: '伏地' }, STATUSES[1]!], [lib])
    expect([prone!.name, prone!.other]).toEqual(['倒地', ['伏地', 'prone', 'Prone']])
    expect([poisoned!.name, poisoned!.entry]).toEqual(['中毒', null])
  })
})

describe('添加窗口的底栏', () => {
  const statuses: StatusMeta[] = ['prone', 'poisoned', 'unconscious', 'incapacitated', 'bloodied', 'exhaustion', 'half', 'three'].map((id) => ({ id, name: id, hud: true, special: null, ...(id === 'half' || id === 'three' ? { group: 'cover' } : {}), ...(id === 'exhaustion' ? { levels: 6 } : {}) }))
  const disease: LibStatus = { prop: 'disease', name: '热病', english: 'Fever', source: 'DMG', refs: [{ set: 's', prop: 'disease', hash: 'h' }] }
  const bar = (effects: ReturnType<typeof shell>[], id: string | null, extra: Partial<StatusSheet> = {}, entry: LibStatus | null = null) => {
    const sheet: StatusSheet = { shellRows: { effects }, ...extra }
    return pickerBar(sheet, activeRows(sheet, statuses), statuses, { statusId: id, entry })
  }
  const manual = shell({ id: 'm', statusId: 'poisoned', statuses: ['poisoned'], dismiss: 'status' })
  const worn = shell({ id: 'w', itemId: 'i1', source: '诅咒之戒', statuses: ['poisoned'], dismiss: 'disable' })
  const sleep = shell({ id: 'u', name: '昏迷', statusId: 'unconscious', statuses: ['unconscious', 'incapacitated'], dismiss: 'status' })
  it('还没有的：加', () => { expect(bar([], 'prone')).toEqual({ kind: 'add' }) })
  it('手动加上的：已加上 · 去掉', () => { const b = bar([manual], 'poisoned'); expect([b.kind, pickerTag(b)]).toEqual(['manual', '已加上']) })
  it('装备带来的：写来源和还在的东西', () => { expect(bar([worn], 'poisoned')).toMatchObject({ kind: 'brought', from: ['诅咒之戒'], keeps: ['诅咒之戒'] }) })
  it('手动和装备都有', () => { expect(bar([manual, worn], 'poisoned')).toMatchObject({ kind: 'mixed', from: ['手动', '诅咒之戒'] }) })
  it('只由别的状态带出来的：指向那个状态', () => { expect(bar([sleep], 'incapacitated')).toEqual({ kind: 'derived', from: 'unconscious', via: 'unconscious' }) })
  it('系统自动算的：只写原因', () => { expect(bar([shell({ id: 'b', statuses: ['bloodied'], auto: 'hp' })], 'bloodied')).toEqual({ kind: 'auto', why: '按生命自动' }) })
  it('有等级的：当前级和上限', () => { expect(bar([], 'exhaustion', { system: { attributes: { exhaustion: 2 } } })).toEqual({ kind: 'level', level: 2, max: 6 }) })
  it('换一种掩护：说清换掉哪个', () => { expect(bar([shell({ id: 'h', statusId: 'half', statuses: ['half'], dismiss: 'status' })], 'three')).toEqual({ kind: 'swap', replaces: ['half'] }) })
  it('停用过的疾病：重新启用；开着的：去掉那一行', () => {
    const effect = (disabled: boolean) => ({ effects: [{ id: 'd', disabled, mark: { kind: 'disease', sourceRef: disease.refs[0]! } }] })
    expect(bar([], null, effect(true), disease)).toEqual({ kind: 'disabled' })
    const on = bar([shell({ id: 'd', kind: 'effect', name: '热病', dismiss: 'disable' })], null, effect(false), disease)
    expect([on.kind, on.kind === 'manual' && on.row?.sources[0]?.effectId]).toEqual(['manual', 'd'])
    expect(bar([], null, {}, disease)).toEqual({ kind: 'add' })
  })
})
