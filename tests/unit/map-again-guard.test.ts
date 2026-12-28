/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 指令《重复导入重做》：问话页写的新地图集名 = 落地后真有的名字；点下导入以后改了要覆盖的那张，停下整批退回。走真 store、真资产库。
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { bench, type Shelf } from '../helpers/map-bench'
import { folder, SAMPLES } from '../helpers/foundry-fixtures'
import type { ImportInput } from '../../src/core/map/content/import'
import { againView } from '../../src/core/map/content/again'
import { docsOfMap } from '../../src/core/map/library/docs'
import { packMaps } from '../../src/core/map/library/transfer'
import { useMapLibraryStore } from '../../src/stores/map-library'

vi.mock('../../src/core/map/sources/foundry-db/client', async (real) => {
  const orig = await real() as Record<string, any>
  return { ...orig, levelReader: (url: URL, make?: unknown) => (make ? orig.levelReader(url, make) : async function* (...a: unknown[]) { const { levelWorker } = await import('../helpers/foundry-fixtures'); yield* (await levelWorker()).read(...(a as [never])) }) }
})
vi.stubGlobal('Image', class { onload = (): void => {}; naturalWidth = 100; naturalHeight = 100; set src(_v: string) { queueMicrotask(() => this.onload()) } decode() { return Promise.resolve() } })
vi.stubGlobal('createImageBitmap', async () => ({ width: 100, height: 100, close() {} }))

type Row = Record<string, any>
type B = Awaited<ReturnType<typeof bench>>
const img = (id: string): Row => ({ type: 'image', imageType: 'map', id, title: `图${id}`, href: { type: 'internal', path: `adventure/X/${id}.webp` }, width: 800, height: 600 })
const shelf = (): Shelf => ({ 'cn-official|adventure|X': { head: { id: 'X', name: '小书', source: 'X', contents: [{ name: '第一章' }] }, data: [{ type: 'section', id: '000', name: '第一章', entries: [img('甲'), img('乙')] }] } })
const BOOK = { set: 'cn-official', prop: 'adventure' as const, corpus: 'X' }
const m = (b: B): Row => b.raw() as Row
const map = (b: B, name: string): Row => m(b).scenes.find((s: Row) => s.name === name)
/** 最外层的地图集文件夹（名字）。 */
const atlases = (b: B): Row[] => m(b).folders.filter((f: Row) => f.type === 'Scene' && !f.folder)
/** 做完以后多出来的地图集名。 */
async function born(b: B, run: () => Promise<unknown>): Promise<string[]> {
  const had = new Set(atlases(b).map((f) => f._id))
  await run()
  return atlases(b).filter((f) => !had.has(f._id)).map((f) => f.name).sort()
}
const unfile = (b: B): void => b.load({ ...m(b), scenes: m(b).scenes.map((s: Row) => ({ ...s, folder: null })), folders: m(b).folders.filter((f: Row) => f.type !== 'Scene') })
/** 两张手建的图，分在 sets 个地图集里。 */
async function source(sets: 1 | 2): Promise<{ b: B; block: Row; ids: string[] }> {
  const b = await bench(shelf()), one = await b.map.createAtlas('甲集'), two = sets === 2 ? await b.map.createAtlas('乙集') : one
  await b.map.create({ name: '东', atlas: one, parent: null }); await b.map.create({ name: '西', atlas: two, parent: null })
  const block = structuredClone(m(b))
  return { b, block, ids: ['东', '西'].map((n) => map(b, n)._id) }
}
const packageOf = async (b: B, block: Row, to: B) => (await to.map.readMapPackage(new File([await packMaps(b.db, structuredClone(block) as never, { bases: [], versions: [], objects: [] }, 'test')], 'x.trpgsave')))!
const itemsOf = (block: Row): any[] => block.scenes.map((s: Row) => ({ id: s._id, docs: docsOfMap(block, s._id)! }))
const campaign = (block: Row): any => ({ saveId: 'x', saveName: 'x', campaignName: '别的战役', ruleId: 'dnd5e2014', at: 0, block, items: itemsOf(block) })
/** 地图库：书架的读取换成这份地图块；then = 读书架的那一刻在别处做的事。 */
function onShelf(block: Row, then: () => void = () => undefined): Array<{ map: string; version: string }> {
  const lib = useMapLibraryStore(), docs = new Map(itemsOf(block).map((i) => [i.id as string, i.docs]))
  lib.work = { map: block } as never
  vi.spyOn(lib, 'ensure').mockImplementation(async () => { then() })
  vi.spyOn(lib, 'loadWork').mockResolvedValue(undefined as never)
  vi.spyOn(lib, 'lookup').mockImplementation((v: string) => docs.get(v) as never)
  return [...docs.keys()].map((id) => ({ map: id, version: id }))
}
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
const image = (name: string): ImportInput => ({ path: `${name}.png`, file: new File([PNG, name], `${name}.png`, { type: 'image/png' }) })
const planOf = async (b: B, inputs: ImportInput[], atlas = '') => { const a = (await b.map.analyzeBatch(inputs)).analysis!; return { a, plan: b.map.buildPlan(a, { mode: 'new', atlas: { name: atlas }, parent: null, name: '' } as never) } }

