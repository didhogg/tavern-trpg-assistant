/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 棋子高度（P8-6B 指令 §3.1 的单测清单）。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { MAP_FLAG } from '../../src/core/map/data'
import { badgeText, carried, groundOf, readHeight } from '../../src/core/map/elevation'
import { emptyHistory, mergeLast, pushStep, type DrawStep } from '../../src/core/map/draw-history'
import { gridOf } from '../../src/core/map/grid'
import { pathCost, spaceCells } from '../../src/core/map/path-cost'
import { measureText } from '../../src/ui/map-next/tool-measure'
import { walkKey } from '../../src/ui/map-next/token/keyboard-walk'
import { useAppStore } from '../../src/stores/app'
import { useMapMovementStore } from '../../src/stores/map-movement'
import { useMapTokensStore } from '../../src/stores/map-tokens'
import { vi } from 'vitest'

const A = 'sceneAAAAAAAAAAA', L1 = 'defaultLevel0000', L2 = 'secondLevel00000'
const id = (s: string) => s.padEnd(16, '0')
const scene = { _id: A, name: A, width: 2000, height: 1000, padding: 0, shiftX: 0, shiftY: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: L1, name: '一层', elevation: { bottom: 10, top: 30 }, background: { src: 'https://img.example/a.png' } }, { _id: L2, name: '二层', elevation: { bottom: 30, top: 50 }, background: { src: 'https://img.example/a.png' } }], flags: { [MAP_FLAG]: { gridCalibrated: true } } }
const pawn = (n: string, x: number, elevation: number, more: Record<string, unknown> = {}) => ({ _id: id(n), name: n, x, y: 200, width: 1, height: 1, level: L1, elevation, flags: { [MAP_FLAG]: { runtime: { moves: { walk: 30, fly: 60 } } } }, ...more })

