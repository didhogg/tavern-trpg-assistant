/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 重复导入（指令《重复导入重做》§5）：整条走真 store、真资产库、真读取线程。
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { bench, type Shelf } from '../helpers/map-bench'
import { folder, SAMPLES } from '../helpers/foundry-fixtures'
import type { ImportInput } from '../../src/core/map/content/import'
import { docsOfMap } from '../../src/core/map/library/docs'
import { packMaps } from '../../src/core/map/library/transfer'

type Row = Record<string, any>
type B = Awaited<ReturnType<typeof bench>>
const img = (id: string, areas: string[] = []): Row => ({ type: 'image', imageType: 'map', id, title: `图${id}`, href: { type: 'internal', path: `adventure/X/${id}.webp` }, width: 800, height: 600, mapRegions: areas.map((area) => ({ area, points: [[1, 2]] })) })
const sec = (id: string, name: string, ...entries: unknown[]): Row => ({ type: 'entries', id, name, entries })
const data = [{ type: 'section', id: '000', name: '第一章', entries: ['开头', img('甲', ['s1', 's2']), img('乙', ['s1']), sec('s1', '陷阱', '正文一'), sec('s2', '丙屋', '正文二', img('丙', ['s3']), sec('s3', '丁角', '正文三', img('丁')))] }]
const shelf = (): Shelf => ({ 'cn-official|adventure|X': { head: { id: 'X', name: '小书', source: 'X', contents: [{ name: '第一章' }] }, data } })
const ALL = ['甲', '乙', '丙', '丁']
const place = (b: B, maps: string[] | null, again?: 'copy' | 'overwrite'): Promise<unknown> => b.map.placeBook({ set: 'cn-official', prop: 'adventure', corpus: 'X', maps: maps ?? [], ...(maps ? {} : { whole: true }), ...(again ? { again } : {}) }, { atlas: { name: '小书' }, parent: null })
const ask = (b: B, maps: string[] | null) => b.map.bookAgain({ set: 'cn-official', prop: 'adventure', corpus: 'X', maps: maps ?? [], ...(maps ? {} : { whole: true }) }, new Map(ALL.map((k) => [k, `图${k}`])), { name: '小书' })
const m = (b: B): Row => b.raw() as Row
const names = (b: B): string[] => m(b).scenes.map((s: Row) => s.name).sort()
const atlas = (b: B, s: Row): string => { let f = m(b).folders.find((x: Row) => x._id === s.folder); while (f?.folder) f = m(b).folders.find((x: Row) => x._id === f.folder); return f?.name ?? '' }
const map = (b: B, name: string): Row => m(b).scenes.find((s: Row) => s.name === name)
const parentName = (b: B, s: Row): string | null => { const p = s.flags['trpg-assistant'].parent; return p ? m(b).scenes.find((x: Row) => x._id === p)?.name ?? '缺' : null }
/** 每个图钉挂着的笔记都在笔记库里。 */
async function pins(b: B): Promise<{ all: number; held: number }> {
  for (const s of m(b).scenes) await b.map.ensureSources(s._id)
  const all = b.map.allLayers.filter((l: any) => l.meta?.pinOrder).flatMap((l: any) => l.features), have = new Set(m(b).journal.map((n: Row) => n._id))
  return { all: all.length, held: all.filter((f: any) => (f.properties.note ?? []).some((x: string) => have.has(x))).length }
}
const wipe = async (b: B, notes: boolean): Promise<void> => {
  for (const id of m(b).scenes.map((s: Row) => s._id)) await b.map.remove(id)
  if (notes) for (const id of m(b).journal.map((n: Row) => n._id)) b.map.deleteNote(id)
}

