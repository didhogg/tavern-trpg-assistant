// 返修 Y1：中间文件夹改名以外的两件事：挪、删。纯函数，三层嵌套。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { moveChoices, planMove } from '../../src/ui/map-next/drop-plan'
import { mapModel, nodeOf } from '../../src/ui/map-next/tree-model'
import { folderContents, moveFolder, removeFolder } from '../../src/core/map/atlas'
import { readMap } from '../../src/core/map/data'

type Row = Record<string, unknown>
type Bench = Awaited<ReturnType<typeof bench>>
const folder = (id: string, parent: string | null, sort: number): Row => ({ _id: id, type: 'Scene', name: id, folder: parent, sort })
const scene = (id: string, at: string, sort: number, parent?: string): Row => ({ _id: id, name: id, folder: at, sort, levels: [], ...(parent ? { flags: { 'trpg-assistant': { parent } } } : {}) })
const block = (): Row => ({
  folders: [folder('A', null, 100), folder('B', null, 200), folder('one', 'A', 100), folder('two', 'one', 100), folder('empty', 'one', 200), folder('tail', 'A', 200)],
  // child 挂在 deep 下面、记的文件夹却是地图集根；loose 记在 two、挂在根上的 top 下面
  scenes: [scene('top', 'A', 100), scene('s1', 'one', 100), scene('s2', 'one', 200), scene('deep', 'two', 100), scene('child', 'A', 100, 'deep'), scene('loose', 'two', 100, 'top')],
  positions: [{ who: 'p', scene: 'deep' }], layers: [], journal: [],
})
const tree = (m: unknown): string[] => { const v = readMap(m).view; return [...v.folders.map((f) => `${f._id}<${f.folder ?? ''}`), ...v.scenes.map((s) => `${s._id}@${s.folder}`)].sort() }
const order = (m: unknown, parent: string): string[] => readMap(m).view.folders.filter((f) => f.folder === parent).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)).map((f) => f._id)

describe('中间文件夹', () => {
  it('装着什么：照树里显示的算（子地图跟着上级走）', () => {
    const got = folderContents(readMap(block()).view, 'one')
    expect([...got.folders].sort()).toEqual(['empty', 'one', 'two'])
    expect(got.scenes.map((s) => s._id).sort()).toEqual(['child', 'deep', 's1', 's2'])
  })
  it('挪到别的地图集：里面的全跟着走，挂在外面图下面的留给那张图', () => {
    const { map } = moveFolder(block(), 'one', { folder: 'B', before: null })
    expect(tree(map)).toEqual(tree(block()).map((x) => (x === 'one<A' ? 'one<B' : x === 'child@A' ? 'child@two' : x === 'loose@two' ? 'loose@A' : x)).sort())
  })
  it('同级排先后；原地不动 = 一字不改', () => {
    expect(order(moveFolder(block(), 'tail', { folder: 'A', before: 'one' }).map, 'A')).toEqual(['tail', 'one'])
    expect(moveFolder(block(), 'one', { folder: 'A', before: 'tail' }).map).toEqual(block())
  })
  it('不能放进自己或下级；地图集不归这里管', () => {
    for (const to of ['one', 'two', 'empty']) expect(() => moveFolder(block(), 'one', { folder: to, before: null })).toThrow('不能放进自己里面')
    expect(() => moveFolder(block(), 'A', { folder: 'B', before: null })).toThrow('找不到这个文件夹')
  })
  it('只删文件夹：子项上提一级、相对次序不变、不进未归类', () => {
    const { map } = removeFolder(block(), 'one', 'keep'), v = readMap(map).view
    expect(order(map, 'A')).toEqual(['two', 'empty', 'tail'])
    expect(v.scenes.filter((s) => s.folder === 'A').sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)).map((s) => s._id).filter((s) => s !== 'child')).toEqual(['top', 's1', 's2'])
    expect(v.scenes).toHaveLength(6)
  })
  it('连图一起删：树里在它下面的图和子文件夹都删，外面的不动，位置一起清', () => {
    const { map } = removeFolder(block(), 'one', 'delete')
    expect(tree(map)).toEqual(['A<', 'B<', 'loose@two', 'tail<A', 'top@A'])
    expect((map as { positions: unknown[] }).positions).toEqual([])
  })
})

describe('拖文件夹', () => {
  const view = readMap(block()).view
  const roots = mapModel({ atlases: [{ id: 'A', name: 'A' }, { id: 'B', name: 'B' }], folders: view.folders, scenes: new Map([['A', view.scenes]]), order: 'manual', inside: 'none' })
  const at = (key: string) => nodeOf(roots, key)!
  const plan = (from: string, to: string, zone: 'before' | 'into' | 'after', more = {}) => planMove({ order: 'manual', searching: false, roots, ...more }, at(from), at(to), zone)
  it('放进别的文件夹或地图集、同级排先后', () => {
    expect(plan('c:one', 'a:B', 'into')).toMatchObject({ ok: true, move: { do: 'folder', id: 'one', folder: 'B' } })
    expect(plan('c:tail', 'c:one', 'before')).toMatchObject({ ok: true, move: { folder: 'A', before: 'one' } })
    expect(plan('c:two', 'c:tail', 'into')).toMatchObject({ ok: true, move: { folder: 'tail' } })
  })
  it('不能进自己和下级、不能变成最外层；搜索和按名称排列时只能放进去', () => {
    expect(plan('c:one', 'c:two', 'into')).toMatchObject({ ok: false, why: '不能放进自己里面' })
    expect(plan('c:one', 'a:B', 'after')).toMatchObject({ ok: false })
    expect(plan('c:tail', 'c:one', 'before', { searching: true })).toMatchObject({ ok: false })
    expect(plan('c:tail', 'c:one', 'before', { order: 'name' })).toMatchObject({ ok: false })
    expect(plan('c:tail', 'c:one', 'into', { searching: true })).toMatchObject({ ok: true })
    expect(moveChoices(roots, at('c:one')).map((c) => [c.key, !!c.why, !!c.here])).toEqual([['a:A', false, true], ['c:one', true, false], ['c:two', true, false], ['c:empty', true, false], ['c:tail', false, false], ['a:B', false, false]])
  })
})

describe('store：挪、删都能一步撤销', () => {
  it.each([['挪', (b: Bench) => b.map.moveMapFolder('one', { folder: 'B', before: null })], ['只删文件夹', (b: Bench) => b.map.removeMapFolder('one', 'keep')], ['连图删', (b: Bench) => b.map.removeMapFolder('one', 'delete')]] as const)('%s', async (_name, act) => {
    const b = await bench({})
    b.touch((m: Row) => { Object.assign(m, block()) })
    const before = JSON.stringify(b.raw())
    const back = await b.map.tracked(async () => { await act(b) })
    expect(JSON.stringify(b.raw())).not.toBe(before)
    back!()
    expect(JSON.stringify(b.raw())).toBe(before)
  })
})
