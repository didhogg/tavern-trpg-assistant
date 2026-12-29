import { describe, expect, it } from 'vitest'
import { bagIcon, bagIconTitle, subtitleDedup, subtitleUnder } from '../../src/ui/person/table/bag-display'
import { recoveryTexts } from '../../src/rules/kernel/frame/activity-cost'
import { afterAll, beforeAll, vi } from 'vitest'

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

beforeAll(() => { vi.stubGlobal('CONFIG', { DND5E: { limitedUsePeriods: { lr: { label: '长休' }, sr: { label: '短休' }, day: { label: '日' }, dawn: { label: '黎明' }, dusk: { label: '黄昏' } } } }); vi.stubGlobal('game', { i18n: { localize: (x: string) => x, has: () => false, translations: {}, _fallback: {} } }) })
afterAll(() => { vi.unstubAllGlobals() })

describe('名字下小字去重（§7 规则 4 / §8 6b）', () => {
  it('四页各一条：背包动作没了、法杖组火焰法杖没了、行动页剩简易近战、没有那一栏时不去', () => {
    expect(subtitleDedup('动作', { time: '动作' })).toBe('')
    expect(subtitleDedup('火焰法杖 • 动作', { group: '火焰法杖', time: '动作' })).toBe('')
    expect(subtitleDedup('简易近战 • 动作', { time: '动作' })).toBe('简易近战')
    expect(subtitleDedup('V、S', { components: 'V, S' })).toBe('')
    expect(subtitleDedup('长休', { time: '动作' })).toBe('长休')
    expect(subtitleDedup('长休', { recovery: '长休' })).toBe('')
    expect(subtitleDedup('物品附带 · 火焰法杖', { origins: ['物品附带', '火焰法杖'] })).toBe('')
    expect(subtitleDedup('戒指 • 动作', { sub: '戒指', time: '动作' })).toBe('')
  })
  it('恢复文字里不出现 LR / SR，也不再叫充能', () => {
    const all = recoveryTexts({ recovery: [
      { period: 'lr', type: 'recoverAll' }, { period: 'sr', type: 'recoverAll' }, { period: 'day', type: 'recoverAll' },
      { period: 'dawn', type: 'formula', formula: '1d6 + 4' }, { period: 'dusk', type: 'loseAll' },
      { period: 'recharge', formula: '5' }, { period: 'recharge', formula: '6' }, { period: 'recharge' },
    ] })
    expect(all.join('、')).not.toMatch(/\bLR\b|\bSR\b|充能/)
    expect(all).toEqual(['长休', '短休', '每天', '黎明 +1d6 + 4', '黄昏清空', '5–6 恢复', '6 恢复', '掷骰恢复'])
  })
})
