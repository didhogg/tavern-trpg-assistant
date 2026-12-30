/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 画楼梯、改通向（6C-1b §3）：走真实写入路径。两头一起建一起断，一步撤销；导入区域别的字段原样。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { getActivePinia, setActivePinia } from 'pinia'
import { bench } from '../helpers/map-bench'
import { atHeight, passagesOf } from '../../src/core/map/stairs'
import { elevationOfStair, isStair, linksOf, removeStair, sameMapStairLabel, unlinkStairs, uuidOf, withElevation, withFloors, withLink } from '../../src/core/map/stair-edits'
import { rekeyRefs } from '../../src/core/map/feature-keys'

const A = 'sceneaaaaaaaaaaa', B = 'scenebbbbbbbbbbb', L1 = 'level1aaaaaaaaaa', L2 = 'level2aaaaaaaaaa', L3 = 'level3aaaaaaaaaa'
const level = (id: string, name: string, bottom: number) => ({ _id: id, name, elevation: { bottom, top: bottom + 10 }, background: { src: 'a.png' } })
const square = (x: number, y: number) => [{ x, y }, { x: x + 100, y }, { x: x + 100, y: y + 100 }, { x, y: y + 100 }]
const imported = { _id: 'importedaaaaaaaa', name: '传送阵', future: 'x', elevation: { bottom: 0, top: 20 }, shapes: [{ type: 'rectangle', x: 500, y: 500, width: 100, height: 100, future: 1 }], behaviors: [{ _id: 'b1', type: 'executeScript', system: { source: 'x' } }, { _id: 'b2', type: 'teleportToken', name: '原名', system: { destinations: [] as string[], choice: true } }] }

async function table(extra: any[] = []) {
  const b = await bench({})
  const base = { width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5 }, tokens: [], walls: [] }
  b.load({ scenes: [
    { ...base, _id: A, name: '塔', levels: [level(L1, '一层', 0), level(L2, '二层', 10), level(L3, '三层', 20)], regions: extra },
    { ...base, _id: B, name: '地窖', levels: [level('defaultLevel0000', '地面', 0)], regions: [] },
  ], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A); b.map.openLevel(L2)
  const pinia = getActivePinia()!
  const { useStairTool } = await import('../../src/ui/map-next/stair-tool')
  setActivePinia(pinia)
  const tool = useStairTool()
  const regions = (scene: string): any[] => (b.map.scenes.find((s) => s._id === scene) as any).regions ?? []
  const pick = (id: string) => b.map.openSceneObject('regions', id)
  return { b, tool, regions, pick }
}

describe('画楼梯', () => {
  it('画出来是官方区域：默认名接着排、默认勾上一层，能走；撤销一步', async () => {
    const t = await table()
    const id = (await t.tool.add(square(100, 100)))!, id2 = (await t.tool.add(square(300, 100)))!
    const [r, r2] = t.regions(A)
    expect([r.name, r2.name, r._id, r2._id]).toEqual(['楼梯 1', '楼梯 2', id, id2])
    expect([r.levels, r.behaviors.map((x: any) => [x.type, x.system]), r.shapes[0].type, isStair(r)]).toEqual([[L2, L3], [['changeLevel', { movementActions: [] }]], 'polygon', true])
    expect(passagesOf(t.b.map.current, L2, false).map((p) => p.ways)).toEqual([[{ kind: 'level', level: L3 }], [{ kind: 'level', level: L3 }]])
    await t.b.map.undoDraw()
    expect(t.regions(A).map((x) => x._id)).toEqual([id])
  })
  it('改勾着的层；全不勾 = 没通向，还认得是楼梯', async () => {
    const t = await table()
    const id = (await t.tool.add(square(100, 100)))!
    t.pick(id)
    expect([t.tool.floors.map((f) => f.name), t.tool.ticked, t.tool.linked]).toEqual([['一层', '三层'], [L3], true])
    await t.tool.toggleFloor(L1)
    expect([t.regions(A)[0].levels, t.tool.ticked]).toEqual([[L2, L3, L1], [L1, L3].sort((a, b) => t.tool.ticked.indexOf(a) - t.tool.ticked.indexOf(b))])
    await t.tool.toggleFloor(L1); await t.tool.toggleFloor(L3)
    expect([t.regions(A)[0].behaviors, t.tool.linked, isStair(t.regions(A)[0])]).toEqual([[], false, true])
    expect(passagesOf(t.b.map.current, L2, false)).toEqual([])
  })
  it('停用的换层行为原样，勾层另加一条', () => {
    const off = { _id: 'r', behaviors: [{ _id: 'x', type: 'changeLevel', disabled: true, system: {} }] }
    const next = withFloors(off as any, L2, [L3], 'new')
    expect((next as any).behaviors.map((b: any) => [b._id, b.disabled])).toEqual([['x', true], ['new', false]])
    expect((withFloors(next as any, L2, [], 'y') as any).behaviors).toEqual(off.behaviors)
  })
})

