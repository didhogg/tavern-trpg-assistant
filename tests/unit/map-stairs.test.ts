/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 楼梯（6C-1 §7）：认通道、出什么按钮、走过去、撤销。走真实写入路径。
import 'fake-indexeddb/auto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { nextTick } from 'vue'
import { getActivePinia, setActivePinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { destinationOf, landingOf, passagesOf } from '../../src/core/map/stairs'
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
    t.b.map.setSight('limited'); await nextTick()
    await t.select('a')
    expect(t.labels()).toEqual(['↑ 上楼', '走过去'])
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
