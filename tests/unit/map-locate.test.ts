// 散件放到哪张图上（P8-5-R R1 第 2 步，规划 §4.5）。只看坐标、范围、内容和文件夹；这里的几件东西没有任何格式信息。
import { describe, expect, it } from 'vitest'
import { buildPlan } from '../../src/core/map/content/build-tree'
import { fromColumns, locate, type Eyes, type Shape } from '../../src/core/map/content/locate'
import type { MapRelations, RelNode } from '../../src/core/map/content/relations'
import { readMap } from '../../src/core/map/data'
import { geoToPx } from '../../src/core/map/georef'

type Thing = { path: string; node?: Partial<RelNode>; at?: number[][]; props?: Array<Record<string, unknown>> }
const point = (p: number[], properties: Record<string, unknown> = {}): Shape => ({ geometry: { type: 'Point', coordinates: p }, properties })
const earth = { frame: 'earth', assumed: true as const }
const pic = (over: Partial<RelNode> = {}): Partial<RelNode> => ({ seed: { level: { base: 'x' } }, size: { width: 1000, height: 800 }, loose: true, ...over })
const tiles = (box: [number, number, number, number]): Partial<RelNode> => ({ seed: { level: { bases: ['x'] } }, frame: 'earth', tiled: true, box })
async function run(things: Thing[], eyes: Omit<Eyes, 'shapes'> = {}) {
  const nodes: RelNode[] = things.map((t) => { const n: RelNode = { end: { source: t.path }, role: 'layer', name: t.path.split('/').pop()!.replace(/\.[^.]+$/, ''), order: t.node?.seed ? 0 : 2, ...t.node }; if (n.seed?.level) n.seed = { level: n.tiled ? { bases: [t.path] } : { base: t.path } }; return n })
  const rel: MapRelations = { nodes, relations: [] }
  await locate({ rel, entryOf: (s) => s, nameOf: (s) => s.split('/').pop()!, eyes: { shapes: async (s) => { const t = things.find((x) => x.path === s)!; return (t.at ?? []).map((p, i) => point(p, t.props?.[i])) }, ...eyes } })
  const plan = buildPlan(rel, { mode: 'new', atlas: { name: '' }, parent: null, name: '' }, readMap({}).view)
  const inMap = plan.maps.map((m) => [...plan.levels.filter((l) => 'key' in l.map && l.map.key === m.key).flatMap((l) => [l.base, ...(l.bases ?? [])]), ...plan.puts.flatMap((p) => (p.as === 'data' && 'key' in p.map && p.map.key === m.key ? [p.source] : []))].filter(Boolean).sort())
  return { rel, plan, maps: inMap.sort(), left: (rel.left ?? []).map((x) => [x.end.source, x.why]) }
}
const grid = (n: number, x0: number, y0: number, w: number, h: number): number[][] => Array.from({ length: n }, (_, i) => [x0 + (w * ((i * 7) % n)) / n, y0 + (h * ((i * 11) % n)) / n])

