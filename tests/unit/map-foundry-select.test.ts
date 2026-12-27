/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 单元 3 · C1：导入时挑地图。走真 store：预览那一份就是写进去的那一份。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { strToU8, zipSync } from 'fflate'
import { bench } from '../helpers/map-bench'
import { skipReasonOf } from '../../src/core/map/content/skip-reasons'
import { carryPicks, packTree } from '../../src/core/map/content/foundry-import'

type Row = Record<string, any>
const id = (k: string): string => [...k].map((c) => c.charCodeAt(0).toString(36)).join('').padEnd(16, '0').slice(0, 16)
const lines = (...r: unknown[]): string => r.map((x) => JSON.stringify(x)).join('\n')
const journal = (n: string): Row => ({ _id: id(n), name: n, pages: [{ _id: id(`${n}页`), name: '页', type: 'text', text: { content: `<p>${n}的正文</p>` } }] })
const scene = (n: string, note: string): Row => ({ _id: id(n), name: n, width: 1000, height: 1000, grid: { size: 100 }, background: { src: `modules/mod/img/${n}.webp` }, notes: [{ _id: id(`${n}钉`), entryId: id(note), x: 1, y: 1 }, { _id: id(`${n}钉2`), entryId: id('共用'), x: 2, y: 2 }] })
const tree: Record<string, string> = {
  'mod/module.json': JSON.stringify({ id: 'mod', title: '模组', version: '1.0', packs: [{ name: 'maps', label: '地图', type: 'Scene', path: 'packs/maps.db' }, { name: 'notes', label: '日志', type: 'JournalEntry', path: 'packs/notes.db' }, { name: 'actors', label: '角色', type: 'Actor', path: 'packs/actors.db' }] }),
  'mod/packs/maps.db': lines(scene('甲', '甲的'), scene('乙', '乙的'), scene('丙', '丙的')),
  'mod/packs/notes.db': lines(journal('甲的'), journal('乙的'), journal('丙的'), journal('共用'), journal('没人用')),
  'mod/packs/actors.db': lines({ _id: id('角色'), name: '角色', img: 'modules/mod/img/角色.webp' }),
  'mod/img/甲.webp': '甲图', 'mod/img/乙.webp': '乙图', 'mod/img/丙.webp': '丙图', 'mod/img/角色.webp': '角色图', 'mod/img/散.webp': '没人引用',
}
const zip = (): File => new File([zipSync(Object.fromEntries(Object.entries(tree).map(([k, v]) => [k, strToU8(v)]))) as BlobPart], 'mod.zip')
type Bench = Awaited<ReturnType<typeof bench>>
const load = async (b: Bench) => (await b.map.analyzeBatch([{ path: 'mod.zip', file: zip() }] as never)).analysis!
/** 只留下 names 这几张。 */
const pick = (b: Bench, full: Awaited<ReturnType<typeof load>>, names: string[], extras = false) => {
  const pkg = full.picker!.packs[0]!.pkg, off = new Set(pkg.maps.filter((m) => !names.includes(String(pkg.records.get(m.record)!.value.name))).map((m) => m.record))
  return b.map.choosePacks(full, new Map([[pkg, { off, extras }]]))
}
type Got = Awaited<ReturnType<typeof load>>
const place = (b: Bench, a: Got) => b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never), { open: false })
const names = (l: Row[] | undefined): string[] => (l ?? []).map((x) => x.name).sort()
const shown = (b: Bench, a: Got): string[] => b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never).maps.map((m) => m.name).sort()
/** 库里和存档里所有的字。 */
async function everything(b: Bench): Promise<string> {
  const texts = await Promise.all((await b.db.blobs.toArray()).map(async (x) => new TextDecoder().decode(x.bytes instanceof Blob ? new Uint8Array(await x.bytes.arrayBuffer()) : x.bytes as Uint8Array)))
  return `${texts.join('\n')}\n${JSON.stringify(b.raw())}`
}
const summary = (b: Bench): unknown => { const m = b.raw() as Row; return [names(m.scenes), names(m.journal), (m.sources as Row[]).map((s) => s.name).sort()] }

