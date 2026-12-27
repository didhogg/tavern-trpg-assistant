/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 单元 3 · C1：包内其余资料。条数、分两次导不混、限知不给、原文只是数据。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { strToU8, zipSync } from 'fflate'
import { bench } from '../helpers/map-bench'

type Row = Record<string, any>
const id = (k: string): string => [...k].map((c) => c.charCodeAt(0).toString(36)).join('').padEnd(16, '0').slice(0, 16)
const lines = (...r: unknown[]): string => r.map((x) => JSON.stringify(x)).join('\n')
const zip = (scene: string): File => new File([zipSync({
  'mod/module.json': strToU8(JSON.stringify({ id: 'mod', title: '模组', version: '1.0', packs: [{ name: 'book', label: '冒险合集', type: 'Adventure', path: 'packs/book.db' }, { name: 'actors', label: '角色合集', type: 'Actor', path: 'packs/actors.db' }] })),
  'mod/packs/book.db': strToU8(lines({ _id: id('书'), name: '整本冒险', caption: '说明', scenes: [{ _id: id(scene), name: scene, width: 1000, height: 1000, grid: { size: 100 }, background: { src: 'modules/mod/img/a.webp' } }], journal: [{ _id: id('记'), name: '日志', pages: [] }], actors: [{ _id: id('内'), name: '冒险里的角色' }], macros: [{ _id: id('宏'), name: '脚本', command: '<script>alert(1)</script>' }] })),
  'mod/img/a.webp': strToU8('图'),
  'mod/packs/actors.db': strToU8(lines({ _id: id('外'), name: scene === '甲' || scene === '丙' ? '合集里的角色' : `${scene}的角色` })),
}) as BlobPart], 'mod.zip')
type Bench = Awaited<ReturnType<typeof bench>>
const place = async (b: Bench, scene: string): Promise<void> => {
  const a = (await b.map.analyzeBatch([{ path: 'mod.zip', file: zip(scene) }] as never)).analysis!
  await b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never), { open: false })
}
const sceneId = (b: Bench, name: string): string => (b.raw() as Row).scenes.find((s: Row) => s.name === name)._id
const listed = async (b: Bench, source: string): Promise<string[][]> => (await b.map.packRecords(source)).flatMap((g) => g.rows.map((r) => [g.name, r.type, r.name]))

describe('包内其余资料', () => {
  it('条数 = 存着的记录减去变成地图和笔记的；冒险里嵌着的逐条列；脚本只是文字', async () => {
    const b = await bench({})
    await place(b, '甲')
    b.map.open(sceneId(b, '甲'))
    b.map.setSight('full')
    const [one, ...more] = b.map.packExtrasOf(sceneId(b, '甲'))
    expect([more.length, one!.title, one!.version]).toEqual([0, '模组', '1.0'])
    expect((await listed(b, one!.id)).sort()).toEqual([['冒险合集', 'Actor', '冒险里的角色'], ['冒险合集', 'Adventure', '整本冒险'], ['冒险合集', 'Macro', '脚本'], ['角色合集', 'Actor', '合集里的角色']].sort())
    const macro = (await b.map.packRecords(one!.id)).flatMap((g) => g.rows).find((r) => r.type === 'Macro')!
    expect((macro.value as Row).command).toBe('<script>alert(1)</script>')
  }, 60_000)
  it('同一个包分两次导：打开哪次的图只列哪次的；限知什么都不给', async () => {
    const b = await bench({})
    await place(b, '甲')
    await place(b, '乙')
    b.map.setSight('full')
    const a = b.map.packExtrasOf(sceneId(b, '甲')), c = b.map.packExtrasOf(sceneId(b, '乙'))
    expect([a.length, c.length]).toEqual([1, 1])
    expect(a[0]!.id).not.toBe(c[0]!.id)
    b.map.open(sceneId(b, '甲'))
    b.map.setSight('limited')
    expect(b.map.packExtrasOf(sceneId(b, '甲'))).toEqual([])
    expect(await b.map.packRecords(a[0]!.id)).toEqual([])
  }, 60_000)
  it('两次导进来的其余资料一模一样时只存一份，后导的那张图照样打得开它', async () => {
    const b = await bench({})
    await place(b, '甲')
    await place(b, '丙')
    b.map.setSight('full')
    const all = (b.raw() as Row).scenes.map((s: Row) => b.map.packExtrasOf(s._id).map((x) => x.id))
    expect(all).toEqual([all[0], all[0]])
    expect(all[0]).toHaveLength(1)
  }, 60_000)
})