describe('窗口上写的名字 = 落地后真有的地图集', () => {
  for (const sets of [1, 2] as const) it(`地图包（${sets} 个原集）：另存写全部新名字`, async () => {
    const { b, block, ids } = await source(sets), to = await bench(shelf()), pkg = await packageOf(b, block, to)
    await to.map.placeAll({ packages: [{ pkg, ids }] })
    const said = [...to.map.packageAgain(pkg, ids, {}).made.copy].sort()
    expect(said).toEqual(sets === 1 ? ['甲集（2）'] : ['甲集（2）', '乙集（2）'].sort())
    expect(await born(to, () => to.map.placeAll({ packages: [{ pkg, ids }] }))).toEqual(said)
  }, 60_000)
  it('地图包：旧图全在未归类、有缺的，覆盖时写的新地图集名', async () => {
    const { b, block, ids } = await source(2), to = await bench(shelf())
    // 手建的图离了原集认不出是同一张：给它们资料库记号
    block.scenes.forEach((x: Row, i: number) => { x.flags = { 'trpg-assistant': { ...x.flags?.['trpg-assistant'], libraryMap: { set: 's', prop: 'adventure', corpus: 'c', map: `m${i}` } } } })
    const pkg = await packageOf(b, block, to)
    await to.map.placeAll({ packages: [{ pkg, ids: [ids[0]!] }] }); unfile(to)
    const said = to.map.packageAgain(pkg, ids, {}).made.overwrite
    expect(await born(to, () => to.map.placeAll({ packages: [{ pkg, ids, target: { again: 'overwrite' } }] }))).toEqual(said)
    expect(said).toHaveLength(1)
  }, 60_000)
  it('别的战役', async () => {
    const { block, ids } = await source(1), to = await bench(shelf()), target = { atlas: 'new', newName: '我的集', parent: null }
    await to.map.crossCopy(campaign(block), ids, target)
    const said = to.map.crossAgain(campaign(block), ids, target).made.copy
    expect(said).toEqual(['我的集（2）'])
    expect(await born(to, () => to.map.crossCopy(campaign(block), ids, target))).toEqual(said)
  }, 60_000)
  it('地图库', async () => {
    const { block } = await source(1), to = await bench(shelf()), items = onShelf(block), into = { newAtlas: '甲集', parent: null }
    await to.map.addFromLibrary(items, into)
    const { picked, from } = await to.map.shelfItems(items), said = to.map.copiesAgain(picked, into, from).made.copy
    expect(said).toEqual(['甲集（2）'])
    expect(await born(to, () => to.map.addFromLibrary(items, into))).toEqual(said)
  }, 60_000)
  it('散文件：另存，以及旧图全在未归类、有缺的覆盖', async () => {
    const b = await bench({})
    const put = async (inputs: ImportInput[], again?: 'copy' | 'overwrite') => { const { a, plan } = await planOf(b, inputs, '洞穴集'); await b.map.placePlan(a, { ...plan, ...(again ? { again } : {}) }, { open: false }) }
    await put([image('甲'), image('乙')])
    for (const [again, inputs, prepare] of [['copy', [image('甲'), image('乙')], () => undefined], ['overwrite', [image('甲'), image('丙')], () => unfile(b)]] as const) {
      prepare()
      const { a, plan } = await planOf(b, [...inputs], '洞穴集'), said = b.map.againMade(plan, b.map.againOf(a, plan).hits)[again]
      await b.map.discardAnalysis(a)
      expect(await born(b, () => put([...inputs], again))).toEqual(said)
      expect(said).toHaveLength(1)
    }
  }, 60_000)
  it('资料库：另存，以及旧图全在未归类、有缺的覆盖', async () => {
    const b = await bench(shelf()), names = new Map([['甲', '图甲'], ['乙', '图乙']]), atlas = { name: '小书' }
    const ask = () => b.map.bookAgain({ ...BOOK, maps: [], whole: true }, names, atlas)
    const view = async () => { const got = await ask(); return againView(b.map.wholeMap, got.hits, got.total, { ...atlas, missing: got.missing }) }
    const put = (maps: string[], again?: 'copy' | 'overwrite') => b.map.placeBook({ ...BOOK, maps, ...(maps.length ? {} : { whole: true }), ...(again ? { again } : {}) }, { atlas, parent: null })
    await put([])
    const copy = (await view()).copy as { fresh: string }
    expect(await born(b, () => put([], 'copy'))).toEqual([copy.fresh])
    for (const s of [...m(b).scenes]) await b.map.remove(s._id)
    await put(['甲']); unfile(b)
    const over = (await view()).fresh
    expect(await born(b, () => put([], 'overwrite'))).toEqual([over])
  }, 60_000)
})

