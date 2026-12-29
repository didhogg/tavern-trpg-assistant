import { describe, expect, it } from 'vitest'
import {
  DEFAULT_BAG_FILTERS, bagFilterActiveCount, bagFilterOptions, bagItemPasses, cycleFilterKey, cycleTriState, refineBag,
} from '../../src/ui/person/table/bag-filter'
import { attachInventoryColumns, visibleInventoryColumns } from '../../src/ui/person/table/bag-columns'
import { canOpenLibrary } from '../../src/ui/person/table/bag-rules'
import { pruneSelection } from '../../src/ui/person/table/bag-select'
import { docGroups, flatRows, type DocGroup, type DocRow } from '../../src/ui/person/table/rows'

// 第 4 批第 3 步：背包筛选（和加物品同一套控件）、未鉴定只认一处、多选自动取消看不见的。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
const rarityNames = { common: '普通', uncommon: '罕见', rare: '珍稀', veryRare: '极珍稀', legendary: '传说', artifact: '神器' }
const mkItem = (id: string, type: string, system: any = {}, extra: any = {}) => ({
  id, name: extra.name ?? id, type, sort: extra.sort ?? 0,
  system: { quantity: 1, identified: true, weight: { value: 1, units: 'lb' }, ...system },
  labels: extra.labels ?? {}, flags: extra.flags ?? {}, ctx: extra.ctx ?? {},
})
const mkRow = (it: any, extra: any = {}): DocRow => ({ id: it.id, name: String(extra.shownName ?? it.name), type: it.type, subtitle: '', item: it, labels: extra.labels ?? it.labels ?? {}, ctx: extra.ctx ?? it.ctx ?? {}, children: extra.children ?? [] })
const mkSheet = (items: any[], itemContext: Record<string, any> = {}) => {
  const byType: Record<string, any[]> = {}
  for (const it of items) if (!it.system?.container) (byType[it.type] ??= []).push({ id: it.id, name: it.name, labels: {} })
  const LABELS: Record<string, string> = { weapon: '武器', equipment: '装备', consumable: '消耗品', tool: '工具', loot: '战利品', container: '容器' }
  const sections = Object.entries(byType).map(([t, list], i) => ({ label: LABELS[t] ?? t, order: i, groups: { type: t }, items: list, dataset: {} }))
  const containers = items.filter((i) => i.type === 'container').map((c) => ({ id: c.id, name: c.name, labels: {} }))
  return {
    items,
    view: { base: { itemContext: { ...Object.fromEntries(items.map((i) => [i.id, { groups: { type: i.type }, subtitle: '', ...(i.ctx ?? {}) }])), ...itemContext }, isNPC: false }, parts: { inventory: { sections, containers, listControls: { label: '搜', sorting: [{ key: 'm', label: '手动' }], grouping: [{ key: 'type', label: '按类型' }, { key: 'contents', label: '不分组' }], filters: [{ key: 'action', label: '动作' }, { key: 'bonus', label: '附赠动作' }, { key: 'reaction', label: '反应' }] } } } },
  } as any
}

