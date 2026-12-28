/* eslint-disable @typescript-eslint/no-explicit-any -- 原件和存档原样读，不套类型 */
// 单元 3A 反例（指令 §6 的表）：A3 混工程和取消、A4 版本与带走、A5 资源和失败、A6 限知。走真的 store 和读取线程。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { sceneView } from '../../src/core/map/scene-view'
import { versionsOf } from '../../src/core/map/versions'

vi.mock('../../src/core/map/image-read', async (real) => ({ ...(await real<object>()), readImageInfo: async (b: Blob) => { const v = new DataView(await b.arrayBuffer()); return { width: v.getUint32(16), height: v.getUint32(20) } } }))

type Row = Record<string, any>
type B = Awaited<ReturnType<typeof bench>>
type In = { path: string; file: Blob }
const HOUSE = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/HouseOfRest/UVTT'
const DAY = 'HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt', NIGHT = 'HouseOfRest_UVTT_Night_Lvl1_14x17.dd2vtt'
const raw = (name: string, data: BlobPart): In => ({ path: name, file: new Blob([data]) })
const json = (name: string, data: unknown): In => raw(name, JSON.stringify(data))
const house = (n: string): In => raw(n, readFileSync(`${HOUSE}/${n}`, 'utf8'))
/** 只有 PNG 头的假图：单测里量尺寸读这 24 个字节；seed 让每张的内容不同。 */
const png = (seed: number): Uint8Array<ArrayBuffer> => { const b = new Uint8Array(40); b.set([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); const v = new DataView(b.buffer); v.setUint32(16, 1000); v.setUint32(20, 800); v.setUint32(30, seed); return b }
const scene = (id: string, name: string, more: Row = {}): Row => ({ _id: id, name, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'level00000000001', name: '一层', background: { src: `https://img.test/${id}.png` } }], walls: [], lights: [], sounds: [], tiles: [], tokens: [], drawings: [], regions: [], notes: [], flags: {}, ...more })
const planOf = async (b: B, inputs: In[]): Promise<{ a: any; plan: any }> => { const a = (await b.map.analyzeBatch(inputs)).analysis!; return { a, plan: b.map.buildPlan(a, { mode: 'new', atlas: b.map.atlasList[0] ? { id: b.map.atlasList[0]._id } : { name: '测' }, parent: null, name: '' }) } }
const put = async (b: B, inputs: In[], choose?: 'copy' | 'overwrite'): Promise<any> => { const { a, plan } = await planOf(b, inputs); if (choose) plan.again = choose; return b.map.placePlan(a, plan, { open: false }) }
const state = async (b: B): Promise<[Row, string[]]> => [b.raw(), await b.blobs()]
const F = 'trpg-assistant'

describe.skipIf(!existsSync(HOUSE))('A3 混工程与取消', () => {
  it('另一工程混在一批里各成各的图；预览后改选再取消，图和原件都不留', async () => {
    const b = await bench({})
    const other = JSON.parse(readFileSync(`${HOUSE}/${DAY}`, 'utf8'))
    other.line_of_sight = other.line_of_sight.slice(0, 1); other.portals = []; other.lights = []
    const empty = await state(b)
    const { a, plan } = await planOf(b, [house(DAY), house(NIGHT), json('OtherKeep_UVTT_Lvl1.dd2vtt', other)])
    expect(plan.maps.map((m: Row) => m.name).sort()).toEqual(['HouseOfRest_UVTT', 'OtherKeep_UVTT_Lvl1'])
    plan.vtt = { [plan.maps[0].key]: 'copy' }
    await b.map.discardAnalysis(a)
    expect(await state(b)).toEqual(empty)
    await put(b, [house(DAY), house(NIGHT), json('OtherKeep_UVTT_Lvl1.dd2vtt', other)])
    const walls = Object.fromEntries((b.map.scenes as Row[]).map((s) => [s.name, s.walls.length]))
    expect(walls['OtherKeep_UVTT_Lvl1']).toBe(other.line_of_sight[0].length - 1)
    expect(walls['HouseOfRest_UVTT']).toBeGreaterThan(walls['OtherKeep_UVTT_Lvl1']!)
  }, 60_000)
})

