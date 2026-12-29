/* eslint-disable @typescript-eslint/no-explicit-any -- 样本原样读 */
// 放门窗（墙门并进画图 §4.1-6/7、§4.3）：点一下、按住拖、拖门的圆点、几小段合成一扇，同一个计算。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { chainWalls, presetData, type Wall, type WallEdit } from '../../src/core/map/wall-edits'
import { doorway, resizeDoorway, type DoorAsk, type DoorOptions, type Doorway } from '../../src/core/map/wall-door'
import { blockersOf, sweep } from '../../src/core/map/wall-collision'

let n = 0
const id = (): string => `n${++n}`
const p = (x: number, y: number) => ({ x, y })
const line = (pts: Array<[number, number]>, kind: Parameters<typeof chainWalls>[1] = 'wall'): Wall[] => chainWalls(pts.map((q) => p(...q)), kind, 5, id)
const opt = (more: Partial<DoorOptions> = {}): DoorOptions => ({ tolerance: 12, width: 100, distance: 5, noted: new Set(), limited: false, grid: null, newId: id, ...more })
const put = (walls: Wall[], e: WallEdit): Wall[] => [...walls.filter((w) => !e.remove.includes(w._id)).map((w) => e.update.find((u) => u._id === w._id) ?? w), ...e.create]
const run = (walls: Wall[], ask: DoorAsk, more: Partial<DoorOptions> = {}, kind: 'door' | 'window' | 'secret' = 'door') => doorway(walls, ask, kind, opt(more))
const ok = (r: Doorway | null): Extract<Doorway, { edit: WallEdit }> => { if (!r || 'error' in r) throw new Error(r ? r.error : 'empty'); return r }
const why = (r: Doorway | null): string => (r && 'error' in r ? r.error : r ? 'placed' : 'empty')
const doors = (walls: Wall[]) => walls.filter((w) => w.door).map((w) => w.c.join())
const length = (walls: Wall[]) => walls.reduce((s, w) => s + Math.hypot(w.c[2]! - w.c[0]!, w.c[3]! - w.c[1]!), 0)
const shape = (walls: Wall[]) => walls.map((w) => `${w.c.join(',')}|${w.door}`).sort()

describe('点一下放门', () => {
  it('直墙：默认一格宽，原编号留给长的那截；空地上点 = 交给两点', () => {
    const walls = line([[0, 0], [600, 0]]), r = ok(run(walls, { at: p(200, 7) })), got = put(walls, r.edit)
    expect(shape(got)).toEqual(['0,0,150,0|0', '150,0,250,0|1', '250,0,600,0|0'])
    expect(got.find((w) => w._id === walls[0]!._id)!.c).toEqual([250, 0, 600, 0])
    expect(run(walls, { at: p(200, 90) })).toBeNull()
  })
  it('靠墙头滑到头；不到十分之一的碎渣并进门；墙比门短 = 门和墙一样长，编号不变', () => {
    const walls = line([[0, 0], [600, 0]])
    expect(doors(put(walls, ok(run(walls, { at: p(10, 0) })).edit))).toEqual(['0,0,100,0'])
    expect(doors(put(walls, ok(run(walls, { at: p(58, 0) })).edit))).toEqual(['0,0,108,0'])
    const short = line([[0, 0], [70, 0]]), r = ok(run(short, { at: p(30, 0) }))
    expect([r.edit.update.map((w) => [w._id, w.c, w.door]), r.edit.create, r.edit.remove]).toEqual([[[short[0]!._id, [0, 0, 70, 0], 1]], [], []])
  })
  it('一串小短段：拿掉中间换成一扇直门，两头只裁短、留原编号', () => {
    const walls = line([[0, 0], [40, 6], [80, 0], [120, 6], [160, 0], [200, 6]]), r = ok(run(walls, { at: p(100, 3) })), got = put(walls, r.edit)
    expect(doors(got)).toHaveLength(1)
    const door = got.find((w) => w.door)!, span = Math.hypot(door.c[2]! - door.c[0]!, door.c[3]! - door.c[1]!)
    expect(span).toBeGreaterThan(85)
    expect(got.filter((w) => !w.door).every((w) => walls.some((o) => o._id === w._id))).toBe(true)
    // 不叠、不留缝：每个中间接点恰好两头
    const ends = got.flatMap((w) => [`${w.c[0]},${w.c[1]}`, `${w.c[2]},${w.c[3]}`]), count = new Map<string, number>()
    for (const e of ends) count.set(e, (count.get(e) ?? 0) + 1)
    expect([...count.values()].filter((c) => c === 1)).toHaveLength(2)
    expect([...count.values()].every((c) => c <= 2)).toBe(true)
  })
  it('开门走得过、关门挡住', () => {
    const walls = line([[0, 0], [600, 0]]), got = put(walls, ok(run(walls, { at: p(300, 0) })).edit)
    const through = (ws: Wall[]) => sweep(blockersOf(ws, null, false), p(300, -50), p(300, 50)).by === null
    expect([through(got), through(got.map((w) => (w.door ? { ...w, ds: 1 } : w)))]).toEqual([false, true])
  })
  it('吸附网格：切口停在格线上', () => {
    const walls = line([[0, 0], [600, 0]])
    expect(doors(put(walls, ok(run(walls, { at: p(230, 0) }, { grid: { type: 1, size: 100 } })).edit))).toEqual(['200,0,300,0'])
  })
})

