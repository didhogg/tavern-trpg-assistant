import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DocRow } from '../../src/ui/person/table/rows'

const { mockOpenModal, mockOpenAttack, mockOpenDamage, mockOpenSaveDc } = vi.hoisted(() => ({
  mockOpenModal: vi.fn(),
  mockOpenAttack: vi.fn(),
  mockOpenDamage: vi.fn(),
  mockOpenSaveDc: vi.fn(),
}))

vi.mock('../../src/stores/modal', () => ({
  useModalStore: () => ({ open: mockOpenModal }),
}))

vi.mock('../../src/ui/dice/entry', () => ({
  openActivityAttack: mockOpenAttack,
  openActivityDamage: mockOpenDamage,
  openSaveDcGroup: mockOpenSaveDc,
}))

vi.mock('../../src/ui/workflow/ActionWorkflowDialog.vue', () => ({
  default: { name: 'ActionWorkflowDialogMock' },
}))

import { canUseActivity, canUseDocRow, canUseRawItem, openActionWorkflow, quickRollActivity, quickRollDocRow } from '../../src/ui/workflow/entry'

function rowOf(partial: Partial<DocRow>): DocRow {
  return {
    id: 'row1',
    name: '测试条目',
    subtitle: '',
    type: 'weapon',
    item: { type: 'weapon', system: { activities: {} } },
    labels: {},
    ctx: {},
    children: [],
    ...partial,
  }
}