async function table(tokens: unknown[]) {
  const b = await bench({})
  ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) }
  b.load({ scenes: [{ ...structuredClone(scene), tokens }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const movement = useMapMovementStore()
  const on = () => (b.raw() as any).scenes[0].tokens as any[]
  return { b, movement, tokens: useMapTokensStore(), on }
}

describe('离地换算', () => {
  it('离地 = 高度减这层地面；换层保留离地高度；角标和数字框', async () => {
    expect([groundOf(scene, L1), groundOf(scene, L2), carried(25, 10, 30)]).toEqual([10, 30, 45])
    expect([badgeText(15), badgeText(-10), badgeText(0)]).toEqual(['↑15', '↓10', ''])
    expect([readHeight('15', 5), readHeight('+10', 5), readHeight('-5', 15), readHeight('=-5', 15), readHeight('abc', 5), readHeight('', 5)]).toEqual([15, 15, 10, -5, null, null])
    const t = await table([pawn('a', 200, 25)])
    expect(t.movement.aboveOf(t.on()[0])).toBe(15)
    expect(t.movement.observers()[0]!.elevation).toBe(25)
  })
})

describe('立体步数', () => {
  const g = gridOf(scene)!
  it('三种规则和官方一致；5-10-5 跨拐点接着数', () => {
    expect([spaceCells(4, 4, 4, 'equidistant').cells, spaceCells(4, 4, 4, 'alternating').cells, spaceCells(4, 4, 4, 'euclidean').cells]).toEqual([4, 7, Math.hypot(4, 4, 4)])
    const first = spaceCells(1, 1, 0, 'alternating'), second = spaceCells(1, 1, 0, 'alternating', first.walked)
    expect([first.cells, second.cells]).toEqual([1, 2])
    const bent = pathCost(g, [{ x: 50, y: 50 }, { x: 150, y: 150 }, { x: 250, y: 250 }], 'alternating', () => 1)
    expect(bent.cells).toBe(3)
    expect(pathCost(g, [{ x: 50, y: 50 }, { x: 50, y: 50 }], 'equidistant', () => 1, false, [0, 3]).cells).toBe(3)
  })
  it('测距端点在高处写高差', () => {
    expect(measureText([{ x: 0, y: 0 }, { x: 600, y: 0 }], g, 2000, undefined, { from: 0, to: 15 })).toBe('≈ 30 ft（6.0 格）（高差 15）')
  })
})

describe('连按并成一步', () => {
  const step = (n: string, from: number, to: number): DrawStep => ({ target: { type: 'token', scene: A, id: n }, before: { elevation: from }, after: { elevation: to } })
  it('同一批、一秒内、中间没别的步才并', () => {
    const a = step('a', 0, 5), h1 = pushStep(emptyHistory(), a), h2 = pushStep(h1, step('a', 5, 10))
    const prev = { step: a, mark: { key: 'k', at: 1000 } }
    const merged = mergeLast(h2, prev, { key: 'k', at: 1500 })
    expect([merged.past.length, merged.past[0]!.before, merged.past[0]!.after]).toEqual([1, { elevation: 0 }, { elevation: 10 }])
    expect(mergeLast(h2, prev, { key: 'k', at: 2500 }).past.length).toBe(2)
    expect(mergeLast(h2, prev, { key: 'other', at: 1500 }).past.length).toBe(2)
    expect(mergeLast(pushStep(pushStep(h1, step('z', 1, 2)), step('a', 5, 10)), prev, { key: 'k', at: 1500 }).past.length).toBe(3)
  })
  it('连点两下升高，一次撤销回原处；换了棋子分开', async () => {
    const t = await table([pawn('a', 200, 10), pawn('b', 400, 10)])
    await t.movement.rise([id('a')], 5); await t.movement.rise([id('a')], 5); await t.movement.rise([id('b')], 5)
    expect(t.on().map((x) => x.elevation)).toEqual([20, 15])
    await t.b.map.undoDraw()
    expect(t.on().map((x) => x.elevation)).toEqual([20, 10])
    await t.b.map.undoDraw()
    expect(t.on().map((x) => x.elevation)).toEqual([10, 10])
  })
})

describe('几枚一起、锁着、移动途中', () => {
  it('一起升降保留高低差；全部落地回这层地面；锁着的不动', async () => {
    const t = await table([pawn('a', 200, 10), pawn('b', 400, 25), pawn('c', 600, 10, { locked: true })])
    await t.movement.rise(['a', 'b', 'c'].map(id), 5)
    expect(t.on().map((x) => x.elevation)).toEqual([15, 30, 10])
    await t.movement.setAbove(['a', 'b'].map(id), 0)
    expect(t.on().map((x) => x.elevation)).toEqual([10, 10, 10])
  })
  it('拖动途中升降：只算不写；松手一次写入位置和高度，尺子按立体距离算', async () => {
    const t = await table([pawn('a', 200, 10, { movementAction: 'fly' })])
    const was = JSON.stringify(t.b.raw())
    const p = t.movement.plan(id('a'), [{ x: 450, y: 250, up: 15 }], { tactical: true, snap: true })!
    expect([p.cost!.cells, p.distance, p.path.at(-1)!.up]).toEqual([3, 15, 15])
    expect(JSON.stringify(t.b.raw())).toBe(was)
    const r = (await t.movement.moveTokens([{ id: id('a'), points: [{ x: 450, y: 250, up: 15 }] }], { tactical: true, snap: true }))!
    expect([t.on()[0].x, t.on()[0].elevation, r.actors[0]!.to.elevation]).toEqual([400, 25, 25])
    await t.b.map.undoDraw()
    expect([t.on()[0].x, t.on()[0].elevation]).toEqual([200, 10])
  })
  it('换层保留离地高度；只换层的那一步高度不变', async () => {
    const t = await table([pawn('a', 200, 25)])
    t.b.map.openLevel(L2)
    await t.movement.sendHere([{ scene: A, id: id('a') }], { x: 250, y: 250 })
    expect([t.on()[0].level, t.on()[0].elevation]).toEqual([L2, 45])
    await t.movement.toLevel([id('a')], L1)
    expect([t.on()[0].level, t.on()[0].elevation]).toEqual([L1, 45])
  })
  it('E 升 Q 降；限知下秘密棋子不在画布名单里', async () => {
    const t = await table([pawn('a', 200, 10), pawn('s', 600, 40, { hidden: true })])
    t.b.map.openThing(`tokens:${id('a')}`)
    const key = (code: string, shiftKey = false) => ({ code, shiftKey, ctrlKey: false, metaKey: false, altKey: false }) as KeyboardEvent
    expect(walkKey(key('KeyE'))).toBe(true)
    await vi.waitFor(() => expect(t.on()[0].elevation).toBe(15))
    walkKey(key('KeyQ', true))
    await vi.waitFor(() => expect(t.on()[0].elevation).toBe(14))
    t.b.map.setSight('limited')
    expect(t.b.map.sceneObjects.paint.filter((i) => i.collection === 'tokens').map((i) => i.id)).toEqual([id('a')])
  })
})
