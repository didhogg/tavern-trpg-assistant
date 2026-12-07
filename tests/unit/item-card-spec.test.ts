// 物品卡 / 法术卡的登记表：每类有哪些页签、详情栏按条件出现（官方 details-spell.hbs 的 {{#if properties.material}} / canPrepare）、菜单按类型收窄。
import { describe, expect, it } from 'vitest'
import { hasCard, itemTabs, visibleSections } from '../../src/ui/person/item-card-spec'
import { MENU_OFF } from '../../src/ui/person/table/spec'

describe('法术卡登记', () => {
  it('法术有说明 / 详情 / 活动 / 效果四页，战利品只有两页', () => {
    expect(itemTabs('spell')).toEqual(['desc', 'detail', 'acts', 'effects'])
    expect(itemTabs('loot')).toEqual(['desc', 'detail'])
    expect(hasCard('spell')).toBe(true)
    expect(hasCard('feat')).toBe(false)
  })
  it('「材料」栏只在有材料成分时出现', () => {
    const titles = (properties: string[]) => visibleSections('spell', { properties }, null).map((s) => s.title)
    expect(titles(['vocal', 'somatic'])).not.toContain('材料')
    expect(titles(['vocal', 'material'])).toContain('材料')
    expect(titles(new Set(['material']) as never)).toContain('材料')
  })
  it('不能准备的施法方式没有「准备状态」', () => {
    const prep = (ctx: unknown) => visibleSections('spell', { properties: [] }, ctx).find((s) => s.title === '准备')!.paths
    expect(prep({ preparation: { cls: 'active' } })).toContain('prepared')
    expect(prep({})).not.toContain('prepared')
    expect(prep(null)).toEqual(['method', 'sourceItem', 'ability'])
  })
  it('菜单：法术、职业没有「复制一份」，物品有', () => {
    expect(MENU_OFF.spell).toContain('duplicate')
    expect(MENU_OFF.class).toContain('duplicate')
    expect(MENU_OFF.weapon).toBeUndefined()
  })
})
