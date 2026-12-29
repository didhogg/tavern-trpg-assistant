// 墙和门的读法（P8-6B §2.1、§2.3①）。
import { describe, expect, it } from 'vitest'
import { sceneView } from '../../src/core/map/scene-view'
import { staticBlockingWalls } from '../../src/core/map/space-place'
import { asSeen, blockedSide, blocksMove, wallKind, wallProps, wallSub } from '../../src/core/map/wall-props'

const w = (id: string, more: Record<string, unknown> = {}) => ({ _id: id, c: [100, 100, 100, 300], door: 0, ds: 0, move: 20, sight: 20, light: 20, sound: 20, dir: 0, ...more })
const scene = (walls: unknown[]) => ({ _id: 's', width: 500, height: 500, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'l' }], walls, tokens: [] })
const view = (walls: unknown[], limited = false) => sceneView(scene(walls) as never, { level: 'l', limited, marks: new Set() })
const lit = (walls: unknown[], limited: boolean) => sceneView({ ...scene(walls), environment: { darknessLevel: 1 } } as never, { level: 'l', limited, marks: new Set() }).lighting!.walls.map((x) => x.doc)

describe('墙的种类', () => {
  it.each([
    ['实墙', {}, 'wall', 'plain'],
    ['门', { door: 1 }, 'door', 'plain'],
    ['暗门', { door: 2 }, 'secret', 'plain'],
    ['窗（视线近距）', { sight: 30, light: 30 }, 'window', 'plain'],
    ['透明屏障：挡路、视线和光都不挡', { sight: 0, light: 0 }, 'window', 'plain'],
    ['能穿过的墙', { move: 0 }, 'wall', 'ethereal'],
    ['能穿过又挡视线', { move: 0, sight: 10 }, 'wall', 'ethereal'],
    ['单向', { dir: 1 }, 'wall', 'oneway'],
    ['地形', { sight: 10 }, 'wall', 'terrain'],
  ])('%s', (_n, more, kind, sub) => {
    expect(wallKind(w('a', more))).toBe(kind)
    if (kind === 'wall') expect(wallSub(w('a', more))).toBe(sub)
  })
  it('一次读全移动、视线、光线、声音、单向、楼层；原字段一个不少', () => {
    const raw = w('a', { door: 1, ds: 2, sight: 10, light: 30, sound: 0, dir: 2, levels: ['l'], threshold: { light: 5 }, flags: { x: 1 } }), copy = structuredClone(raw)
    expect(wallProps(raw)).toEqual({ door: 1, ds: 2, move: 20, sight: 10, light: 30, sound: 0, dir: 2, levels: ['l'] })
    asSeen(raw, true); wallKind(raw); view([raw])
    expect(raw).toEqual(copy)
  })
  it('挡不挡移动：开门和虚墙放行，锁门关门挡', () => {
    expect([w('a'), w('a', { door: 1 }), w('a', { door: 1, ds: 2 }), w('a', { door: 1, ds: 1 }), w('a', { move: 0 })].map(blocksMove)).toEqual([true, true, true, false, false])
    expect(staticBlockingWalls(scene([w('a'), w('b', { door: 1, ds: 1 }), w('c', { move: 0 }), w('d', { levels: ['other'] })]), 'l')).toHaveLength(1)
  })
  it('单向墙两个方向挡相反的两侧', () => {
    const a = blockedSide(w('a', { dir: 1 }))!, b = blockedSide(w('a', { dir: 2 }))!
    expect(a.x).toBeCloseTo(-b.x); expect(Math.abs(a.x)).toBeCloseTo(1); expect(blockedSide(w('a'))).toBeNull()
  })
  it('画面上：锁门没有门扇图也知道是锁着；单向墙带挡路方向', () => {
    const items = view([w('a', { door: 1, ds: 2 }), w('b', { dir: 1 })]).items
    expect(items[0]).toMatchObject({ category: 'door', doorState: 2 })
    expect(items[1]!.blockedSide).toBeTruthy()
  })
})

describe('限知下的暗门就是一面普通墙', () => {
  // 导入包里常见的 door=2 + move=0、开着的暗门
  const secret = w('a', { door: 2, ds: 1, move: 0, sight: 0, light: 0, animation: { texture: 'a.webp', type: 'swing' }, doorSound: 'woodBasic' })
  it('画面、左栏、计数、门标、门扇图', () => {
    const items = view([secret, w('b')], true).items
    expect(items.map((i) => [i.category, i.kind, i.doorState, i.art, i.badge])).toEqual([['wall', 'plain', undefined, undefined, undefined], ['wall', 'plain', undefined, undefined, undefined]])
    expect(JSON.stringify(items.map((i) => [i.name, i.category, i.kind]))).not.toContain('暗门')
  })
  it('挡移动、挡光影', () => {
    expect(blocksMove(asSeen(secret, true))).toBe(true)
    expect(lit([secret], true)[0]).toMatchObject({ door: 0, ds: 0, move: 20, sight: 20, light: 20 })
    expect(lit([secret], false)[0]).toMatchObject({ door: 2, ds: 1 })
  })
  it('全知照旧是暗门', () => { expect(view([secret]).items[0]).toMatchObject({ category: 'secret', doorState: 1 }) })
})
