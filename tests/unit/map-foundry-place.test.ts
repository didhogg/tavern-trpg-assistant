/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 单元 3 · B2：模组真落地。真 store、真资产库、真读取线程；只换 Worker 外壳和官方小窗（见 helpers/map-bench）。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { strToU8, zipSync } from 'fflate'
import { bench } from '../helpers/map-bench'
import type { MapContentService } from '../../src/core/map/content/service'
import { useAppStore } from '../../src/stores/app'
import { pinnedNote } from '../../src/core/map/note-pane'
import { storedNotes } from '../../src/core/map/content/foundry-import'
import { restorePackage } from '../../src/core/map/content/foundry-inputs'

type Row = Record<string, any>
/** 官方编号是 16 位字母数字：按名字算一个。 */
const id = (k: string): string => [...k].map((c) => c.charCodeAt(0).toString(36)).join('').padEnd(16, '0').slice(0, 16)
const lines = (...docs: unknown[]): string => docs.map((d) => JSON.stringify(d)).join('\n')
const PNG = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0))
const png = (n: number): Uint8Array => new Uint8Array([...PNG, n])
const page = (n: string, x: Row = {}): Row => ({ _id: id(`${n}p`), name: '页', type: 'text', text: { content: '正文', format: 1 }, ...x })
const journal = (n: string, x: Row = {}): Row => ({ _id: id(n), name: n, pages: [page(n)], ...x })
const scene = (n: string, img: string, x: Row = {}): Row => ({ _id: id(n), name: n, width: 800, height: 600, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: `modules/mod/${img}` } }], ...x })
const manifest = { id: 'mod', title: '大模组', version: '2.0', packs: [{ name: 'maps', label: '地图', type: 'Scene', path: 'packs/maps.db' }, { name: 'notes', label: '手记', type: 'JournalEntry', path: 'packs/notes.db' }, { name: 'actors', label: '角色', type: 'Actor', path: 'packs/actors.db' }, { name: 'book', label: '冒险书', type: 'Adventure', path: 'packs/book.db' }] }
const tree: Record<string, string | Uint8Array> = {
  'mod/module.json': JSON.stringify(manifest),
  'mod/packs/maps.db': lines(
    scene('甲', 'img/a.png', { notes: [{ _id: id('pin1'), entryId: id('钉着的'), pageId: id('钉着的p'), x: 1, y: 2 }], journal: id('图片页'), regions: [{ _id: id('门'), name: '门', shapes: [], behaviors: [{ _id: id('传'), type: 'teleportToken', system: { destinations: [`Scene.${id('乙')}.Region.${id('那头')}`] } }] }] }),
    scene('乙', 'img/b.png', { regions: [{ _id: id('那头'), name: '那头', shapes: [], behaviors: [] }] }),
  ),
  'mod/packs/notes.db': lines(
    journal('钉着的', { pages: [page('钉着的', { text: { format: 1, content: `<p>@UUID[Scene.${id('乙')}]{去乙} @UUID[JournalEntry.${id('没图钉的')}.JournalEntryPage.${id('没图钉的p')}]{看那页} @Compendium[mod.notes.${id('没图钉的')}]{旧} @JournalEntry[${id('没图钉的')}]{更旧}</p>` } })] }),
    journal('没图钉的'),
    journal('图片页', { pages: [{ _id: id('ip'), name: '图', type: 'image', src: 'modules/mod/img/n.png' }] }),
  ),
  'mod/packs/book.db': lines({ _id: id('书'), name: '书', folders: [{ _id: id('夹'), name: '第一章', type: 'JournalEntry', folder: null }], journal: [journal('书里的', { folder: id('夹') }), journal('另一本同号', { _id: id('没图钉的') })] }),
  'mod/packs/actors.db': lines({ _id: id('角色'), name: '角色', img: 'modules/mod/img/c.png', system: { hp: 3 } }),
  'mod/img/a.png': png(1), 'mod/img/b.png': png(2), 'mod/img/c.png': png(3), 'mod/img/n.png': png(4),
}
/** as = 换一个模组编号另存的同一份内容。 */
const zip = (as = 'mod'): File => new File([zipSync(Object.fromEntries(Object.entries(tree).map(([k, v]) => [k, typeof v !== 'string' ? v : strToU8(k.endsWith('module.json') ? v.replaceAll('"id":"mod"', `"id":"${as}"`) : v.replaceAll('modules/mod/', `modules/${as}/`).replaceAll('@Compendium[mod.', `@Compendium[${as}.`))]))) as BlobPart], 'mod.zip')
type Bench = Awaited<ReturnType<typeof bench>>
const load = async (b: Bench, as?: string) => (await b.map.analyzeBatch([{ path: 'mod.zip', file: zip(as) }] as never)).analysis!
/** 一个模组在战役里的那几份：每一处指向都指着自己这一份。 */
function pointsHome(b: Bench, mod: string): void {
  const map = b.raw() as Row, mine = (l: Row[]): Row[] => l.filter((x) => x.flags?.['trpg-assistant']?.pack?.id === mod)
  const scenes = mine(map.scenes), notes = mine(map.journal), one = (l: Row[], n: string): Row => { const hit = l.filter((x) => x.name === n); expect(hit, `${mod} 的「${n}」`).toHaveLength(1); return hit[0]! }
  const jia = one(scenes, '甲'), yi = one(scenes, '乙'), pinned = one(notes, '钉着的'), other = one(notes, '没图钉的')
  expect([jia.notes[0].entryId, jia.journal, jia.regions[0].behaviors[0].system.destinations[0]]).toEqual([pinned._id, one(notes, '图片页')._id, `Scene.${yi._id}.Region.${id('那头')}`])
  expect(pinned.pages[0].text.content).toBe(`<p>@UUID[Scene.${yi._id}]{去乙} @UUID[JournalEntry.${other._id}.JournalEntryPage.${id('没图钉的p')}]{看那页} @Compendium[${mod}.notes.${id('没图钉的')}]{旧} @JournalEntry[${other._id}]{更旧}</p>`.replace(`@Compendium[${mod}.notes.${id('没图钉的')}]`, other._id === id('没图钉的') ? `@Compendium[${mod}.notes.${id('没图钉的')}]` : `@UUID[JournalEntry.${other._id}]`))
}
const place = (b: Bench, a: Awaited<ReturnType<typeof load>>) => b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never), { open: false })
const src = (s: Row): string => s.levels[0].background.src

