// P8-5E 挂接写入：一条关系只有一个写入位置，换范围明确替换，同次提交补页号。
import { describe, expect, it } from 'vitest'
import { heldBy, setHolderScope } from '../../src/core/map/note-attach'
import { pageIdsOf } from '../../src/core/map/journal'
import { readNoteLinks } from '../../src/core/map/note-links'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const note = (id: string, pages: Row[]): Row => ({ _id: id, name: id, pages, flags: { [F]: { manual: true } } })
const base = (): Row => ({
  scenes: [{ _id: 'S', name: '图', journal: null }, { _id: 'S2', name: '图二', journal: 'OTHER' }],
  layers: [{ id: 'L', scene: 'S', name: '点', data: { features: [{ id: 'f', properties: { name: '酒馆' } }] } }],
  journal: [note('N', [{ _id: 'p1', name: '一' }, { _id: 'p2', name: '二' }, { name: '无号页' }]), note('M', [{ _id: 'm1', name: 'm' }]), note('OTHER', [{ _id: 'o1', name: 'o' }])],
})
let n = 0
const deps = (native: string[] = []) => ({ newId: () => `new${++n}`, nativeNotes: () => native })
const feature = { kind: 'feature', layer: 'L', feature: 'f' } as const
const props = (b: Row): Row => ((b.layers as Row[])[0]!.data as { features: Array<{ properties: Row }> }).features[0]!.properties

describe('要素', () => {
  it('整篇写原生槽，不进扩展；指定页写扩展并把原生槽那条同次拿掉；再换回整篇扩展清掉，不留两处', () => {
    let b = setHolderScope(base(), feature, 'N', 'whole', deps())
    expect(props(b).note).toEqual(['N']); expect(b.noteLinks ?? []).toEqual([])
    b = setHolderScope(b, feature, 'N', ['p2'], deps(['N']))
    expect(props(b).note ?? []).toEqual([]); expect(readNoteLinks(b.noteLinks)).toEqual([{ holder: feature, note: 'N', page: 'p2' }])
    b = setHolderScope(b, feature, 'N', 'whole', deps([]))
    expect(props(b).note).toEqual(['N']); expect(readNoteLinks(b.noteLinks)).toEqual([])
    b = setHolderScope(b, feature, 'N', null, deps(['N']))
    expect(props(b).note ?? []).toEqual([]); expect(readNoteLinks(b.noteLinks)).toEqual([])
  })
  it('重复提交幂等；同一持有者同一篇不会既整篇又指定页；其他笔记不受影响', () => {
    let b = setHolderScope(base(), feature, 'N', ['p1'], deps())
    b = setHolderScope(b, feature, 'N', ['p1'], deps())
    b = setHolderScope(b, feature, 'M', 'whole', deps())
    expect(readNoteLinks(b.noteLinks)).toHaveLength(1)
    expect(props(b).note).toEqual(['M'])
    expect(heldBy(b, feature, () => ['M'])).toEqual([{ note: 'M', scope: 'whole' }, { note: 'N', scope: ['p1'] }])
  })
})

describe('地图', () => {
  it('主槽空：整篇 / 单页写 Scene.journal（+ journalEntryPage）；主槽被另一篇占着：追加的走扩展，不覆盖首篇', () => {
    let b = setHolderScope(base(), { kind: 'scene', scene: 'S' }, 'N', ['p2'], deps())
    expect((b.scenes as Row[])[0]).toMatchObject({ journal: 'N', journalEntryPage: 'p2' })
    expect(readNoteLinks(b.noteLinks)).toEqual([])
    b = setHolderScope(b, { kind: 'scene', scene: 'S' }, 'M', 'whole', deps())
    expect((b.scenes as Row[])[0]).toMatchObject({ journal: 'N', journalEntryPage: 'p2' })
    expect(readNoteLinks(b.noteLinks)).toEqual([{ holder: { kind: 'scene', scene: 'S' }, note: 'M' }])
    // 主笔记改成两页：还排在最前面，所以第一页仍是主笔记，第二页跟在它后面、排在 M 前面（单元 2 指令 §2.3：主笔记永远是第一篇，先后不变）
    b = setHolderScope(b, { kind: 'scene', scene: 'S' }, 'N', ['p1', 'p2'], deps())
    expect((b.scenes as Row[])[0]).toMatchObject({ journal: 'N', journalEntryPage: 'p1' })
    expect(readNoteLinks(b.noteLinks).map((l) => [l.note, l.page ?? null])).toEqual([['N', 'p2'], ['M', null]])
    // 解除后原生槽仍空、旧关系不复活
    b = setHolderScope(b, { kind: 'scene', scene: 'S' }, 'N', null, deps())
    expect(heldBy(b, { kind: 'scene', scene: 'S' }, () => []).map((h) => h.note)).toEqual(['M'])
  })
})

describe('人物、物品、条目、图块：只走扩展', () => {
  it('两件同类物品各挂各的（物品编号区分）；条目用 set/prop/hash', () => {
    const a = { kind: 'item', actor: 'A1', item: 'i1' } as const, c = { kind: 'item', actor: 'A1', item: 'i2' } as const
    let b = setHolderScope(base(), a, 'N', 'whole', deps())
    b = setHolderScope(b, c, 'M', 'whole', deps())
    b = setHolderScope(b, { kind: 'entry', set: 'dnd', prop: 'monster', hash: 'goblin' }, 'N', ['p1'], deps())
    b = setHolderScope(b, { kind: 'embedded', scene: 'S', field: 'tiles', id: 't1' }, 'N', 'whole', deps())
    expect(readNoteLinks(b.noteLinks)).toHaveLength(4)
    expect(heldBy(b, a, () => [])).toEqual([{ note: 'N', scope: 'whole' }])
    expect(heldBy(b, c, () => [])).toEqual([{ note: 'M', scope: 'whole' }])
  })
})