describe('放不了的', () => {
  const base = () => line([[0, 0], [60, 0], [120, 0], [180, 0], [240, 0]])
  it('岔口、已有门窗、整段拿掉的墙挂着笔记、设置不一样、两头不在同一串', () => {
    const walls = base()
    expect(why(run([...walls, ...line([[120, 0], [120, 90]])], { at: p(120, 0) }))).toBe('junction')
    expect(why(run(put(walls, ok(run(walls, { at: p(120, 0) })).edit), { at: p(130, 0) }))).toBe('opening')
    expect(why(run(walls, { at: p(90, 0) }, { noted: new Set([walls[1]!._id]) }))).toBe('noted')
    expect(why(run(walls.map((w, i) => (i === 1 ? { ...w, ...presetData('terrain', 5) } : w)), { at: p(90, 0) }))).toBe('differs')
    const two = [...line([[0, 0], [300, 0]]), ...line([[0, 200], [300, 200]])]
    expect(why(run(two, { from: p(150, 0), to: p(150, 200) }))).toBe('apart')
    for (const r of [run(walls, { at: p(90, 0) }, { noted: new Set([walls[1]!._id]) })]) expect(r && 'ghost' in r).toBe(true)
  })
  it('限知下暗门不露馅：说设置不一样，不说已经有门窗', () => {
    const walls = base(), secret = walls.map((w, i) => (i === 1 ? { ...w, door: 2 } : w))
    expect(why(run(secret, { at: p(90, 0) }, { limited: true }))).toBe('differs')
    expect(why(run(secret, { at: p(90, 0) }))).toBe('opening')
  })
})

describe('按住拖、两点', () => {
  it('两头贴同一串 = 换掉中间；叠上去差几像素也一样，不叠第二层', () => {
    const walls = line([[0, 0], [600, 0]])
    expect(shape(put(walls, ok(run(walls, { from: p(100, 6), to: p(400, -5) })).edit))).toEqual(['0,0,100,0|0', '100,0,400,0|1', '400,0,600,0|0'])
  })
  it('补缺口、接着墙头往外、空地 = 单独一扇', () => {
    const gap = [...line([[0, 0], [200, 0]]), ...line([[300, 0], [600, 0]])]
    expect(ok(run(gap, { from: p(202, 2), to: p(298, 0) })).edit).toMatchObject({ create: [{ c: [200, 0, 300, 0], door: 1 }], update: [], remove: [] })
    expect(ok(run(gap, { from: p(600, 0), to: p(700, 0) })).edit.create.map((w) => w.c)).toEqual([[600, 0, 700, 0]])
    expect(ok(run(gap, { from: p(100, 100), to: p(200, 100) })).edit.create.map((w) => w.c)).toEqual([[100, 100, 200, 100]])
    // 一圈墙留了个口子：补口子不许把整圈换掉
    const ring = line([[300, 0], [600, 0], [600, 400], [0, 400], [0, 0], [200, 0]])
    expect(ok(run(ring, { from: p(200, 0), to: p(300, 0) })).edit.remove).toEqual([])
  })
})

