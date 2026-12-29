/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 整条导入走真 store、真资产库、真读取线程：先后随便、重复不写、失败全退、撤销不盖掉后来的、用户改过的照旧。
import { describe, expect, it } from 'vitest'
import { bench, resultOf, type Shelf } from '../helpers/map-bench'
import { importPicks } from '../../src/ui/libview/map-actions'

type Row = Record<string, any>
const img = (id: string, areas: string[] = [], over: Row = {}): Row => ({ type: 'image', imageType: 'map', id, title: `图${id}`, href: { type: 'internal', path: `adventure/X/${id}.webp` }, width: 800, height: 600, mapRegions: areas.map((area, i) => ({ area, points: [[i * 10, 5], [i * 10 + 9, 5], [i * 10 + 9, 9]] })), ...over })
const sec = (id: string, name: string, ...entries: unknown[]): Row => ({ type: 'entries', id, name, entries })
/** 陷阱：甲、乙两张图的区块都指着它那一节。丙只有甲，丁只有丙。丙有玩家版。船、船两张同名。 */
const small = (said = '正文'): unknown[] => [
  { type: 'section', id: '000', name: '第一章', entries: ['开头', img('甲', ['s1', 's2']), img('乙', ['s1']), sec('s1', '陷阱', `${said}一`, img('陷阱')), sec('s2', '丙屋', `${said}二`, img('丙', ['s3']), img('丙玩', [], { imageType: 'mapPlayer', title: 'Player Version', mapParent: { id: '丙' } })), sec('s3', '丁屋', `${said}三`, img('丁'))] },
  { type: 'section', id: '100', name: '第二章', entries: ['没有图钉的一章', img('船1', [], { title: '船' }), img('船2', [], { title: '船' })] },
]
const head = (id: string, name = id): Row => ({ id, name, source: id, contents: [{ name: '第一章' }, { name: '第二章' }] })
const shelf = (): Shelf => ({ 'cn-official|adventure|X': { head: head('X', '小书'), data: small() }, 'en-official|adventure|X': { head: head('X', 'Small'), data: small('text') }, 'cn-official|adventure|Y': { head: head('Y', '另一本'), data: small('别的') }, 'cn-official|book|X': { head: head('X', '同号的书'), data: small('书里') }, 'en-brew|adventure|B': { head: head('B', 'Brew'), data: small('brew') } })
type B = Awaited<ReturnType<typeof bench>>
const X = { set: 'cn-official', prop: 'adventure' as const, corpus: 'X' }
const pick = async (b: B, ask: Row, signal?: AbortSignal, atlas = '小书') => {
  // 和选图那一页一样：这个地图集已经有了就放进去
  const old = b.map.atlasList.find((a) => a.name === atlas)
  return importPicks(b.map, [{ maps: [], ...ask } as never], { atlas: old ? { id: old._id } : { name: atlas }, parent: null, again: 'overwrite' } as never, signal)
}
const whole = (b: B, book: Row = X, atlas?: string) => pick(b, { ...book, whole: true }, undefined, atlas)
const some = (b: B, maps: string[], book: Row = X, atlas?: string) => pick(b, { ...book, maps }, undefined, atlas)
const clean = (out: Row): void => { expect(out.failed).toEqual([]) }

describe('先后随便，最后一样', () => {
  it('一次导整本：多个上级的不接、玩家版并在主图上、同名照书里的先后', async () => {
    const b = await bench(shelf()); clean(await whole(b))
    const r = await resultOf(b), at = (k: string): Row => r.scenes[`cn-official|adventure|X|${k}`]
    expect(Object.keys(r.scenes)).toHaveLength(7)
    expect([at('陷阱').up, at('丙').up, at('丁').up]).toEqual([null, 'cn-official|adventure|X|甲', 'cn-official|adventure|X|丙'])
    expect(at('丙').players).toEqual(['丙玩']); expect([at('船1').name, at('船2').name]).toEqual(['船', '船（2）'])
    expect(Object.keys(r.pins).filter((k) => !r.pins[k])).toEqual([]); expect(Object.keys(r.pins)).toHaveLength(4)
    expect(JSON.stringify(r.notes)).toContain('没有图钉的一章')
  }, 30_000)
  for (const first of [['甲', '陷阱'], ['陷阱', '乙'], ['丁'], ['船2'], ['丁', '丙', '甲']]) it(`先导 ${first.join('、')}，再导整本`, async () => {
    const one = await bench(shelf()); await whole(one); const want = await resultOf(one)
    const b = await bench(shelf()); clean(await some(b, first)); clean(await whole(b))
    expect(await resultOf(b)).toEqual(want)
  }, 30_000)
  it('先单勾玩家版再导整本：主图照样带上它，单独那张留着，别的都一样', async () => {
    const one = await bench(shelf()); await whole(one); const want = await resultOf(one)
    const b = await bench(shelf()); clean(await some(b, ['丙玩'])); clean(await whole(b)); const got = await resultOf(b)
    expect(Object.keys(got.scenes)).toHaveLength(8); delete got.scenes['cn-official|adventure|X|丙玩']
    const bare = (r: Row): Row => ({ ...r, scenes: Object.fromEntries(Object.entries(r.scenes as Row).map(([k, { place: _p, ...v }]) => [k, v])) })
    expect(bare(got)).toEqual(bare(want))
  }, 30_000)
  it('一张一张倒着导，最后补整本', async () => {
    const one = await bench(shelf()); await whole(one); const want = await resultOf(one)
    const b = await bench(shelf())
    for (const m of ['船2', '丁', '陷阱', '甲']) clean(await some(b, [m]))
    clean(await whole(b)); expect(await resultOf(b)).toEqual(want)
  }, 30_000)
})

