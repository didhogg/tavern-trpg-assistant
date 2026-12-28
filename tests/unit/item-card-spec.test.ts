// 物品卡 / 法术卡的登记表：每类有哪些页签、详情栏按条件出现（官方 details-spell.hbs 的 {{#if properties.material}} / canPrepare）、菜单按类型收窄。
import { describe, expect, it } from 'vitest'
import { hasCard, itemTabs, visibleSections } from '../../src/ui/person/item-card-spec'
import { MENU_OFF } from '../../src/ui/person/table/spec'
import { reorderEdits } from '../../src/ui/person/table/rows'

describe('法术卡登记', () => {
  it('法术有说明 / 详情 / 活动 / 效果四页，战利品只有两页', () => {
    expect(itemTabs('spell')).toEqual(['desc', 'detail', 'acts', 'effects'])
    expect(itemTabs('loot')).toEqual(['desc', 'detail'])
    expect(hasCard('spell')).toBe(true)
    expect(hasCard('class')).toBe(false)
  })
  it('「材料」栏只在有材料成分时出现', () => {
    const titles = (properties: string[]) => visibleSections('spell', { properties }, null).map((s) => s.title)
    expect(titles(['vocal', 'somatic'])).not.toContain('材料')
    expect(titles(['vocal', 'material'])).toContain('材料')
    expect(titles(new Set(['material']) as never)).toContain('材料')
  })
  it('不能准备的施法方式没有「准备状态」', () => {
    const prep = (ctx: unknown) => visibleSections('spell', { properties: [] }, ctx).find((s) => s.title === '准备')!.paths
    expect(prep({ preparation: { applicable: true, cls: 'active' } })).toContain('prepared')
    expect(prep({ preparation: { applicable: false } })).not.toContain('prepared') // 官方不能准备的法术也有 preparation 对象
    expect(prep({})).not.toContain('prepared')
    expect(prep(null)).toEqual(['method', 'sourceItem', 'ability'])
  })
  it('手动排序：只交回排序号变了的行，号有重复就整组重新编号', () => {
    const rows = [{ id: 'a', sort: 100000 }, { id: 'b', sort: 200000 }, { id: 'c', sort: 300000 }]
    expect(reorderEdits(rows, 0, 1)).toEqual([{ id: 'b', sort: 100000 }, { id: 'a', sort: 200000 }])
    expect(reorderEdits(rows, 2, 0)).toEqual([{ id: 'c', sort: 100000 }, { id: 'a', sort: 200000 }, { id: 'b', sort: 300000 }])
    expect(reorderEdits(rows, 1, 1)).toEqual([])
    expect(reorderEdits(rows, 0, 5)).toEqual([])
    const ties = [{ id: 'a', sort: 0 }, { id: 'b', sort: 0 }, { id: 'c', sort: 0 }]
    expect(reorderEdits(ties, 2, 1)).toEqual([{ id: 'a', sort: 100000 }, { id: 'c', sort: 200000 }, { id: 'b', sort: 300000 }])
  })
  it('菜单：法术、职业没有「复制一份」，物品有', () => {
    expect(MENU_OFF.spell).toContain('duplicate')
    expect(MENU_OFF.class).toContain('duplicate')
    expect(MENU_OFF.weapon).toBeUndefined()
  })
})

// 第 2 批第 2 步：六类物品登记表（按官方页画没画这一格筛字段，always 照样摆，空栏连标题不出现；小窗 quick）。
import { DETAIL_SECTIONS, quickSections, sectionOpen } from '../../src/ui/person/item-card-spec'
import type { SectionProbe } from '../../src/ui/person/item-card-spec'

