/* eslint-disable @typescript-eslint/no-explicit-any -- 原件和存档原样读，不套类型 */
// 作者只把墙灯写在玩家版上的图（真书原件）：换算到主图、条数一样、按作者的正向公式能换回去；点一张、整本、旧战役补、再补零写入。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { bench, type Shelf } from '../helpers/map-bench'
import { importPicks } from '../../src/ui/libview/map-actions'
import { authorMapKey } from '../../src/library/map-identity'

/** true = 复现这次修之前的行为（墙不借），造出旧战役。 */
const old = vi.hoisted(() => ({ on: false }))
vi.mock('../../src/core/map/player-walls', async (real) => {
  const m = await real<typeof import('../../src/core/map/player-walls')>()
  return { playerWalls: (...a: Parameters<typeof m.playerWalls>) => (old.on ? { fill: new Map(), unaligned: [] } : m.playerWalls(...a)), wallPlayers: (...a: Parameters<typeof m.wallPlayers>) => (old.on ? [] : m.wallPlayers(...a)) }
})

type Row = Record<string, any>
const HOME = '/Users/xxx/DND- reference（DO NO DELETE！）/homebrew-master'
const load = (file: string, kind: 'adventure' | 'book'): { head: Row; data: unknown[]; prop: 'adventure' | 'book' } => {
  const j = JSON.parse(readFileSync(`${HOME}/${file}`, 'utf8')) as Row
  return { head: j[kind][0], data: j[`${kind}Data`][0].data, prop: kind }
}
const images = (v: unknown, out: Row[] = []): Row[] => {
  if (Array.isArray(v)) for (const x of v) images(x, out)
  else if (v && typeof v === 'object') { const o = v as Row; if (o.type === 'image' && (o.imageType === 'map' || o.imageType === 'mapPlayer')) out.push(o); else for (const x of Object.values(o)) images(x, out) }
  return out
}
const n = (i: Row | undefined, k: 'walls' | 'lights'): number => i?.foundrySceneRoot?.[k]?.length ?? 0

async function open(file: string, kind: 'adventure' | 'book' = 'adventure') {
  const book = load(file, kind), id = book.head.id as string, ask = { set: 'en-official', prop: book.prop, corpus: id }
  const b = await bench({ [`en-official|${book.prop}|${id}`]: book } as Shelf); b.outside.authored = true
  const all = images(book.data), byId = new Map(all.map((i) => [i.id, i]))
  const put = async (maps: string[], whole = false) => { const out = await importPicks(b.map, [{ ...ask, maps, whole } as never], { atlas: b.map.atlasList[0] ? { id: b.map.atlasList[0]._id } : { name: '测' }, parent: null }); expect(out.failed).toEqual([]); return out }
  const sceneOf = (key: string): Row | undefined => b.map.scenes.find((s) => (s as Row).flags['trpg-assistant'].libraryMap.map === key) as Row | undefined
  return { b, all, byId, put, sceneOf }
}
/** 玩家版带、主图没带的那几对（照原件数）。 */
const lost = (all: Row[], byId: Map<string, Row>) => all.filter((p) => p.imageType === 'mapPlayer' && (n(p, 'walls') || n(p, 'lights')) && byId.get(p.mapParent?.id) && !n(byId.get(p.mapParent?.id), 'walls')).map((p) => ({ player: p, main: byId.get(p.mapParent.id)! }))
/** 作者导入器的正向（主图场景点 → 玩家版场景点），照 Plutonium UtilEntityMap.getScaledOffsetPointsFromExistingScene 抄。 */
const forward = (x: number, y: number, main: Row, player: Row): [number, number] => {
  const S = main.grid?.scale ?? 1, ox = main.grid?.offsetX || 0, oy = main.grid?.offsetY || 0, P = player.grid?.scale ?? 1, l = player.mapParent
  const ix = Math.round(((x + ox) / S - (l.offsetX ?? 0)) / (l.scaleX ?? 1)), iy = Math.round(((y + oy) / S - (l.offsetY ?? 0)) / (l.scaleY ?? 1))
  return [ix * P - (player.grid?.offsetX || 0), iy * P - (player.grid?.offsetY || 0)]
}
const scarlet = 'adventure/Kobold Press; Scarlet Citadel.json'
const SUM = (xs: number[]): number => xs.reduce((a, b) => a + b, 0)