describe('连别的地图', () => {
  async function linked() {
    const t = await table([structuredClone(imported)])
    const near = (await t.tool.add(square(100, 100)))!, far = 'farfarfarfarfarf'
    const mine = t.regions(A).find((r) => r._id === near)
    await t.b.map.writeRegions([
      { scene: A, id: near, doc: withLink(mine, { scene: B, region: far }, 'l1') },
      { scene: B, id: far, doc: withLink({ _id: far, name: '楼梯 1', flags: mine.flags, shapes: mine.shapes, behaviors: [] }, { scene: A, region: near }, 'l2') },
    ])
    return { ...t, near, far }
  }
  it('两头互指；两张图一次写，撤销一步两张都退、重做都回', async () => {
    const t = await linked()
    expect([linksOf(t.regions(A)[1], A), linksOf(t.regions(B)[0], B)]).toEqual([[{ scene: B, region: t.far }], [{ scene: A, region: t.near }]])
    t.pick(t.near)
    expect(t.tool.links.map((l) => [l.label, l.found])).toEqual([['去 地窖', true]])
    await t.b.map.undoDraw()
    expect([t.regions(B), linksOf(t.regions(A)[1], A)]).toEqual([[], []])
    await t.b.map.redoDraw()
    expect([t.regions(B).length, linksOf(t.regions(A)[1], A).length]).toEqual([1, 1])
  })
  it('只断开这一条：两头都断，楼梯都留着', async () => {
    const t = await linked()
    t.pick(t.near)
    await t.tool.unlink({ scene: B, region: t.far })
    expect([t.regions(A).length, t.regions(B).length, linksOf(t.regions(A)[1], A), linksOf(t.regions(B)[0], B)]).toEqual([2, 1, [], []])
  })
  it('删一头：对面是插件画的、没别的通向就一起删，撤销一步回来', async () => {
    const t = await linked()
    t.pick(t.near)
    await t.tool.remove()
    expect([t.regions(A).map((r) => r._id), t.regions(B)]).toEqual([['importedaaaaaaaa'], []])
    await t.b.map.undoDraw()
    expect([t.regions(A).length, t.regions(B).length]).toEqual([2, 1])
  })
  it('删一头：对面是导入的只断开不删；导入区域别的行为和字段逐字不变', () => {
    const near = { _id: 'n', behaviors: [], flags: { 'trpg-assistant': { stair: true } } }
    const there = withLink(structuredClone(imported) as any, { scene: A, region: 'n' }, 'l')
    const scenes = [{ _id: A, regions: [near] }, { _id: B, regions: [there] }]
    const changes = removeStair(scenes, { scene: A, region: 'n' })
    expect(changes.map((c) => [c.id, c.doc === null])).toEqual([['n', true], ['importedaaaaaaaa', false]])
    expect(changes[1]!.doc).toEqual({ ...imported, behaviors: [imported.behaviors[0]] })
    // 接上再断开，和原件一模一样（原来就有的传送行为留着它的名字和设置）
    const withMine = withLink(structuredClone(imported) as any, { scene: A, region: 'n' }, 'l') as any
    expect(withMine.behaviors[1]).toEqual({ ...imported.behaviors[1], system: { destinations: [uuidOf({ scene: A, region: 'n' })], choice: true } })
    expect(unlinkStairs([{ _id: B, regions: [withMine] }], { scene: B, region: imported._id }, { scene: A, region: 'n' })[0]!.doc).toEqual({ ...imported, behaviors: [imported.behaviors[0]] })
  })
  it('写到一半失败：两张图都不变', async () => {
    const t = await linked(), before = JSON.stringify(t.b.map.scenes)
    await expect(t.b.map.writeRegions([{ scene: A, id: t.near, doc: null }, { scene: 'nope', id: t.far, doc: null }])).rejects.toThrow()
    expect(JSON.stringify(t.b.map.scenes)).toBe(before)
  })
  it('复制整张图换了图编号，两头的指向跟着换', async () => {
    const t = await linked()
    const copy = rekeyRefs({ scenes: [t.regions(A), t.regions(B)] }, [[`scene:${B}`, 'scene:copycopycopycopy']]) as any
    expect(linksOf(copy.scenes[0][1], A)).toEqual([{ scene: 'copycopycopycopy', region: t.far }])
  })
  it('没导入的那一头写明、能断开；限知下秘密楼梯不出', async () => {
    const t = await table()
    const id = (await t.tool.add(square(100, 100)))!
    await t.b.map.writeRegions([{ scene: A, id, doc: withLink(t.regions(A)[0], { scene: 'gonegonegonegone', region: 'x' }, 'l') }])
    t.pick(id)
    expect(t.tool.links.map((l) => [l.label, l.found])).toEqual([['那张图还没导入', false]])
    await t.tool.unlink({ scene: 'gonegonegonegone', region: 'x' })
    expect(t.tool.links).toEqual([])
    const secret = { ...t.regions(A)[0], flags: { 'trpg-assistant': { stair: true, secret: true } } }
    expect(passagesOf({ ...(t.b.map.current as any), regions: [secret] }, L2, true)).toEqual([])
  })
})

