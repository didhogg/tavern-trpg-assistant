import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { WorkflowActivityType, WorkflowPrepareResult, WorkflowTargetSnapshot } from '../../src/rules/kernel/workflow-types'
import {
  buildWorkflowSummaryLine, computeIncompleteRollBlockers, computeWorkflowBlockers,
  loadWorkflowAutoMode, multiplierForTarget, saveWorkflowAutoMode, stepsForActivity, stepTitle,
  type AttackEntryState, type SaveEntryState,
} from '../../src/stores/action-workflow-helpers'

function makePrep(type: WorkflowActivityType, opts: { hasFormula?: boolean; hasEffects?: boolean; onSave?: 'half' | 'none' | 'full' } = {}): WorkflowPrepareResult {
  const degraded = type === 'summon' || type === 'enchant' || type === 'transform' || type === 'teleport' || type === 'order'
  return {
    actorId: 'caster1',
    actorName: '盖尔',
    itemId: 'item1',
    itemName: '测试物品',
    itemType: 'spell',
    spellLevel: 1,
    spellLevelFixed: false,
    activities: [],
    selected: {
      id: 'act1',
      name: '测试活动',
      type,
      resolvedType: type,
      activationLabel: '动作',
      rangeLabel: '60尺',
      targetLabel: '1 生物',
      isSpell: true,
      isHeal: type === 'heal',
      hasAttack: type === 'attack',
      hasSave: type === 'save',
      hasDamage: type === 'attack' || type === 'save' || type === 'damage' || type === 'heal',
      hasCheck: type === 'check',
      hasFormula: type === 'utility' && !!opts.hasFormula,
      degraded,
      degradedReason: degraded ? '需要手动放置' : null,
    },
    effectiveActivityId: 'act1',
    linkedActorItemId: null,
    usage: {
      spellSlot: 'spell1',
      scaling: 0,
      scalingValue: 1,
      scalingMax: null,
      hasScalingNumber: false,
      consumeAction: false,
      hasActionConsume: false,
      actionLabel: null,
      actionWarn: false,
      consumeSpellSlot: true,
      hasSpellSlotConsume: true,
      consumeResources: [],
      causeResources: [],
      concentrationBegin: false,
      concentrationEnd: null,
      attackMode: '',
      ammunition: '',
    },
    slotOptions: [{ value: 'spell1', label: '1环 (2/2)', level: 1, available: 2, max: 2, disabled: false, type: 'spell' }],
    resources: [],
    attackModes: [],
    ammunitionOptions: [],
    concentration: { requires: false, limit: 1, mustReplace: false, activeEffects: [] },
    saveSpec: type === 'save' ? { abilities: [{ key: 'dex', label: '敏捷' }], dc: 14, onSave: opts.onSave ?? 'half', onSaveLabel: '半伤' } : null,
    checkSpec: type === 'check' ? { kind: 'skill', key: 'prc', ability: 'wis', dc: 12, label: '察觉' } : null,
    utilitySpec: type === 'utility' && opts.hasFormula ? { formula: '1d4', label: '杂项' } : null,
    healSpec: type === 'heal' ? { isTempHp: false, formula: '2d4+2' } : null,
    damageHint: '1d8',
    targetHint: { selfOnly: false, count: 1, typeLabel: '1 生物' },
    effects: opts.hasEffects ? [{ id: 'eff1', name: '曳光弹标记', img: null, durationLabel: '1 轮' }] : [],
    blockers: [],
  }
}

