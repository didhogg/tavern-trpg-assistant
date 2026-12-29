/* eslint-disable @typescript-eslint/no-explicit-any -- 最小官方对象替身 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { resolveWorkflowActivity } from '../../src/rules/kernel/frame/workflow-helpers'
import { workflowPrepareCommand } from '../../src/rules/kernel/frame/workflow-prepare'

const g = globalThis as any
beforeAll(() => { g.CONFIG = { DND5E: { activityActivationTypes: {}, spellLevels: { 4: '四环' } } }; g.game = { i18n: { localize: (s: string) => s, format: (s: string) => s }, settings: { get: () => false } } })
afterAll(() => { vi.unstubAllGlobals() })

function collection<T extends { id: string }>(list: T[]) {
  return { contents: list, get: (id: string) => list.find((x) => x.id === id), [Symbol.iterator]: () => list[Symbol.iterator]() }
}
function itemOf(id: string, type: string, activities: any[], system: any = {}, actor?: any) {
  let bound = actor
  const item: any = { id, name: id, type, system: { ...system, activities: collection(activities) }, getFlag: () => undefined }
  for (const a of activities) a.item = item
  Object.defineProperty(item, 'actor', { get: () => bound, set: (v) => { bound = v }, configurable: true })
  for (const a of activities) Object.defineProperty(a, 'actor', { get: () => bound, set: (v) => { bound = v }, configurable: true })
  return item
}
function actorWith(items: any[]) {
  const map = new Map(items.map((i) => [i.id, i]))
  return { id: 'hero', items: { get: (id: string) => map.get(id), has: (id: string) => map.has(id), [Symbol.iterator]: () => map.values() }, system: { spells: {} }, concentration: { effects: [] } }
}

describe('resolveWorkflowActivity：施放窗口认来源', () => {
  it('从附带法术点：认出来源动作，有效物品和动作不变', () => {
    const castAct: any = { id: 'cast1', type: 'cast', consumption: { targets: [{ type: 'itemUses', target: '', value: '3' }], spellSlot: false } }
    const spellAct: any = { id: 'fire1', type: 'save', consumption: { spellSlot: true, targets: [] }, isSpell: true, isHidden: false, canUse: true }
    const actor: any = actorWith([])
    const staff = itemOf('staff1', 'weapon', [castAct], {}, actor)
    const spell = itemOf('spell1', 'spell', [spellAct], { level: 3, linkedActivity: castAct }, actor)
    actor.items = { get: (id: string) => (id === 'staff1' ? staff : id === 'spell1' ? spell : undefined) }
    const ctx = resolveWorkflowActivity(actor, 'spell1', 'fire1')
    expect(ctx.sourceItem).toBe(spell)
    expect(ctx.effectiveItem).toBe(spell)
    expect(ctx.effectiveActivity).toBe(spellAct)
    expect(ctx.linkedCauseActivity).toBe(castAct)
  })

  it('普通法术：没有来源', () => {
    const act: any = { id: 'a1', type: 'save', isSpell: true, isHidden: false, canUse: true }
    const actor: any = actorWith([])
    const spell = itemOf('spell1', 'spell', [act], { level: 1 }, actor)
    actor.items = { get: (id: string) => (id === 'spell1' ? spell : undefined) }
    const ctx = resolveWorkflowActivity(actor, 'spell1', 'a1')
    expect(ctx.linkedCauseActivity).toBeNull()
    expect(ctx.effectiveActivity).toBe(act)
  })

  it('cast 与 forward 分支照旧', () => {
    const cachedAct: any = { id: 'ca1', type: 'save', isSpell: true, isHidden: false, canUse: true }
    const cached = itemOf('cached1', 'spell', [cachedAct], { level: 2 })
    const castAct: any = { id: 'cast1', type: 'cast', isHidden: false, canUse: true, cachedSpell: cached }
    const forwardTarget: any = { id: 't1', type: 'damage', isHidden: false, canUse: true }
    const forwardAct: any = { id: 'f1', type: 'forward', isHidden: false, canUse: true, activity: { id: 't1' } }
    const weapon = itemOf('w1', 'weapon', [castAct, forwardTarget, forwardAct])
    const actor: any = actorWith([])
    weapon.actor = actor; cached.actor = actor
    castAct.actor = actor; forwardAct.actor = actor; forwardTarget.actor = actor
    actor.items = { get: (id: string) => (id === 'w1' ? weapon : undefined) }
    const cast = resolveWorkflowActivity(actor, 'w1', 'cast1')
    expect(cast.linkedCauseActivity).toBe(castAct)
    expect(cast.effectiveItem).toBe(cached)
    expect(cast.effectiveActivity).toBe(cachedAct)
    const fwd = resolveWorkflowActivity(actor, 'w1', 'f1')
    expect(fwd.linkedCauseActivity).toBe(forwardAct)
    expect(fwd.effectiveActivity).toBe(forwardTarget)
    expect(fwd.effectiveItem).toBe(weapon)
  })
})

describe('workflowPrepare：火墙术第三条动作不再带来源花费', () => {
  function setup() {
    const labels = () => ({})
    const costTarget: any = { type: 'itemUses', target: '', value: '4', hasZeroCost: () => false, getConsumptionLabels: () => ({ label: '用火墙术 4 点充能', hint: '', warn: false }) }
    const castAct: any = {
      id: 'cast1', type: 'cast', isHidden: false, canUse: true, consumption: { targets: [costTarget], spellSlot: false, scaling: {} },
      spell: { level: 4 }, labels: labels(), metadata: {},
    }
    const ongoing: any = {
      id: 'third', type: 'damage', isHidden: false, canUse: true, isSpell: true,
      consumption: { targets: [], spellSlot: false, scaling: {} }, requiresSpellSlot: false, activation: { type: 'action', value: 1 }, labels: labels(), target: {}, metadata: {},
      _prepareUsageConfig: () => ({}), damage: { parts: [] },
    }
    const slotAct: any = { ...ongoing, id: 'fire', consumption: { targets: [], spellSlot: true, scaling: {} }, save: {} }
    const actor: any = actorWith([])
    const staff = itemOf('staff1', 'weapon', [castAct], {}, actor)
    const spell = itemOf('wall1', 'spell', [slotAct, ongoing], { level: 4, linkedActivity: castAct }, actor)
    actor.items = { get: (id: string) => (id === 'wall1' ? spell : id === 'staff1' ? staff : undefined) }
    return { actor, spell, slotAct, ongoing }
  }
  it('spellSlot 为真的动作列出 source 的消耗；第三条（spellSlot 为假）清单为空', () => {
    const { actor, spell } = setup()
    const first = workflowPrepareCommand(actor, { itemId: 'wall1', activityId: 'fire' })
    expect(first.resources.some((r) => r.keyPath === 'cause.resources')).toBe(true)
    const third = workflowPrepareCommand(actor, { itemId: 'wall1', activityId: 'third' })
    expect(third.resources).toHaveLength(0)
    expect(spell.id).toBe('wall1')
  })
})