describe.skipIf(!existsSync(HOUSE))('重复导入：真原件', () => {
  it('HouseOfRest：再导认得出；覆盖后编号不变、撤掉的墙回来；另存多一张、原图不动', async () => {
    const b = await bench({})
    await put(b, [house(DAY)])
    const ids = (): string[] => b.raw().scenes.map((s: Row) => s._id), first = ids(), walls = b.raw().scenes[0].walls.length
    expect(walls).toBeGreaterThan(0)
    b.touch((m) => { m.scenes[0].walls = [] })
    const { a, plan } = await planOf(b, [house(DAY)])
    expect(b.map.againOf(a, plan).hits.map((h) => h.target)).toEqual(first)
    await b.map.discardAnalysis(a)
    await put(b, [house(DAY)], 'overwrite')
    expect([ids(), b.raw().scenes[0].walls.length]).toEqual([first, walls])
    const kept = JSON.stringify(b.raw().scenes[0])
    await put(b, [house(DAY)], 'copy')
    expect([ids().length, JSON.stringify(b.raw().scenes[0])]).toEqual([2, kept])
  }, 60_000)
})

describe.skipIf(!existsSync(HOUSE))('A4 版本与带走', () => {
  const lamps = (s: Row): unknown[] => s.lights.map((l: Row) => [l.x, l.y, l.flags?.[F]?.versions ?? null])
  const list = (s: Row): unknown[] => versionsOf(s.levels[0]).map((v) => [v.id, v.name, v.environment])
  it('删首版：后一版升首版、编号和明暗不变；删到一版再加，原版编号还在；撤销逐字段复原', async () => {
    const b = await bench({})
    await put(b, [house(DAY), house(NIGHT)])
    const s = (): Row => b.map.scenes[0] as Row, level = (): string => s().levels[0]._id
    const [day, night] = versionsOf(s().levels[0])
    const was = b.raw()
    await b.map.removeLevelVersion(s()._id, level(), day!.id)
    expect(list(s())).toEqual([[night!.id, 'Night', night!.environment]])
    expect(s().levels[0].background.src).toBe(night!.src)
    expect(s().lights.every((l: Row) => !l.flags?.[F]?.versions || l.flags[F].versions.join() === night!.id)).toBe(true)
    await (b.toast.toasts.at(-1) as any).undo()
    expect(b.raw()).toEqual(was)
    await b.map.removeLevelVersion(s()._id, level(), night!.id)
    await b.map.addLevelVersion(s()._id, level(), { src: night!.src!, name: 'again.png' }, '夜')
    expect(versionsOf(s().levels[0]).map((v) => v.name)).toEqual(['Day', '夜'])
    expect(versionsOf(s().levels[0])[0]).toMatchObject({ id: day!.id, environment: day!.environment })
  }, 60_000)

  it('导出再导进空库：版本、明暗、归属、墙灯一样', async () => {
    const a = await bench({})
    await put(a, [house(DAY), house(NIGHT)])
    const src = a.map.scenes[0] as Row
    const bytes = await a.map.exportCampaign([{ id: src._id, base: true, notes: true, state: false }])
    const b = await bench({}), pkg = await b.map.readMapPackage(new File([bytes], 'x.trpgsave'))
    await b.map.placeMapPackage(pkg!, [src._id])
    const got = b.map.scenes[0] as Row
    expect([list(got), lamps(got), got.walls.map((w: Row) => w.c)]).toEqual([list(src), lamps(src), src.walls.map((w: Row) => w.c)])
  }, 60_000)

  it('拆层：拆出去的那层带着自己的版本和明暗', async () => {
    const b = await bench({})
    const two = JSON.parse(readFileSync(`${HOUSE}/${DAY}`, 'utf8'))
    await put(b, [house(DAY), house(NIGHT), json(DAY.replace('Lvl1', 'Lvl2'), two)])
    const s = b.map.scenes[0] as Row
    expect(s.levels.map((l: Row) => versionsOf(l as never).map((v) => v.name))).toEqual([["Day", "Night"], ["Day"]])
    const first = list(s)
    const out = await b.map.splitLevel(s._id, s.levels[0]._id, { name: '拆出来的' })
    expect(list((b.map.scenes as Row[]).find((x) => x._id === out.id)!)).toEqual(first)
  }, 60_000)
})