const KIND = (w: Row): unknown[] => [w.door, w.move, w.sense, w.dir]
describe.skipIf(!existsSync(HOME))('玩家版上的墙和灯', () => {
  it('《猩红堡垒》整本：9 张主图拿到 4314 段墙、52 盏灯，换回玩家版对得上', async () => {
    const t = await open(scarlet), pairs = lost(t.all, t.byId)
    expect([pairs.length, SUM(pairs.map((p) => n(p.player, 'walls'))), SUM(pairs.map((p) => n(p.player, 'lights')))]).toEqual([9, 4314, 52])
    await t.put([], true)
    for (const { main, player } of pairs) {
      const s = t.sceneOf(authorMapKey(main)!)!
      expect([s.walls.length, s.lights.length]).toEqual([n(player, 'walls'), n(player, 'lights')])
      // 场景坐标是「整张画布」的，留边 0：换回去和玩家版原件最多差两次取整
      const near = Math.max(2, 2 * (player.grid?.scale ?? 1) * Math.max(1, 1 / (player.mapParent.scaleX ?? 1)))
      s.walls.forEach((w: Row, i: number) => {
        const raw = player.foundrySceneRoot.walls[i], back = [...forward(w.c[0], w.c[1], main, player), ...forward(w.c[2], w.c[3], main, player)]
        back.forEach((v, k) => expect(Math.abs(v - raw.c[k])).toBeLessThanOrEqual(near))
        expect([w.door, w.move, w.sense, w.dir]).toEqual([raw.door, raw.move, raw.sense, raw.dir])
      })
      s.lights.forEach((l: Row, i: number) => { const raw = player.foundrySceneRoot.lights[i]; expect(l.config).toEqual(raw.config); expect([l.dim, l.bright]).toEqual([raw.dim, raw.bright]) })
    }
    const was = t.b.raw(); expect((await t.put([], true)).changed).toBe(false); expect(t.b.raw()).toEqual(was)
  }, 60_000)

  it('只点一张主图：墙灯带上，玩家版不另成一张图', async () => {
    const t = await open(scarlet), { main, player } = lost(t.all, t.byId)[0]!
    await t.put([authorMapKey(main)!])
    // 只有主图这一张；墙按原件逐段对（类型字段一字不差）
    expect(t.b.map.scenes.map((s) => (s as Row).flags['trpg-assistant'].libraryMap.map)).toEqual([authorMapKey(main)])
    expect(t.sceneOf(authorMapKey(main)!)!.walls.map(KIND)).toEqual(player.foundrySceneRoot.walls.map(KIND))
  }, 60_000)

  for (const withPlayer of [true, false]) it(`修之前导过的战役（${withPlayer ? '原件里有玩家版' : '当时没带玩家版'}）：再导一次补上，手画的不动，再导零写入`, async () => {
    const t = await open(scarlet), pairs = lost(t.all, t.byId), keys = pairs.map((p) => authorMapKey(p.main)!)
    old.on = true
    if (withPlayer) await t.put([], true); else await t.put(keys)
    old.on = false
    expect(SUM(keys.map((k) => t.sceneOf(k)!.walls.length))).toBe(0)
    const mine = { _id: 'mineWall00000001', c: [1, 2, 3, 4] }
    t.b.touch((m) => { m.scenes.find((s: Row) => s._id === t.sceneOf(keys[0]!)!._id).walls = [mine] })
    const ids = t.b.map.scenes.map((s) => s._id), notes = t.b.raw().journal
    // 补墙走的是整本导入（点单张是「另放一张」）
    await t.put([], true)
    expect(t.sceneOf(keys[0]!)!.walls).toEqual([mine])
    for (const { main, player } of pairs.slice(1)) expect(t.sceneOf(authorMapKey(main)!)!.walls.map(KIND)).toEqual(player.foundrySceneRoot.walls.map(KIND))
    const mains = () => t.b.map.scenes.filter((s: any) => keys.includes(s.flags['trpg-assistant'].libraryMap.map)).length
    expect(mains()).toBe(keys.length)
    if (withPlayer) { expect(t.b.map.scenes.map((s) => s._id)).toEqual(ids); expect(t.b.raw().journal).toEqual(notes) }
    const was = t.b.raw(); expect((await t.put([], true)).changed).toBe(false); expect(t.b.raw()).toEqual(was)
  }, 60_000)

  it('主图和玩家版都写了墙的书：条数不翻倍', async () => {
    const t = await open('book/MCDM Productions; Arcadia Issue 2.json', 'adventure')
    const both = t.all.filter((p) => p.imageType === 'mapPlayer' && n(p, 'walls') && n(t.byId.get(p.mapParent?.id), 'walls'))
    expect(both.length).toBeGreaterThan(0)
    await t.put([], true)
    for (const p of both) { const m = t.byId.get(p.mapParent.id)!; expect(t.sceneOf(authorMapKey(m)!)!.walls.map((w: Row) => w.c)).toEqual(m.foundrySceneRoot.walls.map((w: Row) => w.c)) }
  }, 60_000)

  it('墙和灯分开看：主图有墙没灯只借灯，反过来只借墙；控制点照手算', async () => {
    const { playerWalls, wallPlayers } = await vi.importActual<typeof import('../../src/core/map/player-walls')>('../../src/core/map/player-walls')
    // 主图格子倍数 2、偏移 (10,20)；玩家版倍数 1、偏移 (4,6)；mapParent 非零平移、两轴缩放不同
    const mainImg = (more: Row): Row => ({ type: 'image', imageType: 'map', id: 'a', href: { url: 'a' }, grid: { scale: 2, offsetX: 10, offsetY: 20 }, ...more })
    const playerImg = (more: Row, link: Row = { scaleX: 1.5, scaleY: 0.5, offsetX: 30, offsetY: -40 }): Row => ({ type: 'image', imageType: 'mapPlayer', id: 'b', href: { url: 'b' }, grid: { offsetX: 4, offsetY: 6 }, mapParent: { id: 'a', ...link }, ...more })
    const scene = (map: string, imageType: string, w: number, h: number, off: [number, number], more: Row): Row => ({ name: map, width: w, height: h, walls: [], lights: [], levels: [{ textures: { offsetX: -off[0], offsetY: -off[1] } }], flags: { 'trpg-assistant': { libraryMap: { map, imageType, ...(imageType === 'mapPlayer' ? { parentMap: 'a' } : {}) } } }, ...more })
    const wall = { c: [96, 194, 196, 294], door: 1 }, lamp = { x: 96, y: 194, dim: 15 }
    // (96,194) 玩家版场景 → 图片 (100,200) → 主图图片 (180,60) → 主图场景 (350,100)；(196,294) → (200,300) → (330,110) → (650,200)
    for (const [mainHas, playerHas] of [['walls', 'lights'], ['lights', 'walls']] as const) {
      const root = (k: 'walls' | 'lights'): Row => ({ foundrySceneRoot: { [k]: [k === 'walls' ? wall : lamp] } })
      const data = [mainImg(root(mainHas)), playerImg(root(playerHas))]
      expect(wallPlayers(data, ['a'])).toEqual(['b'])
      const out = playerWalls([scene('a', 'map', 1000, 800, [10, 20], { [mainHas]: [{ own: true }] }), scene('b', 'mapPlayer', 400, 400, [4, 6], { [playerHas]: [playerHas === 'walls' ? wall : lamp] })], data).fill.get('a')!
      expect(Object.keys(out)).toEqual([playerHas])
      expect(out[playerHas]).toEqual([playerHas === 'walls' ? { c: [350, 100, 650, 200], door: 1 } : { x: 350, y: 100, dim: 15 }])
    }
    expect(wallPlayers([mainImg({ foundrySceneRoot: { walls: [wall], lights: [lamp] } }), playerImg({ foundrySceneRoot: { walls: [wall], lights: [lamp] } })], ['a'])).toEqual([])
    // autoScale：缺的那一轴按两张图的尺寸比（主图图片 500×400，玩家版 400×400），写明的那一轴照写明的
    const auto = playerWalls([scene('a', 'map', 1000, 800, [10, 20], {}), scene('b', 'mapPlayer', 400, 400, [4, 6], { walls: [wall] })], [mainImg({}), playerImg({}, { autoScale: true, scaleY: 0.5 })]).fill.get('a')!
    expect(auto.walls![0]!.c).toEqual([240, 180, 490, 280])
  })

  it('区域照墙的同一个换算：矩形、椭圆换两个角，多边形逐点换；作者没写的形状不猜、写明', async () => {
    const { playerWalls } = await vi.importActual<typeof import('../../src/core/map/player-walls')>('../../src/core/map/player-walls')
    const link = { scaleX: 1.5, scaleY: 0.5, offsetX: 30, offsetY: -40 }
    const main: Row = { type: 'image', imageType: 'map', id: 'a', href: { url: 'a' }, grid: { scale: 2, offsetX: 10, offsetY: 20 } }
    const region = (shape: Row): Row => ({ name: '区', color: '#cc2856', shapes: [shape] })
    const run = (shape: Row) => {
      const player: Row = { type: 'image', imageType: 'mapPlayer', id: 'b', href: { url: 'b' }, grid: { offsetX: 4, offsetY: 6 }, mapParent: { id: 'a', ...link }, foundrySceneRoot: { regions: [region(shape)] } }
      const scene = (map: string, imageType: string, w: number, h: number, off: [number, number], regions: Row[]): Row => ({ name: map, width: w, height: h, walls: [], lights: [], regions, levels: [{ textures: { offsetX: -off[0], offsetY: -off[1] } }], flags: { 'trpg-assistant': { libraryMap: { map: map === 'a' ? authorMapKey(main) : authorMapKey(player), imageType, parentMap: imageType === 'mapPlayer' ? authorMapKey(main) : null } } } })
      return playerWalls([scene('a', 'map', 1000, 800, [10, 20], []), scene('b', 'mapPlayer', 400, 400, [4, 6], [region(shape)])], [main, player])
    }
    const at = (shape: Row): Row => (run(shape).fill.get(authorMapKey(main)!)!.regions![0]!.shapes as unknown[])[0] as Row
    // 和上面墙的控制点同一组：(96,194) → (350,100)，(196,294) → (650,200)
    expect(at({ type: 'rectangle', x: 96, y: 194, width: 100, height: 100 })).toEqual({ type: 'rectangle', x: 350, y: 100, width: 300, height: 100 })
    expect(at({ type: 'ellipse', x: 96, y: 194, radiusX: 100, radiusY: 100, rotation: 0 })).toEqual({ type: 'ellipse', x: 350, y: 100, radiusX: 300, radiusY: 100, rotation: 0 })
    expect(at({ type: 'polygon', points: [96, 194, 196, 294] })).toEqual({ type: 'polygon', points: [350, 100, 650, 200] })
    const odd = run({ type: 'cone', x: 96, y: 194 })
    expect([[...odd.fill.keys()], odd.unaligned]).toEqual([[], ['a']])
  })

  it('两张图不一样大、作者没给换算：不搬，写明', async () => {
    const { playerWalls } = await vi.importActual<typeof import('../../src/core/map/player-walls')>('../../src/core/map/player-walls')
    const data = [{ type: 'image', imageType: 'map', id: 'a', href: { url: 'a' } }, { type: 'image', imageType: 'mapPlayer', id: 'b', href: { url: 'b' }, mapParent: { id: 'a' } }]
    const scene = (map: string, imageType: string, width: number, walls: Row[]): Row => ({ name: map, width, height: 100, walls, lights: [], flags: { 'trpg-assistant': { libraryMap: { map, imageType, ...(imageType === 'mapPlayer' ? { parentMap: 'a' } : {}) } } } })
    const out = playerWalls([scene('a', 'map', 100, []), scene('b', 'mapPlayer', 300, [{ c: [0, 0, 30, 30] }])], data)
    expect([...out.fill.keys()]).toEqual([]); expect(out.unaligned).toEqual(['a'])
    const same = playerWalls([scene('a', 'map', 100, []), scene('b', 'mapPlayer', 100, [{ c: [0, 0, 30, 30] }])], data)
    expect(same.fill.get('a')!.walls).toEqual([{ c: [0, 0, 30, 30] }])
  })
})
