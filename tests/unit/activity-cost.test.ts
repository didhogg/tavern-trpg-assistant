/* eslint-disable @typescript-eslint/no-explicit-any -- 官方活动/物品对象替身 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { activityCosts, activityDisplay, linkedReady, recoveryTexts, singleUse } from '../../src/rules/kernel/frame/activity-cost'

const g = globalThis as any
beforeAll(() => {
  g.CONFIG = {
    DND5E: {
      limitedUsePeriods: {
        lr: { label: '长休', abbreviation: 'LR' }, sr: { label: '短休', abbreviation: 'SR' },
        day: { label: '日', abbreviation: 'LR' }, dawn: { label: '黎明' }, dusk: { label: '黄昏' },
      },
    },
  }
  g.game = { i18n: { localize: (s: string) => s, has: () => false, translations: {}, _fallback: {} } }
})
afterAll(() => { vi.unstubAllGlobals() })

const roll = (value: string) => {
  const dice = /d\d+/i.test(value)
  const total = dice ? NaN : Number(value)
  return { isDeterministic: !dice, formula: dice ? `0 + ${value}` : `0 + ${value}`, evaluateSync: () => ({ total }) }
}
const target = (type: string, value: string, extra: Record<string, unknown> = {}) => ({
  type, target: '', value, combatOnly: false, resolveCost: () => roll(value), ...extra,
})
function item(id: string, type: string, uses: any = {}, extra: Record<string, unknown> = {}) {
  return { id, name: id, type, system: { uses, ...extra }, flags: {} }
}
function activity(id: string, owner: any, targets: any[], extra: Record<string, unknown> = {}) {
  return { id, type: 'cast', item: owner, actor: owner.actor, consumption: { targets, spellSlot: false }, uses: null, ...extra }
}
function actorWith(items: any[]) {
  const map = new Map(items.map((i) => [i.id, i]))
  return { id: 'hero', inCombat: false, items: { get: (id: string) => map.get(id), has: (id: string) => map.has(id) } }
}
function bind(actor: any, items: any[]) {
  for (const i of items) i.actor = actor
  actor.items = { get: (id: string) => items.find((i) => i.id === id), has: (id: string) => items.some((i) => i.id === id) }
}

describe('activityCosts：花多少、够不够、来自谁', () => {
  it('火焰法杖三条 cast 动作分别是 1 / 3 / 4，扣的是法杖自己', () => {
    const staff = item('staff', 'weapon', { value: 10, max: 10, spent: 0 })
    const actor = actorWith([staff]); bind(actor, [staff])
    const costs = [1, 3, 4].map((n, i) => activityCosts(activity(`a${i}`, staff, [target('itemUses', String(n))]))[0])
    expect(costs.map((c) => c!.amount)).toEqual([1, 3, 4])
    expect(costs.every((c) => c!.kind === 'item' && c!.itemId === 'staff' && c!.activityId === null && c!.own === true)).toBe(true)
    expect(costs.every((c) => c!.left === 10 && c!.max === 10 && c!.enough === true && c!.poolType === 'weapon')).toBe(true)
  })

  it('没有花费（跳跃戒指）与 0 点都不收；材料、法术位、生命骰不收', () => {
    const ring = item('ring', 'equipment', {});
    const actor = actorWith([ring]); bind(actor, [ring])
    expect(activityCosts(activity('a', ring, []))).toEqual([])
    expect(activityCosts(activity('a', ring, [target('itemUses', '0')]))).toEqual([])
    expect(activityCosts(activity('a', ring, [target('material', '1'), target('spellSlots', '1'), target('hitDice', '1'), target('attribute', '1')]))).toEqual([])
  })

  it('动作自己的次数（activityUses）与指向别的物品（itemUses target 有值）', () => {
    const feat = item('feat1', 'feat', { value: 3, max: 3 });
    const wand = item('wand1', 'weapon', { value: 2, max: 7 });
    const actor = actorWith([feat, wand]); bind(actor, [feat, wand])
    const act: any = { id: 'strike', type: 'save', item: feat, actor, uses: { value: 1, max: 4, spent: 3 }, consumption: { targets: [target('activityUses', '2')] } }
    const [own] = activityCosts(act)
    expect(own).toMatchObject({ kind: 'activity', itemId: 'feat1', activityId: 'strike', amount: 2, left: 1, max: 4, own: true, enough: false, poolType: 'feat' })
    const [other] = activityCosts({ id: 'a', type: 'cast', item: feat, actor, uses: null, consumption: { targets: [target('itemUses', '3', { target: 'wand1' })] } })
    expect(other).toMatchObject({ kind: 'item', itemId: 'wand1', activityId: null, amount: 3, left: 2, max: 7, own: false, enough: false })
  })

  it('目标找不到就跳过；骰子花费写原式子；同池相加；骰子合并整条 null', () => {
    const staff = item('staff', 'weapon', { value: 5, max: 5 }); const actor = actorWith([staff]); bind(actor, [staff])
    expect(activityCosts(activity('a', staff, [target('itemUses', '1', { target: 'missing' })]))).toEqual([])
    const [dice] = activityCosts(activity('a', staff, [target('itemUses', '1d4')]))
    expect(dice).toMatchObject({ amount: null, formula: '1d4', enough: true, left: 5 })
    const merged = activityCosts(activity('a', staff, [target('itemUses', '2'), target('itemUses', '1')]))
    expect(merged).toHaveLength(1)
    expect(merged[0]).toMatchObject({ amount: 3, enough: true })
    const mixed = activityCosts(activity('a', staff, [target('itemUses', '2'), target('itemUses', '1d4')]))
    expect(mixed).toHaveLength(1)
    expect(mixed[0]).toMatchObject({ amount: null, formula: '1d4' })
  })

  it('combatOnly 人物不在战斗跳过、在战斗才算；max 为空或 0 跳过；单条出错只跳该条并 warn 物品编号', () => {
    const staff = item('staff9', 'weapon', { value: 5, max: 5 }); const actor = actorWith([staff]); bind(actor, [staff])
    const combat = target('itemUses', '1', { combatOnly: true })
    expect(activityCosts(activity('a', staff, [combat]))).toEqual([])
    actor.inCombat = true
    expect(activityCosts(activity('a', staff, [combat]))).toHaveLength(1)
    actor.inCombat = false
    const zeroMax = item('zm', 'feat', { value: 1, max: 0 })
    const actor2 = actorWith([zeroMax]); bind(actor2, [zeroMax])
    expect(activityCosts(activity('a', zeroMax, [target('itemUses', '1')]))).toEqual([])
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const bad = target('itemUses', '1', { resolveCost: () => { throw Error('boom') } })
    const ok = target('itemUses', '2')
    const out = activityCosts(activity('a', staff, [bad, ok]))
    expect(out).toHaveLength(1)
    expect(out[0]!.amount).toBe(2)
    expect(warn.mock.calls.some((c) => String(c.join(' ')).includes('staff9'))).toBe(true)
    warn.mockRestore()
  })

  it('附带法术：spellSlot 为真时 = 来源花费 + 动作自己的；为假时只有自己的', () => {
    const staff = item('staff', 'weapon', { value: 4, max: 10 })
    const actor = actorWith([staff])
    const castAct: any = activity('cast1', staff, [target('itemUses', '3')])
    const spell = item('spell1', 'spell', {}, { linkedActivity: castAct })
    bind(actor, [staff, spell])
    const own = target('activityUses', '1')
    const spellAct: any = { id: 'fire', type: 'save', item: spell, actor, uses: { value: 2, max: 2 }, consumption: { targets: [own], spellSlot: true } }
    const costs = activityCosts(spellAct)
    expect(costs.map((c) => [c.kind, c.itemId, c.amount, c.own])).toEqual([['item', 'staff', 3, false], ['activity', 'spell1', 1, true]])
    spellAct.consumption.spellSlot = false
    expect(activityCosts(spellAct).map((c) => c.kind)).toEqual(['activity'])
  })
})

describe('次数四条：recoveryTexts / single / linkedReady', () => {
  it('recoveryTexts：长休、每天、公式、清空、5–6、6、取不到', () => {
    expect(recoveryTexts({ recovery: [{ period: 'lr', type: 'recoverAll' }] })).toEqual(['长休'])
    expect(recoveryTexts({ recovery: [{ period: 'sr', type: 'recoverAll' }] })).toEqual(['短休'])
    expect(recoveryTexts({ recovery: [{ period: 'day', type: 'recoverAll' }] })).toEqual(['每天'])
    expect(recoveryTexts({ recovery: [{ period: 'dawn', type: 'formula', formula: '1d6 + 4' }] })).toEqual(['黎明 +1d6 + 4'])
    expect(recoveryTexts({ recovery: [{ period: 'dusk', type: 'loseAll' }] })).toEqual(['黄昏清空'])
    expect(recoveryTexts({ recovery: [{ period: 'recharge', formula: '5' }] })).toEqual(['5–6 恢复'])
    expect(recoveryTexts({ recovery: [{ period: 'recharge', formula: '6' }] })).toEqual(['6 恢复'])
    expect(recoveryTexts({ recovery: [{ period: 'recharge' }] })).toEqual(['掷骰恢复'])
    expect(recoveryTexts({})).toEqual([])
    expect(recoveryTexts(null)).toEqual([])
  })

  it('single：药水是，水袋不是，数量为空不算', () => {
    expect(singleUse({ type: 'consumable', system: { uses: { max: 1, autoDestroy: true }, quantity: 1 } })).toBe(true)
    expect(singleUse({ type: 'equipment', system: { uses: { max: 4, autoDestroy: false }, quantity: 1 } })).toBe(false)
    expect(singleUse({ type: 'consumable', system: { uses: { max: 1, autoDestroy: true }, quantity: null } })).toBe(false)
    expect(singleUse({ type: 'consumable', system: { uses: { max: 1, autoDestroy: true } } })).toBe(false)
  })

  it('linkedReady：没装备、没同调、两样都有、特性来源不看装备、没鉴定', () => {
    const src = (type: string, opts: { equipped?: boolean; display?: boolean; identified?: boolean } = {}) => {
      const castAct: any = { id: 'cast', type: 'cast', displayInSpellbook: opts.display ?? true }
      const it: any = {
        id: 'src', type,
        system: {
          equipped: opts.equipped, identified: opts.identified ?? true,
          activities: { getByType: (t: string) => t === 'cast' ? [castAct] : [], contents: [castAct], get: () => castAct, [Symbol.iterator]: () => [castAct][Symbol.iterator]() },
        },
      }
      castAct.item = it
      return it
    }
    expect(linkedReady(src('weapon', { equipped: false }))).toBe(false)
    expect(linkedReady(src('equipment', { equipped: false }))).toBe(false)
    expect(linkedReady(src('weapon', { equipped: true }))).toBe(true)
    expect(linkedReady(src('equipment', { equipped: true }))).toBe(true)
    expect(linkedReady(src('weapon', { equipped: true, display: false }))).toBe(false)
    expect(linkedReady(src('equipment', { equipped: true, display: false }))).toBe(false)
    expect(linkedReady(src('feat', { equipped: undefined }))).toBe(true)
    expect(linkedReady(src('weapon', { equipped: true, identified: false, display: false }))).toBe(false)
  })
})


describe('§4.2 动作行字段：type / uses / save / roll', () => {
  it('普通攻击带命中、伤害；有 save 时给属性和 DC；治疗也算 damageId 且 isHealing', () => {
    const it = item('sword', 'weapon')
    const atk: any = {
      id: 'a1', type: 'attack', uses: { value: 2, max: 3 }, damage: { parts: [{ formula: '1d6' }] },
      prepareSheetContext: () => ({ labels: { toHit: '+4', damages: [{ label: '1d6 钝击' }] }, uses: { value: 2, max: 3 }, save: null }),
    }
    expect(activityDisplay(atk, it)).toMatchObject({
      type: 'attack', uses: { value: 2, max: 3 }, save: null,
      roll: { itemId: 'sword', attackId: 'a1', damageId: 'a1', isHealing: false },
    })
    const saveAct: any = {
      id: 's1', type: 'save', uses: { value: 1, max: 1 }, damage: { parts: [{ formula: '8d6' }] },
      prepareSheetContext: () => ({ labels: {}, uses: { value: 1, max: 1 }, save: { ability: new Set(['dex']), dc: { value: 15 } } }),
    }
    expect(activityDisplay(saveAct, it)).toMatchObject({
      save: { ability: ['dex'], dc: 15 },
      roll: { itemId: 'sword', attackId: null, damageId: 's1', isHealing: false },
    })
    const healAct: any = { id: 'h1', type: 'heal', uses: { value: 0, max: 0 }, prepareSheetContext: () => ({ labels: {}, uses: { value: 0, max: 0 } }) }
    expect(activityDisplay(healAct, it)).toMatchObject({ uses: null, save: null, roll: { itemId: 'sword', attackId: null, damageId: 'h1', isHealing: true } })
  })

  it('cast 动作指到法术的编号；cachedSpell 不在整个 roll 为 null；save 用官方换好的法术豁免', () => {
    const staff = item('staff', 'weapon')
    const spellActs = [
      { id: 'sp1', type: 'attack', isHidden: false, damage: { parts: [{ formula: '1d6' }] } },
      { id: 'sp2', type: 'save', isHidden: false, damage: { parts: [{ formula: '8d6' }] } },
      { id: 'sp3', type: 'heal', isHidden: false },
    ]
    const cachedSpell = { id: 'fire', system: { activities: { contents: spellActs, find: (fn: any) => spellActs.find(fn) } } }
    const cast: any = {
      id: 'cast1', type: 'cast', cachedSpell,
      prepareSheetContext: () => ({ labels: {}, uses: null, save: { ability: ['dex'], dc: { value: 15 } } }),
    }
    const got = activityDisplay(cast, staff)
    expect(got.roll).toEqual({ itemId: 'fire', attackId: 'sp1', damageId: 'sp1', isHealing: false })
    expect(got.save).toEqual({ ability: ['dex'], dc: 15 })
    expect(got.uses).toBeNull()
    const noAttack = { ...cast, cachedSpell: { id: 'fire2', system: { activities: { contents: [spellActs[1], spellActs[2]], find: (fn: any) => [spellActs[1], spellActs[2]].find(fn) } } } }
    expect(activityDisplay(noAttack as any, staff).roll).toMatchObject({ itemId: 'fire2', attackId: null, damageId: 'sp2' })
    const healOnly = { ...cast, cachedSpell: { id: 'fire3', system: { activities: { contents: [spellActs[2]], find: (fn: any) => [spellActs[2]].find(fn) } } } }
    expect(activityDisplay(healOnly as any, staff).roll).toMatchObject({ itemId: 'fire3', attackId: null, damageId: 'sp3', isHealing: true })
    const gone = { ...cast, cachedSpell: null }
    expect(activityDisplay(gone as any, staff).roll).toBeNull()
  })
})