describe('六类物品登记表', () => {
  const probe = (shown: string[], noChoice: string[] = []): SectionProbe => ({
    onPage: (path) => shown.includes(path),
    hasChoices: (path) => !noChoice.includes(path),
  })
  const sections = (type: string, system: Record<string, unknown>, shown: string[], noChoice?: string[]) => visibleSections(type, system, null, probe(shown, noChoice))
  const titles = (type: string, system: Record<string, unknown>, shown: string[], noChoice?: string[]) => sections(type, system, shown, noChoice).map((s) => s.title)
  const pathsOf = (type: string, system: Record<string, unknown>, shown: string[], title: string, noChoice?: string[]) => sections(type, system, shown, noChoice).find((s) => s.title === title)?.paths

  it('盾牌：有护甲值和力量要求、没有敏捷上限；魔法栏默认折起', () => {
    const shown = ['type.value', 'type.baseItem', 'proficient', 'properties', 'armor.value', 'strength', 'identifier']
    expect(titles('equipment', {}, shown)).toEqual(['装备', '护甲', '魔法、同调与次数', '高级（内部编号，一般不用改）'])
    expect(pathsOf('equipment', {}, shown, '护甲')).toEqual(['armor.value', 'strength'])
    const magic = sections('equipment', {}, shown).find((s) => s.title === '魔法、同调与次数')!
    expect(magic.paths).toEqual(['rarities', 'attunement', 'armor.magicalBonus', 'uses.max', 'uses.recovery'])
    expect(sectionOpen(magic, probe(shown))).toBe(false)
  })

  it('戒指：官方页没有护甲值，护甲栏整栏不出现，魔法栏默认展开', () => {
    const shown = ['type.value', 'type.baseItem', 'proficient', 'properties', 'identifier']
    expect(titles('equipment', {}, shown)).toEqual(['装备', '魔法、同调与次数', '高级（内部编号，一般不用改）'])
    const magic = sections('equipment', {}, shown).find((s) => s.title === '魔法、同调与次数')!
    expect(sectionOpen(magic, probe(shown))).toBe(true)
  })

  it('药水：没有弹药伤害栏；次数与魔法栏的字段照样摆出来', () => {
    const shown = ['type.value', 'type.subtype', 'properties', 'identifier']
    expect(titles('consumable', {}, shown)).toEqual(['消耗品', '次数', '魔法与同调', '高级（内部编号，一般不用改）'])
    expect(pathsOf('consumable', {}, shown, '次数')).toEqual(['uses.max', 'uses.recovery', 'uses.autoDestroy'])
    expect(pathsOf('consumable', {}, shown, '魔法与同调')).toEqual(['rarities', 'attunement', 'magicalBonus'])
  })

  it('毒药：细分类有选项时留下；宝石（战利品）没有细分类也不摆属性', () => {
    const shown = ['type.value', 'type.subtype', 'properties', 'identifier']
    expect(pathsOf('consumable', {}, shown, '消耗品', ['type.subtype'])).not.toContain('type.subtype')
    expect(pathsOf('consumable', {}, shown, '消耗品')).toContain('type.subtype')
    const gemShown = ['type.value', 'identifier']
    expect(titles('loot', {}, gemShown)).toEqual(['战利品', '高级（内部编号，一般不用改）'])
    expect(pathsOf('loot', {}, gemShown, '战利品')).toEqual(['type.value', 'rarities'])
  })

  it('弹药：没勾弹药类属性就没有弹药类型；有弹药类型时射程栏仍只在有射程字段时出现', () => {
    const base = ['type.value', 'type.baseItem', 'proficient', 'mastery', 'properties', 'damage.base.number', 'damage.base.denomination', 'damage.base.bonus', 'identifier']
    expect(pathsOf('weapon', {}, base, '弹药与射程')).toBeUndefined()
    expect(pathsOf('weapon', {}, [...base, 'ammunition.type'], '弹药与射程')).toEqual(['ammunition.type'])
  })

  it('长弓：伤害并成一行，射程并成一行；没有触及、没有两用伤害时不出现', () => {
    const shown = ['type.value', 'type.baseItem', 'proficient', 'mastery', 'properties', 'ammunition.type', 'range.value', 'range.long', 'range.units',
      'damage.base.number', 'damage.base.denomination', 'damage.base.bonus', 'damage.base.types', 'damage.base.modifiers', 'damage.base.custom.enabled', 'damage.base.custom.formula', 'identifier']
    expect(titles('weapon', {}, shown)).toEqual(['武器', '伤害', '弹药与射程', '魔法、同调与次数', '高级（内部编号，一般不用改）'])
    const dmg = sections('weapon', {}, shown).find((s) => s.title === '伤害')!
    expect(dmg.rows).toEqual([{ label: '伤害', paths: ['damage.base.number', 'damage.base.denomination', 'damage.base.bonus'] }])
    expect(pathsOf('weapon', {}, shown, '伤害')).toEqual(['damage.base.number', 'damage.base.denomination', 'damage.base.bonus', 'damage.base.types', 'damage.base.modifiers', 'damage.base.custom.enabled', 'damage.base.custom.formula'])
    const range = sections('weapon', {}, shown).find((s) => s.title === '弹药与射程')!
    expect(range.rows).toEqual([{ label: '射程', paths: ['range.value', 'range.long', 'range.units'] }])
    expect(pathsOf('weapon', {}, shown, '弹药与射程')).toEqual(['ammunition.type', 'range.value', 'range.long', 'range.units'])
  })

  it('投掷匕首：有射程和伤害；没有触及/两用伤害时对应字段不摆', () => {
    const shown = ['type.value', 'type.baseItem', 'proficient', 'mastery', 'properties', 'range.value', 'range.long', 'range.units',
      'damage.base.number', 'damage.base.denomination', 'damage.base.bonus', 'damage.base.types', 'identifier']
    expect(pathsOf('weapon', {}, shown, '弹药与射程')).toEqual(['range.value', 'range.long', 'range.units'])
    expect(pathsOf('weapon', {}, shown, '伤害')).toEqual(['damage.base.number', 'damage.base.denomination', 'damage.base.bonus', 'damage.base.types'])
    expect(titles('weapon', {}, shown)).not.toContain('两用伤害')
  })

  it('容器：容量栏一行最多装重、一行最大容积；小窗只留 quick 的几条', () => {
    const shown = ['properties', 'capacity.count', 'capacity.weight.value', 'capacity.weight.units', 'capacity.volume.value', 'capacity.volume.units', 'identifier']
    expect(titles('container', {}, shown)).toEqual(['容器', '容量', '魔法与同调', '高级（内部编号，一般不用改）'])
    const cap = sections('container', {}, shown).find((s) => s.title === '容量')!
    expect(cap.rows).toEqual([
      { label: '最多装重', paths: ['capacity.weight.value', 'capacity.weight.units'] },
      { label: '最大容积', paths: ['capacity.volume.value', 'capacity.volume.units'] },
    ])
    const quick = quickSections('container', {}, null, probe(shown))
    expect(quick.map((s) => s.title)).toEqual(['容器', '容量', '魔法与同调'])
    expect(quick.find((s) => s.title === '容量')!.paths).toEqual(['capacity.count', 'capacity.weight.value', 'capacity.weight.units'])
    expect(quick.find((s) => s.title === '容量')!.rows).toEqual([{ label: '最多装重', paths: ['capacity.weight.value', 'capacity.weight.units'] }])
  })

  it('小窗 quick：武器伤害少 custom/modifiers，稀有度和已同调藏起来，高级小窗没有', () => {
    const shown = ['type.value', 'type.baseItem', 'proficient', 'mastery', 'properties', 'ammunition.type', 'range.value', 'range.long', 'range.units', 'range.reach',
      'damage.base.number', 'damage.base.denomination', 'damage.base.bonus', 'damage.base.types', 'damage.base.modifiers', 'damage.base.custom.enabled', 'damage.base.custom.formula',
      'damage.versatile.number', 'damage.versatile.denomination', 'damage.versatile.bonus', 'damage.versatile.modifiers', 'damage.versatile.custom.enabled', 'damage.versatile.custom.formula', 'identifier']
    const quick = quickSections('weapon', {}, null, probe(shown))
    expect(quick.map((s) => s.title)).toEqual(['武器', '伤害', '两用伤害', '弹药与射程', '魔法、同调与次数'])
    expect(quick.find((s) => s.title === '武器')!.paths).toEqual(['type.baseItem', 'properties'])
    expect(quick.find((s) => s.title === '伤害')!.paths).toEqual(['damage.base.number', 'damage.base.denomination', 'damage.base.bonus', 'damage.base.types'])
    expect(quick.find((s) => s.title === '两用伤害')!.paths).toEqual(['damage.versatile.number', 'damage.versatile.denomination', 'damage.versatile.bonus'])
    expect(quick.find((s) => s.title === '魔法、同调与次数')!.paths).toEqual(['attunement', 'magicalBonus', 'uses.max', 'uses.recovery'])
  })


  it('同调和魔法加值记着要靠 mgc；工具小窗也能勾魔法（properties 在 quick 里）', () => {
    const needs = (type: string) => sections(type, {}, ['type.value', 'type.baseItem', 'properties', 'proficiency', 'mastery', 'ability', 'bonus', 'attunement', 'magicalBonus', 'armor.magicalBonus', 'uses.max', 'uses.recovery', 'identifier'])
      .flatMap((s) => Object.entries(s.needs ?? {}))
    for (const type of ['weapon', 'equipment', 'consumable', 'tool', 'container']) {
      const map = Object.fromEntries(needs(type))
      expect(map).toMatchObject({ attunement: 'mgc', magicalBonus: 'mgc', 'armor.magicalBonus': 'mgc' })
    }
    const toolQuick = quickSections('tool', {}, null, probe(['type.value', 'type.baseItem', 'properties', 'proficient', 'ability', 'bonus', 'attunement', 'uses.max', 'uses.recovery', 'identifier']))
    expect(toolQuick.find((s) => s.title === '工具')!.paths).toEqual(['type.baseItem', 'properties', 'ability', 'bonus'])
  })

  it('法术、特性的登记和改之前一致', () => {
    expect(visibleSections('spell', { properties: ['material'] }, null).map((s) => s.title)).toEqual(['法术', '材料', '施放', '准备', '高级（内部编号，一般不用改）'])
    expect(visibleSections('feat', {}, {}).map((s) => s.title)).toEqual(['特性', '次数', '高级（内部编号，一般不用改）'])
    expect(DETAIL_SECTIONS.feat.flatMap((s) => s.paths)).toEqual(expect.arrayContaining(['type.value', 'requirements', 'uses.max', 'uses.recovery', 'identifier']))
    expect(DETAIL_SECTIONS.spell.flatMap((s) => s.paths)).toEqual(expect.arrayContaining(['level', 'school', 'properties', 'activation.*', 'range.*', 'duration.*', 'target.*', 'method', 'prepared', 'sourceItem', 'ability']))
    expect(DETAIL_SECTIONS.spell.some((s) => s.quick !== undefined || s.always !== undefined || s.rows !== undefined)).toBe(false)
    expect(DETAIL_SECTIONS.feat.some((s) => s.quick !== undefined || s.always !== undefined || s.rows !== undefined)).toBe(false)
  })
})
