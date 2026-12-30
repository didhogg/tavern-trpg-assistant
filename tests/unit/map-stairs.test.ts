/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 楼梯（6C-1 §7）：认通道、出什么按钮、走过去、撤销。走真实写入路径。
import 'fake-indexeddb/auto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { nextTick } from 'vue'
import { getActivePinia, setActivePinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { atHeight, destinationOf, inside, landingOf, middleOf, passagesOf } from '../../src/core/map/stairs'
import { toCurrentScene } from '../../src/core/map/content/foundry-migrate'
import { useAppStore } from '../../src/stores/app'
import { useMapStairsStore } from '../../src/stores/map-stairs'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const A = 'sceneaaaaaaaaaaa', B = 'scenebbbbbbbbbbb', L1 = 'level1level1leve', L2 = 'level2level2leve'
const rect = (x: number, y: number, w = 100, h = 100) => ({ type: 'rectangle', x, y, width: w, height: h })
const change = (more = {}) => ({ type: 'changeLevel', system: { movementActions: ['climb'] }, ...more })
const port = (...destinations: string[]) => ({ type: 'teleportToken', system: { destinations } })
const region = (id: string, shape: unknown, behaviors: unknown[], more = {}) => ({ _id: id, name: id, shapes: [shape], behaviors, ...more })
const token = (id: string, x: number, more = {}) => ({ _id: id.padEnd(16, '0'), name: id, x, y: 100, width: 1, height: 1, level: L1, elevation: 0, ...more })
const scene = (id: string, name: string, more: Record<string, unknown>) => ({ _id: id, name, width: 2000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: L1, name: '一层', sort: 0, elevation: { bottom: 0 }, background: { src: 'a.png' } }], tokens: [], walls: [], regions: [], ...more })