describe('action-workflow entry helpers', () => {
  beforeEach(() => {
    mockOpenModal.mockClear()
    mockOpenAttack.mockClear()
    mockOpenDamage.mockClear()
    mockOpenSaveDc.mockClear()
  })

  it('correctly determines usability across spells, items, features, and non-usable types', () => {
    // 非可使用文档类型即使带字段也禁止
    expect(canUseRawItem({ type: 'effect', system: { activities: { a1: {} } } })).toBe(false)
    expect(canUseRawItem({ type: 'container', system: { activities: { a1: {} } } })).toBe(false)
    expect(canUseRawItem({ type: 'class', system: { activities: { a1: {} } } })).toBe(false)

    // 未鉴定物品不能直接触发使用流程
    expect(canUseRawItem({ type: 'consumable', system: { identified: false, activities: { a1: {} } } })).toBe(false)

    // 优先看 allActivities（含 hidden 与 canUse）
    const spellItem = { type: 'spell', system: { activities: { a1: {} } } }
    expect(canUseRawItem(spellItem, { allActivities: [{ id: 'a1', hidden: false, canUse: true }] })).toBe(true)
    expect(canUseRawItem(spellItem, { allActivities: [{ id: 'a1', hidden: true, canUse: true }] })).toBe(false)
    expect(canUseRawItem(spellItem, { allActivities: [{ id: 'a1', hidden: false, canUse: false }] })).toBe(false)

    // 无 allActivities 时回退到 ctx.activities 或 system.activities
    expect(canUseDocRow(rowOf({ type: 'feat', item: { type: 'feat', system: { activities: {} } }, ctx: {} }))).toBe(false)
    expect(canUseDocRow(rowOf({ type: 'feat', item: { type: 'feat', system: { activities: { turn1: { type: 'save' } } } }, ctx: {} }))).toBe(true)

    // 活动级判定（收藏单项 / 展开内活动）
    expect(canUseActivity(spellItem, { allActivities: [{ id: 'a1', hidden: false, canUse: true }, { id: 'a2', hidden: true, canUse: true }] }, 'a1')).toBe(true)
    expect(canUseActivity(spellItem, { allActivities: [{ id: 'a1', hidden: false, canUse: true }, { id: 'a2', hidden: true, canUse: true }] }, 'a2')).toBe(false)
  })

  it('opens ActionWorkflowDialog with spell/item title and optional activityId', () => {
    openActionWorkflow({ actorId: 'a1', itemId: 's1', itemType: 'spell', itemDisplayName: '光导箭', activityId: 'act1' })
    expect(mockOpenModal).toHaveBeenCalledWith(expect.objectContaining({
      key: 'action-workflow',
      title: '施放 · 光导箭',
      props: { actorId: 'a1', itemId: 's1', itemDisplayName: '光导箭', activityId: 'act1' },
    }))
  })

  it('derives quick-roll targets from item system.activities and ctx.save when actions meta is absent', () => {
    const weaponRow = rowOf({
      id: 'w1',
      name: '轻弩',
      type: 'weapon',
      item: {
        type: 'weapon',
        system: {
          activities: {
            atkA: { _id: 'atkA', type: 'attack', sort: 100, damage: { parts: [{ number: 1, denomination: 8 }] } },
          },
        },
      },
      labels: { damages: [{ label: '1d8 + 2 穿刺' }] },
    })

    quickRollDocRow({ actorId: 'c1', actorName: '林恩', row: weaponRow, kind: 'hit' })
    expect(mockOpenAttack).toHaveBeenCalledWith(expect.objectContaining({
      actorId: 'c1',
      itemId: 'w1',
      activityId: 'atkA',
      hasDamage: true,
      damageActivityId: 'atkA',
      isHealing: false,
      formulaHint: '1d8 + 2 穿刺',
    }))

    quickRollDocRow({ actorId: 'c1', actorName: '林恩', row: weaponRow, kind: 'damage' })
    expect(mockOpenDamage).toHaveBeenCalledWith(expect.objectContaining({
      itemId: 'w1',
      activityId: 'atkA',
      isHealing: false,
    }))

    const saveSpellRow = rowOf({
      id: 'sp1',
      name: '圣火术',
      type: 'spell',
      item: {
        type: 'spell',
        system: {
          activities: {
            savA: { _id: 'savA', type: 'save', sort: 100 },
          },
        },
      },
      ctx: { save: { ability: ['dex'], dc: { value: 13 } } },
    })

    quickRollDocRow({ actorId: 'c1', actorName: '林恩', row: saveSpellRow, kind: 'save' })
    expect(mockOpenSaveDc).toHaveBeenCalledWith({ actorId: 'c1', ability: 'dex', dc: 13 })
  })

  it('quickRollActivity：编号用 §4.2 的 roll（cast 动作指到法术自己的动作），不用 cast 自己的编号；roll 为空不打开', () => {
    const castAct = {
      id: 'cast1', type: 'cast', name: '施法', labels: { damages: [{ label: '8d6 火焰' }] },
      save: { ability: ['dex'], dc: 15 },
      roll: { itemId: 'fireballItem', attackId: 'spellAtk', damageId: 'spellSave', isHealing: false },
    }
    quickRollActivity({ actorId: 'c1', actorName: '林恩', itemName: '火焰法杖', activity: castAct, kind: 'hit' })
    expect(mockOpenAttack).toHaveBeenLastCalledWith(expect.objectContaining({
      actorId: 'c1', itemId: 'fireballItem', activityId: 'spellAtk', damageActivityId: 'spellSave', hasDamage: true, formulaHint: '8d6 火焰',
    }))
    quickRollActivity({ actorId: 'c1', actorName: '林恩', itemName: '火焰法杖', activity: castAct, kind: 'damage' })
    expect(mockOpenDamage).toHaveBeenLastCalledWith(expect.objectContaining({
      itemId: 'fireballItem', activityId: 'spellSave', damageActivityId: 'spellSave',
    }))
    quickRollActivity({ actorId: 'c1', actorName: '林恩', itemName: '火焰法杖', activity: castAct, kind: 'save' })
    expect(mockOpenSaveDc).toHaveBeenLastCalledWith({ actorId: 'c1', ability: 'dex', dc: 15 })
    mockOpenAttack.mockClear(); mockOpenDamage.mockClear(); mockOpenSaveDc.mockClear()
    quickRollActivity({ actorId: 'c1', actorName: '林恩', itemName: '火焰法杖', activity: { ...castAct, roll: null }, kind: 'hit' })
    expect(mockOpenAttack).not.toHaveBeenCalled()
  })
})
