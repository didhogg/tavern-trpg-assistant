import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ActionCardInfo, ActionReport, WorkflowPrepareResult } from '../../src/rules/kernel/workflow-types'
import {
  attackRows, buildView, buildWorkflowSummaryLine, computeIncompleteRollBlockers, computeWorkflowBlockers,
  hasTargetDelta, isGenericActivityName, loadWorkflowAutoMode, saveWorkflowAutoMode, stepsForView, stepTitle,
} from '../../src/stores/action-workflow-helpers'
import * as R from '../../src/stores/action-workflow-recipe'
import { executeRecipeAttempt } from '../../src/stores/action-workflow'

function makePrep(): WorkflowPrepareResult {
  return {
    actorId: 'caster1', actorName: '盖尔', itemId: 'item1', itemName: '测试物品', itemType: 'spell', spellLevel: 1, spellLevelFixed: false, activities: [],
    selected: {
      id: 'act1', name: '测试活动', type: 'utility', resolvedType: 'utility', activationLabel: '动作', rangeLabel: '60尺', targetLabel: '1 生物',
      isSpell: true, isHeal: false, hasAttack: false, hasSave: false, hasDamage: false, hasCheck: false, hasFormula: false, degraded: false, degradedReason: null,
    },
    effectiveActivityId: 'act1', linkedActorItemId: null,
    usage: {
      spellSlot: 'spell1', scaling: 0, scalingValue: 1, scalingMax: null, hasScalingNumber: false, consumeAction: false, hasActionConsume: false,
      actionLabel: null, actionWarn: false, consumeSpellSlot: true, hasSpellSlotConsume: true, consumeResources: [], causeResources: [],
      concentrationBegin: false, concentrationEnd: null, attackMode: '', ammunition: '',
    },
    slotOptions: [{ value: 'spell1', label: '1环 (2/2)', level: 1, available: 2, max: 2, disabled: false, type: 'spell' }],
    resources: [], attackModes: [], ammunitionOptions: [],
    concentration: { requires: false, limit: 1, mustReplace: false, activeEffects: [] },
    targetHint: { selfOnly: false, count: 1, typeLabel: '1 生物' },
    blockers: [],
  }
}

/** 官方卡按钮 → 卡片信息（与内核 action-card 的分类一致）。 */
function card(buttons: string[], extra: Partial<ActionCardInfo> = {}): ActionCardInfo {
  const has = (a: string) => buttons.includes(a)
  return {
    activityId: 'act1', activityType: 'x', activityName: '测试活动', itemName: '测试物品', buttons,
    hasAttack: has('rollAttack'), hasSave: has('rollSave'), hasCheck: has('rollCheck'), hasDamage: has('rollDamage') || has('rollHealing'),
    hasFormula: has('rollFormula'), isHeal: has('rollHealing'),
    saveSpec: has('rollSave') ? { abilities: [{ key: 'dex', label: '敏捷' }], dc: 13, onSave: 'half', onSaveLabel: '豁免通过半伤' } : null,
    checkSpec: null, utilitySpec: null, healSpec: null, damageHint: '', damageChoices: [], effects: [], enchant: null, form: false,
    mapActions: [], unsupported: [], scaling: 0, spellLevel: 1, ...extra,
  }
}

function emptyReport(c: ActionCardInfo | null): ActionReport {
  return { card: c, blocked: [], attacks: [], damages: {}, saves: [], checks: [], formula: null, targets: [], enchanted: null, formApplied: [], casterSummary: [], casterName: '盖尔', itemName: '测试物品', activityName: '测试活动' }
}

