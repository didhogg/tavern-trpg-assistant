/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 墙高（6C-1 §5）：飞过、钻过、翻过、挡住；移动、步数、光影同一套。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { bandOf, moverOf, verdictOf, withBand } from '../../src/core/map/wall-height'
import { blockersOf, forMover, vaultCount } from '../../src/core/map/wall-collision'
import { systemExplore } from '../../src/rules/system-modules'
import { toEngineScene } from '../../src/core/map/scene-lighting'
import { useAppStore } from '../../src/stores/app'
import { useMapMovementStore } from '../../src/stores/map-movement'

const explore = systemExplore('dnd5e')!
const who = (elevation: number, units = 'ft', cells = 1, spec = explore) => moverOf(spec, units, elevation, cells)
const L1 = 'defaultLevel0000', A = 'sceneaaaaaaaaaaa', P = 'p'.padEnd(16, '0')
const wall = (id: string, c: number[], band?: [number, number], more: Record<string, unknown> = {}) => ({ _id: id.padEnd(16, '0'), c, move: 20, sight: 20, light: 20, sound: 20, door: 0, ds: 0, dir: 0, levels: [], ...(band ? { flags: { 'wall-height': { bottom: band[0], top: band[1] } } } : {}), ...more })

describe('判定', () => {
  it('飞过 / 钻过 / 能翻 / 挡住', () => {
    expect([verdictOf([0, 5], true, who(5)), verdictOf([0, 5], true, who(0)), verdictOf([0, 6], true, who(0)), verdictOf([0, 5], false, who(0))]).toEqual(['pass', 'vault', 'block', 'block'])
    expect([verdictOf([5, 20], true, who(0)), verdictOf([4, 20], true, who(0)), verdictOf([10, 20], false, who(0, 'ft', 2)), verdictOf([9, 20], false, who(0, 'ft', 2))]).toEqual(['pass', 'block', 'pass', 'block'])
    expect(verdictOf(null, true, who(100))).toBe('block')
  })
  it('米按 1.5 米 = 5 尺；英里、没单位、没体系只看飞没飞过墙顶', () => {
    expect([verdictOf([0, 1.5], true, who(0, 'm')), verdictOf([0, 1.6], true, who(0, 'm'))]).toEqual(['vault', 'block'])
    for (const m of [who(0, 'mi'), who(0, ''), moverOf(null, 'ft', 0, 1)]) {
      expect([m.height, m.vault, verdictOf([0, 1], true, m), verdictOf([90, 99], true, m), verdictOf([-9, 0], true, m)]).toEqual([null, null, 'block', 'block', 'pass'])
    }
  })
  it('写和清：同一个键下别的东西原样；整层高删键', () => {
    const w = { _id: 'w', flags: { 'wall-height': { bottom: 0, top: 5, other: 1 }, x: 2 } }
    expect([bandOf(w), withBand(w, null).flags, withBand({ _id: 'w', flags: {} }, null).flags]).toEqual([[0, 5], { 'wall-height': { other: 1 }, x: 2 }, {}])
    expect(bandOf(withBand(w, { bottom: 10, top: 20 }))).toEqual([10, 20])
    expect(bandOf({ flags: { 'wall-height': { top: 5 } } })).toEqual([-Infinity, 5])
  })
  it('没有带高度的墙：原样交回同一个数组；正好过拐角算一段', () => {
    const plain = blockersOf([wall('a', [500, 0, 500, 500])], L1, false)
    expect(forMover(plain, who(0)).hard).toBe(plain)
    const low = blockersOf([wall('a', [500, 0, 500, 200], [0, 5]), wall('b', [500, 200, 500, 400], [0, 5])], L1, false)
    expect([vaultCount(forMover(low, who(0)).vaults, { x: 400, y: 200 }, { x: 600, y: 200 }), forMover(low, who(0)).hard.length]).toEqual([1, 0])
  })
})

