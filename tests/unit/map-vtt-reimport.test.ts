/* eslint-disable @typescript-eslint/no-explicit-any -- 原件和存档原样读，不套类型 */
// 场景 JSON / UVTT 按原件进来、再导认得出：原样字段、选文件的先后和打包方式、哪几份是一栋。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { zipSync } from 'fflate'

// 单测里没有浏览器解码器：图片尺寸从 PNG 头读
vi.mock('../../src/core/map/image-read', async (real) => ({ ...(await real<object>()), readImageInfo: async (b: Blob) => { const v = new DataView(await b.arrayBuffer()); return { width: v.getUint32(16), height: v.getUint32(20) } } }))

type Row = Record<string, any>
type B = Awaited<ReturnType<typeof bench>>
const scene = (id: string, name: string, more: Row = {}): Row => ({ _id: id, name, width: 1000, height: 800, padding: 0.25, grid: { type: 1, size: 100 }, levels: [{ _id: 'level00000000001', name: '一层', background: { src: `https://img.test/${id}.png` } }], walls: [{ _id: 'wallAAAAAAAAAAA1', c: [0, 0, 100, 0] }], lights: [], sounds: [], tiles: [], tokens: [], drawings: [], regions: [], notes: [], flags: {}, ...more })
const file = (name: string, data: unknown): { path: string; file: Blob } => ({ path: name, file: new Blob([typeof data === 'string' ? data : JSON.stringify(data)]) })

async function put(b: B, inputs: Array<{ path: string; file: Blob }>, again?: 'copy' | 'overwrite'): Promise<void> {
  // 和界面同一个入口：压缩包先展开
  const a = (await b.map.analyzeBatch(inputs)).analysis!
  const plan = b.map.buildPlan(a, { mode: 'new', atlas: b.map.atlasList[0] ? { id: b.map.atlasList[0]._id } : { name: '测' }, parent: null, name: '' })
  await b.map.placePlan(a, { ...plan, ...(again ? { again } : {}) }, { open: false })
}
/** 再导这批认到哪几张。 */
async function known(b: B, inputs: Array<{ path: string; file: Blob }>): Promise<string[]> {
  const a = (await b.map.analyzeBatch(inputs)).analysis!
  const got = b.map.againOf(a, b.map.buildPlan(a, { mode: 'new', atlas: { id: b.map.atlasList[0]!._id }, parent: null, name: '' }))
  await b.map.discardAnalysis(a)
  return got.hits.map((h) => h.target).sort()
}
const ids = (b: B): string[] => b.map.scenes.map((s) => s._id).sort()

describe('场景 JSON 再导', () => {
  const hall = scene('sceneHall0000001', '大厅')
  it('播放列表、区域行为、插件触发器原样：存完和另存换了场景编号后都一字不差', async () => {
    const b = await bench({})
    const plugin = { 'monks-active-tiles': { actions: [{ action: 'teleport', data: { location: 'Scene.sceneHall0000001.Tile.x', sound: 'audio/a.ogg' } }] } }
    const extra = { playlist: 'playlist00000001', playlistSound: 'sound00000000001', flags: plugin, regions: [{ _id: 'region0000000002', name: '机关', shapes: [], behaviors: [{ _id: 'behav00000000002', type: 'executeScript', system: { source: 'const s = "Scene.sceneHall0000001"' } }] }] }
    await put(b, [file('hall.json', { ...hall, ...extra })])
    await put(b, [file('hall.json', { ...hall, ...extra })], 'copy')
    expect(new Set((b.map.scenes as Row[]).map((s) => s._id)).size).toBe(2)
    for (const s of b.map.scenes as Row[]) {
      const { 'trpg-assistant': _mine, ...flags } = s.flags
      expect([s.playlist, s.playlistSound, flags, s.regions]).toEqual([extra.playlist, extra.playlistSound, plugin, extra.regions])
    }
  })

  it('删掉再导是一张新图，内容照原件', async () => {
    const b = await bench({})
    await put(b, [file('hall.json', hall)])
    for (const x of [...b.map.scenes]) await b.map.remove(x._id)
    expect(await known(b, [file('hall.json', hall)])).toEqual([])
    await put(b, [file('hall.json', hall)])
    expect((b.map.scenes as Row[]).map((x) => [x.name, x.walls.map((w: Row) => w.c)])).toEqual([['大厅', hall.walls.map((w: Row) => w.c)]])
  })
})