describe('背包筛选：同一项任选、跨项同时满足、三态', () => {
  const sword = mkItem('sword', 'weapon', { rarities: ['rare'], properties: ['mgc'], attunement: 'required', equipped: true }, { name: '火焰剑' })
  const ring = mkItem('ring', 'equipment', { type: { value: 'ring', label: '戒指' }, rarities: ['uncommon'] }, { name: '三息戒' })
  const rope = mkItem('rope', 'tool', { type: { value: 'rope', label: '绳索' } }, { name: '麻绳' })
  const gem = mkItem('gem', 'loot', { type: { value: 'gem', label: '宝石' }, rarities: ['rare'] }, { name: '蓝宝石' })
  const hidden = mkItem('hidden', 'weapon', { identified: false, rarities: ['legendary'], properties: ['mgc'], attunement: 'required', price: { value: 999, denomination: 'gp' } }, { name: '未鉴定的剑' })
  const items = [sword, ring, rope, gem, hidden]

  it('半选任选其一、跨项同时满足；三态不限 / 只看 / 排除', () => {
    const f = { ...DEFAULT_BAG_FILTERS, kind: 'weapon' }
    expect(items.filter((i) => bagItemPasses(i, f, rarityNames)).map((i) => i.id).sort()).toEqual(['hidden', 'sword'])
    const magic = { ...f, magic: 'include' as const }
    expect(items.filter((i) => bagItemPasses(i, magic, rarityNames)).map((i) => i.id)).toEqual(['sword'])
    const magicExclude = { ...f, magic: 'exclude' as const }
    expect(items.filter((i) => bagItemPasses(i, magicExclude, rarityNames)).map((i) => i.id)).toEqual(['hidden'])
    const attune = { ...DEFAULT_BAG_FILTERS, attune: 'include' as const }
    expect(items.filter((i) => bagItemPasses(i, attune, rarityNames)).map((i) => i.id)).toEqual(['sword'])
    const equipped = { ...DEFAULT_BAG_FILTERS, equipped: 'include' as const }
    expect(items.filter((i) => bagItemPasses(i, equipped, rarityNames)).map((i) => i.id)).toEqual(['sword'])
    const unidentified = { ...DEFAULT_BAG_FILTERS, unidentified: 'include' as const }
    expect(items.filter((i) => bagItemPasses(i, unidentified, rarityNames)).map((i) => i.id)).toEqual(['hidden'])
    const identified = { ...DEFAULT_BAG_FILTERS, unidentified: 'exclude' as const }
    expect(items.filter((i) => bagItemPasses(i, identified, rarityNames)).map((i) => i.id).sort()).toEqual(['gem', 'ring', 'rope', 'sword'])
    // 跨项同时满足：大类 + 细分类 + 稀有度 + 魔法
    const both = { ...DEFAULT_BAG_FILTERS, kind: 'loot', subtype: 'loot:gem', rarity: 'rare', unidentified: 'exclude' as const }
    expect(items.filter((i) => bagItemPasses(i, both, rarityNames)).map((i) => i.id)).toEqual(['gem'])
    expect(bagFilterActiveCount({ ...both, magic: 'include', attune: 'exclude' })).toBe(6)
    expect(cycleTriState('any')).toBe('include')
    expect(cycleTriState('include')).toBe('exclude')
    expect(cycleTriState('exclude')).toBe('any')
    expect(cycleFilterKey([], 'action')).toEqual(['action'])
    expect(cycleFilterKey(['action'], 'action')).toEqual(['!action'])
    expect(cycleFilterKey(['!action'], 'action')).toEqual([])
  })

  it('下拉选项只列背包里真有的；未鉴定不撑出稀有度选项', () => {
    const sheet = mkSheet(items)
    const all = bagFilterOptions(sheet, DEFAULT_BAG_FILTERS, rarityNames)
    expect(all.kinds.map((o) => o.value)).toEqual(['weapon', 'equipment', 'tool', 'loot'])
    expect(all.kinds.find((o) => o.value === 'weapon')!.label).toBe('武器')
    expect(all.subtypes.map((o) => o.value).sort()).toEqual(['equipment:ring', 'loot:gem', 'tool:rope', 'weapon:__other__'].sort())
    // hidden 是未鉴定：它的「传说」不能出现在稀有度下拉里
    expect(all.rarities.map((o) => o.value).sort()).toEqual(['rare', 'uncommon'])
    expect(all.rarities.find((o) => o.value === 'rare')!.label).toBe('珍稀')
    const weaponOnly = bagFilterOptions(sheet, { ...DEFAULT_BAG_FILTERS, kind: 'weapon' }, rarityNames)
    expect(weaponOnly.subtypes.map((o) => o.value)).toEqual(['weapon:__other__'])
    expect(weaponOnly.rarities.map((o) => o.value)).toEqual(['rare'])
    // 鉴定后稀有度选项出来
    hidden.system.identified = true
    const after = bagFilterOptions(sheet, DEFAULT_BAG_FILTERS, rarityNames)
    expect(after.rarities.map((o) => o.value)).toContain('legendary')
    hidden.system.identified = false
  })

  it('容器里的命中带出外壳，别的行被隐藏；搜索同样', () => {
    const bag = mkItem('bag', 'container', {}, { name: '次元袋', ctx: {} })
    const potion = mkItem('potion', 'consumable', { rarities: ['uncommon'], properties: ['mgc'] }, { name: '治疗药水' })
    const stone = mkItem('stone', 'loot', { rarities: ['common'] }, { name: '石头' })
    bag.ctx = { contentIds: ['potion', 'stone'], capacity: { value: 2, max: 100, maxLabel: '100', units: '磅', pct: 2 } }
    const sheet = mkSheet([bag, potion, stone], { bag: { contentIds: ['potion', 'stone'], groups: { type: 'container' } }, potion: { groups: { type: 'consumable' } }, stone: { groups: { type: 'loot' } } })
    const base = attachInventoryColumns(docGroups(sheet, 'inventory', 'type'))
    const filtered = refineBag(base, '', 'm', null, { ...DEFAULT_BAG_FILTERS, magic: 'include' }, rarityNames)
    const containerGrp = filtered.find((g) => g.type === 'container')!
    expect(containerGrp.rows).toHaveLength(1)
    expect(containerGrp.rows[0]!.id).toBe('bag')
    expect(containerGrp.rows[0]!.children.map((c) => c.id)).toEqual(['potion'])
    expect(filtered.flatMap((g) => flatRows(g.rows)).map((r) => r.id).sort()).toEqual(['bag', 'potion'])
    expect(filtered.find((g) => g.type === 'loot')).toBeUndefined()
    const searched = refineBag(base, '石头', 'm', null, DEFAULT_BAG_FILTERS, rarityNames)
    expect(searched.flatMap((g) => flatRows(g.rows)).map((r) => r.id).sort()).toEqual(['bag', 'stone'])
  })
})

