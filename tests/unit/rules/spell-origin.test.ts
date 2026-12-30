import { describe, expect, it } from 'vitest'
import { spellOriginOf, type SpellOriginContext, type SpellOriginItem } from '../../../src/rules/kernel/frame/spell-origin'

const names: Record<string, string> = { c1: '法师', s1: '塑能学派', r1: '高等精灵', f1: '魔法学徒', b1: '智者', staff: '火焰法杖' }
const ctx = (items: SpellOriginItem[], grants?: SpellOriginContext['grants']): SpellOriginContext => ({ items, grants, nameOf: (id) => names[id] ?? '' })
const spell = (id: string, extra: Partial<SpellOriginItem> = {}): SpellOriginItem => ({ id, type: 'spell', name: '法术', system: { level: 1 }, flags: {}, ...extra })

describe('法术来源：表格标签和筛选共用的纯函数', () => {
  const cls = { id: 'c1', type: 'class', name: 'wizard', system: { identifier: 'wizard', levels: 3 } }
  const sub = { id: 's1', type: 'subclass', name: 'evocation', system: { classIdentifier: 'wizard', identifier: 'evocation' } }
  const race = { id: 'r1', type: 'race', name: 'elf', system: {} }
  const feat = { id: 'f1', type: 'feat', name: 'feat', system: {} }
  const bg = { id: 'b1', type: 'background', name: 'sage', system: {} }
  const items = [cls, sub, race, feat, bg, { id: 'staff', type: 'weapon', name: 'staff', system: {}, flags: {} }]

  it('物品附带写物品名；物品附带优先于其他记录', () => {
    const it = spell('x', { system: { linkedActivity: { id: 'a', item: { id: 'staff', type: 'weapon' } } }, flags: { 'tavern-trpg': { manual: true } } })
    expect(spellOriginOf(it, ctx(items))).toEqual({ kind: 'item', label: '火焰法杖' })
  })
  it('职业成长：grants 写 职业 · 法师 3级；官方 advancementOrigin 写职业 / 子职业名称和等级', () => {
    const grantSpell = spell('g1')
    expect(spellOriginOf(grantSpell, ctx(items, [{ cls: 'wizard', levels: [1], items: ['g1'] }]))).toEqual({ kind: 'class', label: '职业 · 法师 1级' })
    const official = spell('g2', { flags: { dnd5e: { advancementOrigin: 'c1.adv1' } } })
    expect(spellOriginOf(official, ctx([{ ...cls, advancement: { byId: { adv1: { level: 2 } } } }, sub]))).toEqual({ kind: 'class', label: '职业 · 法师 2级' })
    const subSpell = spell('g3', { flags: { dnd5e: { advancementOrigin: 's1.adv1' } } })
    expect(spellOriginOf(subSpell, ctx(items))).toEqual({ kind: 'class', label: '职业 · 法师 3级' })
  })
  it('种族 / 专长 / 背景给的归“其他”，标签写它们的名字', () => {
    for (const [owner, label] of [['r1', '高等精灵'], ['f1', '魔法学徒'], ['b1', '智者']] as const) {
      const it = spell(`o-${owner}`, { flags: { dnd5e: { advancementOrigin: `${owner}.a` } } })
      expect(spellOriginOf(it, ctx(items))).toEqual({ kind: 'other', label })
    }
  })
  it('手动标记算手动；没有记录的旧法术算什么都没记来源', () => {
    expect(spellOriginOf(spell('m', { flags: { 'tavern-trpg': { manual: true } } }), ctx(items))).toEqual({ kind: 'manual', label: '手动' })
    expect(spellOriginOf(spell('u'), ctx(items))).toEqual({ kind: 'other', label: '没记来源' })
  })
})
