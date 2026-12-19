// 四张登记表（P8-ASSET-1 步骤 3）：来源、用途、默认分类。
import { describe, expect, it } from 'vitest'
import { categoryPath, defaultCategoryId, mergeCategories } from '../../src/core/assets/registry/categories'
import { formatOf } from '../../src/core/assets/registry/formats'
import { sourceDef } from '../../src/core/assets/registry/sources'
import { acceptCheck, activeUses, defaultSettings, useDef } from '../../src/core/assets/registry/uses'

describe('用途登记', () => {
  it('头像选完先取景，其余不；棋子字段名照 Foundry（width / height）', () => {
    expect(useDef('portrait')!.cropFirst).toBe(true)
    expect(['token', 'icon', 'illustration'].every((u) => !useDef(u)!.cropFirst)).toBe(true)
    expect(defaultSettings('token')).toMatchObject({ width: 1, height: 1, shape: 'round', ring: null, back: null, view: { x: 0, y: 0, scale: 1 } })
    expect(defaultSettings('icon')).toMatchObject({ tint: false })
  })
  it('格式不适合时给「<用途>只能用<格式>」', () => {
    const label = (id: string): string => formatOf(id).label
    expect(acceptCheck('token', 'image', label)).toEqual({ ok: true })
    expect(acceptCheck('token', 'audio', label)).toEqual({ ok: false, why: '棋子只能用图片、动图或视频' })
    expect(acceptCheck('icon', 'video', label)).toEqual({ ok: false, why: '地图图标只能用图片或动图' })
    expect(acceptCheck('attachment', 'model3d', label)).toEqual({ ok: true })
  })
  it('本单元真有接入的用途只有头像、棋子、地图图标、插图；其余登记着但不出现', () => {
    expect(activeUses().map((u) => u.id)).toEqual(['portrait', 'token', 'icon', 'illustration'])
    expect(useDef('audio')!.active).toBe(false)
  })
})

describe('来源登记', () => {
  it('资料库、内置只读；在线带 link 角标；资料库和内置直接用不先存卡', () => {
    expect(sourceDef('library')).toMatchObject({ editable: false, needsCard: false, section: 'library' })
    expect(sourceDef('builtin').editable).toBe(false)
    expect(sourceDef('online').badge).toBe('link')
    expect(sourceDef('local').needsCard).toBe(true)
  })
})

describe('默认分类', () => {
  const subs = [{ value: 'humanoid', label: '类人生物' }, { value: 'giant', label: '巨人' }]
  it('棋子：队伍 / NPC / 敌人 / 其他，「敌人」下面是规则体系给的生物类型；用户改名、隐藏只记差别', () => {
    const t = mergeCategories('token', 'people', subs, [])
    expect(t.map((n) => n.name)).toEqual(['队伍', 'NPC', '敌人', '类人生物', '巨人', '其他'])
    expect(categoryPath(t, defaultCategoryId('token', 'enemy', 'giant'))).toBe('敌人 › 巨人')
    expect(categoryPath(t, null)).toBe('未分类')
    const edited = mergeCategories('token', 'people', subs, [{ id: defaultCategoryId('token', 'enemy', 'giant'), use: 'token', parent: null, name: '大块头', order: 9, hidden: true }])
    expect(edited.find((n) => n.id === defaultCategoryId('token', 'enemy', 'giant'))).toMatchObject({ name: '大块头', hidden: true, fromDefault: true, parent: defaultCategoryId('token', 'enemy') })
  })
  it('音乐音效三分；其余用途只有未分类 + 用户自建；别的用途 / 别的规则体系的行不串', () => {
    expect(mergeCategories('audio', 'music', [], []).map((n) => n.name)).toEqual(['音乐', '环境音', '音效'])
    expect(mergeCategories('icon', 'plain', [], [])).toEqual([])
    const mine = mergeCategories('icon', 'plain', [], [{ id: 'u1', use: 'icon', parent: null, name: '城镇', order: 1 }, { id: 'u2', use: 'token', parent: null, name: '别的用途', order: 1 }, { id: 'u3', use: 'icon', parent: null, name: '别的体系', order: 2, ruleId: 'coc7' }], 'dnd5e')
    expect(mine.map((n) => n.name)).toEqual(['城镇'])
  })
})

describe('内置图标（Phosphor，懒加载）', () => {
  it('全部 Regular 图标、18 个分类带中文名、搜索认英文标签和中文分类名；单色 SVG；每个分类都有图标', async () => {
    const { loadPhosphor, searchBuiltin, CATEGORY_LABELS } = await import('../../src/core/assets/builtin/phosphor')
    const { svgMonochrome } = await import('../../src/core/assets/registry/sniff')
    const cat = await loadPhosphor()
    expect(cat.icons.length).toBeGreaterThan(1000)
    expect(cat.categories.every((c) => c.count > 0)).toBe(true)
    expect(cat.categories.every((c) => !!CATEGORY_LABELS[c.id])).toBe(true) // 目录里出现没有译名的新分类时在这里提醒补词典
    expect(searchBuiltin(cat, 'tent').some((i) => i.name === 'tent')).toBe(true)
    expect(searchBuiltin(cat, '地图').length).toBeGreaterThan(0)
    expect(searchBuiltin(cat, '', 'weather').every((i) => i.categories.includes('weather'))).toBe(true)
    const svg = cat.svgOf('tent')!
    expect(svg).toContain('viewBox="0 0 256 256"')
    expect(svgMonochrome(svg)).toBe(true)
    expect(cat.svgOf('不存在')).toBeNull()
  })
})