describe('数据落在底图写明的范围里', () => {
  it('坐标种类相同、95% 落在里面才放；平面坐标还要铺得开', async () => {
    expect((await run([{ path: 'a/底.t', node: tiles([0, 0, 12, 10]) }, { path: 'a/点.g', node: earth, at: grid(40, 1, 1, 9, 8) }])).maps).toEqual([['a/底.t', 'a/点.g']])
    expect((await run([{ path: 'a/底.t', node: tiles([0, 0, 12, 10]) }, { path: 'a/点.g', node: earth, at: grid(40, 8, 1, 9, 8) }])).maps).toHaveLength(2)
    const plane = pic({ box: [0, 0, 3000, 2000] })
    expect((await run([{ path: 'a/底.j', node: plane }, { path: 'a/点.g', at: grid(40, 100, 100, 2500, 1700) }])).maps).toHaveLength(1)
    expect((await run([{ path: 'a/底.j', node: plane }, { path: 'a/点.g', at: grid(40, 100, 100, 200, 100) }])).maps).toHaveLength(2)
    // 同一套经纬度但不在同一个最外层文件夹：世界底图不把别处的一小块收进去，铺得开的才收
    const world = { path: 'a/世界.t', node: tiles([-180, -85, 180, 85]) }
    expect((await run([world, { path: 'b/点.g', node: earth, at: grid(40, 1, 1, 9, 8) }])).maps).toHaveLength(2)
    expect((await run([world, { path: 'b/点.g', node: earth, at: grid(40, -100, -60, 200, 120) }])).maps).toHaveLength(1)
    expect((await run([world, { path: 'a/点.g', node: earth, at: grid(40, 1, 1, 9, 8) }])).maps).toHaveLength(1)
    // 经纬度的小数字不许掉进平面坐标的大图
    expect((await run([{ path: 'a/底.j', node: plane }, { path: 'b/点.g', node: earth, at: grid(40, 1, 1, 9, 8) }])).maps).toHaveLength(2)
  })
  it('几张底图都装得下：取同一个文件夹的；还是不止一张 = 只给建议', async () => {
    const d = { path: 'b/点.g', node: earth, at: grid(40, 1, 1, 9, 8) }
    expect((await run([{ path: 'a/底.t', node: tiles([0, 0, 12, 10]) }, { path: 'b/底.t', node: tiles([0, 0, 12, 10]) }, d])).maps).toContainEqual(['b/底.t', 'b/点.g'])
    const r = await run([{ path: 'a/底.t', node: tiles([0, 0, 12, 10]) }, { path: 'c/底.t', node: tiles([0, 0, 12, 10]) }, d])
    expect([r.maps.length, r.rel.relations.filter((x) => x.sure === 'hint')]).toEqual([3, []])
  })
  it('散数据写明同一套坐标系：同一个文件夹、范围重叠才合；不重叠、别的文件夹、底图、独立的地图都不合', async () => {
    const stated = { frame: 'earth' }, at = grid(9, 0, 0, 5, 5)
    expect((await run([{ path: 'a/1.s', node: stated, at }, { path: 'a/2.s', node: stated, at: grid(9, 3, 3, 5, 5) }, { path: 'a/3.s', node: stated, at: grid(9, 60, 60, 5, 5) }, { path: 'b/1.s', node: stated, at }])).maps).toEqual([['a/1.s', 'a/2.s'], ['a/3.s'], ['b/1.s']])
    // 西班牙的瓦片和巴黎的瓦片放在一个文件夹：两张图
    expect((await run([{ path: 'a/甲.t', node: tiles([-4, 40, -3, 41]) }, { path: 'a/乙.t', node: tiles([2, 48, 3, 49]) }])).maps).toHaveLength(2)
    const r = await run([{ path: 'a/图.u', node: { role: 'map', frame: 'earth' } }, { path: 'a/1.s', node: stated, at }])
    expect(r.maps).toHaveLength(2)
  })
  it('一份本地、一份链接，内容一样：链接的留作备用，不叠成两张', async () => {
    const r = await run([{ path: 'a/本地.t', node: tiles([0, 0, 12, 10]) }, { path: 'a/链接.t', node: { ...tiles([0, 0, 12, 10]), online: true } }], { sameTiles: async () => ({ n: 40, same: 0.97, off: 0.3, ok: true }) })
    expect(r.maps).toHaveLength(1)
    expect(r.plan.levels[0]!.backups).toEqual([{ base: 'a/链接.t', of: 'a/本地.t' }])
  })
  it('都没有底图：同一个文件夹里范围重叠的经纬度合成一张；平面坐标范围一样也不合', async () => {
    expect((await run([{ path: 'a/1.g', node: earth, at: grid(9, 0, 0, 5, 5) }, { path: 'a/2.g', node: earth, at: grid(9, 3, 3, 5, 5) }, { path: 'a/3.g', node: earth, at: grid(9, 60, 60, 5, 5) }])).maps).toEqual([['a/1.g', 'a/2.g'], ['a/3.g']])
    expect((await run([{ path: 'a/1.g', at: grid(9, 0, 0, 500, 500) }, { path: 'a/2.g', at: grid(9, 0, 0, 500, 500) }])).maps).toHaveLength(2)
  })
})

describe('底图没写位置', () => {
  const lonLat = grid(20, -50, -40, 90, 70), px = lonLat.map(([x, y]) => ({ 甲: (x! + 180) * 2.5, 乙: (90 - y!) * 4, 高: 5 }))
  it('两列像素值：一半求解一半核对，列名无所谓；有一行对不上就不认', () => {
    const g = fromColumns(lonLat.map((p, i) => point(p, px[i])), { width: 1000, height: 800 })!
    const [x, y] = geoToPx(g)(-50, -40)
    expect([Math.round(x * 100) / 100, Math.round(y * 100) / 100]).toEqual([325, 520])
    expect(fromColumns(lonLat.map((p, i) => point(p, i === 5 ? { ...px[i], 甲: 3 } : px[i])), { width: 1000, height: 800 })).toBeNull()
    expect(fromColumns(lonLat.map((p, i) => point(p, px[i])), { width: 300, height: 800 })).toBeNull()
  })
  it('一份对上，同一种坐标的其余几份跟着用；落到图外的不硬放', async () => {
    const r = await run([{ path: 'a/图.s', node: pic({ vector: true }) }, { path: 'a/点.g', node: earth, at: lonLat, props: px }, { path: 'a/河.g', node: earth, at: grid(12, -20, -20, 60, 40) }, { path: 'a/远.g', at: grid(12, 5000, 5000, 60, 40) }])
    expect(r.maps).toEqual([['a/图.s', 'a/河.g', 'a/点.g'].sort(), ['a/远.g']].sort())
    expect(r.plan.levels[0]!.georef?.source).toBe('computed')
  })
  it('线条配不上：各自成图，不硬配；配上了写核对过几处', async () => {
    const things: Thing[] = [{ path: '图.s', node: pic({ vector: true }) }, { path: '面.g', at: grid(12, 0, 0, 500, 500) }]
    expect((await run(things, { lines: async () => null })).maps).toHaveLength(2)
    const g = { kind: 'affine' as const, a: 1, b: 0, c: 0, d: 0, e: 1, f: 0 }
    const r = await run(things, { lines: async () => ({ georef: g, match: { hits: 419 } as never }) })
    expect([r.maps.length, r.rel.relations[0]!.why]).toEqual([1, '和底图的线条对上了，核对过 419 处'])
  })
})