const HOUSE = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/HouseOfRest/UVTT'
describe.skipIf(!existsSync(HOUSE))('UVTT 再导（真原件）', () => {
  const of = (n: string): { path: string; file: Blob } => file(n, readFileSync(`${HOUSE}/${n}`, 'utf8'))
  const day = 'HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt', night = 'HouseOfRest_UVTT_Night_Lvl1_14x17.dd2vtt'
  it('同一批原件逆序选、打成 ZIP 选，落盘的图、层、版和墙灯一样', async () => {
    const shape = (b: B): unknown => (b.map.scenes as Row[]).map((s) => [s.name, s.levels.map((l: Row) => [l.name, l.flags?.['trpg-assistant']?.versions?.map((v: Row) => [v.name, v.environment])]), s.walls.map((w: Row) => [w.c, w.door, w.levels?.length]), s.lights.map((l: Row) => [l.x, l.y, l.flags?.['trpg-assistant']?.versions?.length ?? 0])])
    const inOrder = await bench({}), reversed = await bench({}), zipped = await bench({})
    await put(inOrder, [of(day), of(night)])
    await put(reversed, [of(night), of(day)])
    const zip = zipSync({ [day]: new Uint8Array(readFileSync(`${HOUSE}/${day}`)), [night]: new Uint8Array(readFileSync(`${HOUSE}/${night}`)) })
    await put(zipped, [{ path: 'HouseOfRest.zip', file: new Blob([zip as Uint8Array<ArrayBuffer>]) }])
    expect(shape(reversed)).toEqual(shape(inOrder))
    expect(shape(zipped)).toEqual(shape(inOrder))
  }, 60_000)

  it('一组里有一份对得上就认得是同一张：整组、单份都认', async () => {
    const b = await bench({})
    await put(b, [of(day), of(night)])
    expect((b.map.scenes[0] as Row).levels[0].flags['trpg-assistant'].versions.map((v: Row) => v.name)).toEqual(['Day', 'Night'])
    expect(await known(b, [of(night)])).toEqual(ids(b))
    expect(await known(b, [of(night), of(day)])).toEqual(ids(b))
  })
})

const EXPORTED = 'work/map-samples/单元3-待看/v14-wgtnGM六边形/packs/_source'
describe.skipIf(!existsSync(EXPORTED))('官方「导出数据」的场景 JSON（没有顶层编号）', () => {
  const read = (n: string): { raw: Row; input: { path: string; file: Blob } } => { const text = readFileSync(`${EXPORTED}/${n}`, 'utf8'); return { raw: JSON.parse(text), input: file(n, text) } }
  it('楼层、墙、灯、图块按原件逐项进来；再导认得是同一张；两张不混', async () => {
    const b = await bench({}), inn = read('roadside-inn.json'), hold = read('hold.json')
    const a = (await b.map.analyzeBatch([inn.input, hold.input])).analysis!
    await b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: '测' }, parent: null, name: '' }), { open: false })
    for (const { raw } of [inn, hold]) {
      const s = (b.map.scenes as Row[]).find((x) => x.name === raw.name)!
      expect(s.levels.map((l: Row) => [l._id, l.name])).toEqual(raw.levels.map((l: Row) => [l._id, l.name]))
      expect(s.walls.map((w: Row) => [w._id, w.c, w.door, w.levels])).toEqual(raw.walls.map((w: Row) => [w._id, w.c, w.door, w.levels]))
      expect(s.lights.map((l: Row) => [l._id, l.x, l.y])).toEqual(raw.lights.map((l: Row) => [l._id, l.x, l.y]))
      expect(s.tiles.map((x: Row) => x._id)).toEqual(raw.tiles.map((x: Row) => x._id))
    }
    expect(await known(b, [inn.input])).toEqual([(b.map.scenes as Row[]).find((x) => x.name === inn.raw.name)!._id])
  }, 60_000)
})

