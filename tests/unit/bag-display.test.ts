import { describe, expect, it } from 'vitest'
import { bagIcon, bagIconTitle, bagRarity, bagTwoLine, inlineCellLabel, rarityTone, twoLineSkip } from '../../src/ui/person/table/bag-display'
import { COLUMNS } from '../../src/ui/person/table/spec'
import type { DocRow } from '../../src/ui/person/table/rows'

// 第 4 批第 4 步：图标按细分类 → 大类 → 通用；稀有度文字 + 颜色 + 未鉴定不泄露；两行式按表格实际宽度切换，栏一栏不少。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
const rarityNames = { common: '普通', uncommon: '罕见', rare: '珍稀', veryRare: '极珍稀', legendary: '传说', artifact: '神器' }
const item = (type: string, system: any = {}, extra: any = {}) => ({
  id: extra.id ?? 'x', name: extra.name ?? '物品', type,
  system: { quantity: 1, identified: true, ...system }, labels: extra.labels ?? {}, flags: {}, ctx: extra.ctx ?? {},
})
const row = (it: any, extra: any = {}): DocRow => ({ id: it.id, name: it.name, type: it.type, subtitle: extra.subtitle ?? '', item: it, labels: it.labels ?? {}, ctx: it.ctx ?? {}, children: [] })

describe('物品图标、稀有度与提示', () => {
  it('图标按细分类登记，查不到用大类，再查不到用通用的', () => {
    expect(bagIcon(item('equipment', { type: { value: 'ring', label: '戒指' } }))).toBe('diamond')
    expect(bagIcon(item('equipment', { type: { value: 'wand', label: '魔杖' } }))).toBe('magic-wand')
    expect(bagIcon(item('consumable', { type: { value: 'potion', label: '药水' } }))).toBe('flask')
    expect(bagIcon(item('consumable', { type: { value: 'poison', label: '毒药' } }))).toBe('pill')
    expect(bagIcon(item('tool', { type: { value: 'art', label: '工匠工具' } }))).toBe('hammer')
    // 大类认不出的细分类 → 用大类的图标
    expect(bagIcon(item('equipment', { type: { value: 'some-new-subtype', label: '新细分类' } }))).toBe('shield')
    // 连大类也认不出 → 通用图标
    expect(bagIcon(item('weird-type'))).toBe('package')
  })

  it('稀有度：有就写字并给出色调，没有不写；未鉴定整个不出现，鉴定后回来', () => {
    const sword = item('weapon', { rarities: ['rare'], properties: ['mgc'], attunement: 'required', price: { value: 500, denomination: 'gp' }, uses: { max: 3 } }, {
      name: '火焰剑', labels: { activation: '动作', damages: [{ formula: '2d6' }] }, ctx: { toHit: 7, uses: { hasUses: true, max: 3, value: 3, toHit: 7 } },
    })
    expect(bagRarity(sword, rarityNames)).toEqual({ key: 'rare', label: '珍稀', rank: 2 })
    expect(rarityTone(bagRarity(sword, rarityNames)!)).toBe('rare')
    expect(bagIconTitle(sword, rarityNames)).toContain('珍稀')
    expect(bagIconTitle(sword, rarityNames)).toContain('武器')
    const plain = item('loot', { type: { value: 'gem', label: '宝石' } })
    expect(bagRarity(plain, rarityNames)).toBeNull()
    expect(bagIconTitle(plain, rarityNames)).toBe('宝石')
    const hidden = item('weapon', { identified: false, rarities: ['legendary'], properties: ['mgc'], attunement: 'required', price: { value: 900, denomination: 'gp' }, uses: { max: 3 } }, {
      name: '未鉴定的剑', ref: { set: 'PHB', prop: 'item', hash: 'abc' }, labels: { activation: '动作', damages: [{ formula: '2d6' }] }, ctx: { toHit: 7, uses: { hasUses: true, max: 3, value: 3 }, save: { ability: '力量' } },
    })
    expect(bagRarity(hidden, rarityNames)).toBeNull()
    expect(bagIcon(hidden)).toBe('package')
    expect(bagIconTitle(hidden, rarityNames)).toBe('物品')
    expect(bagIconTitle(hidden, rarityNames)).not.toMatch(/传说|珍稀|武器|剑/)
    hidden.system.identified = true
    expect(bagRarity(hidden, rarityNames)!.label).toBe('传说')
    expect(bagIconTitle(hidden, rarityNames)).toContain('传说')
    expect(bagIconTitle(hidden, rarityNames)).toContain('武器')
  })
})