describe('删了能再导', () => {
  it('整本导、图和笔记全删、整本再导：不问，图和笔记全回来，图钉都挂着', async () => {
    const b = await bench(shelf()); await place(b, null)
    const notes = m(b).journal.length
    await wipe(b, true)
    expect((await ask(b, null)).hits).toEqual([])
    await place(b, null)
    expect([names(b), m(b).journal.length]).toEqual([ALL.map((k) => `图${k}`).sort(), notes])
    expect(await pins(b)).toEqual({ all: 4, held: 4 })
  }, 60_000)
  it('删光后只导一张：带着它图钉的笔记', async () => {
    const b = await bench(shelf()); await place(b, null); await wipe(b, true)
    await place(b, ['丙'])
    expect(names(b)).toEqual(['图丙'])
    const p = await pins(b); expect([p.all, p.held]).toEqual([1, 1])
  }, 60_000)
  it('只删了图、笔记还在：图钉接上原来那篇，不多出第二篇', async () => {
    const b = await bench(shelf()); await place(b, null)
    const before = m(b).journal.map((n: Row) => n._id).sort()
    await wipe(b, false); await place(b, null)
    expect(m(b).journal.map((n: Row) => n._id).sort()).toEqual(before)
    expect(await pins(b)).toEqual({ all: 4, held: 4 })
  }, 60_000)
})

describe('覆盖中途停下', () => {
  it('换号以后写笔记时停：整个地图块和开始前一样，没有多出的原件', async () => {
    const b = await bench(shelf()); await place(b, ['甲', '丙'])
    const before = JSON.stringify(m(b)), blobs = await b.db.blobs.count()
    const signal = { aborted: false, addEventListener() {}, removeEventListener() {}, throwIfAborted() { if (new Error().stack!.includes('map-notes')) throw new Error('停下') } } as unknown as AbortSignal
    await expect(b.map.placeBook({ set: 'cn-official', prop: 'adventure', corpus: 'X', maps: [], whole: true, again: 'overwrite' }, { atlas: { name: '小书' }, parent: null }, signal)).rejects.toThrow('停下')
    expect([JSON.stringify(m(b)), await b.db.blobs.count()]).toEqual([before, blobs])
  }, 60_000)
})

describe('先导两张再导整本', () => {
  const two = async (): Promise<{ b: B; old: Row[]; journal: Row[] }> => {
    const b = await bench(shelf()); await place(b, ['甲', '丙'])
    const note = m(b).journal[0]
    b.load({ ...m(b), journal: m(b).journal.map((n: Row) => (n._id === note._id ? { ...n, pages: n.pages.map((p: Row, i: number) => (i ? p : { ...p, flags: { 'trpg-assistant': { entries: ['用户改过'] } } })) } : n)) })
    return { b, old: structuredClone(m(b).scenes), journal: structuredClone(m(b).journal) }
  }
  it('问得出来；另存：原来两张一字不变，另有完整一套在新地图集，笔记不多第二篇、正文不变', async () => {
    const { b, old, journal } = await two()
    const got = await ask(b, null)
    expect([got.total, got.hits.map((h) => [h.name, h.how])]).toEqual([4, [['图甲', 'same'], ['图丙', 'same']]])
    await place(b, null, 'copy')
    expect(m(b).scenes.filter((s: Row) => old.some((o) => o._id === s._id))).toEqual(old)
    expect(m(b).scenes.filter((s: Row) => atlas(b, s) === '小书（2）').map((s: Row) => s.name).sort()).toEqual(ALL.map((k) => `图${k}`).sort())
    for (const n of journal) expect(m(b).journal.find((x: Row) => x._id === n._id)?.pages).toEqual(n.pages)
    expect(m(b).journal.map((n: Row) => n.name).length).toBe(new Set(m(b).journal.map((n: Row) => n.name)).size)
  }, 60_000)
  it('覆盖：总数等于整本，两张编号不变、没有新地图集、下级接对上级、正文不变', async () => {
    const { b, old, journal } = await two()
    await place(b, null, 'overwrite')
    expect(names(b)).toEqual(ALL.map((k) => `图${k}`).sort())
    for (const o of old) expect(map(b, o.name)._id).toBe(o._id)
    expect(new Set(m(b).scenes.map((s: Row) => atlas(b, s)))).toEqual(new Set(['小书']))
    expect([parentName(b, map(b, '图丙')), parentName(b, map(b, '图丁'))]).toEqual(['图甲', '图丙'])
    for (const n of journal) expect(m(b).journal.find((x: Row) => x._id === n._id)?.pages).toEqual(n.pages)
    expect(await pins(b)).toEqual({ all: 4, held: 4 })
    // 图钉所在图层挂在留下的编号上
    const ids = new Set(m(b).scenes.map((s: Row) => s._id))
    expect(b.map.allLayers.filter((l: any) => l.scene && !ids.has(l.scene))).toEqual([])
  }, 60_000)
  it('改过名、挪过地图集的图覆盖后还在原处叫原名；用户自己的图不动', async () => {
    const b = await bench(shelf()); await place(b, ['甲'])
    const other = await b.map.createAtlas('别处'), a = map(b, '图甲')
    await b.map.create({ name: '我的图', parent: null })
    const mine = structuredClone(map(b, '我的图'))
    b.load({ ...m(b), scenes: m(b).scenes.map((s: Row) => (s._id === a._id ? { ...s, name: '改过的名', folder: other } : s)) })
    await place(b, null, 'overwrite')
    const now = m(b).scenes.find((s: Row) => s._id === a._id)
    expect([now.name, atlas(b, now)]).toEqual(['改过的名', '别处'])
    expect(map(b, '我的图')).toEqual(mine)
    expect(m(b).scenes).toHaveLength(5)
  }, 60_000)
  it('另存过两次再覆盖：只换最后那份', async () => {
    const b = await bench(shelf()); await place(b, ['甲']); await place(b, ['甲'], 'copy'); await place(b, ['甲'], 'copy')
    expect(names(b)).toEqual(['图甲', '图甲（2）', '图甲（3）'])
    const before = structuredClone(m(b).scenes)
    await place(b, ['甲'], 'overwrite')
    const changed = m(b).scenes.filter((s: Row) => JSON.stringify(s) !== JSON.stringify(before.find((x: Row) => x._id === s._id))).map((s: Row) => s.name)
    expect(changed).toEqual(['图甲（3）'])
    expect(m(b).scenes).toHaveLength(3)
  }, 60_000)
  it('旧图在未归类、整本覆盖：旧图还在未归类，缺的进一个新地图集', async () => {
    const b = await bench(shelf()); await place(b, ['甲'])
    b.load({ ...m(b), scenes: m(b).scenes.map((s: Row) => ({ ...s, folder: null })), folders: m(b).folders.filter((f: Row) => f.type !== 'Scene') })
    const id = map(b, '图甲')._id
    await place(b, null, 'overwrite')
    expect([atlas(b, map(b, '图甲')), map(b, '图甲')._id]).toEqual(['', id])
    expect(new Set(['图乙', '图丙', '图丁'].map((n) => atlas(b, map(b, n))))).toEqual(new Set(['小书']))
  }, 60_000)
})

