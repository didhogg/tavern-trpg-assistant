// P8-6A 第 1 次交付：状态与效果的纯逻辑和内核读数（去掉手动来源、别的来源还在；疾病只开停同一条）。
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { activeRows, dismissEdits, entryEdits, entryEffect, locked, manualOn, officialOf, type LibStatus, type StatusMeta, type StatusSheet } from '../../src/core/status'
import { shellEffects } from '../../src/rules/kernel/frame/shell-rows'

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
    ActiveEffect: { documentClass: { ID: { BLOODIED: 'auto-bloodied', EXHAUSTION: reg('exhaustion') } } },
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
  it('手动的状态能关；物品带来的、系统自动的只能看；带记号的停用', () => {
    const rows = shellEffects(actor, [
      fx({ id: reg('poisoned'), statuses: new Set(['poisoned']), name: 'Poisoned' }),
      fx({ id: 'w', parent: item, statuses: new Set(['poisoned']), name: 'Venom' }),
      fx({ id: 'auto-bloodied', statuses: new Set(['bloodied']), name: 'Bloodied' }),
      fx({ id: 'd', name: '腐热症', flags: { 'tavern-trpg': { kind: 'disease' } } }),
    ], [])
    expect(rows.map((r) => [r.id, r.dismiss, r.statusId])).toEqual([
      [reg('poisoned'), 'status', 'poisoned'], ['w', null, null], ['auto-bloodied', null, null], ['d', 'disable', null],
    ])
  })
  it('装备带着的被动效果带锁上状态栏，只能看来源', () => {
    const rows = shellEffects(actor, [fx({ id: 'cloak', parent: item, name: '防护' })], [])
    expect(rows.map((r) => [r.id, r.itemId, r.dismiss])).toEqual([['cloak', 'i1', null]])
  })
  it('昏迷这种一条带多个状态的，仍能按昏迷关掉', () => {
    const [row] = shellEffects(actor, [fx({ id: reg('unconscious'), statuses: new Set(['unconscious', 'prone']), name: 'Unconscious' })], [])
    expect([row!.dismiss, row!.statusId, row!.statuses]).toEqual(['status', 'unconscious', ['unconscious', 'prone']])
  })
  it('没有持续时间的普通效果不上状态栏，停用的也不上', () => {
    expect(shellEffects(actor, [fx({ id: 'p' }), fx({ id: 'q', active: false, flags: { 'tavern-trpg': { kind: 'disease' } } })], [])).toEqual([])
  })
})

const shell = (over: Partial<NonNullable<StatusSheet['shellRows']>['effects'][number]>) => ({ id: 'e', itemId: null, kind: 'status' as const, name: 'n', source: null, duration: null, statusId: null, statuses: [], dismiss: null, ...over })

describe('状态栏的行', () => {
  const sheet: StatusSheet = { system: { attributes: { exhaustion: 2 } }, shellRows: { effects: [
    shell({ id: 'm', statusId: 'poisoned', statuses: ['poisoned'], dismiss: 'status' }),
    shell({ id: 'w', itemId: 'i1', source: '毒刃', statuses: ['poisoned'] }),
    shell({ id: 'u', statusId: 'unconscious', statuses: ['unconscious', 'prone'], dismiss: 'status' }),
  ] } }
  const rows = activeRows(sheet, STATUSES)
  it('同一状态几个来源收成一行；去掉手动那条只写官方开关，别的来源不动', () => {
    const poisoned = rows.find((r) => r.statusId === 'poisoned')!
    expect(poisoned.sources.map((s) => [s.label, s.dismiss])).toEqual([['手动', 'status'], ['毒刃', null]])
    expect(dismissEdits(poisoned.sources[0]!)).toEqual([{ kind: 'status', statusId: 'poisoned', active: false }])
    expect(dismissEdits(poisoned.sources[1]!)).toEqual([])
    expect(manualOn(rows, 'poisoned')).toBe(true)
    expect(locked(poisoned)).toBe(false)
  })
  it('昏迷顺带的倒地只能看来源', () => {
    const prone = rows.find((r) => r.statusId === 'prone')!
    expect(prone.sources).toMatchObject([{ label: '昏迷', dismiss: null }])
    expect(locked(prone)).toBe(true)
    expect(manualOn(rows, 'prone')).toBe(false)
  })
  it('力竭按人物的等级出一行，× 是清零', () => {
    const ex = rows.find((r) => r.kind === 'level')!
    expect(ex.level).toBe(2)
    expect(dismissEdits(ex.sources[0]!)).toEqual([{ kind: 'set', path: 'system.attributes.exhaustion', value: 0 }])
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
