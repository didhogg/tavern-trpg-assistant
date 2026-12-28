import { describe, expect, it } from 'vitest'
import type { PickItem } from '../../src/ui/libview/usePickList'
import {
  DEFAULT_PICK_FILTERS, PICK_SORTS, activeFilterCount, applyPickFilters, isMagic, isMundane, needsAttune,
  pickRarityOptions, pickSubtypeOptions, priceText, rarityInfo, reconcilePickFilters, sortPickItems, subtypeMatches,
} from '../../src/ui/person/item-pick-filter'

const RARITY: Record<string, string> = { common: '普通', uncommon: '非普通', rare: '珍稀', veryRare: '极珍稀', legendary: '传说', artifact: '神器' }
const COINS = { gp: '金币', sp: '银币', cp: '铜币' }
const row = (name: string, item: Record<string, unknown>, source = 'PHB'): PickItem => ({
  name,
  row: { ref: { set: 'cn-official', prop: 'item', hash: name }, source, item } as unknown as PickItem['row'],
})
const kindOf = (r: PickItem): string | null => String((r.row.item as Record<string, unknown>).kind ?? '') || null

describe('加物品筛选：细分类 / 大类 / 三态', () => {
  const items = [
    row('B 奇物', { kind: 'loot', _textTypes: ['奇物'], rarity: 'rare' }),
    row('A 法器奇物', { kind: 'loot', _textTypes: ['奇物', '法器'], rarity: 'very rare' }),
    row('C 长剑', { kind: 'weapon', _textTypes: ['军用武器', '近战武器'], rarity: 'common' }),
    row('D 军用', { kind: 'weapon', _textTypes: ['军用武器'], rarity: 'common' }),
  ]

  it('细分类选项是实际组合、按包含全部词计条数并排前；选“奇物”能看到“奇物、法器”', () => {
    const opts = pickSubtypeOptions(items.filter((r) => kindOf(r) === 'loot'))
    expect(opts.map((o) => o.value)).toEqual(expect.arrayContaining(['奇物', '奇物、法器']))
    expect(opts.find((o) => o.value === '奇物')!.count).toBe(2)
    expect(opts.find((o) => o.value === '奇物、法器')!.count).toBe(1)
    expect(opts[0]!.count!).toBeGreaterThanOrEqual(opts[1]!.count!)
    expect(subtypeMatches(items[1]!, '奇物')).toBe(true)
    expect(subtypeMatches(items[1]!, '奇物、法器')).toBe(true)
    expect(subtypeMatches(items[0]!, '奇物、法器')).toBe(false)
    expect(applyPickFilters(items, { ...DEFAULT_PICK_FILTERS, kind: 'loot', subtype: '奇物' }, kindOf, RARITY).map((r) => r.name)).toEqual(['A 法器奇物', 'B 奇物'])
  })

  it('换大类后旧细分类不存在就回到全部；还存在就保留', () => {
    const f = { ...DEFAULT_PICK_FILTERS, kind: 'weapon', subtype: '军用武器' }
    expect(reconcilePickFilters(f, items, kindOf, RARITY).subtype).toBe('军用武器')
    expect(reconcilePickFilters({ ...f, subtype: '不存在' }, items, kindOf, RARITY).subtype).toBe('')
    expect(reconcilePickFilters({ ...f, kind: 'loot' }, items, kindOf, RARITY).subtype).toBe('')
  })

  it('魔法 / 需同调三态：不看、只看、排除，条件之间都要满足；optional 也算需同调', () => {
    const data = [
      row('普通', { kind: 'loot', _textTypes: ['杂物'], rarity: 'common', _category: 'Basic' }),
      row('魔法', { kind: 'loot', _textTypes: ['奇物'], rarity: 'rare' }),
      row('未知魔法', { kind: 'loot', _textTypes: ['奇物'], rarity: 'unknown (magic)' }),
      row('未知', { kind: 'loot', _textTypes: ['奇物'], rarity: 'unknown' }),
      row('需同调', { kind: 'loot', _textTypes: ['奇物'], rarity: 'rare', reqAttune: 'required' }),
      row('可选同调', { kind: 'loot', _textTypes: ['奇物'], rarity: 'rare', reqAttune: 'optional' }),
    ]
    expect(data.map(isMundane)).toEqual([true, false, false, true, false, false])
    expect(data.map(isMagic)).toEqual([false, true, true, false, true, true])
    expect(data.map(needsAttune)).toEqual([false, false, false, false, true, true])
    const names = (f: Partial<typeof DEFAULT_PICK_FILTERS>) => applyPickFilters(data, { ...DEFAULT_PICK_FILTERS, ...f }, kindOf, RARITY).map((r) => r.name)
    expect(names({ magic: 'include' })).toEqual(['可选同调', '魔法', '未知魔法', '需同调'])
    expect(names({ magic: 'exclude' })).toEqual(['普通', '未知'])
    expect(names({ attune: 'include' })).toEqual(['可选同调', '需同调'])
    expect(names({ attune: 'exclude' })).toEqual(['魔法', '普通', '未知', '未知魔法'])
    expect(names({ magic: 'include', attune: 'include' })).toEqual(['可选同调', '需同调'])
    expect(activeFilterCount({ ...DEFAULT_PICK_FILTERS, kind: 'loot', magic: 'include', sort: 'value' })).toBe(2)
  })
})