async function table(tokens: unknown[], regions: unknown[], other: unknown[] = []) {
  const b = await bench({}), pinia = getActivePinia()!
  ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) }
  const two = [{ _id: L1, name: '一层', sort: 0, elevation: { bottom: 0 }, background: { src: 'a.png' } }, { _id: L2, name: '二层', sort: 1, elevation: { bottom: 10 }, background: { src: 'a.png' } }]
  b.load({ scenes: [scene(A, '大厅', { levels: two, tokens, regions }), scene(B, '地窖', { regions: other })], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  b.map.openLevel(L1) // 看哪一层是本机记着的，上一条测试换过
  await nextTick()
  setActivePinia(pinia) // 上一条测试残留的计时器会把当前 pinia 切走
  const stairs = useMapStairsStore(), pawns = useMapTokensStore()
  const at = (sceneId: string) => ((b.raw() as any).scenes.find((s: any) => s._id === sceneId).tokens as any[]).map((t) => [t.name, t.x, t.y, t.level, t.elevation]).sort((p, q) => String(p[0]).localeCompare(String(q[0])))
  const select = async (...names: string[]) => { if (names.length > 1) pawns.setMulti(names.map((n) => n.padEnd(16, '0'))); else b.map.openThing(`tokens:${names[0]!.padEnd(16, '0')}`); await nextTick() }
  return { b, stairs, at, select, labels: () => stairs.spot?.options.map((o) => o.label) ?? [] }
}

describe('认通道', () => {
  it('编号三种写法；停用的不算；限知下秘密和藏起来的当没有；没写层 = 所有层', () => {
    expect([destinationOf('Scene.s.Region.r', 'me'), destinationOf('...s.Region.r', 'me'), destinationOf('..r', 'me'), destinationOf('乱写', 'me')]).toEqual([{ scene: 's', region: 'r' }, { scene: 's', region: 'r' }, { scene: 'me', region: 'r' }, null])
    const s = { _id: A, levels: [{ _id: L1 }, { _id: L2 }], regions: [region('all', rect(0, 0), [change()]), region('off', rect(0, 0), [change({ disabled: true })]), region('secret', rect(0, 0), [change()], { flags: { 'trpg-assistant': { secret: true } } }), region('hid', rect(0, 0), [change()], { hidden: true })] }
    expect(passagesOf(s, L1, false).map((p) => p.region)).toEqual(['all', 'secret', 'hid'])
    expect(passagesOf(s, L1, true).map((p) => [p.region, p.ways])).toEqual([['all', [{ kind: 'level', level: L2 }]]])
  })
})

describe('停下出按钮', () => {
  it('在里面才出，不在里面、没选中不出；从来不自己走', async () => {
    const t = await table([token('a', 100), token('b', 500)], [region('r', rect(100, 100), [change()])])
    expect(t.stairs.spot).toBeNull()
    await t.select('b'); expect(t.stairs.spot).toBeNull()
    await t.select('a'); expect(t.labels()).toEqual(['↑ 上到 二层'])
    expect(t.at(A)[0]).toEqual(['a', 100, 100, L1, 0])
  })
  it('同图换层：位置不动，离地高度不变；一步撤销', async () => {
    const t = await table([token('a', 100, { elevation: 3 })], [region('r', rect(100, 100), [change()])])
    await t.select('a')
    await t.stairs.go(t.stairs.spot!.options[0]!)
    expect(t.at(A)).toEqual([['a', 100, 100, L2, 13]])
    await t.b.map.undoDraw()
    expect(t.at(A)).toEqual([['a', 100, 100, L1, 3]])
  })
  it('几枚一起走要都在里面；锁着的不走', async () => {
    const t = await table([token('a', 100), token('b', 200), token('c', 900)], [region('r', rect(100, 100, 200), [change()])])
    await t.select('a', 'c'); expect(t.stairs.spot).toBeNull()
    await t.select('a', 'b')
    await t.stairs.go(t.stairs.spot!.options[0]!)
    expect(t.at(A).map((x) => x[3])).toEqual([L2, L2, L1])
    const locked = await table([token('a', 100, { locked: true })], [region('r', rect(100, 100), [change()])])
    await locked.select('a'); expect(locked.stairs.spot).toBeNull()
  })
  it('跨图：两处目标列两处；落在对面区域里不叠；撤销回原图', async () => {
    const t = await table([token('a', 100), token('b', 200)], [region('r', rect(100, 100, 200), [port(`...${B}.Region.land`, `...${B}.Region.none`)])], [region('land', rect(1000, 500, 300, 300), [])])
    await t.select('a', 'b')
    expect(t.labels()).toEqual(['去 地窖', '那张图还没导入'])
    await t.stairs.go(t.stairs.spot!.options[0]!)
    const there = t.at(B)
    expect([t.b.map.current?._id, there.map((x) => x[0]).sort(), new Set(there.map((x) => `${x[1]},${x[2]}`)).size]).toEqual([B, ['a', 'b'], 2])
    expect(there.every((x) => x[1] >= 900 && x[1] <= 1400 && x[2] >= 400 && x[2] <= 900)).toBe(true)
    expect(t.at(A)).toEqual([])
    await t.b.map.undoDraw()
    expect([t.at(A).map((x) => [x[0], x[1]]), t.at(B)]).toEqual([[['a', 100], ['b', 200]], []])
  })
  it('目标没导入的按钮点了没事', async () => {
    const t = await table([token('a', 100)], [region('r', rect(100, 100), [port('...zzzzzzzzzzzzzzzz.Region.x')])])
    await t.select('a')
    expect(t.stairs.spot!.options.map((o) => [o.label, o.disabled])).toEqual([['那张图还没导入', true]])
    await t.stairs.go(t.stairs.spot!.options[0]!)
    expect(t.at(A)).toEqual([['a', 100, 100, L1, 0]])
  })
  it('限知：没去过的只写上楼，不写名字', async () => {
    const t = await table([token('a', 100)], [region('r', rect(100, 100), [change(), port(`...${B}.Region.land`)])], [region('land', rect(1000, 500), [])])
    for (const id of [A, B]) { t.b.map.open(id); await t.b.map.setFogFlags({ fog: true }) } // 开着迷雾：没去过的不写名字
    t.b.map.open(A)
    t.b.map.setSight('limited'); await nextTick()
    await t.select('a')
    expect(t.labels()).toEqual(['↑ 上楼', '走过去'])
  })
})

describe('高度', () => {
  it('通道写了高度：飞在上面不出按钮，落回来又出', async () => {
    const at = async (elevation: number) => { const t = await table([token('a', 100, { elevation })], [region('r', rect(100, 100), [change()], { elevation: { bottom: 0, top: 10, topInclusive: true } })]); await t.select('a'); return t.labels() }
    expect([await at(0), await at(10), await at(11), await at(40)]).toEqual([['↑ 上到 二层'], ['↑ 上到 二层'], [], []])
  })
  it('顶上那一点看 topInclusive；没写高度多高都算', () => {
    const p = (band?: object) => ({ region: 'r', polygons: [], ways: [], ...(band ? { band } : {}) }) as never
    expect([atHeight(p({ bottom: 0, top: 10, closed: false }), 10), atHeight(p({ bottom: 0, top: 10, closed: true }), 10), atHeight(p({ bottom: 0, top: 10, closed: true }), -1), atHeight(p(), 999)]).toEqual([false, true, false, true])
  })
})

describe('落点', () => {
  it('弯的、中间有洞的区域，落点也在里面', () => {
    const land = (shapes: unknown[]) => { const got = landingOf([{ _id: B, grid: { size: 100 }, levels: [{ _id: L1 }], regions: [{ _id: 'x', shapes }] }], { scene: B, region: 'x' }, L1)!; const m = middleOf(got.polygons); return inside(got.polygons, m.x, m.y) }
    const bent = { type: 'polygon', points: [0, 0, 1000, 0, 1000, 200, 200, 200, 200, 1000, 0, 1000] }
    expect([land([bent]), land([rect(0, 0, 900, 900), { ...rect(300, 300, 300, 300), hole: true }]), land([rect(0, 0)])]).toEqual([true, true, true])
  })
})

describe('旧 Levels 插件画的楼梯', () => {
  const draw = (mode: number, more = {}, extra = {}) => ({ _id: `d${mode}`, x: 100, y: 100, shape: { type: 'r', width: 100, height: 100 }, flags: { levels: { drawingMode: mode, rangeBottom: 0, rangeTop: 9, ...more } }, ...extra })
  const levels = [{ _id: L1, elevation: { bottom: 0, top: 9 } }, { _id: L2, elevation: { bottom: 10, top: 19 } }, { _id: 'L3', elevation: { bottom: 20, top: 29 } }]
  const go = (d: unknown, level: string, limited = false) => passagesOf({ _id: A, levels, drawings: [d] }, level, limited).flatMap((p) => p.ways.map((w) => (w as { level: string }).level))
  it('双向、只下、只上、电梯；洞、锁着的、限知下藏起来的不算', () => {
    expect([go(draw(2), L1), go(draw(2), L2), go(draw(2), 'L3')]).toEqual([[L2], [L1], []])
    expect([go(draw(21), L1), go(draw(21), L2), go(draw(22), L1), go(draw(22), L2)]).toEqual([[], [L1], [L2], []])
    const lift = draw(3, { rangeTop: 29, elevatorFloors: '0,一楼|10,二楼|20,三楼' })
    expect([go(lift, L1), go(lift, L2)]).toEqual([[L2, 'L3'], [L1, 'L3']])
    expect([go(draw(1), L1), go(draw(2, { stairLocked: true }), L1), go(draw(2, {}, { hidden: true }), L1, true), go(draw(2, {}, { hidden: true }), L1)]).toEqual([[], [], [], [L2]])
  })
  it('走真按钮：换层、离地高度不变、一步撤销', async () => {
    const t = await table([token('a', 100)], [])
    const raw = t.b.raw() as any
    raw.scenes[0].drawings = [draw(2)]; raw.scenes[0].levels[0].elevation.top = 9
    t.b.load(raw); t.b.map.open(A); t.b.map.openLevel(L1); await nextTick()
    await t.select('a')
    expect(t.labels()).toEqual(['↑ 上到 二层'])
    await t.stairs.go(t.stairs.spot!.options[0]!)
    expect(t.at(A)).toEqual([['a', 100, 100, L2, 10]])
    await t.b.map.undoDraw()
    expect(t.at(A)).toEqual([['a', 100, 100, L1, 0]])
  })
})

// 样本只读：旧 Levels 插件的真实地图，走导入时同一个转换。
const STEVES = 'work/map-samples/单元3-待看/v0.8-Steves场景/steves-scenes/packs'
describe.skipIf(!existsSync(STEVES))('旧 Levels 真实地图', () => {
  it('每处双向楼梯，下面那层能上、上面那层能下', () => {
    const scenes = readdirSync(STEVES, { withFileTypes: true }).filter((f) => f.isFile()).flatMap((f) => readFileSync(`${STEVES}/${f.name}`, 'utf8').split('\n').flatMap((l) => { try { return [JSON.parse(l) as any] } catch { return [] } }))
    const missed: string[] = []
    let both = 0
    for (const s of scenes) {
      const stairs = (s.drawings ?? []).filter((d: any) => Number(d.flags?.levels?.drawingMode) === 2)
      if (!stairs.length) continue
      const made = toCurrentScene(s).scene as any
      for (const d of stairs) {
        const ways = made.levels.flatMap((l: any) => passagesOf({ ...made, drawings: made.drawings.filter((x: any) => x._id === d._id), regions: [] }, l._id, false).flatMap((p) => p.ways))
        if (ways.length === 2) both++; else missed.push(`${s.name}｜${d.text}｜${JSON.stringify(d.flags.levels)}｜${ways.length}`)
      }
    }
    console.log(`旧 Levels 楼梯：两头都通 ${both} 处；不通 ${missed.length} 处\n${missed.join('\n')}`)
    expect(both).toBeGreaterThan(20)
  })
})

// 样本只读：DOTMM 第一层六张图的传送区，每个目标都要落得到。
const DOTMM = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/tychmaps-dotmm-level01-VTT/scenes'
describe.skipIf(!existsSync(DOTMM))('DOTMM 第一层真实区域', () => {
  it('每个通道目标：图里有的找得到区域，没有的只能是这一批没有的图', () => {
    const scenes = readdirSync(DOTMM).filter((f) => f.endsWith('.scene.json')).map((f) => JSON.parse(readFileSync(`${DOTMM}/${f}`, 'utf8')) as any)
    const ids = new Set(scenes.map((s) => s._id))
    let found = 0, outside = 0
    for (const s of scenes) for (const level of s.levels) for (const p of passagesOf(s, level._id, false)) for (const way of p.ways) {
      expect(way.kind).not.toBe('missing')
      if (way.kind !== 'region') continue
      if (!ids.has(way.scene)) { outside++; continue }
      expect(landingOf(scenes, way, level._id), `${s.name} → ${way.region}`).not.toBeNull()
      found++
    }
    console.log(`DOTMM 第一层：目标在这六张图里 ${found} 处，指向别的图 ${outside} 处`)
    expect(found).toBeGreaterThan(0)
  })
})