describe('未鉴定不泄露 + 鉴定后全出来', () => {
  const hidden = mkRow(mkItem('h', 'weapon', {
    identified: false, rarities: ['rare'], properties: ['mgc'], attunement: 'required', price: { value: 500, denomination: 'gp' },
    uses: { max: 3, spent: 0 },
  }, { name: '未鉴定的剑' }), {
    labels: { activation: '动作', damages: [{ formula: '2d6' }] },
    ctx: { uses: { hasUses: true, max: 3, value: 3 }, toHit: 7, save: {}, totalWeight: 3, capacity: null },
  })
  it('筛选不命中，栏不显示次数 / 命中 / 公式 / 价格；资料入口也藏起来', () => {
    const it = hidden.item
    expect(bagItemPasses(it, { ...DEFAULT_BAG_FILTERS, rarity: 'rare' }, rarityNames)).toBe(false)
    expect(bagItemPasses(it, { ...DEFAULT_BAG_FILTERS, magic: 'include' }, rarityNames)).toBe(false)
    expect(bagItemPasses(it, { ...DEFAULT_BAG_FILTERS, attune: 'include' }, rarityNames)).toBe(false)
    expect(bagItemPasses(it, { ...DEFAULT_BAG_FILTERS, unidentified: 'include' }, rarityNames)).toBe(true)
    expect(visibleInventoryColumns([hidden])).toEqual(['time', 'quantity', 'weight'])
    expect(canOpenLibrary(it, true)).toBe(false)
    expect(canOpenLibrary(it, false)).toBe(false)
    // 鉴定后全部回来
    it.system.identified = true
    expect(visibleInventoryColumns([hidden])).toEqual(['charges', 'time', 'roll', 'formula', 'price', 'quantity', 'weight'])
    expect(bagItemPasses(it, { ...DEFAULT_BAG_FILTERS, rarity: 'rare' }, rarityNames)).toBe(true)
    expect(bagItemPasses(it, { ...DEFAULT_BAG_FILTERS, magic: 'include' }, rarityNames)).toBe(true)
    expect(bagItemPasses(it, { ...DEFAULT_BAG_FILTERS, attune: 'include' }, rarityNames)).toBe(true)
    expect(canOpenLibrary(it, true)).toBe(true)
  })
})

describe('多选换搜索 / 筛选后，看不见的自动取消', () => {
  it('只保留当前可见的编号', () => {
    const groups: DocGroup[] = [
      { key: 'g', label: '组', type: 'weapon', slot: null, pips: [], usesSlots: false, dataset: {}, rows: [mkRow(mkItem('a', 'weapon', {}, { name: '甲' })), mkRow(mkItem('b', 'weapon', {}, { name: '乙' }))] },
    ]
    const after = refineBag(groups, '甲', 'm', null, DEFAULT_BAG_FILTERS, rarityNames)
    const visible = new Set(after.flatMap((g) => flatRows(g.rows)).map((r) => r.id))
    expect([...pruneSelection(new Set(['a', 'b']), visible)]).toEqual(['a'])
    expect([...pruneSelection(new Set(['a']), new Set(['a', 'b']))].sort()).toEqual(['a'])
  })
})
