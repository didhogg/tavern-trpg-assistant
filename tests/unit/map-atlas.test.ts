// 地图集（UNIT 2a 补，执行文档 P8-U2a补_地图集 §2 / §4）：迁移、归属、只在本集算、挪集两种、删集两种。
import { describe, expect, it } from 'vitest'
import { migrateRecord } from '../../src/core/migrate'
import { SCHEMA_VERSIONS } from '../../src/schemas/common'
import { isDirty, snapshotHash } from '../../src/core/saves/helpers'
import { DEFAULT_ATLAS_ID, DEFAULT_ATLAS_NAME, MAP_FLAG, atlasFolder, parentOf, readMap, type SceneData } from '../../src/core/map/data'
import { addFolder, atlasDeleteImpactOf, atlasOfScene, atlasesOf, deleteAtlas, migrateAtlasV12, moveSceneToAtlas, replaceFolder, scenesIn } from '../../src/core/map/atlas'
import { breadcrumbOf, buildTree } from '../../src/core/map/tree'

const scene = (id: string, name: string, folder: string | null, parent?: string): SceneData =>
  ({ _id: id, name, folder, levels: [], flags: parent ? { [MAP_FLAG]: { parent } } : {} }) as SceneData
const folder = (id: string, name: string, parent: string | null = null, sort = 0, type = 'Scene') => ({ ...atlasFolder(id, name, sort), folder: parent, type })
const names = (list: Array<{ name: string }>) => list.map((s) => s.name)

// 两个集：费伦（托瑞尔 › 深水城 › 旅店；剑湾）+ 深渊（第一层）；FVTT 带来的子文件夹「费伦/城市」；一张找不到集的图
const raw = () => ({
  folders: [folder('F', '费伦', null, 2), folder('A', '深渊', null, 1), folder('Fsub', '城市', 'F'), folder('J', '日志夹', null, 0, 'JournalEntry')],
  scenes: [scene('t', '托瑞尔', 'F'), scene('w', '深水城', 'Fsub', 't'), scene('y', '旅店', 'F', 'w'), scene('b', '剑湾', 'F', 't'), scene('a1', '第一层', 'A'), scene('x', '孤图', 'nope'), scene('j', '错放', 'J')],
  positions: [{ who: 'party', scene: 'y', point: { x: 1, y: 2 } }],
  extra: { keep: true },
})

