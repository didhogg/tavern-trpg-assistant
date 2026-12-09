import { describe, expect, it } from 'vitest'
import type { CheckRollResult, ShownCheckOptions } from '../../src/rules/kernel/checks'
import {
  actorDcChoices, buildContestRecordText, buildGroupRecordText, evaluateContestOutcome,
  evaluateGroupSummary, passiveChoices, resolveAutoDc, saveDamageRef, sortGroupResults,
  type GroupMemberResult,
} from '../../src/stores/check-multi-helpers'

function fakeOpts(): ShownCheckOptions {
  return {
    id: 'a1', name: '卡尔', isNPC: false,
    abilities: [
      { key: 'str', label: '力量' as never, mod: 1, save: 1, dc: 11, checkMode: 0, saveMode: 0 },
      { key: 'wis', label: '感知' as never, mod: 3, save: 5, dc: 13, checkMode: 0, saveMode: 0 },
    ],
    skills: [
      { key: 'prc', label: '察觉' as never, ability: 'wis', total: 5, passive: 15, proficient: 1, mode: 0 },
      { key: 'ste', label: '隐匿' as never, ability: 'dex', total: 2, passive: 12, proficient: 0, mode: 0 },
    ],
    tools: [],
    spellDcs: [{ id: 'cls1', label: '德鲁伊' as never, ability: 'wis', dc: 13 }],
    init: { total: 2, ability: 'dex', fixed: null, mode: 0 },
    concentration: null,
    death: null,
  }
}

const mkRoll = (kind: CheckRollResult['kind'], total: number): CheckRollResult => ({
  kind, key: null, ability: 'dex', formula: '1d20 + 2', total, target: null, success: null,
  natural: null, mode: 'normal', isCritical: false, isFumble: false, fixed: false,
  dice: [{ faces: 20, results: [{ result: total - 2, active: true }] }],
})

describe('自动 DC、多人检定与对抗辅助计算', () => {
  it('能从引擎选项解析施法 DC、能力 DC 与被动技能 DC', () => {
    const opts = fakeOpts()
    const dcs = actorDcChoices(opts)
    expect(dcs[0]).toMatchObject({ key: 'spell:cls1', dc: 13 })
    expect(dcs[1]).toMatchObject({ key: 'ab:str', dc: 11 })
    expect(passiveChoices(opts)[0]).toMatchObject({ key: 'prc', passive: 15 })

    expect(resolveAutoDc({ source: 'actorDc', actorId: 'a1', dcKey: 'spell:cls1', skillKey: 'prc' }, opts).dc).toBe(13)
    expect(resolveAutoDc({ source: 'passive', actorId: 'a1', dcKey: '', skillKey: 'prc' }, opts).dc).toBe(15)
  })

  it('群体先攻按高到低排序并标记同分', () => {
    const items: GroupMemberResult[] = [
      { actorId: 'a', name: '甲', category: 'party', initMod: 1, roll: mkRoll('initiative', 14), line: '14', details: [] },
      { actorId: 'b', name: '乙', category: 'enemy', initMod: 3, roll: mkRoll('initiative', 14), line: '14', details: [] },
      { actorId: 'c', name: '丙', category: 'party', initMod: 4, roll: mkRoll('initiative', 21), line: '21', details: [] },
    ]
    const sorted = sortGroupResults(items, 'initiative')
    expect(sorted.map((x) => x.actorId)).toEqual(['c', 'b', 'a'])
    expect(sorted.map((x) => x.tied)).toEqual([false, true, true])
  })

  it('多人检定按 5e 半数通过并计算豁免半伤参考', () => {
    const items: GroupMemberResult[] = [
      { actorId: 'a', name: '甲', category: 'party', initMod: 0, roll: mkRoll('skill', 16), line: '16', details: [] },
      { actorId: 'b', name: '乙', category: 'party', initMod: 0, roll: mkRoll('skill', 15), line: '15', details: [] },
      { actorId: 'c', name: '丙', category: 'party', initMod: 0, roll: mkRoll('skill', 9), line: '9', details: [] },
    ]
    const sum = evaluateGroupSummary(items, 'skill', 15)
    expect(sum).toEqual({ validCount: 3, passCount: 2, failCount: 1, groupPass: true })
    expect(saveDamageRef(27, true, 'half')).toBe(13)
    expect(saveDamageRef(27, true, 'none')).toBe(0)
    expect(saveDamageRef(27, false, 'half')).toBe(27)
    const text = buildGroupRecordText({ kind: 'save', key: 'dex', label: '敏捷豁免', target: 15, dcNote: '法师施法 DC', items, recordId: null }, { amount: '27', onSave: 'half' })
    expect(text.line).toContain('参考13')
    expect(text.line).toContain('参考27')
  })

  it('对抗检定精确给出胜负与平局维持现状', () => {
    expect(evaluateContestOutcome(18, 14)).toEqual({ diff: 4, outcome: 'initiator' })
    expect(evaluateContestOutcome(12, 17)).toEqual({ diff: -5, outcome: 'defender' })
    expect(evaluateContestOutcome(15, 15)).toEqual({ diff: 0, outcome: 'tie' })

    const txt = buildContestRecordText({
      title: '对抗 · 卡尔 隐匿检定', usePassive: true, recordId: null,
      initiator: { actorId: 'a1', name: '卡尔', category: 'party', kind: 'skill', key: 'ste', itemLabel: '隐匿检定', roll: mkRoll('skill', 15), line: '1d20+2=15', details: [] },
      defenders: [{ actorId: 'd1', name: '守卫', category: 'npc', kind: 'skill', key: 'prc', itemLabel: '察觉被动', passive: 15, roll: null, total: 15, line: '被动值 15', details: [], diff: 0, outcome: 'tie' }],
    })
    expect(txt.line).toContain('平局·维持现状')
  })
})
