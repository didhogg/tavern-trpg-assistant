import { describe, expect, it, vi } from 'vitest'
import { originGrants } from '../../../src/rules/kernel/frame/origin-grants'
import { sameGrantTarget } from '../../../src/rules/kernel/frame/off'
import { asData } from '../../../src/rules/kernel/shown'
import type { LevelRow } from '../../../src/rules/kernel/frame/sheet-levels'

const source = 'background|set|source'
const row = (type: string, extra: Partial<LevelRow> = {}): LevelRow => ({
  itemId: 'source', itemType: 'background', ref: source, level: 0, advancement: type, type,
  title: null, gained: true, summary: null, hp: null, scale: [], complete: 'complete', keys: [], items: [], ...extra,
})
const item = (type: string, id: string, subtype?: string, page = type, mechanical?: 'activity' | 'effect' | 'advancement') => ({
  id, type, name: id, system: { type: { value: subtype }, activities: mechanical === 'activity' ? new Map([['activity', {}]]) : new Map() },
  effects: mechanical === 'effect' ? new Set([{}]) : new Set(),
  advancement: { byId: mechanical === 'advancement' ? { native: {} } : {} },
  flags: { plutonium: { page, propDroppable: type, hash: id } },
})

describe('origin grants', () => {
  it('groups actual records by destination and keeps one row per granted item id', async () => {
    const list = [
      item('feat', 'prose', 'race', 'raceFeature'), item('feat', 'selected', 'feat'),
      item('feat', 'active', 'race', 'raceFeature', 'activity'), item('feat', 'passive', 'race', 'raceFeature', 'effect'),
      item('feat', 'nested', 'race', 'raceFeature', 'advancement'), item('feat', 'shelter', 'background', 'backgroundFeature'),
      item('spell', 'spell'), item('weapon', 'weapon'), item('container', 'bag'), item('future', 'unclassified'),
    ]
    const lookup = new Map(list.map(it => [it.id, it]))
    const items = Object.assign(list, { get: lookup.get.bind(lookup) })
    const keys = ['skills:abc', 'languages:known:abc', 'dr:abc'].map(key => ({ key, label: asData(key) }))
    const { source: result } = await originGrants({ items }, [
      row('ItemGrant', { items: list.map(it => ({ id: it.id, part: `uuid-${it.id}` })) }),
      row('ItemGrant', { advancement: 'duplicate', items: [{ id: 'selected', part: 'uuid-selected' }] }),
      row('Trait', { title: asData('抗性'), keys }),
      row('AbilityScoreImprovement', { keys: [{ key: 'ability', label: asData('Ability'), value: 1 }] }),
      row('Size', { summary: asData('Size') }),
      row('HitPoints', { hp: { mode: 'average', value: 3 } }),
      row('ScaleValue', { scale: [{ label: asData('使用次数'), from: 1, to: 2 }] }),
      row('ModifyItem', { title: asData('改动物品'), summary: asData('物品改动内容') }),
      row('Trait', { gained: false, advancement: 'future', keys }),
    ], [])
    const ids = (group: string) => result.filter(r => r.group === group).map(r => r.id)
    expect(ids('features')).toEqual(['item:selected', 'item:active', 'item:passive', 'item:nested', 'item:shelter'])
    expect(ids('equipment')).toEqual(['item:weapon', 'item:bag'])
    expect(ids('spells')).toEqual(['item:spell'])
    expect(ids('proficiencies')).toEqual(['Trait:0:skills:abc', 'Trait:0:languages:known:abc'])
    expect(ids('abilities')).toEqual(['AbilityScoreImprovement:0:ability'])
    const other = result.filter(r => r.group === 'other')
    expect(other.map(r => r.id)).toEqual(['item:unclassified', 'Trait:0:dr:abc', 'Size:0', 'HitPoints:0', 'ScaleValue:0:0', 'ModifyItem:0'])
    expect(other.map(r => r.title)).toMatchObject(['授予条目', '抗性', '体型', '生命值', '使用次数', '改动物品'].map(text => ({ text })))
    expect(result.find(r => r.type === 'HitPoints')?.target).toBeUndefined()
    expect(result.find(r => r.id === 'item:selected')?.target?.part).toBe('uuid-selected')
  })

  it('recognises size records written without a level and keeps unrelated targets separate', () => {
    expect(sameGrantTarget({ ref: source, advancement: 'size' }, { ref: source, advancement: 'size', level: 0 })).toBe(true)
    expect(sameGrantTarget({ ref: source, advancement: 'size' }, { ref: source, advancement: 'size', part: 'choice' })).toBe(false)
  })

  it('titles each speed and sense read from the registered fields', async () => {
    vi.stubGlobal('CONFIG', { DND5E: { movementTypes: { walk: 'movement' }, senses: { darkvision: 'sense' } } })
    try {
      const items = [{ type: 'race', id: 'race', system: { movement: { units: 'ft', speeds: { walk: '30' } }, senses: { units: 'ft', ranges: { darkvision: 60 } } } }]
      const { race } = await originGrants({ items, system: {} }, [], [])
      expect(race.map(r => r.title)).toMatchObject([{ text: '速度' }, { text: '感官' }])
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
