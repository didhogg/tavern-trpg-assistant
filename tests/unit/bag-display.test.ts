import { describe, expect, it } from 'vitest'
import { bagIcon, bagIconTitle, subtitleUnder } from '../../src/ui/person/table/bag-display'

/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
const item = (type: string, system: any = {}, extra: any = {}) => ({
  id: extra.id ?? 'x', name: extra.name ?? '物品', type,
  system: { quantity: 1, identified: true, ...system }, labels: extra.labels ?? {}, flags: {}, ctx: extra.ctx ?? {},
})

describe('物品小图标', () => {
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

  it('未鉴定：图标和提示都用通用的，不泄露细分类；鉴定过只写细分类，不写稀有度', () => {
    const ring = { type: { value: 'ring', label: '戒指' }, rarities: ['rare'] }
    expect(bagIcon(item('equipment', { ...ring, identified: false }))).toBe('package')
    expect(bagIconTitle(item('equipment', { ...ring, identified: false }))).toBe('物品')
    expect(bagIconTitle(item('equipment', ring))).toBe('戒指')
  })
})

describe('细分类小标题下的小字', () => {
  it('去掉重复的细分类，其余原样留着；只是开头像的不动', () => {
    expect(subtitleUnder('戒指', '戒指')).toBe('')
    expect(subtitleUnder('戒指 • 动作', '戒指')).toBe('动作')
    expect(subtitleUnder('军用近战 · 动作', '军用近战')).toBe('动作')
    expect(subtitleUnder('戒指盒', '戒指')).toBe('戒指盒')
    expect(subtitleUnder('动作', '其他')).toBe('动作')
  })
})
