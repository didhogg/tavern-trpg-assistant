import { describe, expect, it } from 'vitest'
import type { ShownActionItemMeta } from '../../src/rules/kernel/action-meta'
import type { Shown } from '../../src/rules/kernel/shown'
import { defaultActionsBucket } from '../../src/stores/actions-prefs'
import { buildActionGroups, filterZeroDiceDamages, isActionVisible } from '../../src/ui/person/actions-groups'
import type { DocRow } from '../../src/ui/person/table/rows'

const s = (v: string) => v as Shown

function makeMeta(partial: Partial<ShownActionItemMeta> = {}): ShownActionItemMeta {
  return {
    itemType: 'weapon',
    category: 'weapon',
    consumableSub: '',
    isCombatConsumable: false,
    equipped: true,
    isNpcActor: false,
    inContainer: false,
    activationType: 'action',
    activationLabel: s('动作'),
    isPassive: false,
    spellBucket: 'none',
    spellLevel: null,
    spellMethod: '',
    originKind: 'gear',
    originKey: 'gear',
    originLabel: s('随身装备'),
    override: null,
    primaryAttackId: null,
    primaryDamageId: null,
    primarySave: null,
    isHealing: false,
    ...partial,
  }
}

function makeRow(id: string, name: string, type = 'weapon'): DocRow {
  return {
    id,
    name,
    subtitle: '',
    type,
    item: {},
    labels: {},
    ctx: {},
    children: [],
  }
}