const EN = { ...X, set: 'en-official' }, Y = { ...X, corpus: 'Y' }, BOOK = { ...X, prop: 'book' as const }, BREW = { ...X, set: 'en-brew', corpus: 'B' }
const only = (r: Row, key: string): Row => Object.fromEntries(Object.entries(r).filter(([k]) => k.startsWith(key)))

describe('几本书撞号', () => {
  it('两本冒险、中英两版、同号的书：每个图钉、每篇正文都是自己那本的，先后换过来也一样', async () => {
    const run = async (list: Row[]): Promise<Row> => { const b = await bench(shelf()); for (const x of list) clean(await whole(b, x, `${x.set}${x.prop}${x.corpus}`)); return resultOf(b) }
    const list = [X, EN, Y, BOOK], said = ['正文', 'text', '别的', '书里'], a = await run(list), z = await run([...list].reverse())
    expect(a.scenes).toEqual(z.scenes); expect(a.pins).toEqual(z.pins)
    list.forEach((x, i) => {
      const pins = Object.entries(only(a.pins, `${x.set}|${x.prop}|${x.corpus}|`)); expect(pins).toHaveLength(4)
      for (const [k, ids] of pins) { const n = { s1: '一', s2: '二', s3: '三' }[k.split('#')[1]!]; for (const id of [ids].flat() as string[]) expect(JSON.stringify(a.notes[id].pages)).toContain(`${said[i]}${n}`) }
    })
  }, 30_000)
  it('几本交错着分次导，和各自一次导的一样', async () => {
    const b = await bench(shelf())
    clean(await some(b, ['丁'], X, 'a')); clean(await some(b, ['甲'], EN, 'b')); clean(await whole(b, X, 'a')); clean(await whole(b, EN, 'b'))
    const one = await bench(shelf()); await whole(one, X, 'a'); await whole(one, EN, 'b')
    const got = await resultOf(b), want = await resultOf(one); expect([got.scenes, got.pins, got.links]).toEqual([want.scenes, want.pins, want.links])
  }, 30_000)
})

