/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 自动绕路（P8-6B §11.2）：和撞墙同一个判断、画的和走的同一条、走不到的不把大图搜死。
import 'fake-indexeddb/auto'
import { readFileSync, existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { gridOf } from '../../src/core/map/grid'
import { pathCost } from '../../src/core/map/path-cost'
import { routeSearch, ROUTE_LIMIT } from '../../src/core/map/route'
import { blockersOf, clearTo, type Blocker } from '../../src/core/map/wall-collision'
import { useAppStore } from '../../src/stores/app'
import { useMapMovementStore } from '../../src/stores/map-movement'

const L1 = 'defaultLevel0000', A = 'sceneaaaaaaaaaaa'
const wall = (id: string, c: number[], more: Record<string, unknown> = {}) => ({ _id: id.padEnd(16, '0'), c, move: 20, sight: 20, light: 20, sound: 20, door: 0, ds: 0, dir: 0, levels: [], ...more })
const pawn = (id: string, x: number, y: number, more: Record<string, unknown> = {}) => ({ _id: id.padEnd(16, '0'), name: id, x, y, width: 1, height: 1, level: L1, elevation: 0, flags: { 'trpg-assistant': { runtime: { moves: { walk: 30 } } } }, ...more })
const blockers = (walls: any[]) => blockersOf(walls, L1, false)
const grid = (type = 1, size = 100) => gridOf({ grid: { type, size, distance: 5, units: 'ft' } })!
const find = (list: Blocker[], from: { x: number; y: number }, to: { x: number; y: number }, more: Record<string, unknown> = {}) =>
  routeSearch({ from, to, grid: grid(), cell: 100, rule: 'equidistant', blockers: list, width: 2000, height: 1000, multiplier: () => 1, ...more })
const legsClear = (list: Blocker[], path: Array<{ x: number; y: number }>) => path.every((p, i) => !i || clearTo(list, path[i - 1]!, p))

async function table(walls: unknown[], tokens: unknown[], more: Record<string, unknown> = {}) {
  const b = await bench({})
  ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) }
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, flags: { 'trpg-assistant': { gridCalibrated: true } }, levels: [{ _id: L1, name: '一层', background: { src: 'trpg-asset/bg.png' } }], walls, tokens, ...more }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const movement = useMapMovementStore()
  movement.autoRoute = true // 本机记着的选项，上一条测试关过
  const at = (id: string): [number, number] => { const t = (b.raw() as any).scenes[0].tokens.find((x: any) => x._id === id.padEnd(16, '0')); return [t.x, t.y] }
  return { b, movement, at }
}
const P = 'p'.padEnd(16, '0')

describe('找路', () => {
  it('绕过墙头；拉直以后每一段都走得通；起点不在格心也能出发', () => {
    const list = blockers([wall('w', [500, 0, 500, 700])])
    for (const from of [{ x: 250, y: 250 }, { x: 263, y: 241 }]) {
      const path = find(list, from, { x: 750, y: 250 }).run()!
      expect([path[0], path.at(-1), legsClear(list, path), path.length > 2, path.length < 8]).toEqual([from, { x: 750, y: 250 }, true, true, true])
    }
  })
  it('没网格、六角格也找得到', () => {
    const list = blockers([wall('w', [500, 0, 500, 700])]), from = { x: 263, y: 241 }, to = { x: 744, y: 262 }
    for (const g of [null, grid(2), grid(4)]) {
      const path = find(list, from, to, { grid: g }).run()!
      expect([path.at(-1), legsClear(list, path)]).toEqual([to, true])
    }
  })
  it('关着的门不穿；围死的落点不用搜；走不到最多展开到上限', () => {
    expect(find(blockers([wall('d', [500, 0, 500, 1000], { door: 1 })]), { x: 250, y: 250 }, { x: 750, y: 250 }).run()).toBeNull()
    const box = blockers([wall('n', [700, 200, 800, 200]), wall('s', [700, 300, 800, 300]), wall('w', [700, 200, 700, 300]), wall('e', [800, 200, 800, 300])])
    const shut = find(box, { x: 250, y: 250 }, { x: 750, y: 250 })
    expect([shut.run(), shut.expanded]).toEqual([null, 0])
    // 100×100 格大图，终点那一半整个隔开
    const big = find(blockers([wall('w', [5000, 0, 5000, 10000])]), { x: 250, y: 250 }, { x: 7550, y: 7550 }, { width: 10000, height: 10000 })
    expect([big.run(), big.expanded <= ROUTE_LIMIT]).toEqual([null, true])
  })
  it('分几次找和一次找完是同一条', () => {
    const list = blockers([wall('a', [500, 0, 500, 800]), wall('b', [900, 200, 900, 1000])])
    const once = find(list, { x: 250, y: 250 }, { x: 1250, y: 850 }).run(), slow = find(list, { x: 250, y: 250 }, { x: 1250, y: 850 })
    let got = slow.run(0), turns = 1
    while (got === undefined) { got = slow.run(0); turns++ }
    expect([turns > 1, got]).toEqual([true, once])
  })
  it('困难地形绕得开就绕；拉直不把路拉回泥里', () => {
    const mud = (p: { x: number; y: number }) => (p.x > 400 && p.x < 800 && p.y < 500 ? 10 : 1)
    const path = find(blockers([wall('w', [1500, 0, 1500, 10])]), { x: 250, y: 250 }, { x: 1050, y: 250 }, { multiplier: mud }).run()!
    expect(pathCost(grid(), path, 'equidistant', mud).extra).toBe(0)
  })
  const sample = 'work/p8-6b/ref/cragmaw-walls.json'
  it.skipIf(!existsSync(sample))('真洞穴图随机 60 对点：找到的路每一段都走得通，不超时', () => {
    const data = JSON.parse(readFileSync(sample, 'utf8')), scenes: any[] = []
    const seek = (v: any) => { if (!v || typeof v !== 'object') return; if (v.walls?.length && v.grid) scenes.push(v); else Object.values(v).forEach(seek) }
    seek(data)
    expect(scenes.length).toBeGreaterThan(0)
    let seed = 5, found = 0, worst = 0
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (const s of scenes) {
      const list = blockersOf(s.walls.map((w: any, i: number) => ({ _id: `w${i}`, ...w })), null, false), size = s.grid.size
      const cell = () => ({ x: (Math.floor(rnd() * (s.width / size)) + 0.5) * size, y: (Math.floor(rnd() * (s.height / size)) + 0.5) * size })
      for (let k = 0; k < 30; k++) {
        const from = cell(), to = cell(), t0 = performance.now(), path = find(list, from, to, { grid: grid(1, size), cell: size, width: s.width, height: s.height }).run()
        worst = Math.max(worst, performance.now() - t0)
        if (path) { found++; expect(legsClear(list, path)).toBe(true) }
      }
    }
    console.log(`洞穴图找路：找到 ${found} 条，最久一次 ${worst.toFixed(0)} 毫秒`)
    expect([found > 10, worst < 3000]).toEqual([true, true])
  })
})