async function table(walls: unknown[], elevation = 0) {
  const b = await bench({})
  ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) }
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, flags: { 'trpg-assistant': { gridCalibrated: true } }, levels: [{ _id: L1, name: '一层', background: { src: 'trpg-asset/bg.png' } }], tokens: [{ _id: P, name: 'p', x: 100, y: 400, width: 1, height: 1, level: L1, elevation, flags: { 'trpg-assistant': { runtime: { moves: { walk: 30 } } } } }], walls }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const movement = useMapMovementStore()
  movement.autoRoute = true
  const plan = (x: number, y: number) => movement.plan(P, [{ x, y }], { tactical: true, snap: true })!
  return { b, movement, plan }
}
const full = (top: number | null) => [wall('w', [400, 0, 400, 1000], top === null ? undefined : [0, top])]

describe('走', () => {
  it('矮墙翻过去：直走到位，多花一格，写出含翻越；通高墙照旧挡；飞着不多花', async () => {
    const low = (await table(full(5))).plan(650, 450)
    expect([low.by, low.path.at(-1), low.cost!.cells, low.cost!.vault, low.distance]).toEqual([null, { x: 650, y: 450 }, 5, 1, 30])
    const tall = (await table(full(null))).plan(650, 450)
    expect([!!tall.by, tall.path.at(-1)!.x < 400, tall.cost!.vault]).toEqual([true, true, undefined])
    const flying = (await table(full(5), 5)).plan(650, 450)
    expect([flying.by, flying.cost!.vault, flying.distance]).toEqual([null, undefined, 25])
  })
  it('绕路也认翻越：绕不过的地方翻过去，步数算上', async () => {
    const t = await table([wall('a', [400, 0, 400, 600], [0, 30]), wall('b', [400, 600, 400, 1000], [0, 5])])
    const p = t.plan(650, 450)
    expect([p.by, p.path.length > 2, p.cost!.vault]).toEqual([null, true, 1])
  })
  it('墙上写了高度但够不着的：和没写一样挡', async () => {
    const t = (await table(full(30))).plan(650, 450), plain = (await table(full(null))).plan(650, 450)
    expect([t.path, t.cost, t.distance]).toEqual([plain.path, plain.cost, plain.distance])
  })
})

describe('光影', () => {
  const facts = (walls: unknown[], elevation = 0) => ({ width: 1000, height: 1000, cell: 100, unit: 5, darkness: 1, baked: false, global: null, zones: [], walls: (walls as any[]).map((w) => ({ id: w._id, c: w.c, doc: w })), lights: [{ id: 'l', x: 100, y: 100, doc: { elevation, config: { bright: 5, dim: 10 } } }] })
  it('墙带上高度、灯带上高度；矮墙拐角补出来的小段和矮墙一样高', () => {
    const e = toEngineScene(facts([wall('v', [100, 0, 100, 400], [0, 5]), wall('h', [101, 400, 500, 400], [0, 5])], 3))
    expect([e.lights[0]!.z, e.walls.length > 2, e.walls.every((w) => w.band && w.band[0] === 0 && w.band[1] === 5)]).toEqual([3, true, true])
  })
  it('矮墙接通高墙：缝在矮墙那段高度里补上，高过矮墙的地方不补', () => {
    const e = toEngineScene(facts([wall('v', [100, 0, 100, 400], [0, 5]), wall('h', [101, 400, 500, 400])]))
    const bridges = e.walls.slice(2)
    expect([bridges.length > 0, bridges.every((w) => w.band && w.band[0] === 0 && w.band[1] === 5)]).toEqual([true, true])
  })
  it('没有带高度的墙：补缝和原来一样，不带高度', () => {
    const e = toEngineScene(facts([wall('v', [100, 0, 100, 400]), wall('h', [101, 400, 500, 400])]))
    expect([e.walls.length > 2, e.walls.some((w) => w.band)]).toEqual([true, false])
  })
})