describe('几小段合成一扇、拖门的圆点', () => {
  it('选中的连着几段 = 一扇直门', () => {
    const walls = line([[0, 0], [60, 0], [120, 0], [180, 0], [240, 0]])
    const got = put(walls, ok(run(walls, { run: [walls[2]!._id, walls[1]!._id] })).edit)
    expect(shape(got)).toEqual(['0,0,60,0|0', '180,0,240,0|0', '60,0,180,0|1'])
    expect(why(run(walls, { run: [walls[0]!._id, walls[2]!._id] }))).toBe('apart')
  })
  it('拖长就拿掉那边的墙，拖短就补上；门的编号和开关状态留着', () => {
    const walls = line([[0, 0], [600, 0]]), placed = put(walls, ok(run(walls, { from: p(200, 0), to: p(300, 0) })).edit).map((w) => (w.door ? { ...w, ds: 2 } : w))
    const door = placed.find((w) => w.door)!
    for (const [to, c] of [[450, '200,0,450,0'], [250, '200,0,250,0']] as const) {
      const got = put(placed, ok(resizeDoorway(placed, door._id, p(200, 0), p(to, 3), opt())).edit)
      expect(got.filter((w) => w.door).map((w) => [w._id, w.c.join(), w.ds])).toEqual([[door._id, c, 2]])
      expect(length(got)).toBe(600)
    }
    expect(resizeDoorway(placed, door._id, p(200, 0), p(300, 90), opt())).toBeNull()
  })
  it('墙绕一圈接回来：往门这一侧拖，不会反着走把整圈墙拿掉', () => {
    // 一圈房间，左上角还接出去一段（岔口）
    const walls = [...line([[0, 0], [600, 0], [600, 600], [0, 600], [0, 0]]), ...line([[0, 0], [-200, 0]])]
    const placed = put(walls, ok(run(walls, { from: p(100, 0), to: p(200, 0) })).edit), door = placed.find((w) => w.door)!
    const got = resizeDoorway(placed, door._id, p(200, 0), p(5, 60), opt())
    if (got && 'edit' in got) expect(length(put(placed, got.edit))).toBeGreaterThan(2500)
    const wide = put(placed, ok(resizeDoorway(placed, door._id, p(200, 0), p(40, 3), opt())).edit)
    expect([doors(wide), length(wide)]).toEqual([['40,0,200,0'], 2600])
  })
  it('旁边是另一扇门、或者门在岔口上：拖窄只补墙，不拉长隔壁的门、不丢接头', () => {
    const two = [...line([[0, 0], [100, 0]]), ...line([[100, 0], [200, 0]], 'door'), ...line([[200, 0], [300, 0]], 'door')]
    const a = put(two, ok(resizeDoorway(two, two[1]!._id, p(100, 0), p(150, 0), opt())).edit)
    expect(shape(a)).toEqual(['0,0,100,0|0', '100,0,150,0|1', '150,0,200,0|0', '200,0,300,0|1'])
    const fork = [...line([[0, 0], [100, 0]]), ...line([[100, 0], [200, 0]], 'door'), ...line([[200, 0], [300, 0]]), ...line([[200, 0], [200, 100]])]
    const b = put(fork, ok(resizeDoorway(fork, fork[1]!._id, p(100, 0), p(150, 0), opt())).edit)
    expect(shape(b)).toEqual(['0,0,100,0|0', '100,0,150,0|1', '150,0,200,0|0', '200,0,200,100|0', '200,0,300,0|0'])
  })
})

const sample = 'work/p8-6b/ref/cragmaw-walls.json'
describe.skipIf(!existsSync(sample))('克拉摩两张图的真实墙', () => {
  it('各放 50 扇：不叠层、不留缝（总长只差切直的那一点）', () => {
    for (const scene of JSON.parse(readFileSync(sample, 'utf8')).scenes as any[]) {
      let walls = scene.walls as Wall[], placed = 0, seed = 11
      const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647
      const ends = (ws: Wall[]) => { const m = new Map<string, number>(); for (const w of ws) for (const e of [`${w.c[0]},${w.c[1]}`, `${w.c[2]},${w.c[3]}`]) m.set(e, (m.get(e) ?? 0) + 1); return [...m.values()].filter((c) => c === 1).length }
      const loose = ends(walls)
      for (let i = 0; i < 4000 && placed < 50; i++) {
        const w = walls[Math.floor(rnd() * walls.length)]!, t = rnd()
        if (w.door) continue
        const r = run(walls, { at: p(w.c[0]! + (w.c[2]! - w.c[0]!) * t, w.c[1]! + (w.c[3]! - w.c[1]!) * t) }, { width: scene.grid.size, tolerance: 8 })
        if (!r || 'error' in r) continue
        walls = put(walls, r.edit); placed++
      }
      expect(placed).toBe(50)
      expect(ends(walls)).toBeLessThanOrEqual(loose)
      expect(new Set(walls.map((w) => w._id)).size).toBe(walls.length)
      expect(walls.filter((w) => w.door).length).toBeGreaterThanOrEqual(50)
    }
  })
})