describe('存进地图库（整张复制换编号）', () => {
  it('两张图一起复制：指向跟着换成新图编号，对面那块还在', async () => {
    const { buildSave } = await import('../../src/core/map/library/save')
    const { docsOfMap } = await import('../../src/core/map/library/docs')
    const t = await table()
    const id = (await t.tool.add(square(100, 100)))!
    await t.b.map.writeRegions([
      { scene: A, id, doc: withLink(t.regions(A)[0], { scene: B, region: 'farfarfarfarfarf' }, 'l1') },
      { scene: B, id: 'farfarfarfarfarf', doc: withLink({ _id: 'farfarfarfarfarf', flags: { 'trpg-assistant': { stair: true } }, shapes: t.regions(A)[0].shapes, behaviors: [] }, { scene: A, region: id }, 'l2') },
    ])
    const block = t.b.map.wholeMap as never
    let n = 0
    const out = buildSave([A, B].map((scene) => ({ scene, docs: docsOfMap(block, scene)! })), [A, B].map((scene) => ({ scene, name: '', candidates: [], decision: { kind: 'new' as const } })), [], 'shelf', () => `new${String(++n).padStart(13, '0')}`)
    const [a, b] = out.map((e) => e.docs.scene as any)
    expect([linksOf(a.regions[0], a._id), linksOf(b.regions[0], b._id)]).toEqual([[{ scene: b._id, region: b.regions[0]._id }], [{ scene: a._id, region: a.regions[0]._id }]])
    expect([a._id === A, b._id === B]).toEqual([false, false])
  })
})