describe('UVTT 哪几份是一栋：预览、落盘、重导同一个结果，和文件先后无关（§5.6）', () => {
  const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAMgAAADIAQAAAACFI5MzAAAAIUlEQVR42u3BAQ0AAADCoPdPbQ8HFAAAAAAAAAAAAAAA8GsnEAABwuN7HgAAAABJRU5ErkJggg=='
  const one = (path: string, size = 4, ox = 0, wall = 1): { path: string; file: Blob } => file(path, { format: 0.3, resolution: { map_origin: { x: ox, y: 0 }, map_size: { x: size, y: size }, pixels_per_grid: 200 / size }, line_of_sight: [[{ x: ox + wall, y: 0 }, { x: ox + wall, y: 1 }]], objects_line_of_sight: [], portals: [], lights: [], environment: { baked_lighting: true, ambient_light: 'ffffffff' }, image: PNG })
  const CASES: Array<[string, Array<ReturnType<typeof one>>, number[]]> = [
    ['一栋三层', [one('a/Level 1.dd2vtt'), one('a/Level 2.dd2vtt', 4, 0, 2), one('a/Level 3.dd2vtt', 4, 0, 3)], [3]],
    ['两层各两版', [one('a/Level 1 Day.dd2vtt'), one('a/Level 1 Night.dd2vtt'), one('a/Level 2 Day.dd2vtt', 4, 0, 2), one('a/Level 2 Night.dd2vtt', 4, 0, 2)], [2]],
    ['不同目录分开', [one('a/Level 1.dd2vtt'), one('b/Level 2.dd2vtt', 4, 0, 2)], [1, 1]],
    ['楼名不同分开', [one('a/Tavern Level 1.dd2vtt'), one('a/Castle Level 2.dd2vtt', 4, 0, 2)], [1, 1]],
    ['层号相同又没写版别，分开', [one('a/Level 1.dd2vtt'), one('a/Lvl 1.dd2vtt', 4, 0, 2)], [1, 1]],
    ['光秃数字，图幅原点一致才合', [one('a/1.dd2vtt'), one('a/2.dd2vtt', 4, 0, 2)], [2]],
    ['光秃数字，原点不同分开', [one('a/1.dd2vtt'), one('a/2.dd2vtt', 4, 3, 2)], [1, 1]],
  ]
  it.each(CASES)('%s', async (_name, files, levels) => {
    let first: string | null = null
    for (const order of [files, [...files].reverse(), [...files.slice(1), files[0]!]]) {
      const b = await bench({}), a = (await b.map.analyzeBatch(order)).analysis!
      const plan = b.map.buildPlan(a, { mode: 'new', atlas: { name: '测' }, parent: null, name: '' })
      expect(plan.maps, '预览几张图').toHaveLength(levels.length)
      await put(b, order)
      const shape = (b.raw().scenes as Row[]).map((s) => [s.name, s.levels.map((l: Row) => (l.flags?.['trpg-assistant']?.versions ?? [0]).length), s.walls.map((w: Row) => w.c).sort()]).sort((x, y) => String(x[0]).localeCompare(String(y[0])))
      expect(shape.map((s) => (s[1] as number[]).length), '落盘几层').toEqual(levels)
      expect(shape.flatMap((s) => s[1] as number[]).reduce((n, v) => n + v, 0), '每份文件都在').toBe(files.length)
      // 不管先后，落出来一样
      if (first === null) first = JSON.stringify(shape); else expect(JSON.stringify(shape)).toBe(first)
      const was = ids(b); expect(await known(b, order), '再导认得全部').toEqual(was)
      await put(b, order, 'overwrite'); expect(ids(b), '覆盖后编号不变').toEqual(was)
    }
  }, 30_000)
})
