/* eslint-disable @typescript-eslint/no-explicit-any -- 原件和存档原样读，不套类型 */
// 场景 JSON / UVTT 的重复导入走真的 store：默认跳过 = 零写入、零新原件；另存 = 多一张；下级、传送接到战役里那张；删掉再导是新图。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { incomingOf, planOverwrite, readOriginal } from '../../src/core/map/content/ownership'
import { overwriteScene } from '../../src/core/map/content/vtt-overwrite'
import { zipSync } from 'fflate'

// 单测里没有浏览器解码器：图片尺寸从 PNG 头读
vi.mock('../../src/core/map/image-read', async (real) => ({ ...(await real<object>()), readImageInfo: async (b: Blob) => { const v = new DataView(await b.arrayBuffer()); return { width: v.getUint32(16), height: v.getUint32(20) } } }))

type Row = Record<string, any>
type B = Awaited<ReturnType<typeof bench>>
const scene = (id: string, name: string, more: Row = {}): Row => ({ _id: id, name, width: 1000, height: 800, padding: 0.25, grid: { type: 1, size: 100 }, levels: [{ _id: 'level00000000001', name: '一层', background: { src: `https://img.test/${id}.png` } }], walls: [{ _id: 'wallAAAAAAAAAAA1', c: [0, 0, 100, 0] }], lights: [], sounds: [], tiles: [], tokens: [], drawings: [], regions: [], notes: [], flags: {}, ...more })
const file = (name: string, data: unknown): { path: string; file: Blob } => ({ path: name, file: new Blob([typeof data === 'string' ? data : JSON.stringify(data)]) })

async function put(b: B, inputs: Array<{ path: string; file: Blob }>, choose?: (entries: Row) => Row, withNotes = false): Promise<any> {
  // 和界面同一个入口：压缩包先展开
  const a = (await b.map.analyzeBatch(inputs)).analysis!
  const plan = b.map.buildPlan(a, { mode: 'new', atlas: b.map.atlasList[0] ? { id: b.map.atlasList[0]._id } : { name: '测' }, parent: null, name: '' })
  if (choose) plan.vtt = choose(Object.fromEntries(plan.maps.map((m: Row) => [m.name, m.key]))) as never
  if (withNotes) plan.vttNotes = true
  // 界面上看过预览：确认时交上那份计划的印记
  if (choose) plan.vttSeen = Object.fromEntries(Object.entries(await b.map.overwritePlans(a, plan)).map(([k, v]) => [k, v.seen]))
  return b.map.placePlan(a, plan, { open: false })
}
const state = async (b: B): Promise<[Row, string[]]> => [b.raw(), await b.blobs()]