describe('M4 本图另一处与楼梯高度', () => {
  it('同图对面楼梯名：改过名优先显示名字，未改名显示本图另一处', () => {
    expect(sameMapStairLabel({ name: '一楼上楼' })).toBe('一楼上楼')
    expect(sameMapStairLabel({ name: '楼梯 2' })).toBe('本图另一处')
    expect(sameMapStairLabel({ name: '' })).toBe('本图另一处')
    expect(sameMapStairLabel(undefined)).toBe('本图另一处')
  })

  it('connectHere 免弹窗进本图落点并双向连通，气泡与底栏优先显示对面名', async () => {
    const t = await table()
    const near = (await t.tool.add(square(100, 100)))!
    t.pick(near)
    t.tool.connectHere()
    const { armed } = await import('../../src/ui/map-next/token/placing')
    expect(armed.value).toBeTruthy()
    await armed.value!.run({ x: 500, y: 100 }, false)
    armed.value = null
    expect(t.regions(A).length).toBe(2)
    const far = t.regions(A).find((r) => r._id !== near)!
    expect([linksOf(t.regions(A)[0], A), linksOf(far, A)]).toEqual([[{ scene: A, region: far._id }], [{ scene: A, region: near }]])
    // 没改名时底栏和气泡均写「去 本图另一处」
    t.pick(near)
    expect(t.tool.links[0]!.label).toBe('去 本图另一处')
    await t.b.map.writeTokens([{ scene: A, id: 'tokStairSameMap0', token: { _id: 'tokStairSameMap0', name: '甲', x: 100, y: 100, width: 1, height: 1, elevation: 10, level: L2, flags: {} } }])
    const { useMapStairsStore } = await import('../../src/stores/map-stairs')
    const stairs = useMapStairsStore()
    t.b.map.openThing('tokens:tokStairSameMap0')
    expect(stairs.spot!.options.some((o) => o.label === '去 本图另一处')).toBe(true)
    // 改名后底栏和气泡均显示对面楼梯名
    await t.b.map.writeRegions([{ scene: A, id: far._id, doc: { ...far, name: '一楼上楼' } }])
    t.pick(near)
    expect(t.tool.links[0]!.label).toBe('去 一楼上楼')
    t.b.map.openThing('tokens:tokStairSameMap0')
    expect(stairs.spot!.options.some((o) => o.label === '去 一楼上楼')).toBe(true)
  })

  it('楼梯高度读写官方 region.elevation.{bottom,top}，保留 topInclusive，留空清除并支持撤销', async () => {
    const raw = { _id: 'r1', elevation: { bottom: 0, top: 10, topInclusive: true } }
    expect(elevationOfStair(raw)).toEqual({ bottom: 0, top: 10 })
    expect(withElevation(raw, { bottom: 5, top: null }).elevation).toEqual({ topInclusive: true, bottom: 5 })
    expect(withElevation({ _id: 'r2', elevation: { bottom: 0, top: 10 } }, { bottom: null, top: null })).toEqual({ _id: 'r2' })

    const t = await table()
    const id = (await t.tool.add(square(100, 100)))!
    t.pick(id)
    expect(t.tool.elevation).toEqual({ bottom: null, top: null })
    await t.tool.setElevation({ bottom: 0, top: 15 })
    expect(t.regions(A)[0].elevation).toEqual({ bottom: 0, top: 15 })
    const p = passagesOf(t.b.map.current, L2, false)[0]!
    expect([atHeight(p, 10), atHeight(p, 20)]).toEqual([true, false])
    await t.b.map.undoDraw()
    expect(t.regions(A)[0].elevation).toBeUndefined()
  })
})

describe('走过去', () => {
  it('没对齐格子的小楼梯：棋子落在楼梯里面，还能走回来', async () => {
    const t = await table()
    const off = (x: number, y: number) => ({ _id: '', flags: { 'trpg-assistant': { stair: true } }, behaviors: [], shapes: [{ type: 'polygon', points: [x, y, x + 100, y, x + 100, y + 100, x, y + 100] }] })
    await t.b.map.writeRegions([
      { scene: A, id: 'nearnearnearnear', doc: withLink({ ...off(200, 200), _id: 'nearnearnearnear' }, { scene: B, region: 'farfarfarfarfarf' }, 'l1') },
      { scene: B, id: 'farfarfarfarfarf', doc: withLink({ ...off(450, 450), _id: 'farfarfarfarfarf' }, { scene: A, region: 'nearnearnearnear' }, 'l2') },
    ])
    await t.b.map.writeTokens([{ scene: A, id: 'tokenaaaaaaaaaaa', token: { _id: 'tokenaaaaaaaaaaa', name: '甲', x: 200, y: 200, width: 1, height: 1, elevation: 10, level: L2, flags: {} } }])
    const pinia = getActivePinia()!
    const { useMapStairsStore } = await import('../../src/stores/map-stairs')
    setActivePinia(pinia)
    const stairs = useMapStairsStore()
    t.b.map.openThing('tokens:tokenaaaaaaaaaaa')
    await stairs.go(stairs.spot!.options[0]!)
    expect([t.b.map.current!._id, stairs.spot?.options.length]).toEqual([B, 1])
  })
})