describe('地图集归属与只在本集算', () => {
  const view = readMap(raw()).view
  it('地图集 = 顶层场景文件夹；手动按官方 sort，按名称按名字；日志文件夹不算', () => {
    expect(names(atlasesOf(view))).toEqual(['深渊', '费伦'])
    expect(names(atlasesOf(view, 'name'))).toEqual(names([...atlasesOf(view)].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'))))
  })
  it('子文件夹里的图归顶层那个集；找不到 / 不是场景文件夹 = 未归类', () => {
    expect(atlasOfScene(view, view.scenes.find((s) => s._id === 'w')!)).toBe('F')
    expect(names(scenesIn(view, 'F'))).toEqual(['托瑞尔', '深水城', '旅店', '剑湾'])
    expect(names(scenesIn(view, null))).toEqual(['孤图', '错放'])
  })
  it('树 / 面包屑只用本集的图；上级指到别的集 = 当顶层', () => {
    const crossed = readMap({ ...raw(), scenes: [...raw().scenes, scene('k', '深渊入口', 'A', 'w')] }).view
    expect(names(buildTree(scenesIn(crossed, 'A')).map((n) => n.scene))).toEqual(['第一层', '深渊入口'])
    expect(names(breadcrumbOf(scenesIn(crossed, 'F'), 'y'))).toEqual(['托瑞尔', '深水城', '旅店'])
  })
})

describe('挪到别的地图集', () => {
  it('连子图：本图变新集顶层，下级跟着、父子不变；别的键原样', () => {
    const { map, changed } = moveSceneToAtlas(raw(), 'w', 'A', true)
    const v = readMap(map).view
    expect(changed.sort()).toEqual(['w', 'y'])
    expect(names(scenesIn(v, 'A'))).toEqual(['深水城', '旅店', '第一层'])
    expect(parentOf(v.scenes.find((s) => s._id === 'w')!)).toBeNull()
    expect(parentOf(v.scenes.find((s) => s._id === 'y')!)).toBe('w')
    expect((map as Record<string, unknown>).extra).toEqual({ keep: true })
  })
  it('只挪本张：子图留原集、上移到它原来的上级', () => {
    const { map } = moveSceneToAtlas(raw(), 'w', 'A', false)
    const v = readMap(map).view
    expect(names(scenesIn(v, 'A'))).toEqual(['深水城', '第一层'])
    const y = v.scenes.find((s) => s._id === 'y')!
    expect(atlasOfScene(v, y)).toBe('F')
    expect(parentOf(y)).toBe('t')
  })
  it('目标集不存在 = 报错', () => {
    expect(() => moveSceneToAtlas(raw(), 'w', 'nope', true)).toThrow()
  })
})

describe('删地图集', () => {
  it('转到别的集：图全过去、父子和位置不变，子文件夹一起删', () => {
    const { map, changed } = deleteAtlas(raw(), 'F', 'A')
    const v = readMap(map).view
    expect(names(atlasesOf(v))).toEqual(['深渊'])
    expect(v.folders.some((f) => f._id === 'Fsub')).toBe(false)
    expect(changed.sort()).toEqual(['b', 't', 'w', 'y'])
    expect(names(scenesIn(v, 'A'))).toEqual(['托瑞尔', '深水城', '旅店', '剑湾', '第一层'])
    expect(parentOf(v.scenes.find((s) => s._id === 'y')!)).toBe('w')
    expect(v.positions).toHaveLength(1)
  })
  it('连图一起删：这些图和图上的位置清掉，别的集不动', () => {
    const view = readMap(raw()).view
    expect(atlasDeleteImpactOf(view, 'F')).toMatchObject({ clearsPositions: ['party'] })
    const v = readMap(deleteAtlas(raw(), 'F', null).map).view
    expect(names(v.scenes)).toEqual(['第一层', '孤图', '错放'])
    expect(v.positions).toEqual([])
  })
  it('转去自己 / 不存在的集 = 报错', () => {
    expect(() => deleteAtlas(raw(), 'F', 'F')).toThrow()
    expect(() => deleteAtlas(raw(), 'F', 'nope')).toThrow()
  })
})

describe('文件夹增改', () => {
  it('加重复编号报错；按编号换', () => {
    expect(() => addFolder(raw(), folder('F', '重复'))).toThrow()
    const next = replaceFolder(raw(), { ...folder('A', '深渊'), name: '无底深渊' })
    expect(names(atlasesOf(readMap(next).view))).toEqual(['无底深渊', '费伦'])
  })
})

describe('存档第 12 版迁移（地图集）', () => {
  const old = { kernel: { actors: [] }, map: { scenes: [scene('t', '托瑞尔', null), scene('y', '旅店', null, 't'), scene('k', '已有归属', 'Z')], folders: [folder('Z', '旧集')], positions: [] } }
  it('没归属的图放进固定编号的「默认地图集」，已有归属的不动；战役和存档迁出同一个编号', () => {
    const map = migrateAtlasV12(old.map, atlasFolder(DEFAULT_ATLAS_ID, DEFAULT_ATLAS_NAME)) as Record<string, unknown>
    const v = readMap(map).view
    expect(names(atlasesOf(v, 'name'))).toEqual(names([{ name: DEFAULT_ATLAS_NAME }, { name: '旧集' }].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'))))
    expect(names(scenesIn(v, DEFAULT_ATLAS_ID))).toEqual(['托瑞尔', '旅店'])
    expect(names(scenesIn(v, 'Z'))).toEqual(['已有归属'])
    expect(DEFAULT_ATLAS_ID).toMatch(/^[a-zA-Z0-9]{16}$/)
    const ws = migrateRecord('workspace', { schemaVersion: 11, data: structuredClone(old), savedHash: snapshotHash(old) }) as { schemaVersion: number; data: { map: unknown }; savedHash: string }
    const save = migrateRecord('save', { schemaVersion: 11, snapshot: structuredClone(old) }) as { snapshot: unknown }
    expect(ws.schemaVersion).toBe(SCHEMA_VERSIONS.workspace)
    expect(ws.data).toEqual(save.snapshot)
    expect(isDirty(ws as never)).toBe(false)
  })
  it('原来就有改动没保存的，迁移后仍算没保存；没地图 / 都有归属 = 原样', () => {
    const ws = migrateRecord('workspace', { schemaVersion: 11, data: structuredClone(old), savedHash: 'other' }) as { savedHash: string }
    expect(ws.savedHash).toBe('other')
    const empty = { kernel: {}, map: { scenes: [], folders: [] } }
    expect(migrateRecord('save', { schemaVersion: 11, snapshot: empty })).toEqual({ schemaVersion: SCHEMA_VERSIONS.save, snapshot: empty })
    const none = { kernel: {} }
    expect(migrateRecord('save', { schemaVersion: 11, snapshot: none })).toEqual({ schemaVersion: SCHEMA_VERSIONS.save, snapshot: none })
  })
})