describe('场景 JSON 再导', () => {
  const hall = scene('sceneHall0000001', '大厅'), cellar = scene('sceneCellar00001', '地窖')
  it('默认跳过、一字不写；另存多一张；删掉再导是一张新图', async () => {
    const b = await bench({})
    await put(b, [file('hall.json', hall)])
    expect(b.map.scenes.map((s) => s.name)).toEqual(['大厅'])
    const was = await state(b)
    const out = await put(b, [file('hall-renamed.json', { ...hall, name: '改过名的大厅' })])
    expect(out.first).toBeNull(); expect(await state(b)).toEqual(was)
    await put(b, [file('hall.json', hall)], (k) => ({ [k['大厅']]: 'copy' }))
    // 多出来的那张内容和原来一样、编号另给
    const [first, second] = b.map.scenes as Row[]
    expect([second!.name, second!.walls.map((w: Row) => w.c)]).toEqual(['大厅', first!.walls.map((w: Row) => w.c)])
    expect(second!._id).not.toBe(first!._id)
    for (const s of [...b.map.scenes]) await b.map.remove(s._id)
    await put(b, [file('hall.json', hall)])
    expect((b.map.scenes as Row[]).map((s) => [s.name, s.walls.map((w: Row) => w.c)])).toEqual([['大厅', hall.walls.map((w: Row) => w.c)]])
  })

  it('播放列表、区域行为、插件触发器原样：存完和另存换了场景编号后都一字不差', async () => {
    const b = await bench({})
    const plugin = { 'monks-active-tiles': { actions: [{ action: 'teleport', data: { location: 'Scene.sceneHall0000001.Tile.x', sound: 'audio/a.ogg' } }] } }
    const extra = { playlist: 'playlist00000001', playlistSound: 'sound00000000001', flags: plugin, regions: [{ _id: 'region0000000002', name: '机关', shapes: [], behaviors: [{ _id: 'behav00000000002', type: 'executeScript', system: { source: 'const s = "Scene.sceneHall0000001"' } }] }] }
    await put(b, [file('hall.json', { ...hall, ...extra })])
    await put(b, [file('hall.json', { ...hall, ...extra })], (k) => ({ [k['大厅']!]: 'copy' }))
    expect(new Set((b.map.scenes as Row[]).map((s) => s._id)).size).toBe(2)
    for (const s of b.map.scenes as Row[]) {
      const { 'trpg-assistant': _mine, ...flags } = s.flags
      expect([s.playlist, s.playlistSound, flags, s.regions]).toEqual([extra.playlist, extra.playlistSound, plugin, extra.regions])
    }
  })

  it('同批里一张跳过一张新建：新图的传送接到战役里那张上', async () => {
    const b = await bench({})
    await put(b, [file('hall.json', hall)])
    const old = b.map.scenes[0]!._id
    const down = { ...cellar, regions: [{ _id: 'region0000000001', name: '上楼', shapes: [], behaviors: [{ _id: 'behav00000000001', type: 'teleportToken', system: { destinations: ['Scene.sceneHall0000001.Region.region0000000009'] } }] }] }
    await put(b, [file('hall.json', hall), file('cellar.json', down)])
    expect(b.map.scenes.map((s) => s.name).sort()).toEqual(['地窖', '大厅'])
    const got = b.map.scenes.find((s) => s.name === '地窖') as Row
    expect(got.regions[0].behaviors[0].system.destinations).toEqual([`Scene.${old}.Region.region0000000009`])
  })
})

describe('覆盖原图', () => {
  const hall = scene('sceneHall0000001', '大厅')
  it('名字、图上笔记、手画、用户自己加的墙留下；来源的墙换掉，挂在被换掉的墙上的关联断开；撤销逐字还原', async () => {
    const b = await bench({})
    await put(b, [file('hall.json', hall)])
    const id = b.map.scenes[0]!._id
    await b.map.rename(id, '我改过的名字')
    b.touch((m) => {
      const s = m.scenes.find((x: Row) => x._id === id)
      s.walls.push({ _id: 'userWall00000001', c: [1, 1, 2, 2] })
      m.journal.push({ _id: 'note000000000001', name: '我的笔记', pages: [{ _id: 'page000000000001', name: '我的笔记' }] })
      m.noteLinks.push({ holder: { kind: 'scene', scene: id }, note: 'note000000000001' }, { holder: { kind: 'embedded', scene: id, field: 'walls', id: 'wallAAAAAAAAAAA1' }, note: 'note000000000001' })
    })
    b.touch((m) => {
      m.layers.push({ id: 'handLayer', scene: id, level: null, name: '手画', kind: 'drawing', data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'f1', properties: {}, geometry: { type: 'Point', coordinates: [3, 4] } }] } })
      m.positions.push({ id: 'party', scene: id, point: { x: 7, y: 8 } })
    })
    const was = b.raw()
    const next = { ...hall, name: '新文件里的名字', walls: [{ _id: 'wallBBBBBBBBBBB2', c: [5, 5, 50, 5] }] }
    const undo = b.map.beforeImport()
    await put(b, [file('hall.json', next)], () => ({}))
    expect(b.raw()).toEqual(was) // 默认跳过
    await put(b, [file('hall.json', next)], (k) => ({ [Object.values(k)[0] as string]: 'overwrite' }))
    expect(b.map.scenes.map((x) => x._id)).toEqual([id])
    const s = b.map.scenes[0] as Row
    expect([s._id, s.name]).toEqual([id, '我改过的名字'])
    expect(s.walls.map((w: Row) => w._id).sort()).toEqual(['userWall00000001', 'wallBBBBBBBBBBB2'])
    const now = b.raw()
    expect(now.noteLinks).toEqual([{ holder: { kind: 'scene', scene: id }, note: 'note000000000001' }])
    expect(now.journal).toEqual(was.journal)
    expect([now.layers, now.positions]).toEqual([was.layers, was.positions])
    expect(now.sources.map((x: Row) => x.uses.map((u: Row) => u.scene))).toEqual([[id]])
    undo.rollback()
    expect(b.raw()).toEqual(was)
    // 勾了「笔记也删掉」：只挂在被换掉的墙上的那一篇走，挂在图上的和手画的不受影响
    b.touch((m) => { m.journal.push({ _id: 'note000000000002', name: '墙上的笔记', pages: [{ _id: 'page000000000002', name: '墙上的笔记' }] }); m.noteLinks.push({ holder: { kind: 'embedded', scene: id, field: 'walls', id: 'wallAAAAAAAAAAA1' }, note: 'note000000000002' }) })
    await put(b, [file('hall.json', next)], (k) => ({ [Object.values(k)[0] as string]: 'overwrite' }), true)
    expect(b.raw().journal.map((n: Row) => n.name)).toEqual(['我的笔记'])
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

  it('一组里有一份对得上就算同源：整组、单份再导都跳过', async () => {
    const b = await bench({})
    await put(b, [of(day), of(night)])
    expect((b.map.scenes as Row[]).map((x) => x.levels.map((l: Row) => l._id))).toEqual([[(b.map.scenes[0] as Row).levels[0]._id]])
    const s = b.map.scenes[0] as Row
    expect(s.levels[0].flags['trpg-assistant'].versions.map((v: Row) => v.name)).toEqual(['Day', 'Night'])
    const was = await state(b)
    await put(b, [of(night)]); await put(b, [of(night), of(day)])
    expect(await state(b)).toEqual(was)
  })
})