describe('带走再放回', () => {
  it('地图包放进新战役：再导整本不多出图；挂在图钉上的笔记不多出第二篇；和一次导的一样', async () => {
    const a = await bench(shelf()); await whole(a); const want = await resultOf(a)
    const bytes = await a.map.exportCampaign(a.raw().scenes.map((s: Row) => ({ id: s._id, base: true, notes: true, state: false })))
    const b = await bench(shelf()), pkg = await b.map.readMapPackage(new File([bytes], '小书.trpgsave')); await b.map.placeMapPackage(pkg!, a.raw().scenes.map((s: Row) => s._id))
    expect(b.raw().scenes).toHaveLength(7); clean(await whole(b)); const got = await resultOf(b)
    expect(Object.keys(got.scenes).sort()).toEqual(Object.keys(want.scenes).sort()); expect(Object.keys(got.pins).filter((k) => !got.pins[k])).toEqual([])
    // 编号换过了：按图钉逐个比正文，再比全书正文一段不多一段不少
    const text = (r: Row, k: string): unknown => [r.pins[k]].flat().map((id: string) => r.notes[id].pages)
    for (const k of Object.keys(want.pins)) expect(text(got, k)).toEqual(text(want, k))
    // 整图说明跟着包走；它指向没带走的笔记的链接按打包的老规矩记成“包外的”，这里认回原编号再比
    const home = (s: string): string => s.replace(/ext%3A[^|}"\\]+/g, (m) => JSON.parse(decodeURIComponent(decodeURIComponent(m).slice(4)))[3])
    const all = (r: Row): string[] => Object.values(r.notes as Row).map((n: Row) => home(JSON.stringify([n.at, n.name, n.pages]))).sort()
    expect(all(got)).toEqual(all(want))
  }, 30_000)
})

describe('墙没取到', () => {
  it('写明；联网后再导一次选覆盖就有了', async () => {
    const b = await bench(shelf()); b.outside.walls = false
    expect((await whole(b)).problems.join()).toContain('选覆盖')
    b.outside.walls = true; await whole(b)
    expect(b.raw().scenes).toHaveLength(7); expect(b.raw().scenes.every((x: Row) => x.walls.length > 0)).toBe(true)
  }, 30_000)
})

describe('失败、停下、撤销', () => {
  for (const [name, start] of [['空战役', []], ['先有一张', ['甲']]] as const) it(`${name}：写到一半出错，存档和资产库回到开始之前`, async () => {
    const b = await bench(shelf()); if (start.length) await some(b, [...start]); const was = b.raw(), blobs = await b.blobs()
    // 真的写到一半：第 5 次写进存档时出错
    let left = 5
    const stop = b.campaign.$onAction(({ name: n }) => { if (n === 'updateData' && --left === 0) throw new Error('写不进') })
    const out = await whole(b); stop(); expect(left).toBeLessThanOrEqual(0)
    expect(out.failed.map((f) => f.reason).join()).toContain('写不进'); expect(b.raw()).toEqual(was); expect(await b.blobs()).toEqual(blobs)
    clean(await whole(b)); expect(b.raw().scenes).toHaveLength(7)
  }, 30_000)
  it('中途点停：一样都不留', async () => {
    const b = await bench(shelf()), blobs = await b.blobs(), was = b.raw(), off = new AbortController(); b.outside.onScenes = () => off.abort()
    await expect(pick(b, { ...X, whole: true }, off.signal)).rejects.toThrow(); expect(b.raw()).toEqual(was); expect(await b.blobs()).toEqual(blobs)
  }, 30_000)
  it('还没有地图块的新战役：停下、撤销都回到没有', async () => {
    const b = await bench(shelf()); b.load(undefined); const has = (): boolean => 'map' in (b.data() as Row) && b.data().map !== undefined
    const off = new AbortController(); b.outside.onScenes = () => off.abort(); await expect(pick(b, { ...X, whole: true }, off.signal)).rejects.toThrow(); expect(has()).toBe(false)
    delete b.outside.onScenes; const offer = b.map.beforeImport(); await whole(b); offer('导入'); expect(has()).toBe(true)
    const t = b.toast; void t.runUndo(t.toasts.filter((x) => x.undo).at(-1)!.id); expect(has()).toBe(false)
  }, 30_000)
  it('一步撤销整本；只补墙也能撤；导完又改过关联或资料就不整体撤', async () => {
    const b = await bench(shelf()); b.outside.walls = false; const empty = b.raw(), first = b.map.beforeImport(); await whole(b); first('导入')
    const undo = (): void => { { const t = b.toast; void t.runUndo(t.toasts.filter((x) => x.undo).at(-1)!.id) } }
    undo(); expect(b.raw()).toEqual(empty)
    await whole(b); const bare = b.raw(); b.outside.walls = true; const again = b.map.beforeImport(); expect((await whole(b)).changed).toBe(true); again('补墙'); undo(); expect(b.raw()).toEqual(bare)
    const third = b.map.beforeImport(); await whole(b); third('补墙'); b.touch((m) => { m.relLinks.push({ id: 'r', a: { kind: 'note', note: m.journal[0]._id }, b: { kind: 'url', url: 'https://a.test' } }) }); const now = b.raw(); undo(); expect(b.raw()).toEqual(now)
  }, 30_000)
})

describe('载具图', () => {
  const ship = (source: string): Row => ({ name: '飞船', source, images: [img('000', [], { title: '平面图', href: { type: 'internal', path: `v/${source}.webp` } })] })
  it('第三方包：没有就不说没取到；自带的跟着进来，不联网', async () => {
    const b = await bench(shelf()); b.outside.file = () => { throw new Error('不该联网') }
    const out = await whole(b, BREW, 'b'); clean(out); expect(out.problems.join()).not.toContain('载具')
    const v = await bench(shelf()); v.outside.vehicles = [ship('B'), ship('别的书')]; clean(await whole(v, BREW, 'b')); expect(v.raw().scenes).toHaveLength(8)
  }, 30_000)
  it('中文自制包：没有对应的英文数据文件，不当成没取到墙', async () => {
    const on = { 'cn-brew|adventure|B': shelf()['en-brew|adventure|B']! }, b = await bench(on); b.outside.file = () => { throw new Error('没有登记文件清单地址') }
    const at = { ...BREW, set: 'cn-brew' }, out = await whole(b, at, 'b'); clean(out); expect(out.problems).toEqual([])
  }, 30_000)
  it('官方：没下载到写明，再导补上；读不懂的另说；没有这个文件不提', async () => {
    const b = await bench(shelf()); b.outside.file = (_s, p) => { if (p.includes('vehicles')) throw new Error('断网'); return null }
    expect((await whole(b)).problems.join()).toContain('载具平面图这次没取到'); expect(b.raw().scenes).toHaveLength(7)
    b.outside.file = (_s, p) => (p.includes('vehicles') ? JSON.stringify({ vehicleFluff: [ship('X')] }) : null); clean(await whole(b)); expect(b.raw().scenes).toHaveLength(8)
    b.outside.file = (_s, p) => (p.includes('vehicles') ? '{坏' : null); expect((await whole(b)).problems.join()).toContain('读不懂')
    b.outside.file = () => null; expect((await whole(b)).problems.join()).not.toContain('载具')
  }, 30_000)
})
