import { describe, expect, it } from 'vitest'
import {
  activitiesShowOwnOne, buttonHint, buttonLabel, isBlocked, itemRowUseState, maxPriceTokens, useButtonParts,
  type UseCost,
} from '../../src/ui/person/use-button-text'

const cost = (over: Partial<UseCost> = {}): UseCost => ({
  kind: 'item', itemId: 'staff', activityId: null, poolName: '火焰法杖', poolType: 'weapon',
  amount: 3, formula: '', left: 10, max: 10, own: false, enough: true, ...over,
})
const label = (verb: '施' | '用', costs: UseCost[], extra: Record<string, unknown> = {}) =>
  buttonLabel(useButtonParts({ verb, costs, ...extra }))

describe('UseButton：按钮上写什么（§5.2 表）', () => {
  it('没有花费 → 施；只花自己 1 次（own 或 activity）→ 施；特性短名 → 用 1 气；其他 → ⚡3 / ⚡1d4；两池依次排', () => {
    expect(label('施', [])).toBe('施')
    expect(label('用', [])).toBe('用')
    expect(label('施', [cost({ own: true, amount: 1 })])).toBe('施')
    expect(label('施', [cost({ kind: 'activity', own: false, amount: 1, activityId: 'a1' })])).toBe('施')
    expect(label('用', [cost({ poolType: 'feat', poolName: '气', amount: 1, own: false })])).toBe('用 1 气')
    expect(label('施', [cost({ amount: 3, own: false })])).toBe('施 ⚡3')
    expect(label('施', [cost({ amount: null, formula: '1d4' })])).toBe('施 ⚡1d4')
    expect(label('用', [cost({ amount: 2 }), cost({ itemId: 'other', poolName: '另一个', amount: 1, own: false, kind: 'item' })])).toBe('用 ⚡2 ⚡1')
  })

  it('同一件物品几条动作花费不一样时，花自己 1 的也写 ⚡1；同花费时不写', () => {
    const ownOne = cost({ own: true, amount: 1 })
    expect(label('用', [ownOne])).toBe('用')
    expect(label('用', [ownOne], { showOwnOne: true })).toBe('用 ⚡1')
    expect(label('用', [ownOne], { hidePrice: true })).toBe('用')
  })
})

describe('UseButton：提示句与变灰', () => {
  it('够 / 不够 / 自己的用完 / 恢复说明 / 只花自己1次够的不提示', () => {
    expect(buttonHint({ verb: '施', name: '火球术', costs: [cost({ left: 3, amount: 3 })] })).toBe('火焰法杖剩 3，这次用 3')
    expect(buttonHint({ verb: '施', name: '火墙术', costs: [cost({ left: 3, amount: 4, enough: false })] })).toBe('火焰法杖剩 3，这次用 4，不够')
    const self = cost({ kind: 'activity', itemId: 'spell', poolName: '某戒指', activityId: 'a1', own: false, left: 0, max: 1, amount: 1, enough: false })
    expect(buttonHint({ verb: '施', name: '隐形术', costs: [self] })).toBe('隐形术已用完')
    expect(buttonHint({ verb: '施', name: '隐形术', costs: [self], recovery: ['黎明'] })).toBe('隐形术已用完，黎明恢复')
    expect(buttonHint({ verb: '施', name: '隐形术', costs: [self], recovery: ['5–6 恢复'] })).toBe('隐形术已用完，掷到 5–6 恢复')
    expect(buttonHint({ verb: '施', name: '隐形术', costs: [self], recovery: ['6 恢复'] })).toBe('隐形术已用完，掷到 6 恢复')
    expect(buttonHint({ verb: '用', name: '攻击', costs: [cost({ own: true, amount: 1, left: 5, max: 5 })] })).toBe('')
    expect(buttonHint({ verb: '用', name: '疾风连击', costs: [cost({ poolType: 'feat', poolName: '气', amount: 1, own: false, left: 2, max: 2 })] })).toBe('气剩 2，这次用 1')
  })

  it('costs 里有一条 enough 为假就灰', () => {
    expect(isBlocked([cost({ enough: true })])).toBe(false)
    expect(isBlocked([cost({ enough: true }), cost({ enough: false })])).toBe(true)
    expect(isBlocked([])).toBe(false)
  })
})

describe('行上 / 展开区几条动作汇总', () => {
  const act = (id: string, amount: number, extra: Record<string, unknown> = {}) => ({
    id, type: 'attack', hidden: false, canUse: true, costs: [cost({ amount, own: true, left: 2, max: 3, enough: amount <= 2 })], ...extra,
  })
  it('花费都一样才写价格；不一样就不写；所有动作都不够才变灰', () => {
    const same = itemRowUseState({ type: 'weapon' }, { allActivities: [act('a', 1), act('b', 1)] })
    expect(same.showPrice).toBe(true)
    expect(same.costs.map((c) => c.amount)).toEqual([1])
    expect(same.showOwnOne).toBe(false)
    const diff = itemRowUseState({ type: 'weapon' }, { allActivities: [act('a', 1), act('b', 3)] })
    expect(diff.showPrice).toBe(false)
    expect(diff.costs).toEqual([])
    expect(diff.showOwnOne).toBe(true)
    const allShort = itemRowUseState({ type: 'weapon' }, { allActivities: [act('a', 3), act('b', 4)] })
    expect(allShort.showPrice).toBe(false)
    expect(isBlocked(allShort.costs)).toBe(true)
    const oneOk = itemRowUseState({ type: 'weapon' }, { allActivities: [act('a', 3), act('b', 1)] })
    expect(oneOk.showPrice).toBe(false)
    expect(isBlocked(oneOk.costs)).toBe(false)
    expect(activitiesShowOwnOne([act('a', 1), act('b', 3)])).toBe(true)
    expect(activitiesShowOwnOne([act('a', 1), act('b', 1)])).toBe(false)
  })
  it('火墙术这类附带法术只看 spellSlot 为真的动作，写 ⚡4', () => {
    const item = { type: 'spell', system: { activities: { a: { consumption: { spellSlot: true } }, b: { consumption: { spellSlot: false } } } } }
    const ctx = { linked: { itemId: 'staff', shared: true, uses: null, recovery: [] }, allActivities: [
      { id: 'a', hidden: false, canUse: true, costs: [cost({ amount: 4, left: 3, enough: false })] },
      { id: 'b', hidden: false, canUse: true, costs: [] },
    ] }
    const st = itemRowUseState(item, ctx)
    expect(st.costs.map((c) => c.amount)).toEqual([4])
    expect(isBlocked(st.costs)).toBe(true)
  })
  it('宽度：0 个价格 0，1 个价格 1，2 个价格 2', () => {
    expect(maxPriceTokens([{ costs: [] }])).toBe(0)
    expect(maxPriceTokens([{ costs: [cost({ amount: 3 })] }])).toBe(1)
    expect(maxPriceTokens([{ costs: [cost({ amount: 2 }), cost({ amount: 1 })] }])).toBe(2)
  })
})