describe('覆盖：新文件少了一层', () => {
  it('用户加在那层的墙、手画、队伍挪到留下的最近一层，一件不丢', () => {
    const level = (id: string, bottom: number): Row => ({ _id: id, name: id, elevation: { bottom, top: bottom + 10 } })
    const old = { _id: 'T', name: '旧', levels: [level('g', 0), level('up', 10), level('roof', 20)], walls: [{ _id: 'mine', c: [0, 0, 1, 1], levels: ['roof'] }, { _id: 'src', c: [2, 2, 3, 3], levels: ['g'] }], tokens: [{ _id: 'me', level: 'roof' }] }
    const fresh = { _id: 'N', name: '新', levels: [level('g', 0), level('up', 10)], walls: [{ _id: 'src2', c: [4, 4, 5, 5] }] }
    const map = { scenes: [old, fresh], layers: [{ id: 'hand', scene: 'T', level: 'roof' }], positions: [{ id: 'party', scene: 'T', level: 'roof' }], sources: [], journal: [], noteLinks: [], folders: [] }
    const doc = { id: 'rec', reader: 'fvtt', entry: 'hall.json', files: [{ path: 'hall.json', hash: 'h1' }], uses: [{ as: 'data', scene: 'T', part: 'P', origin: 'root', instance: 'I' }] }
    const world = { ...map, sources: [doc] }
    const plan = planOverwrite(world, 'T', new Map([['h1|P', readOriginal(JSON.stringify({ ...old, _id: 'P', walls: [old.walls[1]], tokens: [], grid: { size: 100 } }), 'P')]]), incomingOf(fresh, 'fvtt', 0))
    expect(plan.dropped).toEqual([{ id: 'roof', name: 'roof' }])
    expect(plan.notes).toEqual(['会去掉：roof；你放在上面的 4 件东西挪到「up」'])
    const out = overwriteScene(world, { plan, fresh: 'N', added: new Set() }) as Row
    const s = out.scenes[0]
    expect([s.walls.map((w: Row) => [w._id, w.levels]), s.tokens.map((t: Row) => [t._id, t.level])]).toEqual([[['src2', undefined], ['mine', ['up']]], [['me', 'up']]])
    expect([out.layers[0].level, out.positions[0].level]).toEqual(['up', 'up'])
  })
})