describe('挑地图', () => {
  it('挑图的树：作者的次序，每张写层数、图钉、笔记篇数', async () => {
    const b = await bench({}), full = await load(b)
    const flat = (l: ReturnType<typeof packTree>): unknown[] => l.flatMap((n) => (n.map ? [[n.name, n.levels, n.pins, n.notes]] : flat(n.children)))
    expect(flat(packTree(full.picker!.packs[0]!.pkg))).toEqual([['甲', 1, 2, 2], ['乙', 1, 2, 2], ['丙', 1, 2, 2]])
  })
  it('落地的先后照作者文件夹里的次序写（J7）：和记录的读取先后、部分挑选都无关', async () => {
    const b = await bench({}), input = { ...tree, 'mod/packs/maps.db': lines({ ...scene('丙', '丙的'), sort: 300 }, { ...scene('甲', '甲的'), sort: 100 }, { ...scene('乙', '乙的'), sort: 200 }) }
    const zipped = new File([zipSync(Object.fromEntries(Object.entries(input).map(([k, v]) => [k, strToU8(v)]))) as BlobPart], 'mod.zip')
    const full = (await b.map.analyzeBatch([{ path: 'mod.zip', file: zipped }] as never)).analysis!
    const want = packTree(full.picker!.packs[0]!.pkg).flatMap(function flat(n): string[] { return n.map ? [n.name] : n.children.flatMap(flat) })
    expect(want).toEqual(['甲', '乙', '丙'])
    await place(b, full)
    const written = [...((b.raw() as Row).scenes as Row[])].sort((x, y) => (x.sort ?? 0) - (y.sort ?? 0))
    expect(written.map((x) => x.name)).toEqual(want)
  })
  it('补了文件重新读：勾选照场景带到新的那份上', async () => {
    const b = await bench({}), one = await load(b), two = await load(b)
    const [was] = one.picker!.packs, [now] = two.picker!.packs
    const record = (p: typeof was, name: string): string => p!.pkg.maps.find((m) => p!.pkg.records.get(m.record)!.value.name === name)!.record
    const got = carryPicks(one.picker!.packs, new Map([[was!.pkg, { off: new Set([record(was, '丙')]), extras: true }]]), two.picker!.packs)
    expect([...got.get(now!.pkg)!.off]).toEqual([record(now, '丙')])
    expect([got.get(now!.pkg)!.extras, got.size]).toEqual([true, 1])
    expect(carryPicks(one.picker!.packs, new Map(), two.picker!.packs).size).toBe(0)
  })
  it('全选和不挑一样；勾了又勾回全选 = 原来那一份', async () => {
    const b = await bench({}), full = await load(b)
    expect(await pick(b, full, ['甲', '乙', '丙'])).toBe(full)
  })
  it('换勾选：批次和各来源编号不变；预览的图和写进去的一样；没挑的图、文件、独有日志哪里都没有', async () => {
    const b = await bench({}), full = await load(b)
    const one = await pick(b, full, ['甲']), two = await pick(b, full, ['甲', '乙'])
    expect([one.batch, two.batch]).toEqual([full.batch, full.batch])
    const idOf = (a: Got): Record<string, string> => Object.fromEntries(a.docs.map((d) => [d.entry, d.id]))
    for (const a of [one, two]) for (const [entry, was] of Object.entries(idOf(a))) expect(was).toBe(idOf(full)[entry])
    expect(shown(b, two)).toEqual(['乙', '甲'].sort())
    await place(b, two)
    const map = b.raw() as Row
    expect(names(map.scenes)).toEqual(['乙', '甲'].sort())
    expect(names(map.journal)).toEqual(['乙的', '共用', '甲的'].sort())
    const all = await everything(b)
    for (const gone of ['丙图', '丙的的正文', '丙的正文', '没人用的正文', '角色图', '没人引用', id('丙')]) expect(all, gone).not.toContain(gone)
  })
  it('勾余料：没挑的图还是没有，其余每一篇日志都成笔记', async () => {
    const b = await bench({}), full = await load(b)
    await place(b, await pick(b, full, ['甲'], true))
    const map = b.raw() as Row
    expect(names(map.scenes)).toEqual(['甲'])
    expect(names(map.journal)).toEqual(['丙的', '乙的', '共用', '没人用', '甲的'].sort())
    const all = await everything(b)
    expect(all).toContain('角色图')
    expect(all).not.toContain('丙图')
  })
  it('分两次挑：第二次接上第一次的笔记和图钉，不多出一份；撤销复原', async () => {
    const b = await bench({})
    await place(b, await pick(b, await load(b), ['甲']))
    const first = summary(b), shared = (b.raw() as Row).journal.find((j: Row) => j.name === '共用')._id
    const second = await pick(b, await load(b), ['乙'])
    const undo = await b.map.tracked(async () => { await place(b, second) })
    const map = b.raw() as Row
    expect(names(map.journal)).toEqual(['乙的', '共用', '甲的'].sort())
    const pins = (map.scenes as Row[]).flatMap((s) => s.notes.map((n: Row) => [s.name, map.journal.find((j: Row) => j._id === n.entryId)?.name]))
    expect(pins).toEqual(expect.arrayContaining([['甲', '甲的'], ['甲', '共用'], ['乙', '乙的'], ['乙', '共用']]))
    expect((map.scenes as Row[]).map((s) => s.notes[1].entryId)).toEqual([shared, shared])
    undo!()
    expect(summary(b)).toEqual(first)
  })
  it('导入图钉：左栏分组和定位要它，画布的图钉层不要（场景物件那层已经画了一遍）', async () => {
    const b = await bench({})
    await place(b, await pick(b, await load(b), ['甲']))
    const scene = (b.raw() as Row).scenes[0]
    b.map.open(scene._id); b.map.setSight('full')
    expect(b.map.pinsOf(scene._id)).toEqual([])
    const all = b.map.pinsOf(scene._id, { imported: true })
    expect(all.map((p) => p.note).sort()).toEqual(scene.notes.map((n: Row) => n.entryId).sort())
    expect(b.map.sceneObjects.paint.filter((i) => i.key.startsWith('notes:')).map((i) => [i.id, !!i.pinned]).sort()).toEqual(all.map((p) => [p.id, false]).sort())
  })
  it('UVTT 第 2 版只提示暂不支持，不展开成散图', () => {
    expect(skipReasonOf('a/塔.uvtt2z')).toContain('暂不支持')
  })
  it('同一篇日志两个冒险各放一份：两次各挑一边的图，笔记不变多，图钉指着已有的那篇', async () => {
    const same = journal('公用')
    const book = (n: string): Row => ({ _id: id(`${n}书`), name: `${n}书`, scenes: [{ ...scene(n, '公用'), notes: [{ _id: id(`${n}钉`), entryId: id('公用'), x: 1, y: 1 }] }], journal: [same] })
    const files: Record<string, string> = {
      'two/module.json': JSON.stringify({ id: 'two', title: '两本', version: '1', packs: [{ name: 'books', label: '冒险', type: 'Adventure', path: 'packs/books.db' }] }),
      'two/packs/books.db': lines(book('东'), book('西')), 'two/img/东.webp': '东图', 'two/img/西.webp': '西图',
    }
    for (const k of ['东', '西']) files['two/packs/books.db'] = files['two/packs/books.db']!.replace(`modules/mod/img/${k}.webp`, `modules/two/img/${k}.webp`)
    const b = await bench({})
    const two = async () => (await b.map.analyzeBatch([{ path: 'two.zip', file: new File([zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)]))) as BlobPart], 'two.zip') }] as never)).analysis!
    // 先挑后一本里的图（它带的是副本），再挑前一本的
    await place(b, await pick(b, await two(), ['西']))
    await place(b, await pick(b, await two(), ['东']))
    const map = b.raw() as Row
    expect(names(map.journal)).toEqual(['公用'])
    expect((map.scenes as Row[]).map((s) => [s.name, s.notes[0].entryId]).sort()).toEqual([['东', map.journal[0]._id], ['西', map.journal[0]._id]].sort())
  })
  for (const extras of [false, true]) it(`整包导过，再挑一张重导、默认跳过（${extras ? '勾' : '不勾'}余料）：存档一个字不变`, async () => {
    const b = await bench({})
    await place(b, await load(b))
    const was = JSON.stringify(b.raw())
    await place(b, await pick(b, await load(b), ['乙'], extras))
    expect(JSON.stringify(b.raw())).toBe(was)
  })
})
