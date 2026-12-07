/* eslint-disable @typescript-eslint/no-explicit-any -- 模拟官方人物数据，没有类型声明 */
import { describe, expect, it } from 'vitest'
import { GROW_COL, GROW_MIN_REM, NAME_MAX_SHARE, NAME_MIN_REM, columnsFor, gridOf, nameRemFor, tableRuler } from '../../src/ui/person/table/spec'
import { CUSTOM_PREFIX, descriptionHtml, mergeFlags, placeOptions } from '../../src/ui/person/table/feature-create'
import { DETAIL_SECTIONS, hasCard, itemTabs, kindPhrase, visibleSections } from '../../src/ui/person/item-card-spec'

// 特性页（驾驶员 12-08）：来源列吃剩余宽度、新建放哪一组、特性卡登记。
describe('特性页列宽：登记了吃宽度的列，名字列只留到够用', () => {
  it('特性与效果登记了吃宽度的列，行动 / 背包 / 法术没有', () => {
    expect(GROW_COL.feature).toBe('featureSource')
    expect(GROW_COL.effect).toBe('source')
    expect(GROW_COL.action).toBeUndefined()
    expect(GROW_COL.inventory).toBeUndefined()
    expect(GROW_COL.spell).toBeUndefined()
  })
  it('列模板：来源列 minmax(最小宽, 1fr)，不再有空位列；没登记时仍有空位列', () => {
    const cols = columnsFor('feature', null)
    const grow = gridOf(cols, 4.4, 'featureSource')
    expect(grow.template).toContain(`minmax(${GROW_MIN_REM}rem, 1fr)`)
    expect(grow.template).not.toContain('minmax(0, 1fr)')
    expect(grow.template.endsWith(' 4.4rem')).toBe(true)
    const plain = gridOf(cols, 4.4)
    expect(plain.template).toContain('minmax(0, 1fr)')
  })
  it('来源列的最小宽至少 9rem（旧宽 6.25rem 会把一行来源挤成两行），计入固定宽度', () => {
    const cols = columnsFor('feature', null)
    const grow = gridOf(cols, 4, 'featureSource')
    const plain = gridOf(cols, 4)
    expect(grow.fixedRem - plain.fixedRem).toBeCloseTo(GROW_MIN_REM - 6.25)
  })
  it('名字列宽 = 最长名字估宽，至少 NAME_MIN_REM；尺子在这时名字列取定值，不再吃剩余宽度', () => {
    expect(nameRemFor(3)).toBe(NAME_MIN_REM)
    expect(nameRemFor(20)).toBeGreaterThan(NAME_MIN_REM)
    const g = gridOf(columnsFor('feature', null), 4, 'featureSource')
    const ruler = tableRuler([{ fixedRem: g.fixedRem, extraRem: 0 }], NAME_MIN_REM)
    expect(ruler['--dt-name']).toBe('var(--dt-name-min)')
    expect(ruler['--dt-name-min']).toBe(`min(${NAME_MIN_REM}rem, ${NAME_MAX_SHARE}cqw)`)
    const old = tableRuler([{ fixedRem: g.fixedRem, extraRem: 0 }])
    expect(old['--dt-name']).toContain('100cqw')
  })
})

describe('新建特性：放哪一组', () => {
  const sheet: any = {
    items: [
      { id: 'cls0000000000001', type: 'class', system: { identifier: 'warlock' } },
      { id: 'race000000000001', type: 'race', system: {} },
      { id: 'bg00000000000001', type: 'background', system: {} },
    ],
    flags: { 'tavern-trpg': { sectionNames: ['剧情恩惠'] } },
    view: { parts: { features: { sections: [
      { id: 'other', label: '其他特性', order: 3000, groups: { origin: 'other' } },
      { id: 'warlock', label: '魔契师特性', order: 0, groups: { origin: 'warlock' } },
      { id: 'active', label: '主动能力', order: 0, groups: { activation: 'active' } },
      { id: 'species', label: '种族特性', order: 1000, groups: { origin: 'species' } },
      { id: 'monk', label: '武僧特性', order: 100, groups: { origin: 'monk' } },
    ] } } },
  }
  it('候选 = 官方来源分组（按页面先后）+ 玩家自己的分组；主动 / 被动不是来源分组不列；找不到授予者的职业组不列', () => {
    const o = placeOptions(sheet)
    expect(o.map((x) => x.label)).toEqual(['魔契师特性', '种族特性', '其他特性', '剧情恩惠'])
  })
  it('放进职业 / 种族组 = 写官方 advancementRoot（授予者那件物品的编号）；其他组什么都不写；自定义分组写 section', () => {
    const o = Object.fromEntries(placeOptions(sheet).map((x) => [x.key, x.flags]))
    expect(o.warlock).toEqual({ dnd5e: { advancementRoot: 'cls0000000000001' } })
    expect(o.species).toEqual({ dnd5e: { advancementRoot: 'race000000000001' } })
    expect(o.other).toEqual({})
    expect(o[`${CUSTOM_PREFIX}剧情恩惠`]).toEqual({ 'tavern-trpg': { section: '剧情恩惠' } })
  })
  it('说明文字：一段一个 <p>，换行用 <br>，转义尖括号；空 = 空串', () => {
    expect(descriptionHtml('')).toBe('')
    expect(descriptionHtml(' a<b\nc\n\nd ')).toBe('<p>a&lt;b<br>c</p><p>d</p>')
  })
  it('flags 按层合并：后面的覆盖前面，不丢同层其他键', () => {
    expect(mergeFlags({ 'tavern-trpg': { named: true } }, { 'tavern-trpg': { section: 'x' }, dnd5e: { advancementRoot: 'a' } })).toEqual({ 'tavern-trpg': { named: true, section: 'x' }, dnd5e: { advancementRoot: 'a' } })
  })
})

describe('特性卡登记', () => {
  it('特性有卡、四个页签；详情只有「特性」「次数」「高级」，没有载具字段', () => {
    expect(hasCard('feat')).toBe(true)
    expect(itemTabs('feat')).toEqual(['desc', 'detail', 'acts', 'effects'])
    const paths = DETAIL_SECTIONS.feat.flatMap((s) => s.paths)
    expect(paths).toEqual(expect.arrayContaining(['type.value', 'requirements', 'uses.max', 'uses.recovery', 'identifier']))
    expect(paths.some((p) => /(^|\.)(cover|crewed)$/.test(p))).toBe(false)
    expect(visibleSections('feat', {}, {}).map((s) => s.title)).toEqual(['特性', '次数', '高级（内部编号，一般不用改）'])
  })
  it('说这一类的叫法：这条特性 / 这个法术 / 这件物品', () => {
    expect(kindPhrase('feat')).toBe('这条特性')
    expect(kindPhrase('spell')).toBe('这个法术')
    expect(kindPhrase('weapon')).toBe('这件物品')
  })
})