describe('页号', () => {
  it('指定页用到临时页号：同次提交给原页补真编号；原页已变拒绝；不存在的页拒绝', () => {
    const b0 = base()
    const temp = pageIdsOf((b0.journal as Row[])[0])
    expect(temp).toEqual(['p1', 'p2', '#2'])
    const b = setHolderScope(b0, feature, 'N', ['#2'], { ...deps(), expectPages: temp })
    const real = pageIdsOf((b.journal as Row[])[0])[2]!
    expect(real.startsWith('#')).toBe(false)
    expect(readNoteLinks(b.noteLinks)).toEqual([{ holder: feature, note: 'N', page: real }])
    expect(() => setHolderScope(b0, feature, 'N', ['#2'], { ...deps(), expectPages: ['p1'] })).toThrow(/已经变了/)
    expect(() => setHolderScope(b0, feature, 'N', ['nope'], deps())).toThrow(/不在这篇笔记里/)
    expect(() => setHolderScope(b0, feature, 'NONE', 'whole', deps())).toThrow(/不存在/)
  })
})

import { deleteNoteIn, deletePageIn } from '../../src/core/map/journal'

describe('删笔记 / 删页：摘掉可写挂接，不跳页、不扩大', () => {
  const rich = (): Row => ({
    ...base(),
    scenes: [{ _id: 'S', name: '图', journal: 'N', journalEntryPage: 'p2', notes: [{ _id: 'pin', entryId: 'N', pageId: 'p2' }, { _id: 'pin2', entryId: 'M', pageId: null }] }],
    sources: [{ id: 'src1', edits: { 'a,1': { properties: { note: ['N', 'M'] } } } }],
    noteLinks: [{ holder: feature, note: 'N', page: 'p1' }, { holder: { kind: 'actor', actor: 'A1' }, note: 'N' }, { holder: feature, note: 'M' }],
  })
  it('删整篇：主槽、图钉、来源修改、扩展挂接都摘掉，别的笔记原样', () => {
    const r = deleteNoteIn(rich(), 'N')
    expect((r.journal as Row[]).map((j) => j._id)).toEqual(['M', 'OTHER'])
    expect((r.scenes as Row[])[0]).toMatchObject({ journal: null, journalEntryPage: null })
    expect(((r.scenes as Row[])[0]!.notes as Row[])).toEqual([{ _id: 'pin', entryId: null, pageId: null }, { _id: 'pin2', entryId: 'M', pageId: null }])
    expect(((r.sources as Row[])[0]!.edits as Row)['a,1']).toEqual({ properties: { note: ['M'] } })
    expect(readNoteLinks(r.noteLinks)).toEqual([{ holder: feature, note: 'M' }])
  })
  it('删一页：只摘指向这一页的；指定页丢了主槽清空而不是跳到第一页或变整篇；整篇挂接不受影响', () => {
    const r = deletePageIn(rich(), 'N', 'p2')
    expect((r.scenes as Row[])[0]).toMatchObject({ journal: null, journalEntryPage: null })
    expect(readNoteLinks(r.noteLinks)).toHaveLength(3)
    const r1 = deletePageIn(rich(), 'N', 'p1')
    expect(readNoteLinks(r1.noteLinks).map((l) => `${l.note}/${l.page ?? ''}`)).toEqual(['N/', 'M/'])
    expect((r1.scenes as Row[])[0]).toMatchObject({ journal: 'N', journalEntryPage: 'p2' })
    expect(() => deletePageIn(r1, 'M', 'm1')).toThrow(/最后一页/)
  })
})

import { outsideAttachments } from '../../src/core/map/library/export'

describe('导出页：包外挂接说明', () => {
  it('只数带走的笔记上、挂在人物 / 物品 / 资料条目上的；关掉地图笔记的图不算', () => {
    const b: Row = {
      scenes: [{ _id: 'S', name: 'a', journal: 'N' }, { _id: 'T', name: 'b', journal: 'M' }], layers: [], journal: [note('N', [{ _id: 'p', name: 'p' }]), note('M', [{ _id: 'm', name: 'm' }])],
      noteLinks: [{ holder: { kind: 'actor', actor: 'A' }, note: 'N' }, { holder: { kind: 'item', actor: 'A', item: 'i' }, note: 'N' }, { holder: { kind: 'entry', set: 's', prop: 'p', hash: 'h' }, note: 'M' }, { holder: { kind: 'scene', scene: 'S' }, note: 'N' }],
    }
    expect(outsideAttachments(b, [{ id: 'S', base: false, notes: true, state: false }])).toEqual({ actor: 1, item: 1, entry: 0 })
    expect(outsideAttachments(b, [{ id: 'S', base: false, notes: false, state: false }, { id: 'T', base: false, notes: true, state: false }])).toEqual({ actor: 0, item: 0, entry: 1 })
  })
})
