import { describe, expect, it } from 'vitest'
import { buildActionCatalog, resolveBucketCategory } from '../../src/rules/dnd5e/actions-catalog'
import { systemActions } from '../../src/rules/system-modules'
import { defaultActionsBucket } from '../../src/stores/actions-prefs'
import type { ShownActionItemMeta } from '../../src/rules/kernel/action-meta'
import type { Shown } from '../../src/rules/kernel/shown'
import type { DocRow } from '../../src/ui/person/table/rows'

const s = (v: string) => v as Shown

function row(id: string, name: string, type = 'spell'): DocRow {
  return { id, name, subtitle: '', type, item: { id, name, type }, labels: { activation: '动作' }, ctx: {}, children: [] }
}

function meta(over: Partial<ShownActionItemMeta>): ShownActionItemMeta {
  return {
    itemType: 'spell',
    category: 'spell',
    consumableSub: '',
    isCombatConsumable: false,
    equipped: true,
    isNpcActor: false,
    inContainer: false,
    activationType: 'action',
    activationLabel: s('动作'),
    isPassive: false,
    spellBucket: 'combat',
    spellLevel: 3,
    spellMethod: 'spell',
    originKind: 'class',
    originKey: 'class:wizard',
    originLabel: s('法师'),
    override: null,
    primaryAttackId: null,
    primaryDamageId: null,
    primarySave: null,
    isHealing: false,
    ...over,
  }
}

describe('P8-7A 共享行动目录与系统模块登记', () => {
  it('system-modules 登记 dnd5e 行动能力，未登记体系返回 null', () => {
    const cap = systemActions('dnd5e')
    expect(cap).toMatchObject({ family: 'dnd5e', supportsWorkflow: true, supportsMapPick: true })
    expect(systemActions('unknown-system')).toBeNull()
    expect(systemActions(null)).toBeNull()
  })

  it('resolveBucketCategory 在分类未加载时返回 null，绝不回退成 party', () => {
    expect(resolveBucketCategory(null)).toBeNull()
    expect(resolveBucketCategory(undefined)).toBeNull()
    expect(resolveBucketCategory({})).toBeNull()
    expect(resolveBucketCategory({ adjustments: {} })).toBeNull()
    expect(resolveBucketCategory({ category: 'enemy' })).toBe('enemy')
    expect(resolveBucketCategory({ adjustments: { category: 'npc' } })).toBe('npc')
    expect(resolveBucketCategory({ category: 'party' })).toBe('party')
  })

  it('buildActionCatalog 与偏好筛选、搜索、排序一致', () => {
    const rows = [
      row('s1', '火球术'),
      row('s2', '迷踪步'),
      row('w1', '长剑', 'weapon'),
      row('s3', '未准备法术'),
    ]
    const metas: Record<string, ShownActionItemMeta> = {
      s1: meta({ spellBucket: 'combat', spellLevel: 3 }),
      s2: meta({ spellBucket: 'combat', spellLevel: 2, activationType: 'bonus', activationLabel: s('附赠动作') }),
      w1: meta({ itemType: 'weapon', category: 'weapon', spellBucket: 'none', spellLevel: null, originKind: 'gear', originKey: 'gear', originLabel: s('随身武器与装备') }),
      s3: meta({ spellBucket: 'unprepared' }),
    }
    const prefs = defaultActionsBucket('party')
    const all = buildActionCatalog({ rows, metaMap: metas, prefs })
    expect(all.items.map((x) => x.id)).toEqual(['w1', 's2', 's1'])

    const filtered = buildActionCatalog({ rows, metaMap: metas, prefs, query: '火球' })
    expect(filtered.items.map((x) => x.id)).toEqual(['s1'])

    const byIds = buildActionCatalog({ rows, metaMap: metas, prefs, filterIds: new Set(['s2', 's3']) })
    expect(byIds.items.map((x) => x.id)).toEqual(['s2'])

    const econ = buildActionCatalog({ rows, metaMap: metas, prefs: { ...prefs, view: 'economy' } })
    expect(econ.groups.map((g) => g.key)).toEqual(['econ:action', 'econ:bonus'])
  })
})
