/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 移动：碰撞、步数、移动方式、位置不分裂、给 6C 的接口（P8-6B 指令 §6 第 8～12、16、18、19 条）。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { gridOf } from '../../src/core/map/grid'
import { moveOptions, chosenMove } from '../../src/core/map/movement'
import { pathCost } from '../../src/core/map/path-cost'
import { blockersOf, clearTo, sweep } from '../../src/core/map/wall-collision'
import { rulerOf } from '../../src/ui/map-next/token/ruler'
import { terrainMultiplierAt, regionCosts } from '../../src/core/map/move-cost'
import { systemTokens } from '../../src/rules/system-modules'
import type { MoveNotice } from '../../src/core/map/move-state'
import { useAppStore } from '../../src/stores/app'
import { useMapTokensStore } from '../../src/stores/map-tokens'
import { useMapMovementStore } from '../../src/stores/map-movement'

const spec = systemTokens('dnd5e')!.movement!
const L1 = 'defaultLevel0000'
const A = 'sceneaaaaaaaaaaa'
const wall = (id: string, c: number[], more: Record<string, unknown> = {}) => ({ _id: id.padEnd(16, '0'), c, move: 20, sight: 20, light: 20, sound: 20, door: 0, ds: 0, dir: 0, levels: [], ...more })
const pawn = (id: string, x: number, y: number, more: Record<string, unknown> = {}) => ({ _id: id.padEnd(16, '0'), name: id, x, y, width: 1, height: 1, level: L1, elevation: 0, flags: { 'trpg-assistant': { runtime: { moves: { walk: 30, swim: 10 } } } }, ...more })
/** 一道竖墙在 x=300，中间 y=200～300 开一格门。 */
const gate = (ds = 0) => [wall('up', [300, 0, 300, 200]), wall('door', [300, 200, 300, 300], { door: 1, ds }), wall('down', [300, 300, 300, 1000])]

async function table(walls: unknown[], tokens: unknown[], more: Record<string, unknown> = {}) {
  const b = await bench({})
  ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) }
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, flags: { 'trpg-assistant': { gridCalibrated: true } }, levels: [{ _id: L1, name: '一层', background: { src: 'trpg-asset/bg.png' } }], walls, tokens, ...more }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const movement = useMapMovementStore(), store = useMapTokensStore()
  const at = (id: string): [number, number] => { const t = (b.raw() as any).scenes[0].tokens.find((x: any) => x._id === id.padEnd(16, '0')); return [t.x, t.y] }
  const go = (id: string, x: number, y: number, tactical = true) => movement.moveTokens([{ id: id.padEnd(16, '0'), points: [{ x, y }] }], { tactical, snap: true })
  return { b, movement, store, at, go }
}
const blockers = (walls: any[], limited = false) => blockersOf(walls, L1, limited)