describe('覆盖：分不清是谁的就不删', () => {
  const uvtt = JSON.stringify({ resolution: { map_origin: { x: 0, y: 0 }, map_size: { x: 4, y: 4 }, pixels_per_grid: 100 }, line_of_sight: [[{ x: 1, y: 1 }, { x: 2, y: 1 }]], portals: [], lights: [], image: Buffer.from(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 1, 144, 0, 0, 1, 144, 8, 6, 0, 0, 0])).toString('base64') })
  const planOf = async (b: B, inputs: Array<{ path: string; file: Blob }>): Promise<any> => { const a = (await b.map.analyzeBatch(inputs)).analysis!; const plan = b.map.buildPlan(a, { mode: 'new', atlas: b.map.atlasList[0] ? { id: b.map.atlasList[0]._id } : { name: '测' }, parent: null, name: '' }); return { a, plan } }
  it('早先版本导入的 UVTT 图（没记身份）：不能覆盖并写明，一个字不写', async () => {
    const b = await bench({})
    const first = await planOf(b, [file('old.dd2vtt', uvtt)])
    await b.map.placePlan(first.a, first.plan, { open: false })
    b.touch((m) => { for (const s of m.sources) for (const u of s.uses) { delete u.origin; delete u.instance } })
    const again = await planOf(b, [file('old.dd2vtt', uvtt)]), key = again.plan.maps[0].key, was = b.raw()
    const plan = (await b.map.overwritePlans(again.a, again.plan))[key]!
    expect(plan.blocked).toContain('早先版本')
    again.plan.vtt = { [key]: 'overwrite' }; again.plan.vttSeen = { [key]: plan.seen }
    await expect(b.map.placePlan(again.a, again.plan, { open: false })).rejects.toThrow('早先版本')
    expect(b.raw()).toEqual(was)
  })
  it('没看过预览就要覆盖：拒绝，一个字不写', async () => {
    const b = await bench({})
    const first = await planOf(b, [file('old.dd2vtt', uvtt)])
    await b.map.placePlan(first.a, first.plan, { open: false })
    const again = await planOf(b, [file('old.dd2vtt', uvtt)]), was = b.raw()
    again.plan.vtt = { [again.plan.maps[0].key]: 'overwrite' }
    await expect(b.map.placePlan(again.a, again.plan, { open: false })).rejects.toThrow('先核对过')
    expect(b.raw()).toEqual(was)
  })
  it('场景原件读不到：不能覆盖，一个字不写；可以另存', async () => {
    let b = await bench({})
    const hall = scene('sceneHall0000001', '大厅')
    const first = await planOf(b, [file('hall.json', hall)])
    await b.map.placePlan(first.a, first.plan, { open: false })
    // 换一次开机：上次读过的清单不在了，原件也没了
    const saved = b.raw(); b = await bench({}); b.load(saved)
    const again = await planOf(b, [file('hall.json', hall)])
    const key = again.plan.maps[0].key
    await b.db.blobs.clear()
    const plan = (await b.map.overwritePlans(again.a, again.plan))[key]!
    expect(plan.blocked).toContain('读不到')
    again.plan.vtt = { [key]: 'overwrite' }; again.plan.vttSeen = { [key]: plan.seen }
    const was = b.raw()
    await expect(b.map.placePlan(again.a, again.plan, { open: false })).rejects.toThrow('读不到')
    expect(b.raw()).toEqual(was)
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
    const again = (await b.map.analyzeBatch([inn.input])).analysis!
    const plan = b.map.buildPlan(again, { mode: 'new', atlas: { id: b.map.atlasList[0]!._id }, parent: null, name: '' })
    const before = b.raw()
    await b.map.placePlan(again, plan, { open: false })
    expect(b.raw()).toEqual(before)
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
      const was = await state(b); await put(b, order); expect(await state(b), '重导零写入').toEqual(was)
    }
  }, 30_000)
})