describe('默认地图集和未归类是两回事', () => {
  it('旧图在默认地图集：覆盖时缺的补进它，不另建', async () => {
    const b = await bench(shelf())
    await b.map.placeBook({ set: 'cn-official', prop: 'adventure', corpus: 'X', maps: ['甲'] }, { atlas: { name: '默认地图集' }, parent: null })
    const only = { ...m(b).folders.find((f: Row) => f.type === 'Scene' && !f.folder), _id: 'trpgDefaultAtlas', name: '默认地图集' }
    b.load({ ...m(b), folders: [...m(b).folders.filter((f: Row) => f.type !== 'Scene'), only], scenes: m(b).scenes.map((s: Row) => ({ ...s, folder: 'trpgDefaultAtlas' })) })
    await b.map.placeBook({ set: 'cn-official', prop: 'adventure', corpus: 'X', maps: [], whole: true, again: 'overwrite' }, { atlas: { name: '小书' }, parent: null })
    expect(new Set(m(b).scenes.map((s: Row) => atlas(b, s)))).toEqual(new Set(['默认地图集']))
  }, 60_000)
  it('旧图在未归类、只另存这一张：新图也在未归类，不多出空地图集', async () => {
    const b = await bench(shelf()); await place(b, ['甲'])
    b.load({ ...m(b), scenes: m(b).scenes.map((s: Row) => ({ ...s, folder: null })), folders: m(b).folders.filter((f: Row) => f.type !== 'Scene') })
    await place(b, ['甲'], 'copy')
    expect(m(b).scenes.map((s: Row) => [s.name, s.folder])).toEqual([['图甲', null], ['图甲（2）', null]])
    expect(m(b).folders.filter((f: Row) => f.type === 'Scene')).toEqual([])
  }, 60_000)
})