describe('加物品筛选：稀有度与排序', () => {
  it('稀有度转换成官方键与中文名；显示名一样的并成一项；特殊值有中文名', () => {
    expect(rarityInfo('very rare', RARITY)).toMatchObject({ key: 'veryRare', label: '极珍稀' })
    expect(rarityInfo('veryRare', RARITY)).toMatchObject({ key: 'veryRare', label: '极珍稀' })
    expect(rarityInfo(RARITY.veryRare, RARITY)).toMatchObject({ key: 'veryRare' })
    expect(rarityInfo('none', RARITY).label).toBe('无稀有度')
    expect(rarityInfo('varies', RARITY).label).toBe('不定')
    expect(rarityInfo('unknown', RARITY).label).toBe('未知')
    expect(rarityInfo('unknown (magic)', RARITY).label).toBe('未知（魔法）')
    const data = [
      row('A', { _textTypes: ['奇物'], rarity: 'very rare' }),
      row('B', { _textTypes: ['奇物'], rarity: 'veryRare' }),
      row('C', { _textTypes: ['奇物'], rarity: 'unknown' }),
      row('D', { _textTypes: ['奇物'], rarity: '未知' }),
      row('E', { _textTypes: ['奇物'], rarity: 'none' }),
    ]
    const opts = pickRarityOptions(data, RARITY)
    expect(opts.filter((o) => o.label === '极珍稀')).toHaveLength(1)
    expect(opts.find((o) => o.label === '极珍稀')!.count).toBe(2)
    expect(opts.filter((o) => o.label === '未知')).toHaveLength(1)
    expect(opts.find((o) => o.label === '未知')!.count).toBe(2)
    expect(applyPickFilters(data, { ...DEFAULT_PICK_FILTERS, rarity: 'veryRare' }, kindOf, RARITY).map((r) => r.name)).toEqual(['A', 'B'])
    expect(applyPickFilters(data, { ...DEFAULT_PICK_FILTERS, rarity: 'unknown' }, kindOf, RARITY).map((r) => r.name)).toEqual(['C', 'D'])
  })

  it('按价值 / 重量排：没标价、没写重量的升序降序都在最后；同分按名称', () => {
    const data = [
      row('没价', { _textTypes: ['奇物'], value: null, weight: null }),
      row('乙', { _textTypes: ['奇物'], value: 250, weight: 2 }),
      row('甲', { _textTypes: ['奇物'], value: 250, weight: 1 }),
      row('便宜', { _textTypes: ['奇物'], value: 5, weight: 3 }),
      row('没重', { _textTypes: ['奇物'], value: 100, weight: undefined }),
    ]
    const sort = (sortKey: typeof DEFAULT_PICK_FILTERS.sort, desc: boolean) => sortPickItems(data, { ...DEFAULT_PICK_FILTERS, sort: sortKey, desc }, RARITY).map((r) => r.name)
    expect(sort('value', false)).toEqual(['便宜', '没重', '甲', '乙', '没价'])
    expect(sort('value', true)).toEqual(['甲', '乙', '没重', '便宜', '没价'])
    expect(sort('weight', false)).toEqual(['甲', '乙', '便宜', '没价', '没重'])
    expect(sort('weight', true)).toEqual(['便宜', '乙', '甲', '没价', '没重'])
  })

  it('按种类 / 稀有度 / 名称排；价格写法按 100 / 10 / 1 取金 / 银 / 铜（币名用官方表）', () => {
    const data = [
      row('B', { _textTypes: ['奇物', '法器'], rarity: 'rare' }),
      row('A', { _textTypes: ['奇物'], rarity: 'veryRare' }),
      row('C', { _textTypes: ['奇物'], rarity: 'none' }),
    ]
    expect(sortPickItems(data, { ...DEFAULT_PICK_FILTERS, sort: 'type' }, RARITY).map((r) => r.name)).toEqual(['A', 'C', 'B'])
    expect(sortPickItems(data, { ...DEFAULT_PICK_FILTERS, sort: 'rarity' }, RARITY).map((r) => r.name)).toEqual(['B', 'A', 'C'])
    expect(sortPickItems(data, { ...DEFAULT_PICK_FILTERS, sort: 'name', desc: true }, RARITY).map((r) => r.name)).toEqual(['C', 'B', 'A'])
    expect(priceText(200, COINS)).toBe('2 金币')
    expect(priceText(250, COINS)).toBe('25 银币')
    expect(priceText(50, COINS)).toBe('5 银币')
    expect(priceText(7, COINS)).toBe('7 铜币')
    expect(priceText(undefined, COINS)).toBe('—')
    expect(priceText(null, COINS)).toBe('—')
    expect(PICK_SORTS.map((s) => s.value)).toEqual(['name', 'type', 'rarity', 'value', 'weight'])
  })
})