describe('A5 资源与失败', () => {
  const OGG = new Uint8Array([0x4f, 0x67, 0x67, 0x53, 0, 2, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8])
  const hall = scene('sceneHall0000001', '大厅', { sounds: [{ _id: 'soundAAAAAAAAAA1', x: 1, y: 2, radius: 10, path: 'modules/m/audio/rain.ogg' }] })
  it('声音文件字节一致；缺件先留原引用，带上文件覆盖后补上', async () => {
    const b = await bench({})
    await put(b, [json('hall.json', hall)])
    expect((b.map.scenes[0] as Row).sounds[0].path).toBe('modules/m/audio/rain.ogg')
    await put(b, [json('hall.json', hall), raw('rain.ogg', OGG)], 'overwrite')
    const path = (b.map.scenes[0] as Row).sounds[0].path as string
    expect(path).toMatch(/^trpg-asset\/[0-9a-f]{64}\.ogg$/)
    const stored = await b.db.blobs.get(path.slice('trpg-asset/'.length, -'.ogg'.length))
    expect(new Uint8Array(stored!.bytes!)).toEqual(OGG)
  })
  const two = (): In[] => [1, 2].flatMap((n) => [json(`s${n}.json`, scene(`scene0000000000${n}`, `图${n}`, { levels: [{ _id: 'level00000000001', name: '一层', background: { src: `maps/s${n}.png` } }] })), raw(`s${n}.png`, png(n))])
  it('批次里第二张失败：地图整段退回；原件留着好重导，取消时清干净', async () => {
    const b = await bench({})
    const empty = await state(b)
    const { a, plan } = await planOf(b, two())
    // 建第二张场景时失败（底图直接用已存文件，不再另走存图那一步）
    const { useAppStore } = await import('../../src/stores/app'), { session } = await (useAppStore().svc() as any).backend.kernel.session(), real = session.call
    let n = 0
    const spy = vi.spyOn(session, 'call').mockImplementation(async (...args: any[]) => { if (args[0] === 'mapScene' && ++n === 2) throw new Error('第二张写不下'); return real(...args) })
    await expect(b.map.placePlan(a, plan, { open: false })).rejects.toThrow('第二张写不下')
    spy.mockRestore()
    expect(b.raw()).toEqual(empty[0])
    await b.map.discardAnalysis(a)
    expect(await state(b)).toEqual(empty)
  })
  it('只读：一个字不写', async () => {
    const b = await bench({})
    const { a, plan } = await planOf(b, two())
    const was = b.raw()
    ;(b.campaign as any).readOnly = true
    await expect(b.map.placePlan(a, plan, { open: false })).rejects.toThrow()
    expect(b.raw()).toEqual(was)
  })
  it('地图写好以后清理原件失败：图在，结果里写明，不抛错', async () => {
    const b = await bench({})
    const fail = vi.spyOn(b.db.blobs, 'bulkDelete').mockRejectedValue(new Error('清不掉'))
    const out = await put(b, [...two(), raw('readme.txt', 'x')])
    expect([out.cleanup, (b.map.scenes as Row[]).map((s) => s.name).sort()]).toEqual(['failed', ['图1', '图2']])
    expect(out.problems.join()).toContain('不要重新导入')
    fail.mockRestore()
  })
  it('导完又改过：整体撤销不动手', async () => {
    const b = await bench({})
    const done = b.map.beforeImport()
    await put(b, two())
    done('已导入')
    await b.map.rename((b.map.scenes[0] as Row)._id, '改过了')
    const now = b.raw()
    await (b.toast.toasts.find((t: Row) => t.message === '已导入') as any).undo()
    expect(b.raw()).toEqual(now)
    expect(b.toast.toasts.at(-1)!.message).toContain('不能整个撤销')
  })
})

describe('A6 限知不留痕', () => {
  const secret = { flags: { [F]: { secret: true } } }
  const s = { width: 1000, height: 800, padding: 0, grid: { size: 100 }, levels: [{ _id: 'a' }], walls: [{ _id: 'hidden', door: 2, c: [0, 0, 100, 0] }], lights: [{ _id: 'lamp', x: 1, y: 1, config: {}, ...secret }], tokens: [{ _id: 'spy', name: '密探', x: 0, y: 0, width: 1, height: 1, ...secret }] }
  it('秘密灯、秘密棋子哪里都没有；挂笔记的暗门只当一段墙', () => {
    const held = new Set(['walls:hidden', 'lights:lamp', 'tokens:spy'])
    const full = sceneView(s, { level: 'a', limited: false, marks: new Set(), held }), limited = sceneView(s, { level: 'a', limited: true, marks: new Set(), held })
    expect(full.narrative.map((i) => i.key).sort()).toEqual(['lights:lamp', 'tokens:spy', 'walls:hidden'])
    expect([limited.items, limited.paint, limited.narrative].map((l) => l.map((i) => [i.key, i.category, i.name]))).toEqual([[['walls:hidden', 'wall', '普通墙 1']], [], [['walls:hidden', 'wall', '普通墙 1']]])
  })
})
