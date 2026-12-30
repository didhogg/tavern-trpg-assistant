/* eslint-disable @typescript-eslint/no-explicit-any -- 物品附带法术形状原样 */
import { describe, expect, it } from 'vitest'
import { spellItemCharges, type ChargeItemLike } from '../../../src/rules/kernel/frame/spell-charges'

const castActivity = (source: ChargeItemLike, display = true) => {
  const act: any = { id: 'cast', type: 'cast', displayInSpellbook: display, item: source, consumption: { targets: [] } }
  source.system = { ...(source.system ?? {}), activities: { getByType: (t: string) => t === 'cast' ? [act] : [], contents: [act], get: () => act, [Symbol.iterator]: () => [act][Symbol.iterator]() } }
  return act
}
const item = (id: string, type: string, system: Record<string, any> = {}): ChargeItemLike => ({ id, type, name: id, system: { equipped: true, ...system }, flags: { 'tavern-trpg': { named: true } } })
const spell = (id: string, sourceId: string, act: any, opts: Record<string, any> = {}): ChargeItemLike => ({
  id, type: 'spell', name: id, system: { linkedActivity: { id: 'l1', type: 'cast', displayInSpellbook: true, item: act.item, consumption: { targets: [{ type: 'itemUses', target: sourceId }] }, ...opts } },
})
const nameOf = (it: ChargeItemLike): string => String(it.name ?? it.id)

describe('页头物品充能：只出生效的附带法术、用物品自己次数池的', () => {
  const staff = item('staff', 'weapon', { equipped: true, attunement: 'required', attuned: true, uses: { max: 10, spent: 2 } })
  const wand = item('wand', 'wand', { equipped: true, uses: { max: 3, spent: 0 } })
  const actStaff = castActivity(staff)
  const actWand = castActivity(wand)
  const spellA = spell('spellA', 'staff', actStaff)
  const spellB = spell('spellB', 'staff', actStaff)
  const spellW = spell('spellW', 'wand', actWand)

  it('生效的附赠法术组按来源物品合成一格，次数 value 用 spent 算；附带法术名都带上', () => {
    const out = spellItemCharges([staff, wand, spellA, spellB, spellW], nameOf)
    expect(out).toEqual([
      { itemId: 'staff', name: 'staff', value: 8, max: 10, spells: ['spellA', 'spellB'] },
      { itemId: 'wand', name: 'wand', value: 3, max: 3, spells: ['spellW'] },
    ])
  })
  it('卸下 / 未生效 / 未同调 / 不是共用物品次数池 / max=0 都不出', () => {
    staff.system!.attuned = false
    expect(spellItemCharges([staff, spellA], nameOf)).toEqual([])
    staff.system!.attunement = 'optional'
    expect(spellItemCharges([staff, spellA], nameOf)).toHaveLength(1)
    staff.system!.attunement = 'required'
    staff.system!.attuned = true
    staff.system!.equipped = false
    expect(spellItemCharges([staff, wand, spellA, spellW], nameOf).map((x) => x.itemId)).toEqual(['wand'])
    staff.system!.equipped = true
    ;(spellA.system!.linkedActivity as any).displayInSpellbook = false
    expect(spellItemCharges([staff, spellA], nameOf)).toEqual([])
    ;(spellA.system!.linkedActivity as any).displayInSpellbook = true
    const own = spell('own', 'staff', actStaff, { consumption: { targets: [{ type: 'activityUses' }] } })
    expect(spellItemCharges([staff, own], nameOf)).toEqual([])
    staff.system!.uses.max = 0
    expect(spellItemCharges([staff, spellA], nameOf)).toEqual([])
  })
})
