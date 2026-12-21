// 四张登记表（P8-ASSET-1 步骤 3）：来源、用途、默认分类。
import { describe, expect, it } from 'vitest'
import { canonicalCategoryId, categoryNodes, categoryPath, defaultCategoryId, systemCategoryId } from '../../src/core/assets/registry/categories'
import { systemAssetSpecs } from '../../src/rules/system-modules'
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
  it('本阶段真有接入的用途：头像、棋子、地图图标、场景图块（5D）、参考图、附件（5E 开放）；插图已停用（不出空页签），其余登记着但不出现', () => {
    expect(activeUses().map((u) => u.id)).toEqual(['portrait', 'token', 'icon', 'sceneTile', 'reference', 'attachment'])
    expect(useDef('illustration')!.active).toBe(false)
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
  const dnd5e = systemAssetSpecs().find((s) => s.family === 'dnd5e')!
  const subs = { creatureTypes: [{ value: 'humanoid', label: '类人生物' }, { value: 'giant', label: '巨人' }] }
  const giant = systemCategoryId('dnd5e', 'token', 'creature', 'giant')
  it('棋子：体系登记的 生物（再按体系生物类型分）/ 载具 / 物件；没有队伍 / NPC / 敌人；用户改名、隐藏只记差别', () => {
    const t = categoryNodes({ use: 'token', system: dnd5e, allSystems: [dnd5e], dynamic: subs, rows: [] })
    expect(t.map((n) => n.name)).toEqual(['生物', '类人生物', '巨人', '载具', '物件'])
    expect(categoryPath(t, giant)).toBe('生物 › 巨人')
    expect(categoryPath(t, null)).toBe('未分类')
    const edited = categoryNodes({ use: 'token', system: dnd5e, allSystems: [dnd5e], dynamic: subs, rows: [{ id: giant, use: 'token', parent: systemCategoryId('dnd5e', 'token', 'creature'), name: '大块头', order: 9, hidden: true }] })
    expect(edited.find((n) => n.id === giant)).toMatchObject({ name: '大块头', hidden: true, fromDefault: true, parent: systemCategoryId('dnd5e', 'token', 'creature'), ruleId: 'dnd5e' })
  })
  it('没有体系 / 没有资料：只有通用默认 + 自建；生物类型读不到就没有子类，不编', () => {
    expect(categoryNodes({ use: 'token', rows: [] })).toEqual([])
    expect(categoryNodes({ use: 'token', system: dnd5e, allSystems: [dnd5e], rows: [] }).map((n) => n.name)).toEqual(['生物', '载具', '物件'])
  })
  it('音乐音效三分；地图图标 18 个互斥内容分类；别的用途 / 别的体系的行不串', () => {
    expect(categoryNodes({ use: 'audio', rows: [] }).map((n) => n.name)).toEqual(['音乐', '环境音', '音效'])
    expect(categoryNodes({ use: 'icon', rows: [] }).map((n) => n.name)).toEqual(['城镇与聚落', '建筑与设施', '自然与地形', '道路与通行', '探索与冒险', '危险与事件', '人物与生物', '武器与战斗', '魔法与符号', '物品与道具', '游戏与娱乐', '钱财与商业', '健康与医疗', '通讯与媒体', '文书与创作', '设备与技术', '箭头与方向', '品牌标志'])
    const mine = categoryNodes({ use: 'illustration', rows: [{ id: 'u1', use: 'illustration', parent: null, name: '城镇', order: 1 }, { id: 'u2', use: 'token', parent: null, name: '别的用途', order: 1 }, { id: 'u3', use: 'illustration', parent: null, name: '别的体系', order: 2, ruleId: 'coc7' }] , system: dnd5e })
    expect(mine.map((n) => n.name)).toEqual(['城镇'])
  })
  it('体系隔离：同名分类的编号带体系，不会和别的体系串号', () => {
    expect(systemCategoryId('dnd5e', 'token', 'creature')).not.toBe(systemCategoryId('coc7', 'token', 'creature'))
    expect(defaultCategoryId('audio', 'music')).toBe('default:audio:music')
  })
  it('旧默认分类：敌人下的生物类型映射到生物下的同一类型；队伍 / NPC / 敌人本身只在有素材在用或用户改过时才出现，不批量丢进未分类', () => {
    const legacyType = 'default:token:enemy:giant'
    expect(canonicalCategoryId(legacyType, [dnd5e])).toBe(giant)
    expect(canonicalCategoryId('default:token:party', [dnd5e])).toBe('default:token:party')
    const empty = categoryNodes({ use: 'token', system: dnd5e, allSystems: [dnd5e], dynamic: subs, rows: [] })
    expect(empty.some((n) => n.legacy)).toBe(false)
    const used = categoryNodes({ use: 'token', system: dnd5e, allSystems: [dnd5e], dynamic: subs, rows: [], used: new Set(['default:token:party', 'default:token:enemy', legacyType]) })
    expect(used.filter((n) => n.legacy).map((n) => n.name)).toEqual(['队伍', '敌人'])
    const renamed = categoryNodes({ use: 'token', system: dnd5e, allSystems: [dnd5e], dynamic: subs, rows: [{ id: 'default:token:npc', use: 'token', parent: null, name: '路人', order: 2 }] })
    expect(renamed.find((n) => n.id === 'default:token:npc')).toMatchObject({ name: '路人', legacy: true })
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