describe('别的战役、地图包：同一套判断', () => {
  /** 两张手建的图互相指着：一篇手写笔记（正文链到另一张图）挂在图上。 */
  async function mine(): Promise<{ b: B; src: Row; ids: string[] }> {
    const b = await bench(shelf()), atlasId = await b.map.createAtlas('我的集')
    for (const name of ['东', '西']) await b.map.create({ name, atlas: atlasId, parent: null })
    const [east, west] = [map(b, '东')._id, map(b, '西')._id]
    const note = { _id: 'noteHand00000001', name: '手写', folder: null, pages: [{ _id: 'pageHand00000001', name: '手写', type: 'text', sort: 0, flags: { 'trpg-assistant': { entries: [`去 @UUID[Scene.${west}]{西}`] } } }] }
    b.load({ ...m(b), journal: [note], scenes: m(b).scenes.map((s: Row) => ({ ...s, flags: { 'trpg-assistant': { ...s.flags?.['trpg-assistant'], journalNote: undefined, ...(s._id === west ? { parent: east } : {}) } }, ...(s._id === east ? { journal: note._id } : {}) })) })
    const block = structuredClone(m(b))
    const items = block.scenes.map((s: Row) => ({ id: s._id, docs: docsOfMap(block, s._id)! }))
    return { b, src: { saveId: 'x', saveName: 'x', campaignName: '别的战役', ruleId: 'dnd5e2014', at: 0, block, items }, ids: [east, west] }
  }
  const copy = (b: B, src: Row, ids: string[], again?: 'copy' | 'overwrite') => b.map.crossCopy(src as never, ids, { atlas: 'new', newName: '我的集', parent: null, ...(again ? { again } : {}) })

  it('有时认得出；覆盖后图数、编号、上下级、链接都不变，整个地图块里没有临时编号', async () => {
    const { b, src, ids } = await mine()
    expect(b.map.crossAgain(src as never, ids, { atlas: 'new', newName: '我的集', parent: null }).hits.map((h) => [h.name, h.how])).toEqual([['东', 'name'], ['西', 'name']])
    const libbed = { ...src, items: src.items.map((i: Row, k: number) => ({ ...i, docs: { ...i.docs, scene: { ...i.docs.scene, flags: { 'trpg-assistant': { ...i.docs.scene.flags['trpg-assistant'], libraryMap: { set: 's', prop: 'adventure', corpus: 'c', map: `m${k}` } } } } } })) }
    b.load({ ...m(b), scenes: m(b).scenes.map((s: Row) => ({ ...s, flags: { 'trpg-assistant': { ...s.flags['trpg-assistant'], libraryMap: { set: 's', prop: 'adventure', corpus: 'c', map: `m${ids.indexOf(s._id)}` } } } })) })
    await copy(b, libbed, ids, 'overwrite')
    expect(m(b).scenes.map((s: Row) => s._id).sort()).toEqual([...ids].sort())
    expect(m(b).journal).toHaveLength(1)
    expect(parentName(b, map(b, '西'))).toBe('东')
    const all = JSON.stringify(m(b))
    expect(all).toContain(`@UUID[Scene.${ids[1]}]`)
    for (const found of all.matchAll(/@UUID\[Scene\.([A-Za-z0-9]+)\]|"scene":"([A-Za-z0-9]+)"/g)) expect(ids).toContain(found[1] ?? found[2])
    expect(m(b).folders.filter((f: Row) => f.type === 'Scene')).toHaveLength(1)
  }, 60_000)
  it('另存：旧图一字不变、进「我的集（2）」；手写笔记内容一样的共用，改过一个字的两篇都在', async () => {
    const { b, src, ids } = await mine()
    const before = structuredClone(m(b).scenes)
    await copy(b, src, ids, 'copy')
    expect(m(b).scenes.filter((s: Row) => ids.includes(s._id))).toEqual(before)
    expect(m(b).scenes.filter((s: Row) => atlas(b, s) === '我的集（2）')).toHaveLength(2)
    expect(m(b).journal).toHaveLength(1)
    b.load({ ...m(b), journal: m(b).journal.map((n: Row) => ({ ...n, name: '手写改' })) })
    await copy(b, src, ids, 'copy')
    expect(m(b).journal.map((n: Row) => n.name).sort()).toEqual(['手写', '手写改'])
  }, 60_000)
  it('地图包：没有时不问；放进去再放一次能认出，覆盖后图数不变、撤销干净', async () => {
    const { b } = await mine()
    const blob = await packMaps(b.db, structuredClone(m(b)) as never, { bases: [], versions: [], objects: [] }, 'test')
    const to = await bench(shelf()), pkg = (await to.map.readMapPackage(new File([blob], 'x.trpgsave')))!, ids = pkg.items.map((i) => i.id)
    expect(to.map.packageAgain(pkg, ids, {}).hits).toEqual([])
    await to.map.placeAll({ packages: [{ pkg, ids }] })
    const first = structuredClone(to.raw()) as Row
    expect(to.map.packageAgain(pkg, ids, {}).hits.map((h) => h.name)).toEqual(['东', '西'])
    await to.map.placeAll({ packages: [{ pkg, ids, target: { again: 'overwrite' } }] })
    expect((to.raw() as Row).scenes.map((s: Row) => s._id)).toEqual(first.scenes.map((s: Row) => s._id))
    expect((to.raw() as Row).journal.map((n: Row) => n._id)).toEqual(first.journal.map((n: Row) => n._id))
    expect((to.raw() as Row).folders.map((f: Row) => f.name)).toEqual(first.folders.map((f: Row) => f.name))
  }, 60_000)
})

