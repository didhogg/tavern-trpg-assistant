import { describe, expect, it } from 'vitest'
import type { RestPlan } from '../../src/rules/kernel/rest'
import { effectiveRestPlan, formatGroupRestRecord, restMetaRowName, type GroupRestMemberState } from '../../src/stores/group-rest-format'

function makeMember(partial: Partial<GroupRestMemberState> = {}): GroupRestMemberState {
  return {
    id: 'actor-1',
    name: '盖尔',
    img: null,
    rankText: '3 级',
    included: true,
    expanded: false,
    healthOverride: 'inherit',
    amountOverride: 0,
    formulaOverride: '',
    spend: {},
    skip: [],
    targets: {},
    prepared: {},
    actions: {},
    options: {
      duration: 60,
      pools: [{ id: 'cls1', die: 'd6', value: 2, max: 3 }],
      periods: ['dawn'],
      casters: [],
      actions: [],
      meta: {
        items: { cls1: '法师', item1: '奥术回想' },
        activities: {},
        effects: { 'actor:fx1': '祝福' },
        slots: [{ key: 'spell1', label: '1 环', level: 1, pact: false, value: 1, max: 4 }],
      },
    },
    points: {},
    result: {
      hp: { before: 8, after: 15, max: 17 },
      dice: [{ id: 'cls1', die: 'd6', face: 5, constitution: 2, total: 7, hp: 7 }],
      restored: 0,
      rows: [
        { key: 'system.spells.spell1.value', kind: 'slots', path: 'system.spells.spell1.value', before: 1, suggested: 4, after: 4 },
        { key: 'effect:actor:fx1', kind: 'effect', path: '', effectId: 'fx1', before: 1, suggested: 0, after: 0, removed: true },
      ],
      rolls: {},
      changed: true,
    },
    changed: true,
    busy: false,
    error: '',
    ...partial,
  }
}

describe('group rest helpers', () => {
  it('merges shared rest settings with per-member overrides while preserving empty default periods', () => {
    const shared: RestPlan = {
      kind: 'short',
      health: 'dice',
      duration: 60,
      amount: 0,
      formula: '',
      periods: [],
      skip: [],
      targets: {},
      prepared: {},
      actions: {},
    }
    const inherited = effectiveRestPlan('short', shared, makeMember())
    expect(inherited.health).toBe('dice')
    expect(inherited.periods).toEqual([])

    const overridden = effectiveRestPlan('short', shared, makeMember({
      healthOverride: 'fixed',
      amountOverride: 5,
      skip: ['system.spells.spell1.value'],
    }))
    expect(overridden.health).toBe('fixed')
    expect(overridden.amount).toBe(5)
    expect(overridden.skip).toEqual(['system.spells.spell1.value'])
  })

  it('resolves localized names via RestActorMeta without actor sheet', () => {
    const m = makeMember()
    const rows = m.result!.rows
    expect(restMetaRowName(m.options?.meta, rows[0])).toBe('1 环')
    expect(restMetaRowName(m.options?.meta, rows[1])).toBe('祝福')
  })

  it('formats consolidated summary across changed and full-HP members', () => {
    const shared: RestPlan = {
      kind: 'short',
      health: 'dice',
      duration: 60,
      periods: ['dawn'],
      skip: [],
      targets: {},
      prepared: {},
      actions: {},
    }
    const m1 = makeMember()
    const m2 = makeMember({
      id: 'actor-2',
      name: '爱丽丝',
      changed: false,
      result: { hp: { before: 12, after: 12, max: 12 }, dice: [], restored: 0, rows: [], rolls: {}, changed: false },
    })
    const m3 = makeMember({ id: 'actor-3', name: '跳过者', included: false })
    const rec = formatGroupRestRecord('short', shared, [m1, m2, m3])
    expect(rec.title).toBe('多人短休汇总（2 人）')
    expect(rec.subtitle).toContain('1 人有变动')
    expect(rec.line).toContain('时间：1 小时 · 黎明')
    expect(rec.line).toContain('盖尔：生命 8 → 15/17(+7)')
    expect(rec.line).toContain('爱丽丝：生命 12 → 12/12，无数值变动')
    expect(rec.line).not.toContain('跳过者')
    expect(rec.total).toBe(7)
  })
})
