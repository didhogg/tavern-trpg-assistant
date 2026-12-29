/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 对角线规则、键盘走格、移到别层别图（P8-6B 指令 §6 第 10、15 条和 §3.3 第 4、5 条）。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { MAP_FLAG } from '../../src/core/map/data'
import { gridOf, gridState, withGrid, withGridState, cellAt } from '../../src/core/map/grid'
import { ruledCells } from '../../src/core/map/path-cost'
import { stepFrom, walkKey } from '../../src/ui/map-next/token/keyboard-walk'
import { useAppStore } from '../../src/stores/app'
import { useMapMovementStore } from '../../src/stores/map-movement'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const A = 'sceneAAAAAAAAAAA', B = 'sceneBBBBBBBBBBB', L1 = 'defaultLevel0000', L2 = 'secondLevel00000'
const scene = (id: string, levels: Array<[string, number]>) => ({ _id: id, name: id, width: 2000, height: 1000, padding: 0, shiftX: 0, shiftY: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: levels.map(([l, bottom]) => ({ _id: l, name: l, elevation: { bottom, top: bottom + 20 }, background: { src: 'https://img.example/a.png' } })), flags: { [MAP_FLAG]: { gridCalibrated: true } } })
const id = (s: string) => s.padEnd(16, '0')
async function table() {
  const b = await bench({})
  ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) }
  const pawn = (n: string, x: number) => ({ _id: id(n), name: n, x, y: 200, width: 1, height: 1, level: L1, elevation: 5, flags: { [MAP_FLAG]: { runtime: { moves: { walk: 30 } } } } })
  b.load({ scenes: [scene(A, [[L1, 0], [L2, 20]]), scene(B, [[L1, 100]])], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [{ holder: { kind: 'embedded', scene: A, field: 'tokens', id: id('a') }, note: 'noteaaaaaaaaaaaa' }], relLinks: [] })
  b.map.open(A)
  const movement = useMapMovementStore(), tokens = useMapTokensStore()
  const on = (s: string) => ((b.raw() as any).scenes.find((x: any) => x._id === s).tokens ?? []) as any[]
  return { b, movement, tokens, on, place: () => { const s = (b.raw() as any); s.scenes[0].tokens = [pawn('a', 200), pawn('b', 400)]; b.load(s); b.map.open(A) } }
}
const key = (code: string, more: Record<string, unknown> = {}) => ({ code, ctrlKey: false, metaKey: false, altKey: false, ...more }) as KeyboardEvent

describe('对角线规则', () => {
  it('测距和走格用同一个设置，撤销网格时一起还原', () => {
    const s = scene(A, [[L1, 0]]), pts = [{ x: 0, y: 0 }, { x: 400, y: 400 }]
    expect(ruledCells(gridOf(s)!, pts)).toBe(4)
    const next = withGrid(s, { diagonals: 'alternating' })
    expect(ruledCells(gridOf(next)!, pts)).toBe(6)
    expect(gridOf(withGridState(next, gridState(s)))!.diagonals).toBeUndefined()
  })
})

describe('键盘走格', () => {
  it('六角格上下走两步是直的', () => {
    const g = gridOf({ grid: { type: 2, size: 100, distance: 5 } })!, from = { x: 150, y: 57.7 }
    const start = cellAt(g, from), one = stepFrom(g, from, [0, 1]), two = stepFrom(g, one, [0, 1])
    expect([cellAt(g, one).i - start.i, cellAt(g, two).i - start.i, Math.abs(two.x - from.x) < 1]).toEqual([1, 2, true])
  })
  it('选中棋子 WASD 走一格；没选中不抢键', async () => {
    const t = await table()
    t.place()
    expect(walkKey(key('KeyW'))).toBe(false)
    t.b.map.openThing(`tokens:${id('a')}`)
    expect(walkKey(key('KeyD'))).toBe(true)
    await vi.waitFor(() => expect(t.on(A)[0].x).toBe(300))
    expect(walkKey(key('KeyS', { ctrlKey: true }))).toBe(false)
  })
})

describe('移到别层和别图', () => {
  it('那张图已经有同编号的棋子（复制出来的图）：两枚都在，不盖掉', async () => {
    const t = await table()
    t.place()
    t.b.map.open(B)
    await t.movement.sendHere([{ scene: A, id: id('a') }], { x: 150, y: 150 })
    t.b.map.open(A)
    await t.b.map.writeTokens([{ scene: A, id: id('a'), token: { ...t.on(B)[0], name: '原来就在的' } }])
    t.b.map.open(B)
    expect(await t.movement.sendHere([{ scene: A, id: id('a') }], { x: 550, y: 550 })).toBe(true)
    expect([t.on(B).length, new Set(t.on(B).map((x) => x._id)).size]).toEqual([2, 2])
  })
  it('离地高度保留、相对位置保留、笔记关联跟着走、一步撤销', async () => {
    const t = await table()
    t.place()
    t.b.map.openLevel(L2)
    expect(await t.movement.sendHere([{ scene: A, id: id('a') }], { x: 750, y: 550 })).toBe(true)
    expect([t.on(A)[0].level, t.on(A)[0].elevation]).toEqual([L2, 25])
    t.b.map.open(B)
    await t.movement.sendHere([{ scene: A, id: id('a') }, { scene: A, id: id('b') }], { x: 150, y: 150 })
    expect([t.on(A).length, t.on(B).length]).toEqual([0, 2])
    expect(t.on(B).map((x) => x.elevation)).toEqual([105, 105])
    expect((t.b.raw() as any).noteLinks[0].holder.scene).toBe(B)
    await t.b.map.undoDraw()
    expect([t.on(A).length, t.on(B).length, (t.b.raw() as any).noteLinks[0].holder.scene]).toEqual([2, 0, A])
  })
})
