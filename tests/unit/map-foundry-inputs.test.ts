// 单元 3 · B2：模组 → 导入材料。全选还原得回原记录；每一篇日志都在；副本只出一次。
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { analyzeFoundry, selectDocuments, selectedOriginals, type FoundryPackage } from '../../src/core/map/content/foundry-package'
import { packageInputs, restorePackage, type PackInputs } from '../../src/core/map/content/foundry-inputs'
import { files, folder, id, lines, SAMPLES } from '../helpers/foundry-fixtures'

const scene = (n: string, x: Record<string, unknown> = {}) => ({ _id: id(n), name: n, width: 100, ...x })
const journal = (n: string, x: Record<string, unknown> = {}) => ({ _id: id(n), name: n, pages: [{ _id: id(`${n}p`), name: '页', type: 'text', text: { content: '正文' } }], ...x })
const manifest = { id: 'mod', title: '模组', version: '1.0', packs: [{ name: 'maps', label: '地图', type: 'Scene', path: 'packs/maps.db' }, { name: 'notes', label: '日志', type: 'JournalEntry', path: 'packs/notes.db' }, { name: 'book', label: '冒险', type: 'Adventure', path: 'packs/book.db' }] }
const tree = () => files({
  'mod/module.json': manifest,
  'mod/packs/maps.db': lines(scene('甲', { background: { src: 'modules/mod/img/a.webp' }, notes: [{ _id: id('n1'), entryId: id('钉着的') }] }), scene('乙', { background: { src: 'modules/mod/img/b.webp' } })),
  'mod/packs/notes.db': lines(journal('钉着的'), journal('没图钉的'), journal('图片页', { pages: [{ _id: id('ip'), name: '图', type: 'image', src: 'modules/mod/img/n.webp' }] })),
  'mod/packs/book.db': lines({ _id: id('书'), name: '书', scenes: [scene('甲', { background: { src: 'modules/mod/img/a.webp' }, notes: [{ _id: id('n1'), entryId: id('钉着的') }] })], journal: [journal('书里的'), journal('钉着的')], actors: [{ _id: id('角色'), name: '角色', img: 'modules/mod/img/c.webp' }] }),
  'mod/img/a.webp': 'A', 'mod/img/b.webp': 'B', 'mod/img/c.webp': 'C', 'mod/img/n.webp': 'N', 'mod/img/unused.webp': 'U', 'mod/script.js': 'x',
})
const sources = (got: PackInputs) => new Map([...got.scenes, ...got.notes].map((s) => [s.uid, s.value]))
const originals = (p: FoundryPackage, maps: 'all' | string[], extras = false) => [...selectedOriginals(p, selectDocuments(p, { maps, extras })!)].map((x) => x.value)

