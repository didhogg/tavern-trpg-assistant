import { describe, expect, it } from 'vitest'
import { migrateRecord } from '../../src/core/migrate'
import { SCHEMA_VERSIONS } from '../../src/schemas/common'
import { snapshotHash, isDirty } from '../../src/core/saves/helpers'
import { workspaceSchema } from '../../src/schemas/campaign'
import { MAP_FLAG, PARTY, isBlank, levelsOf, partyPosition, playerImageOf, readMap, type SceneData } from '../../src/core/map/data'
import { breadcrumbOf, buildTree, canSetParent, deleteImpactOf, descendantsOf, searchMaps, subtreeOf } from '../../src/core/map/tree'
import { addScene, clearPosition, deleteScene, replaceScene, setPosition, withSceneFlag } from '../../src/core/map/ops'
import { searchItemsOf } from '../../src/core/map/search-registry'
import { docId } from '../../src/core/map/ids'
import { importerFor } from '../../src/core/map/import-registry'

const scene = (id: string, name: string, parent?: string, extra: Record<string, unknown> = {}): SceneData =>
  ({ _id: id, name, levels: [{ _id: `${id}L`, name: '1', sort: 0, background: { src: null } }], flags: parent ? { [MAP_FLAG]: { parent } } : {}, ...extra }) as SceneData
const names = (list: Array<{ name: string }>) => list.map((s) => s.name)

describe('地图树（① 上级地图）', () => {
  const world = [scene('a', '托瑞尔'), scene('b', '深水城', 'a'), scene('c', '呵欠门旅店', 'b'), scene('d', '剑湾', 'a')]

  it('按上级建树，同层按名字排', () => {
    const tree = buildTree(world)
    expect(names(tree.map((n) => n.scene))).toEqual(['托瑞尔'])
    expect(tree[0].children.map((n) => n.scene.name).sort()).toEqual(['剑湾', '深水城'].sort())
    expect(breadcrumbOf(world, 'c').map((s) => s.name)).toEqual(['托瑞尔', '深水城', '呵欠门旅店'])
  })

  it('孤儿（上级不存在）和成环的数据当顶层显示，不死循环、不改数据', () => {
    const bad = [scene('x', '孤儿', 'gone'), scene('p', '环一', 'q'), scene('q', '环二', 'p'), scene('s', '自指', 's')]
    const tops = buildTree(bad).map((n) => n.scene._id).sort()
    expect(tops).toContain('x')
    expect(tops).toContain('s')
    expect(tops.filter((t) => t === 'p' || t === 'q').length).toBeGreaterThan(0)
    expect((bad[0].flags as Record<string, Record<string, unknown>>)[MAP_FLAG].parent).toBe('gone')
  })

  it('不能挂到自己和自己的下级下面；顶层总可以', () => {
    expect(canSetParent(world, 'b', 'c')).toBe(false)
    expect(canSetParent(world, 'b', 'b')).toBe(false)
    expect(canSetParent(world, 'b', 'd')).toBe(true)
    expect(canSetParent(world, 'b', null)).toBe(true)
    expect(canSetParent(world, 'b', 'nope')).toBe(false)
    expect([...descendantsOf(world, 'a')].sort()).toEqual(['b', 'c', 'd'])
  })

  it('按名字搜，结果按树的顺序', () => {
    expect(names(searchMaps(world, '深'))).toEqual(['深水城'])
    expect(searchMaps(world, '  ')).toEqual([])
  })
})

