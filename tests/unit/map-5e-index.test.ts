// P8-5E 双向索引（移植自 Foam graph.ts 的更新协议，测试写法照 graph-incremental.test.ts：增量结果必须等于从头重建）。
import { computed, shallowRef } from 'vue'
import { describe, expect, it } from 'vitest'
import { linkTag } from '../../src/core/map/note-tags'
import { NoteIndex, NoteIndexSync, noteKey, pageKey, type Connection } from '../../src/core/map/note-index'
import { refKey } from '../../src/core/map/refs'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const page = (id: string, entries: unknown[]): Row => ({ _id: id, name: id, type: 'text', flags: { [F]: { entries } } })
const note = (id: string, pages: Row[]): Row => ({ _id: id, name: id, pages, flags: { [F]: { manual: true } } })
const feat = (layer: string, id: string, properties: Row = {}): Row => ({ layer, f: { id, properties } })
const blockOf = (journal: Row[], layers: Row[] = [], scenes: Row[] = [], extra: Row = {}): Row => ({
  journal, scenes, ...extra,
  layers: layers.map((l) => ({ id: l.layer, scene: 'S', data: { features: [l.f] } })),
})
const snap = (ix: NoteIndex): string[] => [...ix.backlinks.values()].flat().map((c) => `${c.source} -> ${c.target} (${c.reason})`).sort()
const rebuilt = (b: Row): string[] => { const s = new NoteIndexSync(); s.sync(b); return snap(s.index) }
const F1 = refKey({ kind: 'feature', layer: 'L1', feature: 'f1' })

describe('双向索引：增量更新等于从头重建', () => {
  it('混合改动：改一页、加一篇、删一篇、改要素关联，每一步都和重建一致', () => {
    const s = new NoteIndexSync()
    let b = blockOf([note('A', [page('a1', ['见 ' + linkTag('乙', { kind: 'note', note: 'B' })])]), note('B', [page('b1', ['x'])])], [feat('L1', 'f1', { note: ['A'], relatedPlaces: ['L2/f2'] })])
    s.sync(b); expect(snap(s.index)).toEqual(rebuilt(b))
    b = blockOf([note('A', [page('a1', ['改了 ' + linkTag('丙', { kind: 'note', note: 'C', page: 'c1' })])]), note('B', [page('b1', ['x'])])], [feat('L1', 'f1', { note: ['A'], relatedPlaces: ['L2/f2'] })])
    s.sync(b); expect(snap(s.index)).toEqual(rebuilt(b))
    b = blockOf([note('A', [page('a1', ['空'])]), note('C', [page('c1', [linkTag('甲', { kind: 'note', note: 'A' })])])], [feat('L1', 'f1', { note: ['C'] })])
    s.sync(b); expect(snap(s.index)).toEqual(rebuilt(b))
    b = blockOf([], [])
    s.sync(b); expect(snap(s.index)).toEqual([])
  })
  it('同一目标多条依据、删一留一；循环引用不死循环', () => {
    const b = blockOf([note('A', [page('a1', [linkTag('乙', { kind: 'note', note: 'B' })])]), note('B', [page('b1', [linkTag('甲', { kind: 'note', note: 'A' })])])], [feat('L1', 'f1', { note: ['B'] })])
    const s = new NoteIndexSync(); s.sync(b)
    const into = s.index.backlinksOf(noteKey('B'))
    expect(into.map((x) => x.source).sort()).toEqual([F1, pageKey('A', 'a1')].sort())
    expect(s.index.backlinksOf(noteKey('A')).map((x) => x.source)).toEqual([pageKey('B', 'b1')])
    // 删掉正文那条，要素挂接那条还在
    s.sync(blockOf([note('A', [page('a1', ['无'])]), note('B', [page('b1', [linkTag('甲', { kind: 'note', note: 'A' })])])], [feat('L1', 'f1', { note: ['B'] })]))
    expect(s.index.backlinksOf(noteKey('B')).map((x) => x.reasons)).toEqual([['attach']])
  })
  it('同一持有者的原生挂接和扩展挂接互不覆盖；指定页和整篇分开', () => {
    const holder = { kind: 'feature', layer: 'L1', feature: 'f1' }
    const b = blockOf([note('A', [page('a1', []), page('a2', [])]), note('B', [page('b1', [])])], [feat('L1', 'f1', { note: ['B'] })], [], { noteLinks: [{ holder, note: 'A', page: 'a2' }] })
    const s = new NoteIndexSync(); s.sync(b)
    expect(s.index.backlinksOf(noteKey('B')).map((x) => x.source)).toEqual([F1])
    expect(s.index.backlinksOf(noteKey('A', 'a2')).map((x) => x.source)).toEqual([F1])
    expect(s.index.backlinksOf(noteKey('A', 'a1'))).toEqual([])
  })
  it('失联：目标不存在也保留边和来源，目标出现后不用改边；包外（ext）和本地同号不撞', () => {
    let have = new Set<string>()
    const s = new NoteIndexSync((t) => have.has(t))
    const ext = 'ext:%5B%22camp-X%22%2C%5B%22S1%22%5D%2C%22feature%22%2C%22LB%2FfB%22%5D'
    s.sync(blockOf([], [feat('L1', 'f1', { relatedPlaces: ['LB/fB', ext] })]))
    expect(s.index.placeholders.sort()).toEqual([ext, refKey({ kind: 'feature', layer: 'LB', feature: 'fB' })].sort())
    have = new Set([refKey({ kind: 'feature', layer: 'LB', feature: 'fB' })])
    expect(s.index.placeholders).toEqual([ext])
    expect(s.index.backlinksOf(ext).map((x) => x.source)).toEqual([F1])
  })
  it('限知：先过滤再合并，计数只数过滤后的；隐藏来源在全量里仍然看得到（删除前检查用）', () => {
    const b = blockOf([note('A', [page('a1', [linkTag('乙', { kind: 'note', note: 'T' })]), page('a2', [linkTag('乙', { kind: 'note', note: 'T' })])])], [])
    const s = new NoteIndexSync(); s.sync(b)
    const hidden = (c: Connection): boolean => c.at?.page !== 'a2'
    expect(s.index.backlinksOf(noteKey('T'), hidden).map((x) => x.at)).toEqual([[{ note: 'A', page: 'a1' }]])
    expect(s.index.backlinksOf(noteKey('T'), () => false)).toEqual([])
    expect(s.index.incoming(noteKey('T'))).toHaveLength(2)
  })
  it('改一页不会反复扫描全战役：第二次同步只重算换过的那一份', () => {
    const pages = Array.from({ length: 30 }, (_, i) => page(`p${i}`, ['x']))
    const j = [note('A', pages)]
    const s = new NoteIndexSync(); s.sync(blockOf(j))
    expect(s.parses).toBe(30)
    const j2 = [{ ...j[0]!, pages: pages.map((p, i) => (i === 7 ? page('p7', [linkTag('y', { kind: 'note', note: 'Z' })]) : p)) }]
    s.sync(blockOf(j2))
    expect(s.parses).toBe(31)
    expect(s.index.backlinksOf(noteKey('Z')).map((x) => x.source)).toEqual([pageKey('A', 'p7')])
  })
})