describe('绕路接进移动', () => {
  const gap = [wall('w', [500, 0, 500, 700])]
  it('画的路就是走的路；步数和尺子一致；一步撤销', async () => {
    const t = await table(gap, [pawn('p', 200, 200)])
    const shown = t.movement.plan(P, [{ x: 750, y: 250 }], { tactical: true, snap: true })!
    expect([shown.by, shown.path.length > 2]).toEqual([null, true])
    const r = (await t.movement.moveTokens([{ id: P, points: [{ x: 750, y: 250 }] }], { tactical: true, snap: true }))!
    expect([r.actors[0]!.path, r.actors[0]!.cells, t.at('p')]).toEqual([shown.path.map((w) => ({ x: w.x, y: w.y })), shown.cost!.cells, [700, 200]])
    await t.b.map.undoDraw()
    expect(t.at('p')).toEqual([200, 200])
  })
  it('用户打的拐点一定经过', async () => {
    const t = await table(gap, [pawn('p', 200, 200)])
    const p = t.movement.plan(P, [{ x: 250, y: 850 }, { x: 750, y: 250 }], { tactical: true, snap: true })!
    expect(p.path.some((w) => w.x === 250 && w.y === 850)).toBe(true)
  })
  it('关掉勾选、键盘走格、自由拖动：都不绕', async () => {
    const t = await table(gap, [pawn('p', 400, 200)])
    const go = (route?: boolean) => t.movement.plan(P, [{ x: 550, y: 250 }], { tactical: true, snap: true, ...(route === undefined ? {} : { route }) })!
    expect([go().by, go(false).by !== null]).toEqual([null, true])
    t.movement.autoRoute = false
    expect(go().by).not.toBeNull()
    expect(t.movement.plan(P, [{ x: 750, y: 250 }], { tactical: false, snap: true })!.path).toHaveLength(2)
  })
  it('限知下暗门当墙：绕墙头走，不从暗门过', async () => {
    const t = await table([wall('w', [500, 0, 500, 200]), wall('s', [500, 200, 500, 300], { door: 2, ds: 1 }), wall('x', [500, 300, 500, 700])], [pawn('p', 400, 200)])
    t.b.map.setSight('limited')
    const p = t.movement.plan(P, [{ x: 550, y: 250 }], { tactical: true, snap: true })!
    expect([p.by, Math.max(...p.path.map((w) => w.y)) > 700]).toEqual([null, true])
  })
  it('改了墙，搜过的路不再用', async () => {
    const t = await table(gap, [pawn('p', 200, 200)])
    const first = t.movement.plan(P, [{ x: 750, y: 250 }], { tactical: true, snap: true })!
    await t.movement.drawWalls([{ x: 500, y: 700 }, { x: 500, y: 1000 }], 'wall')
    const after = t.movement.plan(P, [{ x: 750, y: 250 }], { tactical: true, snap: true })!
    expect([first.by, after.by !== null]).toEqual([null, true])
  })
})