/** 点下导入以后（准备还没做完）在别处做一件事。交回失败原因（成了 = null）。 */
async function meanwhile(run: () => Promise<unknown>, act: () => void): Promise<string | null> {
  const going = run(); act()
  return going.then(() => null, (e: Error) => e.message)
}
const rename = (b: B, id: string, name: string) => (): void => b.touch((x) => { x.scenes.find((s: Row) => s._id === id).name = name })

describe('点下导入以后改了要覆盖的那张：停下；改别的图：照常', () => {
  it('冒险书', async () => {
    const b = await bench(shelf())
    await b.map.placeBook({ ...BOOK, maps: [], whole: true }, { atlas: { name: '小书' }, parent: null })
    await b.map.create({ name: '别的图', parent: null })
    const put = () => b.map.placeBook({ ...BOOK, maps: [], whole: true, again: 'overwrite' }, { atlas: { name: '小书' }, parent: null })
    const mine = map(b, '图甲')._id, other = map(b, '别的图')._id, count = m(b).scenes.length, blobs = await b.db.blobs.count()
    b.outside.onScenes = () => { b.outside.onScenes = undefined; rename(b, mine, '后改的')() }
    await expect(put()).rejects.toThrow('又变了')
    expect([map(b, '后改的')?._id, m(b).scenes.length, await b.db.blobs.count()]).toEqual([mine, count, blobs])
    b.outside.onScenes = () => { b.outside.onScenes = undefined; rename(b, other, '别处改的')() }
    await put()
    expect([map(b, '别处改的')?._id, map(b, '后改的')?._id, m(b).scenes.length]).toEqual([other, mine, count]) // 覆盖保留现在的名字
  }, 60_000)
  it('地图包；准备期间把要覆盖的图删了也一样停下', async () => {
    const { b, block, ids } = await source(1), to = await bench(shelf()), pkg = await packageOf(b, block, to)
    await to.map.placeAll({ packages: [{ pkg, ids }] })
    await to.map.create({ name: '别的图', parent: null })
    const put = () => to.map.placeAll({ packages: [{ pkg, ids, target: { again: 'overwrite' } }] })
    const mine = map(to, '东')._id, other = map(to, '别的图')._id, blobs = await to.db.blobs.count()
    expect(await meanwhile(put, rename(to, mine, '后改的'))).toContain('又变了')
    expect([map(to, '后改的')?._id, m(to).scenes.length, await to.db.blobs.count()]).toEqual([mine, 3, blobs])
    rename(to, mine, '东')()
    expect(await meanwhile(put, () => to.touch((x) => { x.scenes = x.scenes.filter((s: Row) => s._id !== mine) }))).toContain('又变了')
    expect(m(to).scenes.map((s: Row) => s.name).sort()).toEqual(['别的图', '西'])
    expect(await meanwhile(put, rename(to, other, '别处改的'))).toBeNull()
    expect(m(to).scenes.map((s: Row) => s.name).sort()).toEqual(['东', '别处改的', '西'])
  }, 60_000)
  it('地图库', async () => {
    const { block } = await source(1), to = await bench(shelf())
    let act = (): void => undefined
    const items = onShelf(block, () => { act(); act = () => undefined })
    await to.map.addFromLibrary(items, { newAtlas: '甲集' })
    await to.map.create({ name: '别的图', parent: null })
    const put = () => to.map.addFromLibrary(items, { newAtlas: '甲集', again: 'overwrite' })
    const mine = map(to, '东')._id, other = map(to, '别的图')._id
    act = rename(to, mine, '后改的')
    await expect(put()).rejects.toThrow('又变了')
    expect([map(to, '后改的')?._id, m(to).scenes.length]).toEqual([mine, 3])
    rename(to, mine, '东')()
    act = rename(to, other, '别处改的')
    await put()
    expect(m(to).scenes.map((s: Row) => s.name).sort()).toEqual(['东', '别处改的', '西'])
  }, 60_000)
  const SABLE = join(SAMPLES, 'v14-Sablewood整本冒险带棋子')
  it.skipIf(!existsSync(SABLE))('Foundry 包', async () => {
    const b = await bench({})
    const inputs = async (): Promise<ImportInput[]> => Promise.all((await folder(SABLE)).map(async (x) => ({ path: x.path, file: new Blob([await (x.file as Blob).arrayBuffer()]) })))
    const load = async () => planOf(b, await inputs())
    const first = await load(); await b.map.placeAll({ packages: [], files: { analysis: first.a, plan: first.plan } })
    await b.map.create({ name: '别的图', parent: null })
    const mine = m(b).scenes.find((s: Row) => s.notes?.length)._id, other = map(b, '别的图')._id
    const blobs = await b.db.blobs.count(), names = (): string[] => m(b).scenes.map((s: Row) => s.name).sort()
    let next = await load()
    const put = () => b.map.placeAll({ packages: [], files: { analysis: next.a, plan: { ...next.plan, again: 'overwrite' as const } } })
    const was = m(b).scenes.find((s: Row) => s._id === mine).name
    expect(await meanwhile(put, rename(b, mine, '后改的'))).toContain('又变了')
    await b.map.discardAnalysis(next.a)
    expect([m(b).scenes.length, map(b, '后改的')?._id, await b.db.blobs.count()]).toEqual([10, mine, blobs])
    rename(b, mine, was)()
    next = await load()
    expect(await meanwhile(put, rename(b, other, '别处改的'))).toBeNull()
    expect([m(b).scenes.length, names().includes('别处改的')]).toEqual([10, true])
  }, 120_000)
})