describe('packageInputs', () => {
  it('全选：还原 = 原记录、次序一致；每一篇日志都在（副本只一篇）；场景只出一次', async () => {
    const p = (await analyzeFoundry(tree())).packages[0]!, got = packageInputs(p, selectDocuments(p, { maps: 'all' })!)
    expect(restorePackage(got.extras, sources(got))).toEqual(originals(p, 'all'))
    expect(got.scenes.map((s) => s.value.name)).toEqual(['甲', '乙'])
    // 次序 = 作者的：按合集、合集里的先后
    expect(got.notes.map((s) => s.value.name)).toEqual(['钉着的', '没图钉的', '图片页', '书里的'])
    expect(got.notes.length).toBe(p.notes.length)
    expect(got.notes.find((n) => n.value.name === '图片页')!.files).toEqual(['img/n.webp'])
    expect(got.scenes[0]!.refs).toEqual({ 'modules/mod/img/a.webp': 'img/a.webp' })
    // 各份清单合起来 = A 的清单，一份不少；没人引用的不在任何一张图里
    const every = [...got.scenes, ...got.notes].flatMap((s) => s.files)
    expect([...new Set([...every, ...got.files])].sort()).toEqual([...selectDocuments(p, { maps: 'all' })!.files].sort())
    expect(got.scenes.flatMap((s) => s.files)).not.toContain('img/unused.webp')
    expect(got.files).toEqual(expect.arrayContaining(['img/unused.webp', 'img/c.webp']))
  })
  it('作者的文件夹树和次序照原样；两个图钉指同一篇的不同页，那一篇只进一次', async () => {
    const pages = ['一', '二'].map((n) => ({ _id: id(`${n}页`), name: n, type: 'text', text: { content: n } }))
    const p = (await analyzeFoundry(files({ 'm/module.json': { id: 'm', title: 'M', version: '1', packs: [{ name: 'book', label: '冒险', type: 'Adventure', path: 'packs/b.db' }] }, 'm/packs/b.db': lines({ _id: id('书'), name: '书',
      folders: [{ _id: id('章'), name: '第一章', type: 'JournalEntry', folder: null }, { _id: id('节'), name: '第一节', type: 'JournalEntry', folder: id('章') }],
      scenes: [scene('甲', { notes: pages.map((x) => ({ _id: id(`钉${x.name}`), entryId: id('乙篇'), pageId: x._id })) })],
      journal: [journal('乙篇', { folder: id('节'), pages }), journal('甲篇', { folder: id('章') }), journal('丙篇')] }) }))).packages[0]!
    const got = packageInputs(p, selectDocuments(p, { maps: 'all', extras: true })!)
    type Node = { kind: string; name: string; children?: Node[] }
    const shape = (l: Node[]): unknown[] => l.map((x) => (x.children?.length ? [x.name, shape(x.children)] : x.name))
    expect(shape(got.relations.noteTree as Node[])).toEqual([['冒险', [['书', [['第一章', [['第一节', [['乙篇', ['一', '二']]]], ['甲篇', ['页']]]], ['丙篇', ['页']]]]]]])
    expect(got.notes.map((n) => n.value.name)).toEqual(['乙篇', '甲篇', '丙篇'])
    expect(got.relations.links.filter((l) => l.field.endsWith('entryId')).map((l) => l.to)).toEqual([got.notes[0]!.uid, got.notes[0]!.uid])
    expect((got.scenes[0]!.value.notes as Array<{ pageId: string }>).map((n) => n.pageId)).toEqual(pages.map((x) => x._id))
  })
  it('只选一张：只带它用到的日志，别的图不出现；勾余料带上其余日志；都能还原', async () => {
    const p = (await analyzeFoundry(tree())).packages[0]!, a = p.maps.find((m) => m.name === '甲')!.record
    const only = packageInputs(p, selectDocuments(p, { maps: [a] })!)
    expect([only.scenes.map((s) => s.value.name), only.notes.map((s) => s.value.name)]).toEqual([['甲'], ['钉着的']])
    expect(restorePackage(only.extras, sources(only))).toEqual(originals(p, [a]))
    expect(JSON.stringify(only.extras) + JSON.stringify(only.files)).not.toContain('b.webp')
    const rest = packageInputs(p, selectDocuments(p, { maps: [a], extras: true })!)
    expect(rest.notes.map((s) => s.value.name).sort()).toEqual(['书里的', '图片页', '没图钉的', '钉着的'])
    expect(restorePackage(rest.extras, sources(rest))).toEqual(originals(p, [a], true))
  })
})

const DIRS = ['v9写法-Murkwurst六边形和棋子/murkwurst-is-burning-HEAD'].map((d) => join(SAMPLES, d))
describe.skipIf(!DIRS.every((d) => existsSync(d)))('真实包', () => {
  it('全选：笔记篇数 = 去重后的日志篇数，还原一条不差', async () => {
    for (const dir of DIRS) {
      const p = (await analyzeFoundry(await folder(dir))).packages[0]!, sel = selectDocuments(p, { maps: 'all' })!, got = packageInputs(p, sel)
      expect([got.scenes.length, got.notes.length]).toEqual([p.maps.length, p.notes.length])
      expect(restorePackage(got.extras, sources(got))).toEqual([...selectedOriginals(p, sel)].map((x) => x.value))
    }
  })
})