describe('没人用的图片、表、另一版', () => {
  const matched: Thing[] = [{ path: 'a/底.t', node: tiles([0, 0, 12, 10]) }, { path: 'a/点.g', node: earth, at: grid(40, 1, 1, 9, 8) }]
  it('文件夹里已有对上的图：没人用的图片不成图；文件夹外面的照旧成图；只有图片时每张成图', async () => {
    const r = await run([...matched, { path: 'a/包.zip/1.p', node: pic() }, { path: 'b/战.p', node: pic() }])
    expect(r.maps).toContainEqual(['b/战.p'])
    expect(r.left).toEqual([['a/包.zip/1.p', '没有文件用到']])
    expect((await run([{ path: 'a/1.p', node: pic() }, { path: 'a/2.p', node: pic() }])).maps).toHaveLength(2)
  })
  it('什么都没对上：图片和数据各自成图，不把图藏起来', async () => {
    const r = await run([{ path: 'a/图.p', node: pic() }, { path: 'a/点.g', at: grid(9, 0, 0, 5000, 5000) }])
    expect([r.maps.length, r.left]).toEqual([2, []])
  })
  it('和底图内容一样 = 同一张；只是大小一样 = 画面范围不同', async () => {
    const at = grid(20, -50, -40, 90, 70), props = at.map(([x, y]) => ({ u: (x! + 180) * 2.5, v: (90 - y!) * 4 }))
    const r = await run([{ path: 'a/图.s', node: pic({ vector: true }) }, { path: 'a/点.g', node: earth, at, props }, { path: 'a/同.p', node: pic() }, { path: 'a/裁.p', node: pic() }], { alike: async (_a, b) => (b.includes('同') ? 0.95 : 0.53) })
    expect(r.left).toEqual([['a/同.p', '和「图.s」是同一张'], ['a/裁.p', '和「图.s」画面范围不同']])
  })
  it('表跟着同一个文件夹里唯一的那张图；分不清就不自动进；整批只有表时自己成一份', async () => {
    const t = (path: string): Thing => ({ path, node: { table: true } })
    expect((await run([...matched, t('a/表.c')])).maps).toEqual([['a/底.t', 'a/点.g', 'a/表.c'].sort()])
    expect((await run([...matched, t('b/表.c')])).left[0]![0]).toBe('b/表.c')
    expect((await run([{ path: 'a/1.p', node: pic() }, { path: 'a/2.p', node: pic() }, t('a/表.c')])).left[0]![0]).toBe('a/表.c')
    expect((await run([t('表.c')])).maps).toEqual([['表.c']])
  })
  it('同尺寸、名字只多几个词：建议是另一版，都指到名字最短的那张；不自动合', async () => {
    const r = await run(['a/Cave.p', 'a/Cave Night.p', 'a/Cave Night Fog.p', 'a/Bridge.p'].map((path) => ({ path, node: pic() })))
    expect(r.maps).toHaveLength(4)
    expect(r.rel.relations.map((x) => [x.kind, x.sure, x.from.source, x.to.source])).toEqual([['version', 'hint', 'a/Cave Night.p', 'a/Cave.p'], ['version', 'hint', 'a/Cave Night Fog.p', 'a/Cave.p']])
  })
  it('两份瓦片范围相同：内容核对过才合成同一层，对不上只给建议', async () => {
    const two: Thing[] = [{ path: 'a/1.t', node: tiles([0, 0, 12, 10]) }, { path: 'a/2.t', node: tiles([0, 0, 12, 10]) }]
    const yes = await run(two, { sameTiles: async () => ({ n: 40, same: 0.97, off: 0.3, ok: true }) })
    expect([yes.maps.length, yes.plan.levels.length, yes.plan.levels[0]!.bases!.length]).toEqual([1, 1, 2])
    const no = await run(two, { sameTiles: async () => ({ n: 40, same: 0.4, off: 0.3, ok: false }) })
    expect([no.maps.length, no.rel.relations[0]!.sure]).toEqual([2, 'hint'])
  })
})