vi.mock('../../src/core/map/sources/foundry-db/client', async (real) => {
  const orig = await real() as Record<string, any>
  return { ...orig, levelReader: (url: URL, make?: unknown) => (make ? orig.levelReader(url, make) : async function* (...a: unknown[]) { const { levelWorker } = await import('../helpers/foundry-fixtures'); yield* (await levelWorker()).read(...(a as [never])) }) }
})
vi.stubGlobal('Image', class { onload = (): void => {}; naturalWidth = 100; naturalHeight = 100; set src(_v: string) { queueMicrotask(() => this.onload()) } decode() { return Promise.resolve() } })
vi.stubGlobal('createImageBitmap', async () => ({ width: 100, height: 100, close() {} }))

describe('选文件：同一套判断', () => {
  const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  const image = (name: string, extra = ''): ImportInput[] => [{ path: name, file: new File([PNG, extra], name, { type: 'image/png' }) }]
  const load = async (b: B, inputs: ImportInput[]) => { const a = (await b.map.analyzeBatch(inputs)).analysis!; return { a, plan: b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never) } }
  const add = async (b: B, inputs: ImportInput[], again?: 'copy' | 'overwrite'): Promise<void> => { const { a, plan } = await load(b, inputs); await b.map.placePlan(a, { ...plan, ...(again ? { again } : {}) }, { open: false }) }
  const hits = async (b: B, inputs: ImportInput[]) => { const { a, plan } = await load(b, inputs); const got = b.map.againOf(a, plan); await b.map.discardAnalysis(a); return got.hits.map((h) => [h.name, h.how]) }
  const ids = (b: B): string[] => m(b).scenes.map((s: Row) => s._id)

  it('图片：没有时不问；同一张认得出；覆盖图数不变、编号不变；删了再导不问', async () => {
    const b = await bench({})
    expect(await hits(b, image('洞穴.png'))).toEqual([])
    await add(b, image('洞穴.png'))
    const first = ids(b)
    expect(await hits(b, image('洞穴.png'))).toEqual([['洞穴', 'same']])
    await add(b, image('洞穴.png'), 'overwrite')
    expect(ids(b)).toEqual(first)
    await add(b, image('洞穴.png'), 'copy')
    expect(names(b)).toEqual(['洞穴', '洞穴（2）'])
    await wipe(b, false)
    expect(await hits(b, image('洞穴.png'))).toEqual([])
  }, 60_000)
  it('只是同名、不是同一份：不同地图集不问；同一个地图集要问，写成同名', async () => {
    const b = await bench({})
    await add(b, image('洞穴.png'))
    const where = atlas(b, m(b).scenes[0])
    const { a, plan } = await load(b, image('洞穴.png', '别的内容'))
    expect(b.map.againOf(a, { ...plan, atlases: plan.atlases.map((x) => ({ ...x, name: '别处' })) }).hits).toEqual([])
    expect(b.map.againOf(a, { ...plan, atlases: plan.atlases.map((x) => ({ ...x, name: where })) }).hits.map((h) => h.how)).toEqual(['name'])
    await b.map.discardAnalysis(a)
  }, 60_000)
  it('UVTT 两层：再导认得出；覆盖后编号不变、仍是两层；只给其中一层也认得出', async () => {
    const floor = (n: number): ImportInput => ({ path: `楼_Lvl${n}.dd2vtt`, file: new File([JSON.stringify({ format: 0.3, resolution: { map_origin: { x: 0, y: 0 }, map_size: { x: 4, y: 4 }, pixels_per_grid: 50 }, line_of_sight: [[{ x: n, y: 1 }, { x: n, y: 3 }]], portals: [], lights: [], image: Buffer.concat([PNG, Buffer.from([n])]).toString('base64') })], `楼_Lvl${n}.dd2vtt`) })
    const b = await bench({}), both = [floor(1), floor(2)]
    await add(b, both)
    const first = ids(b)
    expect([first.length, m(b).scenes[0].levels.length]).toEqual([1, 2])
    expect((await hits(b, both)).map((h) => h[1])).toEqual(['same'])
    expect((await hits(b, [floor(2)])).map((h) => h[1])).toEqual(['same'])
    await add(b, both, 'overwrite')
    expect([ids(b), m(b).scenes[0].levels.length, m(b).scenes[0].walls.length]).toEqual([first, 2, 2])
  }, 60_000)
  it('地图集只是页面默认选的：另存两张进新地图集；一张放原图旁，不跟着默认跑到别的集', async () => {
    const b = await bench({}), both = [...image('甲.png', '一'), ...image('乙.png', '二')]
    await add(b, both)
    const here = atlas(b, m(b).scenes[0]), other = await b.map.createAtlas('别处')
    const auto = async (inputs: ImportInput[]): Promise<void> => {
      const a = (await b.map.analyzeBatch(inputs)).analysis!, plan = b.map.buildPlan(a, { mode: 'new', atlas: { id: other }, parent: null, name: '' } as never)
      await b.map.placePlan(a, { ...plan, again: 'copy', atlasAuto: true }, { open: false })
    }
    await auto(image('甲.png', '一'))
    expect(m(b).scenes.map((s: Row) => [s.name, atlas(b, s)]).sort()).toEqual([['甲', here], ['甲（2）', here], ['乙', here]].sort())
    await auto(both)
    expect(new Set(m(b).scenes.slice(3).map((s: Row) => atlas(b, s)))).toEqual(new Set([`${here}（2）`]))
  }, 60_000)
  it('覆盖后撤销：整个地图块和开始前一样', async () => {
    const b = await bench({})
    await add(b, image('洞穴.png'))
    const before = JSON.stringify(m(b))
    const next = await load(b, image('洞穴.png'))
    const back = await b.map.tracked(() => b.map.placePlan(next.a, { ...next.plan, again: 'overwrite' }, { open: false }))
    back!()
    expect(JSON.stringify(m(b))).toBe(before)
  }, 60_000)
})