describe('模组落地', () => {
  it('两张图按作者的树进战役；每一篇日志都是笔记；图钉指到那一篇；图片指到已存文件；其余资料原样收着；再导零写入；撤销复原', async () => {
    const b = await bench({})
    const a = await load(b)
    const pending = async (): Promise<number> => (await b.db.meta.where('key').startsWith('files.pending:').count())
    expect(await pending()).toBeGreaterThan(0)
    const got = await place(b, a)
    expect(await pending()).toBe(0)
    expect(got.problems.filter((p) => /没|失败/.test(p))).toEqual([])
    const map = b.raw() as Row
    expect(map.scenes.map((s: Row) => s.name).sort()).toEqual(['乙', '甲'])
    for (const s of map.scenes) expect(src(s)).toMatch(/^trpg-asset\/[0-9a-f]{64}\.png$/)
    expect(map.folders.filter((f: Row) => f.type === 'Scene').map((f: Row) => f.name)).toEqual(expect.arrayContaining(['大模组', '地图']))
    const notes = map.journal as Row[]
    expect(notes.map((n) => n.name).sort()).toEqual(['书里的', '另一本同号', '图片页', '没图钉的', '钉着的'])
    expect(notes.find((n) => n.name === '图片页')!.pages[0].src).toMatch(/^trpg-asset\//)
    const pinned = notes.find((n) => n.name === '钉着的')!
    const jia = map.scenes.find((s: Row) => s.name === '甲')
    expect([jia.notes[0].entryId, jia.notes[0].pageId]).toEqual([pinned._id, id('钉着的p')])
    const inFolder = (n: Row): string[] => { const out: string[] = []; for (let f = map.folders.find((x: Row) => x._id === n.folder); f; f = map.folders.find((x: Row) => x._id === f.folder)) out.unshift(f.name); return out }
    expect(inFolder(pinned)).toEqual(['大模组', '手记'])
    expect(inFolder(notes.find((n) => n.name === '书里的')!)).toEqual(['大模组', '冒险书', '书', '第一章'])

    const sources = map.sources as Row[]
    const pack = sources.find((s) => s.reader === 'fvtt-pack')!
    expect([pack.uses, pack.package.id]).toEqual([[{ as: 'pack' }], 'mod'])
    const textOf = async (s: Row): Promise<any> => JSON.parse(new TextDecoder().decode((await (await import('../../src/core/files/file-store')).fileStoreOf(b.db).get(s.files.find((f: Row) => f.path === s.entry).hash))!.bytes))
    const maps = sources.filter((s) => s.reader === 'fvtt' && s.uses.some((u: Row) => u.as === 'data'))
    // 各图只带自己的图；没人引用的只在其余资料里
    expect(maps.map((s) => s.deps.map((d: string) => d.split('/').pop())).sort()).toEqual([['a.png'], ['b.png']])
    expect(pack.deps.map((d: string) => d.split('/').pop()).sort()).toEqual(['c.png', 'module.json'])
    const extras = await textOf(pack), values = new Map<string, Row>()
    for (const s of maps) values.set(s.package.uid, await textOf(s))
    const noteSource = await textOf(sources.find((s) => s.uses.some((u: Row) => u.as === 'notes'))!)
    for (const [uid, value] of storedNotes(noteSource)) values.set(uid, value as Row)
    const all = restorePackage(extras, values) as Row[]
    expect(all.map((r) => r.name)).toEqual(['甲', '乙', '钉着的', '没图钉的', '图片页', '角色', '书'])
    expect(all.find((r) => r.name === '角色')!.system).toEqual({ hp: 3 })
    expect(all.find((r) => r.name === '书')!.journal.map((j: Row) => j.name)).toEqual(['书里的', '另一本同号'])
    expect(all.find((r) => r.name === '书')!.journal[1]._id).toBe(id('没图钉的'))

    const before = JSON.stringify(map)
    const again = await load(b)
    await place(b, again)
    expect(JSON.stringify(b.raw())).toBe(before)

    pointsHome(b, 'mod')
  }, 60_000)

  it('场景图钉指着的那篇：有页、没写页、笔记已删、限知看不到', async () => {
    const b = await bench({})
    await place(b, await load(b))
    const scene = (): Row => (b.raw() as Row).scenes.find((s: Row) => s.name === '甲'), pin = (): Row => scene().notes[0]
    const note = (b.raw() as Row).journal.find((n: Row) => n._id === pin().entryId)
    const at = () => b.map.pinnedBy(scene()._id, pin()._id)
    const own = () => pinnedNote(at()!, b.map.noteById, b.map.visibleById).own
    b.map.open(scene()._id)
    b.map.setSight('full')
    expect(at()).toEqual({ note: note._id, page: note.pages[0]._id })
    expect([own().gone, own().name]).toEqual([undefined, '钉着的'])
    const set = (patch: Row): void => { const map = b.raw() as Row; b.load({ ...map, scenes: map.scenes.map((s: Row) => (s.name === '甲' ? { ...s, notes: [{ ...s.notes[0], ...patch }] } : s)) }) }
    set({ pageId: null })
    expect(at()).toEqual({ note: note._id, page: null })
    expect(own().gone).toBeUndefined()
    b.load({ ...(b.raw() as Row), journal: (b.raw() as Row).journal.filter((n: Row) => n._id !== note._id) })
    expect(own().gone).toBe(true)
    b.load({ ...(b.raw() as Row), journal: [...(b.raw() as Row).journal, { ...note, flags: { ...note.flags, 'trpg-assistant': { ...note.flags?.['trpg-assistant'], secret: true } } }] })
    b.map.setSight('limited')
    expect(at()).toBeNull()
  }, 60_000)

  it('用户另存了被指着的笔记、场景后再导：没动过的图钉、链接、传送仍指原来那份', async () => {
    const b = await bench({})
    await place(b, await load(b))
    const map = b.raw() as Row, again = (l: Row[], name: string): Row[] => [...l, { ...l.find((x) => x.name === name)!, _id: id(`副本${name}`) }]
    b.load({ ...map, journal: again(map.journal, '钉着的'), scenes: again(map.scenes, '乙') })
    await b.map.remove(map.scenes.find((s: Row) => s.name === '甲')._id)
    const before = JSON.stringify((b.raw() as Row).journal)
    await place(b, await load(b))
    const now = b.raw() as Row, jia = now.scenes.find((s: Row) => s.name === '甲'), first = (name: string): string => map.scenes.concat(map.journal).find((x: Row) => x.name === name)._id
    expect([jia.notes[0].entryId, jia.regions[0].behaviors[0].system.destinations[0]]).toEqual([first('钉着的'), `Scene.${first('乙')}.Region.${id('那头')}`])
    expect(JSON.stringify(now.journal)).toBe(before)
  }, 60_000)

  it('整包另存为新：旧的一套和新的一套各指各的', async () => {
    const b = await bench({})
    await place(b, await load(b))
    const old = new Set((b.raw() as Row).scenes.map((s: Row) => s._id))
    const a = await load(b), plan = b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never)
    plan.vtt = Object.fromEntries(plan.maps.map((m) => [m.key, 'copy']))
    await b.map.placePlan(a, plan, { open: false })
    const all = (b.raw() as Row).scenes as Row[], sides = [all.filter((s) => old.has(s._id)), all.filter((s) => !old.has(s._id))]
    for (const side of sides) {
      const jia = side.find((s) => s.name.startsWith('甲'))!, yi = side.find((s) => s.name.startsWith('乙'))!
      expect(jia.regions[0].behaviors[0].system.destinations[0]).toBe(`Scene.${yi._id}.Region.${id('那头')}`)
    }
  }, 60_000)

  it('撤销一步：地图、笔记、文件夹、来源全回到导入前；再导一次和第一次一样', async () => {
    const b = await bench({})
    const was = JSON.stringify(b.raw()), a = await load(b)
    const undo = await b.map.tracked(async () => { await place(b, a) })
    const shape = (): unknown => { const m = b.raw() as Row; return [m.scenes.map((s: Row) => s.name).sort(), m.journal.map((n: Row) => n.name).sort(), m.folders.map((f: Row) => f.name).sort(), m.sources.map((s: Row) => s.name).sort()] }
    const first = shape()
    undo!()
    expect(JSON.stringify(b.raw())).toBe(was)
    await place(b, await load(b))
    expect(shape()).toEqual(first)
    pointsHome(b, 'mod')
  }, 60_000)

  it('内容相同、编号不同的两个模组先后导入：各指各的；删掉一张再导，图钉、链接、传送接回自己那份', async () => {
    const b = await bench({})
    await place(b, await load(b, 'other'))
    await place(b, await load(b))
    pointsHome(b, 'other')
    pointsHome(b, 'mod')
    for (const name of ['甲', '乙']) {
      const gone = (b.raw() as Row).scenes.find((s: Row) => s.name === name && s.flags['trpg-assistant'].pack.id === 'mod')
      await b.map.remove(gone._id)
      await place(b, await load(b))
      pointsHome(b, 'mod')
      pointsHome(b, 'other')
    }
  }, 60_000)

  it('删最后一张图：同包其余资料一起删，损失里数得出；前一张删掉时不动', async () => {
    const b = await bench({})
    await place(b, await load(b))
    const ids = (b.raw() as Row).scenes.map((s: Row) => s._id as string), packs = (): number => (b.raw() as Row).sources.filter((s: Row) => s.reader === 'fvtt-pack').length
    expect((await b.map.deletionLoss({ scene: ids[0]! } as never)).extras).toBe(0)
    await b.map.remove(ids[0]!)
    expect(packs()).toBe(1)
    expect((await b.map.deletionLoss({ scene: ids[1]! } as never)).extras).toBe(1)
    await b.map.remove(ids[1]!)
    expect(packs()).toBe(0)
  }, 60_000)

  it('存文件存到一半出错：地图一个字没写，取消后这批新存的全部清掉', async () => {
    const b = await bench({})
    const was = JSON.stringify(b.raw() ?? null), before = await b.db.blobs.count()
    const a = await load(b)
    // 装在类上：服务对象中途可能重建，装在某一个实例上时故障装不上（这条曾时过时不过）
    const proto = Object.getPrototypeOf(useAppStore().svc().mapContent!) as MapContentService, make = proto.reader
    let n = 0
    const spy = vi.spyOn(proto, 'reader').mockImplementation(function (this: MapContentService, ...args) {
      const reader = make.apply(this, args), real = reader.ingest.bind(reader)
      return { ...reader, ingest: async (files) => { if (++n === 3) throw new Error('断电'); return real(files) } }
    })
    await expect(place(b, a)).rejects.toThrow('断电')
    expect(n).toBe(3)
    expect(JSON.stringify(b.raw() ?? null)).toBe(was)
    await b.map.discardAnalysis(a)
    expect(await b.db.blobs.count()).toBe(before)
    spy.mockRestore()
  }, 60_000)
})