describe('撞墙', () => {
  it('关门挡、开门过；锁门报锁门；限知暗门开着也是墙', () => {
    const from = { x: 150, y: 250 }, to = { x: 450, y: 250 }
    expect(sweep(blockers(gate(0)), from, to).by?.door).toBe(1)
    expect(sweep(blockers(gate(0)), from, to).at.x).toBeCloseTo(298, 0)
    expect(sweep(blockers(gate(1)), from, to).by).toBeNull()
    const secret = [wall('s', [300, 0, 300, 1000], { door: 2, ds: 1 })]
    expect(clearTo(blockers(secret), from, to)).toBe(true)
    expect(sweep(blockers(secret, true), from, to).by?.door).toBe(0)
  })
  it('单向墙两边不同；一楼的墙不挡二楼', () => {
    const one = [wall('o', [300, 0, 300, 1000], { dir: 1 })], a = { x: 150, y: 250 }, b = { x: 450, y: 250 }
    expect([clearTo(blockers(one), a, b), clearTo(blockers(one), b, a)].sort()).toEqual([false, true])
    expect(clearTo(blockersOf([wall('f', [300, 0, 300, 1000], { levels: ['other'] })], L1, false), a, b)).toBe(true)
  })
  it('只看中心点：两格的棋子也过得了一格门；贴着墙走、斜穿墙角缝都行，离线 2 像素为止', async () => {
    const open = blockers(gate(1))
    expect(clearTo(open, { x: 150, y: 250 }, { x: 450, y: 250 })).toBe(true)
    expect(clearTo(open, { x: 297, y: 0 }, { x: 297, y: 900 })).toBe(true)
    const stop = sweep(open, { x: 150, y: 500 }, { x: 450, y: 500 }).at.x
    expect([stop > 297, stop <= 298.001]).toEqual([true, true])
    const t = await table(gate(1), [pawn('big', 100, 150, { width: 2, height: 2 })])
    await t.go('big', 500, 250)
    expect(t.at('big')[0]).toBeGreaterThan(300)
  })
  it('压在墙上的起点能走出来', () => {
    const r = sweep(blockers([wall('w', [300, 0, 300, 1000])]), { x: 290, y: 500 }, { x: 100, y: 500 })
    expect(r.by).toBeNull()
  })
  it('离墙 30 像素：越不过去；走开、沿墙走、走近都行；正压在线上两边都能走', () => {
    const list = blockers([wall('w', [300, 0, 300, 1000])]), from = { x: 270, y: 500 }
    const over = sweep(list, from, { x: 450, y: 500 })
    expect([over.by?.id.startsWith('w'), over.at.x < 300]).toEqual([true, true])
    for (const to of [{ x: 100, y: 500 }, { x: 270, y: 900 }, { x: 295, y: 500 }]) expect(sweep(list, from, to).by).toBeNull()
    for (const x of [150, 450]) expect(sweep(list, { x: 300, y: 500 }, { x, y: 500 }).by).toBeNull()
  })
  it('随机起点 3000 次（一半贴着墙）：起点不在线上时，走过的直线不越过任何一面挡路墙；线上起点走不动也有出路', () => {
    let seed = 7
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    type P = { x: number; y: number }
    const side = (a: P, b: P, p: P) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
    const dist = (p: P, [x0, y0, x1, y1]: number[]) => { const dx = x1! - x0!, dy = y1! - y0!, t = Math.max(0, Math.min(1, ((p.x - x0!) * dx + (p.y - y0!) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p.x - x0! - dx * t, p.y - y0! - dy * t) }
    const crossed: string[] = [], stuck: string[] = []
    for (let i = 0; i < 3000; i++) {
      const list = blockers(Array.from({ length: 6 }, (_, k) => wall(`r${k}`, [rnd() * 600, rnd() * 600, rnd() * 600, rnd() * 600].map(Math.round))))
      const [x0, y0, x1, y1] = list[0]!.seg, t = rnd(), len = Math.hypot(x1 - x0, y1 - y0) || 1, off = i % 3 === 0 ? 0 : 2 + rnd() * 36
      const near = { x: x0 + (x1 - x0) * t - (y1 - y0) / len * off, y: y0 + (y1 - y0) * t + (x1 - x0) / len * off }
      const from = i % 2 || i % 3 === 0 ? near : { x: rnd() * 600, y: rnd() * 600 }
      const ends = i % 3 === 0 ? Array.from({ length: 16 }, (_, k) => ({ x: from.x + Math.cos(k * Math.PI / 8) * 50, y: from.y + Math.sin(k * Math.PI / 8) * 50 })) : [{ x: rnd() * 600, y: rnd() * 600 }]
      const got = ends.map((to) => sweep(list, from, to))
      for (const r of got) for (const b of list) {
        if (dist(from, b.seg) < 1) continue
        const a = { x: b.seg[0], y: b.seg[1] }, c = { x: b.seg[2], y: b.seg[3] }
        if (side(a, c, from) * side(a, c, r.at) < 0 && side(from, r.at, a) * side(from, r.at, c) < 0) crossed.push(`${i}`)
      }
      if (i % 3 === 0 && got.every((r) => Math.hypot(r.at.x - from.x, r.at.y - from.y) <= 1 && !r.by)) stuck.push(`${i}`)
    }
    expect([crossed, stuck]).toEqual([[], []])
  })
  it('关着的斜门，吸附关着连拖三次都过不去', async () => {
    for (const lean of [3, 17, 25, 40, 61]) {
      const t = await table([wall('door', [500 - lean, 0, 500 + lean, 1000], { door: 1 })], [pawn('p', 200, 447)])
      for (let k = 0; k < 3; k++) await t.movement.moveTokens([{ id: 'p'.padEnd(16, '0'), points: [{ x: 800, y: 500 + lean }] }], { tactical: true, snap: false })
      const [x, y] = t.at('p')
      expect((x + 50) - (500 - lean + (2 * lean * (y + 50)) / 1000)).toBeLessThan(0)
    }
  })
  it('离墙近时限知暗门也过不去', async () => {
    const t = await table([wall('s', [500, 0, 500, 1000], { door: 2, ds: 1 })], [pawn('p', 420, 200)])
    t.b.map.setSight('limited')
    await t.go('p', 750, 250)
    expect(t.at('p')[0] + 50).toBeLessThan(500)
  })
  it('墙、图、楼层、限知没变时不重建，改一面墙后重建', async () => {
    const t = await table(gate(), [pawn('p', 100, 200)])
    const first = t.movement.blockers
    await t.go('p', 150, 650)
    expect(t.movement.blockers).toBe(first)
    await t.movement.setDoor('door'.padEnd(16, '0'), 1)
    expect(t.movement.blockers).not.toBe(first)
  })
})

describe('步数', () => {
  const g = gridOf({ grid: { type: 1, size: 100, distance: 5 } })!, pts = [{ x: 50, y: 50 }, { x: 350, y: 350 }]
  const none = () => 1
  it('三种对角线', () => {
    expect(pathCost(g, pts, 'equidistant', none).cells).toBe(3)
    expect(pathCost(g, pts, 'alternating', none).cells).toBe(4)
    expect(pathCost(g, pts, 'euclidean', none).cells).toBeCloseTo(4.243, 2)
  })
  it('六角按格数；大棋子踩到一角也算困难地形', async () => {
    const hex = gridOf({ grid: { type: 4, size: 100, distance: 5 } })!
    expect(pathCost(hex, [{ x: 50, y: 58 }, { x: 50, y: 458 }], 'equidistant', none).cells).toBeGreaterThanOrEqual(3)
    const t = await table([], [pawn('big', 100, 100, { width: 2, height: 2 })], { regions: [{ _id: 'mud0000000000000', shapes: [{ type: 'rectangle', x: 500, y: 200, width: 100, height: 100 }], behaviors: [{ type: 'modifyMovementCost', system: { difficulties: { walk: 2 } } }] }] })
    const p = t.movement.plan('big'.padEnd(16, '0'), [{ x: 700, y: 200 }], { tactical: true, snap: true })!
    expect(p.cost!.extra).toBeGreaterThan(0)
  })
  it('导入区域倍率小于 1 照用；占地各格取最大', async () => {
    const half = { regions: [{ _id: 'road000000000000', shapes: [{ type: 'rectangle', x: 0, y: 0, width: 1000, height: 100 }], behaviors: [{ type: 'modifyMovementCost', system: { difficulties: { walk: 0.5 } } }] }] }
    const t = await table([], [pawn('p', 0, 0), pawn('big', 0, 0, { width: 2, height: 2 })], half)
    const cost = (id: string, x: number, y: number) => t.movement.plan(id.padEnd(16, '0'), [{ x, y }], { tactical: true, snap: true })!.cost!
    expect([cost('p', 450, 50).cells, cost('p', 450, 50).cost]).toEqual([4, 2])
    expect(cost('big', 500, 100).extra).toBe(0)
  })
  it('地图单位不是尺：只写距离，不写步速、不变色', async () => {
    for (const [units, label, band] of [['mi', '70 mi', null], ['feet', '70/30 尺 · 超步速', 'over'], ['英尺', '70/30 尺 · 超步速', 'over']] as const) {
      const t = await table([], [pawn('p', 0, 0)], { grid: { type: 1, size: 100, distance: 10, units } })
      const p = t.movement.plan('p'.padEnd(16, '0'), [{ x: 750, y: 50 }], { tactical: true, snap: true })!
      expect([rulerOf(p, 'walk').label, p.band]).toEqual([label, band])
    }
  })
})

describe('移动方式', () => {
  it('五种和官方一致；爬、游退回走路时每格多花一格', () => {
    expect(spec.modes.map((m) => [m.id, !!m.walkFallback])).toEqual([['walk', false], ['burrow', false], ['climb', true], ['fly', false], ['swim', true]])
    const list = moveOptions(spec, { walk: 30, swim: 10 })
    expect(list.map((o) => [o.id, o.feet, o.surcharge])).toEqual([['walk', 30, false], ['climb', 30, true], ['swim', 10, false]])
    expect([chosenMove(list, spec, undefined)!.id, chosenMove(list, spec, 'swim')!.id, chosenMove(moveOptions(spec, { walk: 0, fly: 60 }), spec, undefined)!.id]).toEqual(['walk', 'swim', 'fly'])
    const g = gridOf({ grid: { type: 1, size: 100, distance: 5 } })!
    expect(pathCost(g, [{ x: 50, y: 50 }, { x: 350, y: 50 }], 'equidistant', () => 1, true).cost).toBe(6)
  })
  it('飞行不吃手绘的困难地形；导入区域按各自方式的倍率', () => {
    const drawn = [{ polygons: [[[[0, 0], [100, 0], [100, 100], [0, 100]]]], by: null }] as any
    expect([terrainMultiplierAt(drawn, { x: 50, y: 50 }, 'walk', false), terrainMultiplierAt(drawn, { x: 50, y: 50 }, 'fly', true)]).toEqual([2, 1])
    const by = regionCosts({ behaviors: [{ type: 'modifyMovementCost', system: { difficulties: { walk: 1.5, fly: 1 } } }] })!
    expect([terrainMultiplierAt([{ ...drawn[0], by }], { x: 50, y: 50 }, 'walk', false), terrainMultiplierAt([{ ...drawn[0], by }], { x: 50, y: 50 }, 'fly', true)]).toEqual([1.5, 1])
  })
  it('换移动方式写官方字段，多选一步撤销，账里记着按哪种', async () => {
    const t = await table([], [pawn('a', 100, 100), pawn('b', 300, 100)])
    const ids = ['a', 'b'].map((x) => x.padEnd(16, '0'))
    expect(await t.movement.setMode(ids, 'swim')).toBe(true)
    expect((t.b.raw() as any).scenes[0].tokens.map((x: any) => x.movementAction)).toEqual(['swim', 'swim'])
    const r = (await t.go('a', 150, 450))!
    expect([r.actors[0]!.mode, r.actors[0]!.cells]).toEqual(['swim', 3])
    await t.b.map.undoDraw(); await t.b.map.undoDraw()
    expect((t.b.raw() as any).scenes[0].tokens.map((x: any) => x.movementAction)).toEqual([undefined, undefined])
  })
})

describe('落定和 6C', () => {
  it('战术移动停在门前并记账；开门以后走得过去；自由拖动不管墙；撤销通知写清撤的是哪一次', async () => {
    const t = await table(gate(), [pawn('p', 100, 200)])
    const heard: MoveNotice[] = []
    t.movement.onNotice((n) => heard.push(n))
    const first = (await t.go('p', 450, 250))!
    expect(first.actors[0]!.blocked?.kind).toBe('door')
    expect(t.at('p')[0]).toBe(200)
    await t.movement.setDoor('door'.padEnd(16, '0'), 1)
    const second = t.movement.lastMove! // 开了门自己走完
    expect([second.actors[0]!.blocked, t.at('p')]).toEqual([undefined, [400, 200]])
    await t.b.map.undoDraw()
    expect(t.at('p')).toEqual([200, 200])
    expect(heard.map((n) => n.kind)).toEqual(['move', 'door', 'move', 'undo'])
    expect((heard.at(-1) as any).move.id).toBe(second.id)
    await t.go('p', 750, 750, false)
    expect([t.at('p'), t.movement.lastMove!.intent]).toEqual([[700, 700], 'place'])
  })
  it('大棋子被墙挡住也停在格子上', async () => {
    const t = await table([wall('w', [0, 600, 1000, 600])], [pawn('big', 100, 800, { width: 2, height: 2 })])
    await t.go('big', 200, 300)
    expect(t.at('big')).toEqual([100, 600])
  })
  it('谁在哪看、什么挡视线；别处改位置也算一次移动（只有终点）', async () => {
    const t = await table([...gate(1), wall('glass', [600, 0, 600, 100], { sight: 0, light: 0 })], [pawn('p', 100, 200, { rotation: 90, elevation: 10 })])
    expect(t.movement.observers()).toMatchObject([{ sceneId: A, levelId: L1, at: { x: 150, y: 250 }, elevation: 10, rotation: 90, subject: { kind: 'token' } }])
    const sight = t.movement.sightWalls()
    expect(sight.find((w) => w.id.startsWith('door'))!.open).toBe(true)
    expect(sight.find((w) => w.id.startsWith('glass'))!.sight).toBe(0)
    const heard: MoveNotice[] = []
    t.movement.onNotice((n) => heard.push(n))
    await t.store.moveTo(A, 'p'.padEnd(16, '0'), { x: 850, y: 850 })
    await Promise.resolve()
    expect(heard[0]).toMatchObject({ kind: 'move', move: { intent: 'teleport', actors: [{ path: [{ x: 850, y: 850 }], cells: 0 }] } })
  })
})