describe('补验', () => {
  const json = (name: string, data: unknown): ImportInput => ({ path: name, file: new Blob([JSON.stringify(data)]) })
  const put = async (b: B, inputs: ImportInput[], again?: 'copy' | 'overwrite'): Promise<number> => {
    const a = (await b.map.analyzeBatch(inputs)).analysis!, plan = b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never)
    const hits = b.map.againOf(a, plan).hits.length
    await b.map.placePlan(a, { ...plan, ...(again ? { again } : {}) }, { open: false })
    return hits
  }
  it('散装日志（不是模组包）按文件再导：两种选法都不多出第二篇', async () => {
    const page = { _id: 'pageAAAAAAAAAAA1', name: '页', type: 'text', text: { content: '正文', format: 1 } }
    const journal = json('日志.json', { _id: 'entryAAAAAAAAAA1', name: '守夜记', pages: [page] })
    const scene = json('厅.json', { _id: 'sceneAAAAAAAAAA1', name: '厅', width: 800, height: 600, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'defaultLevel0000', name: '一层' }], notes: [{ _id: 'pinAAAAAAAAAAAA1', entryId: 'entryAAAAAAAAAA1', x: 1, y: 1 }] })
    const b = await bench({})
    await put(b, [scene, journal])
    const first = m(b).journal.map((n: Row) => n.name)
    expect(first).toEqual(['守夜记'])
    expect(await put(b, [scene, journal], 'copy')).toBe(1)
    expect(m(b).journal.map((n: Row) => n.name)).toEqual(first)
    await put(b, [scene, journal], 'overwrite')
    expect(m(b).journal.map((n: Row) => n.name)).toEqual(first)
  }, 60_000)
  it('旧图全在未归类、一张不缺、选覆盖：还在未归类，不留空地图集', async () => {
    const b = await bench(shelf()); await place(b, null)
    b.load({ ...m(b), scenes: m(b).scenes.map((s: Row) => ({ ...s, folder: null })), folders: m(b).folders.filter((f: Row) => f.type !== 'Scene') })
    const ids = m(b).scenes.map((s: Row) => s._id).sort()
    await place(b, null, 'overwrite')
    expect([m(b).scenes.map((s: Row) => s._id).sort(), m(b).scenes.map((s: Row) => s.folder), m(b).folders.filter((f: Row) => f.type === 'Scene')]).toEqual([ids, [null, null, null, null], []])
  }, 60_000)
})

