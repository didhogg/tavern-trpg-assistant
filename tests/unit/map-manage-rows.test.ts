// 地图管理 / 地图库 / 选取 / 导出树共用的行模型与勾选（设计 §5.4 M1、M3）。
import { describe, expect, it } from 'vitest'
import { checkOf, manageRows, toggleAtlas, toggleScene } from '../../src/ui/map-next/manage-rows'
import type { SceneData } from '../../src/core/map/data'
import type { MapCatalog, CatalogEntry } from '../../src/core/map/content/catalog'

const sc = (id: string, name: string, parent?: string, levels = 1): SceneData => ({ _id: id, name, levels: Array.from({ length: levels }, (_, i) => ({ _id: `${id}-L${i}`, name: `${i + 1}F` })), flags: { 'trpg-assistant': parent ? { parent } : {} } } as unknown as SceneData)
const entry = (key: string): CatalogEntry => ({ key, role: 'data', name: key, format: 'x', source: null, original: 'has', state: 'open', error: null, parts: [], ops: [] })
const cat = (id: string, levels: number): MapCatalog => ({ scene: { id, name: id }, groups: [{ level: null, name: '整图共用', entries: [entry('shared')] }, ...Array.from({ length: levels }, (_, i) => ({ level: `${id}-L${i}`, name: `${i + 1}F`, entries: [entry(`f${i}`)] }))], objects: [], children: [], removed: [], notes: [], attention: [] })
const scenes = new Map([['A1', [sc('P', '北地'), sc('C', '深水城', 'P', 2), sc('X', '矿坑')]], ['__loose__', []]])
const base = { atlases: [{ id: 'A1', name: '剑湾' }], scenes, catalogOf: (id: string) => cat(id, id === 'C' ? 2 : 1), openAtlas: new Set(['A1']), openScene: new Set<string>(), openLevel: new Set<string>(), match: null }
const kinds = (r: ReturnType<typeof manageRows>): string[] => r.map((x) => `${x.kind}:${'id' in x ? x.id : x.kind === 'shared' ? x.scene : ''}`)

describe('manageRows', () => {
  it('默认：集展开、图收起（长列表不爆）；展开一张图 = 整图共用 + 各楼层 + 子地图排在同棵树下', () => {
    expect(kinds(manageRows(base))).toEqual(['atlas:A1', 'scene:P', 'scene:X'])
    const open = manageRows({ ...base, openScene: new Set(['P', 'C']) })
    expect(kinds(open)).toEqual(['atlas:A1', 'scene:P', 'shared:P', 'level:P-L0', 'scene:C', 'shared:C', 'level:C-L0', 'level:C-L1', 'scene:X'])
    const lv = open.find((r) => r.kind === 'level' && r.id === 'C-L1')
    expect(lv && lv.kind === 'level' ? lv.entries.length : 0).toBe(1)
  })
  it('展开楼层 = 文件行；搜索：只留命中和它们的上级并全部展开', () => {
    const r = manageRows({ ...base, openScene: new Set(['P']), openLevel: new Set(['P:P-L0']) })
    expect(r.some((x) => x.kind === 'file' && x.level === 'P-L0')).toBe(true)
    const q = manageRows({ ...base, match: { hits: new Set(['C']), keep: new Set(['P', 'C']) } })
    expect(kinds(q).filter((k) => k.startsWith('scene'))).toEqual(['scene:P', 'scene:C'])
  })
  it('空地图集显示提示行', () => {
    expect(kinds(manageRows({ ...base, scenes: new Map([['A1', []]]) }))).toEqual(['atlas:A1', 'empty:'])
  })
})

describe('勾选', () => {
  const all = scenes.get('A1')!
  it('勾父带子，可单独取消子；只勾子 = 子自己；勾集头 = 整集', () => {
    const on = toggleScene(new Set(), 'P', all, true)
    expect([...on].sort()).toEqual(['C', 'P'])
    expect([...toggleScene(on, 'C', all, false)]).toEqual(['P'])
    expect([...toggleScene(new Set(), 'C', all, true)]).toEqual(['C'])
    expect([...toggleAtlas(new Set(), all, true)].sort()).toEqual(['C', 'P', 'X'])
    expect([...toggleAtlas(new Set(['P', 'C', 'X']), all, false)]).toEqual([])
  })
  it('集头三态（半选短横线）', () => {
    const ids = all.map((s) => s._id)
    expect(checkOf(new Set(), ids)).toBe('none')
    expect(checkOf(new Set(['P']), ids)).toBe('some')
    expect(checkOf(new Set(ids), ids)).toBe('all')
  })
})