describe('两行式的栏与名字', () => {
  it('按表格实际宽度切换：窄了整张表两行式，宽了回一行式；别的页永不两行', () => {
    // 一组武器：名字最少 13rem + 各栏与按钮约 50rem ≈ 63rem ≈ 1008px
    const required = 63
    expect(bagTwoLine('inventory', required, 460, 16)).toBe(true)
    expect(bagTwoLine('inventory', required, 390, 16)).toBe(true)
    expect(bagTwoLine('inventory', required, 1100, 16)).toBe(false)
    expect(bagTwoLine('inventory', required, 1008, 16)).toBe(false)
    expect(bagTwoLine('action', required, 390, 16)).toBe(false)
    expect(bagTwoLine('spell', required, 390, 16)).toBe(false)
    expect(bagTwoLine('feature', required, 390, 16)).toBe(false)
    expect(bagTwoLine('effect', required, 390, 16)).toBe(false)
  })

  it('第二行一栏不少、空的不写、副标题已有动作不重复写时间；次数 / 命中 / 豁免带名字', () => {
    const sword = row(item('weapon', { uses: { max: 3, spent: 1 }, price: { value: 15, denomination: 'gp' } }, {
      name: '祖传长剑 +1', labels: { activation: '动作', damages: [{ formula: '1d8+4' }] }, ctx: { uses: { hasUses: true, max: 3, value: 2 }, toHit: 6, totalWeight: 3 },
    }), { subtitle: '军用近战 · 动作' })
    const cols = ['charges', 'time', 'roll', 'formula', 'price', 'quantity', 'weight'] as const
    expect(cols.filter((k) => !twoLineSkip(sword, k, sword.subtitle))).toEqual(['charges', 'roll', 'formula', 'price', 'quantity', 'weight'])
    expect(inlineCellLabel(sword, 'charges')).toBe('次数')
    expect(inlineCellLabel(sword, 'roll')).toBe('命中')
    expect(inlineCellLabel(sword, 'formula')).toBe('')
    expect(inlineCellLabel(sword, 'quantity')).toBe('')
    // 豁免没有命中加值时写「豁免」
    const ring = row(item('equipment', { type: { value: 'ring', label: '戒指' } }, {
      name: '三息戒', labels: { activation: '动作' }, ctx: { save: { ability: '感知', dc: { value: 13 } } },
    }), { subtitle: '戒指 · 动作' })
    expect(inlineCellLabel(ring, 'roll')).toBe('豁免')
    expect(twoLineSkip(ring, 'time', ring.subtitle)).toBe(true)
    // 副标题没有动作时，时间照写
    const noSub = row(item('weapon', {}, { name: '木棒', labels: { activation: '附赠动作' } }), { subtitle: '' })
    expect(twoLineSkip(noSub, 'time', noSub.subtitle)).toBe(false)
    // 整行都没值的栏（例如没有次数）不写
    const emptyRing = row(item('equipment', { type: { value: 'ring', label: '戒指' } }, { name: '素戒' }), { subtitle: '戒指' })
    expect(twoLineSkip(emptyRing, 'charges', emptyRing.subtitle)).toBe(true)
    expect(twoLineSkip(emptyRing, 'roll', emptyRing.subtitle)).toBe(true)
    expect(twoLineSkip(emptyRing, 'formula', emptyRing.subtitle)).toBe(true)
    expect(twoLineSkip(emptyRing, 'price', emptyRing.subtitle)).toBe(true)
    // 数量一直在；重量有值才写（空的不写）
    expect(twoLineSkip(emptyRing, 'quantity', emptyRing.subtitle)).toBe(false)
    expect(twoLineSkip(emptyRing, 'weight', emptyRing.subtitle)).toBe(true)
    const heavy = row(item('weapon', { weight: { value: 3, units: 'lb' } }, { name: '重剑' }), { subtitle: '', ctx: { totalWeight: 3 } })
    expect(twoLineSkip(heavy, 'weight', heavy.subtitle)).toBe(false)
    // 列名和登记表一致
    expect(COLUMNS.charges.label).toBe('次数')
    expect(COLUMNS.roll.label).toBe('命中')
  })
})