const SABLE = join(SAMPLES, 'v14-Sablewood整本冒险带棋子')
describe.skipIf(!existsSync(SABLE))('Foundry 包', () => {
  const inputs = async (): Promise<ImportInput[]> => Promise.all((await folder(SABLE)).map(async (x) => ({ path: x.path, file: new Blob([await (x.file as Blob).arrayBuffer()]) })))
  const load = async (b: B) => { const a = (await b.map.analyzeBatch(await inputs())).analysis!; return { a, plan: b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never) } }
  it('默认地图集下再导一次选另存：进新地图集，里面的层层文件夹照旧', async () => {
    const b = await bench({})
    const first = await load(b)
    await b.map.placePlan(first.a, first.plan, { open: false })
    const path = (s: Row): string => { const out: string[] = []; for (let f = m(b).folders.find((x: Row) => x._id === s.folder); f?.folder; f = m(b).folders.find((x: Row) => x._id === f.folder)) out.unshift(f.name); return out.join('/') }
    const here = m(b).scenes.map(path).sort(), where = m(b).folders.find((f: Row) => f.type === 'Scene' && !f.folder)!._id
    const a = (await b.map.analyzeBatch(await inputs() as never)).analysis!, plan = b.map.buildPlan(a, { mode: 'new', atlas: { id: where }, parent: null, name: '' } as never)
    await b.map.placePlan(a, { ...plan, again: 'copy', atlasAuto: true }, { open: false })
    expect([m(b).scenes.length, m(b).scenes.slice(9).map(path).sort()]).toEqual([18, here])
    expect(here[0]!.length).toBeGreaterThan(0)
  }, 120_000)
  it('整包导过：再导认得出 9 张；只留一张时覆盖它，其余资料、日志、图上的表都还在', async () => {
    const b = await bench({})
    let got = await load(b)
    expect(b.map.againOf(got.a, got.plan).hits).toEqual([])
    await b.map.placePlan(got.a, got.plan, { open: false })
    got = await load(b)
    expect(b.map.againOf(got.a, got.plan).hits.map((h) => h.how)).toEqual(Array(9).fill('same'))
    await b.map.discardAnalysis(got.a)
    const keep = m(b).scenes.find((s: Row) => s.notes?.length)
    for (const s of m(b).scenes.filter((x: Row) => x._id !== keep._id)) await b.map.remove(s._id)
    const table = { id: 'srcTable00000001', reader: 'csv', name: '表', entry: 't.csv', files: [], deps: [], uses: [{ as: 'table', scene: keep._id }] }
    b.load({ ...m(b), sources: [...m(b).sources, table] })
    const extras = m(b).sources.filter((s: Row) => s.uses.some((u: Row) => u.as === 'pack')).map((s: Row) => s.id), journal = m(b).journal.map((n: Row) => n._id)
    expect(extras.length).toBeGreaterThan(0)
    got = await load(b)
    await b.map.placePlan(got.a, { ...got.plan, again: 'overwrite' }, { open: false })
    expect(m(b).scenes).toHaveLength(9)
    expect(m(b).scenes.some((s: Row) => s._id === keep._id)).toBe(true)
    expect(m(b).journal.map((n: Row) => n._id)).toEqual(journal)
    const sources = m(b).sources.map((s: Row) => s.id)
    for (const id of [...extras, table.id]) expect(sources).toContain(id)
    expect(m(b).sources.find((s: Row) => s.id === table.id).uses).toEqual(table.uses)
  }, 180_000)
})