describe('P7-4 action-workflow-helpers', () => {
  const storage: Record<string, string> = {}
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => storage[k] ?? null,
      setItem: (k: string, v: string) => { storage[k] = v },
    })
  })
  afterEach(() => {
    for (const k of Object.keys(storage)) delete storage[k]
    vi.unstubAllGlobals()
  })

  it('dynamically builds steps across all 13 activity types', () => {
    expect(stepsForActivity(makePrep('attack', { hasEffects: true }))).toEqual(['config', 'targets', 'check', 'damage', 'effects', 'summary'])
    expect(stepsForActivity(makePrep('save'))).toEqual(['config', 'targets', 'check', 'damage', 'summary'])
    expect(stepsForActivity(makePrep('damage'))).toEqual(['config', 'targets', 'damage', 'summary'])
    expect(stepsForActivity(makePrep('heal'))).toEqual(['config', 'targets', 'damage', 'summary'])
    expect(stepsForActivity(makePrep('check'))).toEqual(['config', 'targets', 'check', 'summary'])
    expect(stepsForActivity(makePrep('utility', { hasFormula: true }))).toEqual(['config', 'check', 'summary'])
    expect(stepsForActivity(makePrep('utility', { hasFormula: false }))).toEqual(['config', 'summary'])
    expect(stepsForActivity(makePrep('cast'))).toEqual(['config', 'summary'])
    expect(stepsForActivity(makePrep('forward'))).toEqual(['config', 'summary'])
    for (const t of ['summon', 'enchant', 'transform', 'teleport', 'order'] as const) {
      expect(stepsForActivity(makePrep(t))).toEqual(['config', 'summary'])
    }
    expect(stepTitle('check', makePrep('attack'))).toBe('命中')
    expect(stepTitle('check', makePrep('save'))).toBe('豁免')
    expect(stepTitle('damage', makePrep('heal'))).toBe('治疗')
  })

  it('detects missing blockers for config, targets, and incomplete rolls', () => {
    const prep = makePrep('attack')
    prep.blockers = [{ step: 'config', field: 'spellSlot', label: '缺少可用法术位', detail: '无剩余', severity: 'blocking' }]
    const baseState = {
      prep,
      steps: stepsForActivity(prep),
      selectedTargetIds: [] as string[],
      skipTargets: false,
      applyToTargets: true,
      attacks: [{ id: 'a1', targetId: null, mode: 'rule', bonus: '', targetAcOverride: null, result: null, manualHit: null }] as AttackEntryState[],
      saves: [] as SaveEntryState[],
      checks: [],
      utilityResult: null,
      damageResult: null,
    }
    const blockers = computeWorkflowBlockers(baseState)
    expect(blockers.map((b) => b.step)).toEqual(['config', 'targets'])

    // 跳过目标后不再报目标阻塞
    const skipped = computeWorkflowBlockers({ ...baseState, skipTargets: true, applyToTargets: false })
    expect(skipped.map((b) => b.step)).toEqual(['config'])

    // 未掷命中和伤害前提示待掷
    const rollBlockers = computeIncompleteRollBlockers({ ...baseState, selectedTargetIds: ['t1'] })
    expect(rollBlockers.map((b) => b.field)).toEqual(['attackRolls', 'damageRoll'])

    // 全未中时不再要求必掷伤害
    const allMiss = computeIncompleteRollBlockers({
      ...baseState,
      selectedTargetIds: ['t1'],
      attacks: [{ id: 'a1', targetId: 't1', mode: 'rule', bonus: '', targetAcOverride: null, result: null, manualHit: false }],
    })
    expect(allMiss).toEqual([])
  })

  it('computes multi-ray attack multiplier and onSave multipliers correctly', () => {
    const atkPrep = makePrep('attack')
    const rays: AttackEntryState[] = [
      { id: 'r1', targetId: 'e1', mode: 'rule', bonus: '', targetAcOverride: null, result: null, manualHit: true },
      { id: 'r2', targetId: 'e1', mode: 'rule', bonus: '', targetAcOverride: null, result: null, manualHit: true },
      { id: 'r3', targetId: 'e1', mode: 'rule', bonus: '', targetAcOverride: null, result: null, manualHit: false },
    ]
    expect(multiplierForTarget('e1', atkPrep, rays, [])).toBe(2)

    for (const [onSave, expected] of [['half', 0.5], ['none', 0], ['full', 1]] as const) {
      const savePrep = makePrep('save', { onSave })
      const saves: SaveEntryState[] = [{ actorId: 'e1', actorName: '哥布林', mode: 'rule', result: null, manualPassed: true }]
      expect(multiplierForTarget('e1', savePrep, [], saves)).toBe(expected)
      expect(multiplierForTarget('e1', savePrep, [], [{ ...saves[0]!, manualPassed: false }])).toBe(1)
    }
  })

  it('persists autoMode and builds summary chat text', () => {
    expect(loadWorkflowAutoMode()).toBe(false)
    saveWorkflowAutoMode(true)
    expect(loadWorkflowAutoMode()).toBe(true)

    const prep = makePrep('save', { hasEffects: true })
    const targetsMap: Record<string, WorkflowTargetSnapshot> = {
      e1: { actorId: 'e1', name: '地精', category: 'enemy', ac: 15, hp: { value: 7, max: 7, temp: 0, effectiveMax: 7 }, concentrationCount: 1, concentrationEffects: [{ id: 'c1', label: '祝福术' }], traits: { di: [], dr: [], dv: [], ci: [] } },
    }
    const text = buildWorkflowSummaryLine({
      prep,
      targetsMap,
      attacks: [],
      saves: [{ actorId: 'e1', actorName: '地精', mode: 'rule', result: null, manualPassed: false }],
      checks: [],
      utilityResult: null,
      damageResult: { isCritical: false, isHealing: false, isTempHp: false, total: 10, formula: '2d6+3', parts: [] },
      previews: [{ actorId: 'e1', actorName: '地精', hpBefore: 7, hpAfter: 0, max: 7, tempBefore: 0, tempAfter: 0, appliedAmount: 10, tempApplied: 0, rows: [], concentrationCheck: { dc: 10, lost: 7, effectIds: ['c1'] } }],
      concStates: { e1: { mode: 'rule', bonus: '', result: null, manualPassed: false } },
      appliedEffects: { e1: ['eff1'] },
      applyToTargets: true,
    })
    expect(text).toContain('盖尔 使用「测试物品 · 测试活动」')
    expect(text).toContain('地精 HP 7→0')
    expect(text).toContain('专注打断')
    expect(text).toContain('效果+曳光弹标记')
  })
})
