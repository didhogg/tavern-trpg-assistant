import { describe, expect, it } from 'vitest'
import { usageOf } from '../../src/stores/action-workflow'
import type { WorkflowPrepareResult } from '../../src/rules/kernel/workflow-types'

function prep(resources: WorkflowPrepareResult['resources']): WorkflowPrepareResult {
  return {
    actorId: 'a', actorName: '甲', itemId: 'i', itemName: '物品', itemType: 'spell', spellLevel: 1, spellLevelFixed: false, activities: [],
    selected: { id: 'act', name: '施法', type: 'save', resolvedType: 'save', activationLabel: '动作', rangeLabel: '', targetLabel: '', isSpell: true, isHeal: false, hasAttack: false, hasSave: true, hasDamage: false, hasCheck: false, hasFormula: false, degraded: false, degradedReason: null },
    effectiveActivityId: 'act', linkedActorItemId: 'staff',
    usage: {
      spellSlot: null, scaling: 0, scalingValue: 1, scalingMax: null, hasScalingNumber: false, consumeAction: false, hasActionConsume: false,
      actionLabel: null, actionWarn: false, consumeSpellSlot: false, hasSpellSlotConsume: false, consumeResources: [], causeResources: [],
      concentrationBegin: false, concentrationEnd: null, attackMode: '', ammunition: '',
    },
    slotOptions: [], resources, attackModes: [], ammunitionOptions: [],
    concentration: { requires: false, limit: 1, mustReplace: false, activeEffects: [] },
    targetHint: { selfOnly: false, count: null, typeLabel: '' },
    blockers: [],
  }
}

describe('usageOf：来源消耗清单为空也照实交空数组', () => {
  it('有 cause.resources 这类项时交数组（空数组也交），没有时才 undefined', () => {
    const res = [{ keyPath: 'cause.resources' as const, index: 0, label: '用火焰法杖 3 点充能', hint: '', checked: false, warn: false, warnText: null, hasCost: true }]
    const withCause = prep(res)
    withCause.usage.causeResources = []
    expect(usageOf(withCause, { causeResources: [] }).causeResources).toEqual([])
    const checked = prep(res)
    checked.usage.causeResources = [0]
    expect(usageOf(checked, {}).causeResources).toEqual([0])
    const noCause = prep([{ ...res[0]!, keyPath: 'consume.resources' as const }])
    expect(usageOf(noCause, { causeResources: [] }).causeResources).toBeUndefined()
  })
})