describe('P7-11 行动向导：步骤跟官方卡按钮走、选择单按道清骰点、战报取整机回报', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
  })
  afterEach(() => { vi.unstubAllGlobals() })

  it('步骤来自卡上按钮；只有地图按钮时只剩准备与汇总并写明需要地图', () => {
    const prep = makePrep()
    expect(stepsForView(buildView(prep, card(['rollAttack', 'rollDamage'])))).toEqual(['config', 'targets', 'check', 'damage', 'summary'])
    expect(stepsForView(buildView(prep, card(['rollSave', 'rollDamage', 'placeTemplate'])))).toEqual(['config', 'targets', 'check', 'damage', 'summary'])
    expect(stepsForView(buildView(prep, card([], { effects: [{ id: 'e1', name: '法师护甲', img: null, durationLabel: '8 小时' }] })))).toEqual(['config', 'targets', 'effects', 'summary'])
    const summon = buildView(prep, card(['placeSummons'], { mapActions: [{ action: 'placeSummons', label: '放置召唤物', data: {} }] }))
    expect(stepsForView(summon)).toEqual(['config', 'summary'])
    expect(summon.selected.degraded).toBe(true)
    expect(summon.selected.degradedReason).toContain('需要地图：放置召唤物')
    expect(stepTitle('check', buildView(prep, card(['rollSave'])))).toBe('豁免')
    expect(stepTitle('damage', buildView(prep, card(['rollHealing'])))).toBe('治疗')
  })

  it('选择单：换目标跟着那一发搬骰点；改一发只清那一发；用法一变全清', () => {
    let r = R.newRecipe('c', 'i', 'a', {})
    r = R.setTargets(r, ['e1', 'e2'], true)
    r = R.requestLanes(r, ['attack:0', 'attack:1', 'damage:1', 'save:e2'])
    r = R.addPoint(R.addPoint(r, 'attack:1', 17), 'damage:1', 6)
    // 去掉 e1：第 2 发（打 e2）变成第 1 发，骰点跟着走
    const moved = R.setTargets(r, ['e2'], true)
    expect(moved.attacks.map((a) => a.targetId)).toEqual(['e2'])
    expect(moved.lanes['attack:0']).toEqual([17])
    expect(moved.lanes['damage:0']).toEqual([6])
    expect(moved.lanes['attack:1']).toBeUndefined()
    // 只改手判：骰点不动；改优劣势：重掷这一发
    expect(R.updateAttack(moved, 0, { manualHit: false }).lanes['attack:0']).toEqual([17])
    expect(R.updateAttack(moved, 0, { mode: 'adv' }).lanes['attack:0']).toBeUndefined()
    // 去掉离场人的豁免道
    expect(R.setTargets(r, ['e1'], false).lanes['save:e2']).toBeUndefined()
    // 法术位 / 升环一变：所有骰道作废
    expect(R.setUsage(moved, { spellSlot: 'spell2' }, 'a').lanes).toEqual({})
    expect(R.touchedOf({ ...moved, enchant: { actorId: 'x', itemId: 'y' } })).toEqual(['c', 'e2', 'x'])
  })

  it('缺项：未选目标、官方不让用；每发命中都要有伤害', () => {
    const prep = makePrep()
    const v = buildView(prep, card(['rollAttack', 'rollDamage']))
    const steps = stepsForView(v)
    const r = R.setTargets(R.newRecipe('c', 'i', 'a', {}), [], true)
    const rep = { ...emptyReport(v as unknown as ActionCardInfo), blocked: ['法术位不足'] }
    expect(computeWorkflowBlockers(v, rep, steps, r, false).map((b) => b.field)).toEqual(['use', 'targetsList'])
    expect(computeWorkflowBlockers(v, null, steps, r, true).map((b) => b.field)).toEqual([])
    const hit = R.updateAttack(r, 0, { manualHit: true })
    expect(computeIncompleteRollBlockers(v, steps, attackRows(hit, null), [], [], null).map((b) => b.field)).toEqual(['damageRoll'])
    const miss = R.updateAttack(r, 0, { manualHit: false })
    expect(computeIncompleteRollBlockers(v, steps, attackRows(miss, null), [], [], null)).toEqual([])
  })

  it('自动模式偏好与战报（每发伤害、AC 变化、效果、专注都取自回报）', () => {
    expect(loadWorkflowAutoMode()).toBe(false)
    saveWorkflowAutoMode(true)
    expect(loadWorkflowAutoMode()).toBe(true)
    const c = card(['rollAttack', 'rollDamage'])
    const v = buildView(makePrep(), c)
    const r = R.setTargets(R.newRecipe('c', 'i', 'a', {}), ['e1'], true)
    const rep: ActionReport = {
      ...emptyReport(c),
      attacks: [{ index: 0, targetId: 'e1', formula: '1d20+5', total: 18, targetAc: 15, hit: true, natural: null, isCritical: false, isFumble: false, mode: 'normal', dice: [], effectiveHit: true, critical: false }],
      damages: { 'damage:0': { isCritical: false, isHealing: false, isTempHp: false, total: 9, formula: '1d8+4', parts: [] } },
      targets: [{
        actorId: 'e1', actorName: '地精', hpBefore: 7, hpAfter: 0, max: 7, tempBefore: 0, tempAfter: 0, appliedAmount: 9, tempApplied: 0, rows: [],
        concentrationCheck: { dc: 10, lost: 7, effectIds: ['c1'] }, multiplier: 1, acBefore: 15, acAfter: 13, conc: null, concentrationEnded: true,
        effectsApplied: [{ name: '法师护甲', refreshed: false }],
      }],
    }
    const text = buildWorkflowSummaryLine(v, rep, r, { e1: '地精' })
    expect(text).toContain('盖尔 使用「测试物品 · 测试活动」')
    expect(text).toContain('地精 命中 18（中） 伤害 9（1d8+4）')
    expect(text).toContain('地精 HP 7→0·AC 15→13·专注打断·效果+法师护甲')
  })

  it('无变化目标不输出 HP 7→7；通用占位名「效用/功能/Utility」不拼在标题后', () => {
    expect(isGenericActivityName('效用')).toBe(true)
    expect(isGenericActivityName('功能')).toBe(true)
    expect(isGenericActivityName('Utility')).toBe(true)
    expect(isGenericActivityName('饮用')).toBe(false)

    const prep = makePrep()
    prep.itemName = '奥术回想'
    prep.selected.name = '效用'
    const c = card(['rollFormula'], { itemName: '奥术回想', activityName: '效用' })
    const v = buildView(prep, c)
    const r = R.setTargets(R.newRecipe('c', 'i', 'a', {}), ['c'], false)
    const unchanged = {
      actorId: 'c', actorName: '爱丽丝', hpBefore: 7, hpAfter: 7, max: 14, tempBefore: 0, tempAfter: 0,
      appliedAmount: 0, tempApplied: 0, rows: [], concentrationCheck: null, multiplier: 1,
      acBefore: 12, acAfter: 12, conc: null, concentrationEnded: false, effectsApplied: [],
    }
    expect(hasTargetDelta(unchanged)).toBe(false)
    const text = buildWorkflowSummaryLine(v, { ...emptyReport(c), formula: { isCritical: false, isHealing: false, isTempHp: false, total: 10, formula: '1d20', parts: [] }, targets: [unchanged] }, r, { c: '爱丽丝' })
    expect(text).toContain('【盖尔 使用「奥术回想」】')
    expect(text).not.toContain('· 效用')
    expect(text).not.toContain('HP 7→7')
    expect(text).not.toContain('目标变化')

    const onlyTemp = { ...unchanged, tempAfter: 5, tempApplied: 5 }
    expect(hasTargetDelta(onlyTemp)).toBe(true)
    const tempText = buildWorkflowSummaryLine(v, { ...emptyReport(c), targets: [onlyTemp] }, r, { c: '爱丽丝' })
    expect(tempText).toContain('目标变化：爱丽丝 临时 0→5')
    expect(tempText).not.toContain('HP 7→7')
  })

  it('executeRecipeAttempt：attempt() 抛异常时先 cancel 再原样重抛；commit 成功时绝不误调 cancel', async () => {
    const start = R.setTargets(R.newRecipe('alice', 'potion1', 'heal1', {}), ['bob'], false)
    const cancelled: string[][] = []
    const confirmed: number[] = []
    await expect(executeRecipeAttempt({
      ownerKey: 'k1',
      commit: false,
      start,
      attempt: async () => { throw new Error('boom-from-attempt') },
      cancel: async (_k, touched) => { cancelled.push(touched) },
      confirm: async (_k, ch) => { confirmed.push(ch.length) },
      takeDie: async () => 4,
    })).rejects.toThrow('boom-from-attempt')
    expect(cancelled).toEqual([['alice', 'bob']])
    expect(confirmed).toEqual([])

    const cancelled2: string[][] = []
    const confirmed2: number[] = []
    const out = await executeRecipeAttempt({
      ownerKey: 'k1',
      commit: true,
      start,
      attempt: async () => ({
        outcome: { status: 'complete', result: emptyReport(card(['rollHealing'])) },
        changes: [{ action: 'delete', type: 'Item', pack: null, parentUuid: 'Actor.alice', data: { _id: 'potion1' } }],
      }),
      cancel: async (_k, touched) => { cancelled2.push(touched) },
      confirm: async (_k, ch) => { confirmed2.push(ch.length) },
      takeDie: async () => 4,
    })
    expect(out.report.blocked).toEqual([])
    expect(cancelled2).toEqual([])
    expect(confirmed2).toEqual([1])
  })
})