describe('边变了，用到它的地方当场知道（Vue 的 computed 交回同一个对象就当没变）', () => {
  const block = shallowRef<Record<string, unknown>>({ journal: [{ _id: 'N', name: '甲', pages: [{ _id: 'p', name: '一', flags: { 'trpg-assistant': { entries: ['字'] } } }] }], layers: [{ id: 'L', data: { features: [{ id: 'f', properties: { name: '旧塔' } }] } }], scenes: [{ _id: 'S', name: '图' }] })
  const sync = new NoteIndexSync()
  const index = computed(() => sync.sync(block.value))
  let runs = 0
  const attached = computed(() => { runs++; return index.value.incoming(noteKey('N')).filter((c) => c.reason === 'attach').length })
  const props = (p: Record<string, unknown>): void => { block.value = { ...block.value, layers: [{ id: 'L', data: { features: [{ id: 'f', properties: p }] } }] } }
  it('放一篇到地点上：依赖它的 computed 变了；拿掉也变', () => {
    expect(attached.value).toBe(0); props({ name: '旧塔', note: ['N'] }); expect(attached.value).toBe(1); props({ name: '旧塔' }); expect(attached.value).toBe(0)
  })
  it('只改名字、只改正文里和链接无关的字：还是同一个壳，后面的不重算', () => {
    const shell = index.value, n = runs
    props({ name: '新塔' }); expect(attached.value).toBe(0)
    block.value = { ...block.value, journal: [{ _id: 'N', name: '甲', pages: [{ _id: 'p', name: '一', flags: { 'trpg-assistant': { entries: ['改了字'] } } }] }] }; expect(attached.value).toBe(0)
    expect(index.value).toBe(shell); expect(runs).toBe(n)
  })
})