describe('地图块的增删改', () => {
  it('删中间层：下级上移一级、队伍在被删图上就清掉位置；删顶层：下级变顶层', () => {
    let map: Record<string, unknown> = { scenes: [scene('a', '托瑞尔'), scene('b', '深水城', 'a'), scene('c', '旅店', 'b'), scene('e', '仓库', 'b')], keep: 'other key' }
    map = setPosition(map, PARTY, { scene: 'b' })
    const impact = deleteImpactOf(readMap(map).view.scenes, readMap(map).view.positions, 'b')!
    expect(impact.newParent?._id).toBe('a')
    expect(impact.movedUp.map((s) => s._id).sort()).toEqual(['c', 'e'])
    expect(impact.clearsPositions).toEqual([PARTY])
    const { map: after, movedUp } = deleteScene(map, 'b')
    expect(movedUp.sort()).toEqual(['c', 'e'])
    const v = readMap(after).view
    expect(breadcrumbOf(v.scenes, 'c').map((s) => s._id)).toEqual(['a', 'c'])
    expect(partyPosition(v)).toBeNull()
    expect(after.keep).toBe('other key')
    const top = deleteScene(after, 'a').map
    expect(buildTree(readMap(top).view.scenes).map((n) => n.scene._id).sort()).toEqual(['c', 'e'])
    expect(JSON.stringify(readMap(top).view.scenes)).not.toContain('"parent"')
  })

  it('读不懂的条目不进视图但写回时原样留着；编号重复不覆盖', () => {
    const junk = { what: 'unknown' }
    let map: Record<string, unknown> = { scenes: [junk, scene('a', '甲')], layers: [{ id: 'l1' }], future: { x: 1 } }
    const { view, problems } = readMap(map)
    expect(view.scenes.map((s) => s._id)).toEqual(['a'])
    expect(problems).toEqual(['map.scenes.0'])
    map = addScene(map, scene('b', '乙'))
    map = replaceScene(map, { ...scene('a', '甲改') })
    expect((map.scenes as unknown[])[0]).toBe(junk)
    expect(map.layers).toEqual([{ id: 'l1' }])
    expect(map.future).toEqual({ x: 1 })
    expect(() => addScene(map, scene('b', '重复'))).toThrow()
  })

  it('我的位置只有一条：再放一次就替换（图 + 层 + 点）；清除只清自己；旧数据（只有图）照读', () => {
    let map: Record<string, unknown> = { positions: [{ who: 'other', scene: 'x' }] }
    map = setPosition(map, PARTY, { scene: 'a' })
    expect(partyPosition(readMap(map).view)).toEqual({ who: PARTY, scene: 'a' })
    map = setPosition(map, PARTY, { scene: 'b', level: 'bL', point: { x: 10, y: 20 } })
    expect(map.positions).toEqual([{ who: 'other', scene: 'x' }, { who: PARTY, scene: 'b', level: 'bL', point: { x: 10, y: 20 } }])
    map = clearPosition(map, PARTY)
    expect(map.positions).toEqual([{ who: 'other', scene: 'x' }])
  })

  it('面包屑 ▾：只列这张图下面的全部子图，按树的顺序，层级从 1 起；顶栏搜索来源表为空 = 没有可搜的', () => {
    const world = [scene('a', '托瑞尔'), scene('b', '深水城', 'a'), scene('c', '呵欠门旅店', 'b'), scene('d', '剑湾', 'a'), scene('z', '别处')]
    expect(subtreeOf(world, 'a').map((x) => `${x.depth}${x.scene.name}`)).toEqual(['1剑湾', '1深水城', '2呵欠门旅店'])
    expect(subtreeOf(world, 'c')).toEqual([])
    expect(subtreeOf(world, 'nope')).toEqual([])
    expect(searchItemsOf(world[0], null)).toEqual([])
    expect(searchItemsOf(world[0], null, [{ id: 't', label: '测试', items: (s) => [{ id: s._id, label: s.name, badge: '地点' }] }])).toEqual([{ id: 'a', label: '托瑞尔', badge: '地点' }])
  })

  it('插件 flags：改一项不动官方字段和别的模块的 flags；undefined = 删掉', () => {
    const s = { _id: 'a', name: '甲', flags: { core: { x: 1 }, [MAP_FLAG]: { parent: 'p', star: true } } }
    const off = withSceneFlag(s, 'star', undefined)
    expect(off.flags).toEqual({ core: { x: 1 }, [MAP_FLAG]: { parent: 'p' } })
    expect(s.flags[MAP_FLAG].star).toBe(true)
  })

  it('楼层与玩家版读法：玩家版在每层自己的 flags 上；空白 = 没有一层有底图', () => {
    const s = { _id: 'a', name: '甲', levels: [
      { _id: 'l2', name: '2F', sort: 1, background: { src: 'trpg-asset/x.png' } },
      { _id: 'l1', name: '1F', sort: 0, background: { src: null }, flags: { [MAP_FLAG]: { playerImage: 'trpg-asset/p.png' } } },
    ] } as SceneData
    expect(levelsOf(s).map((l) => l._id)).toEqual(['l1', 'l2'])
    expect(playerImageOf(levelsOf(s)[0])).toBe('trpg-asset/p.png')
    expect(isBlank(s)).toBe(false)
    expect(isBlank(scene('b', '乙'))).toBe(true)
  })
})

describe('编号与导入登记表', () => {
  it('编号是官方格式（16 位字母数字），不重复', () => {
    const ids = new Set(Array.from({ length: 2000 }, () => docId()))
    expect(ids.size).toBe(2000)
    for (const id of ids) expect(id).toMatch(/^[A-Za-z0-9]{16}$/)
  })

  it('图片（含 SVG）认得；别的格式没登记就不认', () => {
    expect(importerFor({ name: 'a.webp', type: '' })?.id).toBe('image')
    expect(importerFor({ name: 'b.svg', type: 'image/svg+xml' })?.id).toBe('image')
    expect(importerFor({ name: 'c.geojson', type: 'application/json' })).toBeNull()
  })
})

describe('存档第 11 版（P8-1 地图块）', () => {
  it('第 10 版升到 11 版内容一字不改、哈希和「有没有改动」不变；读到没有 map = 空地图', () => {
    const data = { kernel: { actors: [{ id: 'p1' }] }, ai: { enabled: true } }
    const hash = snapshotHash(data)
    const ws = workspaceSchema.parse({ ownerKey: 'o', ownerLabel: 'O', ruleId: 'dnd5e2014', currentSaveId: null, data, savedHash: hash, schemaVersion: 10, updatedAt: 1 })
    const up = migrateRecord('workspace', ws)
    expect(up.schemaVersion).toBe(SCHEMA_VERSIONS.workspace)
    expect(SCHEMA_VERSIONS.workspace).toBeGreaterThanOrEqual(11)
    expect(up.data).toEqual(data)
    expect(snapshotHash(up.data)).toBe(hash)
    expect(isDirty(up)).toBe(false)
    expect(migrateRecord('workspace', up)).toEqual(up)
    expect(readMap((up.data as Record<string, unknown>).map).view).toEqual({ scenes: [], positions: [], folders: [] })
    expect(migrateRecord('save', { schemaVersion: 10, snapshot: data })).toEqual({ schemaVersion: SCHEMA_VERSIONS.save, snapshot: data })
    expect(() => migrateRecord('save', { schemaVersion: SCHEMA_VERSIONS.save + 1, snapshot: data })).toThrow()
  })
})