describe('行动页筛选、0dN 折叠与三视图分组规则', () => {
  it('PC 与 NPC 装备、战斗/日用消耗品、被动特性、法术范围过滤符合设计', () => {
    const partyPrefs = defaultActionsBucket('party')

    expect(isActionVisible(makeMeta({ itemType: 'weapon', equipped: true }), partyPrefs)).toBe(true)
    expect(isActionVisible(makeMeta({ itemType: 'weapon', equipped: false }), partyPrefs)).toBe(false)
    expect(isActionVisible(makeMeta({ itemType: 'weapon', equipped: false, isNpcActor: true }), partyPrefs)).toBe(true)

    const potion = makeMeta({ itemType: 'consumable', category: 'gear', consumableSub: 'potion', isCombatConsumable: true })
    const rations = makeMeta({ itemType: 'consumable', category: 'gear', consumableSub: 'food', isCombatConsumable: false })
    expect(isActionVisible(potion, partyPrefs)).toBe(true)
    expect(isActionVisible(rations, partyPrefs)).toBe(false)
    expect(isActionVisible(rations, { ...partyPrefs, includeUtilityConsumables: true })).toBe(true)

    const bagItem = makeMeta({ itemType: 'consumable', category: 'gear', isCombatConsumable: true, inContainer: true })
    expect(isActionVisible(bagItem, partyPrefs)).toBe(false)
    expect(isActionVisible(bagItem, { ...partyPrefs, hideContainerItems: false })).toBe(true)

    const passiveFeat = makeMeta({ itemType: 'feat', category: 'feat', activationType: '', activationLabel: s(''), isPassive: true })
    expect(isActionVisible(passiveFeat, partyPrefs)).toBe(true)
    expect(isActionVisible(passiveFeat, { ...partyPrefs, includePassive: false })).toBe(false)

    const cantrip = makeMeta({ itemType: 'spell', category: 'spell', spellBucket: 'cantrip', spellLevel: 0 })
    const combatSpell = makeMeta({ itemType: 'spell', category: 'spell', spellBucket: 'combat', spellLevel: 1 })
    const utilitySpell = makeMeta({ itemType: 'spell', category: 'spell', spellBucket: 'castable', spellLevel: 2 })
    const unpreparedSpell = makeMeta({ itemType: 'spell', category: 'spell', spellBucket: 'unprepared', spellLevel: 1 })
    expect(isActionVisible(cantrip, partyPrefs)).toBe(true)
    expect(isActionVisible(combatSpell, partyPrefs)).toBe(true)
    expect(isActionVisible(utilitySpell, partyPrefs)).toBe(false)
    expect(isActionVisible(unpreparedSpell, partyPrefs)).toBe(false)
    expect(isActionVisible(combatSpell, { ...partyPrefs, spellScope: 'cantrip' })).toBe(false)
    expect(isActionVisible(utilitySpell, { ...partyPrefs, spellScope: 'all' })).toBe(true)
  })

  it('手动纳入/排除覆盖默认自动规则与全手动模式', () => {
    const manualPrefs = { ...defaultActionsBucket('party'), inclusion: 'manual' as const }
    const rationsAuto = makeMeta({ itemType: 'consumable', isCombatConsumable: false })
    const rationsForcedIn = makeMeta({ itemType: 'consumable', isCombatConsumable: false, override: true })
    const weaponForcedOut = makeMeta({ itemType: 'weapon', equipped: true, override: false })

    expect(isActionVisible(rationsForcedIn, manualPrefs)).toBe(true)
    expect(isActionVisible(rationsAuto, manualPrefs)).toBe(false)
    expect(isActionVisible(weaponForcedOut, defaultActionsBucket('party'))).toBe(false)
  })

  it('0dN 公式在开启 foldZeroDice 时正确折叠，仅剩非零骰或全部折叠标记', () => {
    expect(filterZeroDiceDamages(['0d8 雷鸣'], true)).toEqual({ shown: [], folded: true })
    expect(filterZeroDiceDamages(['0d8 雷鸣', '1d8 挥砍'], true)).toEqual({ shown: ['1d8 挥砍'], folded: false })
    expect(filterZeroDiceDamages(['0d8 雷鸣'], false)).toEqual({ shown: ['0d8 雷鸣'], folded: false })
  })

  it('按类别/按来源/按动作经济三种视图产出正确分组与子分类标题', () => {
    const rows: DocRow[] = [
      makeRow('w1', '轻弩', 'weapon'),
      makeRow('s1', '邪能爆', 'spell'),
      makeRow('s2', '哈达之臂', 'spell'),
      makeRow('f1', '黑暗视觉', 'feat'),
      makeRow('c1', '治疗药水', 'consumable'),
      makeRow('c2', '口粮', 'consumable'),
    ]
    const metaMap: Record<string, ShownActionItemMeta> = {
      w1: makeMeta({ itemType: 'weapon', category: 'weapon', activationType: 'action', activationLabel: s('动作') }),
      s1: makeMeta({
        itemType: 'spell',
        category: 'spell',
        spellBucket: 'cantrip',
        spellLevel: 0,
        originKind: 'class',
        originKey: 'class:warlock',
        originLabel: s('魔契师'),
        activationType: 'action',
        activationLabel: s('动作'),
      }),
      s2: makeMeta({
        itemType: 'spell',
        category: 'spell',
        spellBucket: 'combat',
        spellLevel: 1,
        originKind: 'class',
        originKey: 'class:warlock',
        originLabel: s('魔契师'),
        activationType: 'bonus',
        activationLabel: s('附赠动作'),
      }),
      f1: makeMeta({
        itemType: 'feat',
        category: 'feat',
        originKind: 'race',
        originKey: 'race:tiefling',
        originLabel: s('提夫林'),
        activationType: 'passive',
        activationLabel: s('被动'),
        isPassive: true,
      }),
      c1: makeMeta({
        itemType: 'consumable',
        category: 'gear',
        consumableSub: 'potion',
        isCombatConsumable: true,
        activationType: 'action',
        activationLabel: s('动作'),
      }),
      c2: makeMeta({
        itemType: 'consumable',
        category: 'gear',
        consumableSub: 'food',
        isCombatConsumable: false,
        activationType: 'action',
        activationLabel: s('动作'),
      }),
    }

    const byCat = buildActionGroups(rows, metaMap, defaultActionsBucket('party'))
    expect(byCat.map((g) => g.key)).toEqual(['cat:weapon', 'cat:spell', 'cat:feat', 'cat:gear'])
    expect(byCat[1].rows.map((r) => r.subHeader)).toEqual(['魔契师 · 戏法', '魔契师 · 1 环'])
    expect(byCat[2].rows[0].subHeader).toBe('提夫林')
    expect(byCat[3].rows.map((r) => r.id)).toEqual(['c1'])

    const noSub = buildActionGroups(rows, metaMap, { ...defaultActionsBucket('party'), showSubOrigins: false })
    expect(noSub[1].rows.every((r) => !r.subHeader)).toBe(true)

    const byOrigin = buildActionGroups(rows, metaMap, { ...defaultActionsBucket('party'), view: 'origin' })
    expect(byOrigin.map((g) => g.key)).toEqual(['orig:gear', 'orig:class:warlock', 'orig:race:tiefling'])

    const byEconomy = buildActionGroups(rows, metaMap, { ...defaultActionsBucket('enemy'), view: 'economy' })
    expect(byEconomy.map((g) => g.key)).toEqual(['econ:action', 'econ:bonus', 'econ:passive'])
    expect(byEconomy[2].rows.map((r) => r.id)).toEqual(['f1'])
  })
})
