// P8-5E 【相关】：多依据、删一留一、先过滤再合并、一层展开、失联单列。
import { describe, expect, it } from 'vitest'
import { NoteIndexSync, noteKey, pageKey } from '../../src/core/map/note-index'
import { groupRelated, relatedOf, type RelCtx } from '../../src/core/map/note-related'
import { linkTag } from '../../src/core/map/note-tags'
import { refKey } from '../../src/core/map/refs'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const page = (id: string, entries: unknown[]): Row => ({ _id: id, name: id, type: 'text', flags: { [F]: { entries } } })
const note = (id: string, pages: Row[]): Row => ({ _id: id, name: id, pages, flags: { [F]: { manual: true } } })
const me = { kind: 'feature', layer: 'L1', feature: 'f1' } as const
const other = { kind: 'feature', layer: 'L2', feature: 'f2' } as const
const bonnie = refKey({ kind: 'actor', actor: 'p1' })
function setup(block: Row, hide: { pages?: string[]; holders?: string[]; targets?: string[] } = {}) {
  const s = new NoteIndexSync(); s.sync(block)
  const ctx: RelCtx = { index: s.index, pageVisible: (n, p) => !(hide.pages ?? []).includes(`${n}/${p}`), holderVisible: (k) => !(hide.holders ?? []).includes(k), targetVisible: (k) => !(hide.targets ?? []).includes(k) }
  return ctx
}
const block = (): Row => ({
  scenes: [], layers: [
    { id: 'L1', scene: 'S', data: { features: [{ id: 'f1', properties: { note: ['N'], relatedPlaces: ['L2/f2'] } }] } },
    { id: 'L2', scene: 'S', data: { features: [{ id: 'f2', properties: { relatedPlaces: ['L1/f1'] } }] } },
  ],
  journal: [note('N', [page('a', ['老板是 ' + linkTag('邦妮', { kind: 'person', person: 'p1' })]), page('b', ['秘密：' + linkTag('邦妮', { kind: 'person', person: 'p1' }), '{@area 酒窖|L2/f2}'])]), note('M', [page('m1', ['提到 {@area 酒馆|L1/f1}'])])],
})

describe('相关', () => {
  it('手动、挂接笔记里的引用（一层）、被提到、被关联分开列，同一目标合并多条依据并保留来源页', () => {
    const items = relatedOf(refKey(me), setup(block()))
    const get = (t: string) => items.find((i) => i.target === t)!
    expect(get(refKey(other)).sources.map((s) => s.reason).sort()).toEqual(['linked', 'manual', 'mention'].sort())
    expect(get(bonnie).sources.map((s) => `${s.reason}:${s.at?.page}`).sort()).toEqual(['mention:a', 'mention:b'])
    expect(get(noteKey('M', 'm1')).sources).toEqual([{ reason: 'mentioned', at: { note: 'M', page: 'm1' } }])
    expect(groupRelated(items).map((g) => g.group.id)).toEqual(['place', 'person', 'note'])
  })
  it('先过滤再合并：秘密页那条依据不出现，只剩另一条；整个目标被限知藏起来就连存在都不返回', () => {
    const items = relatedOf(refKey(me), setup(block(), { pages: ['N/b'] }))
    expect(items.find((i) => i.target === bonnie)!.sources.map((s) => s.at?.page)).toEqual(['a'])
    expect(items.find((i) => i.target === refKey(other))!.sources.map((s) => s.reason).sort()).toEqual(['linked', 'manual'])
    const hidden = relatedOf(refKey(me), setup(block(), { targets: [refKey(other)], holders: [] }))
    expect(hidden.find((i) => i.target === refKey(other))).toBeUndefined()
    const noPages = relatedOf(refKey(me), setup(block(), { pages: ['N/a', 'N/b', 'M/m1'] }))
    expect(noPages.map((i) => i.target)).toEqual([refKey(other)])
  })
  it('失联（包外 ext）单列；指定页挂接只展开那一页', () => {
    const b = block()
    ;(b.layers as Row[])[0] = { id: 'L1', scene: 'S', data: { features: [{ id: 'f1', properties: { relatedPlaces: ['ext:%5B%22C%22%5D'] } }] } }
    ;(b as Row).noteLinks = [{ holder: me, note: 'N', page: 'b' }]
    const items = relatedOf(refKey(me), setup(b))
    expect(items.map((i) => i.group)).toContain('lost')
    expect(items.find((i) => i.target === bonnie)!.sources.map((s) => s.at?.page)).toEqual(['b'])
    void pageKey
  })
})

import { relatedOfNote } from '../../src/core/map/note-related'
import { NoteIndexSync as Sync } from '../../src/core/map/note-index'
import { linkTag as tag } from '../../src/core/map/note-tags'
describe('笔记自己的相关（虚拟页）', () => {
  it('这篇可见页里链接的对象按登记分组、带出处页；秘密页里的不出来；自己链自己不算', () => {
    const F = 'trpg-assistant'
    const block = { scenes: [], layers: [], journal: [{ _id: 'N', name: 'N', flags: { [F]: { manual: true } }, pages: [
      { _id: 'a', name: 'a', flags: { [F]: { entries: [`见 ${tag('杜南', { kind: 'person', person: 'p1' })} 与 ${tag('我', { kind: 'note', note: 'N', page: 'a' })}`] } } },
      { _id: 'b', name: 'b', flags: { [F]: { secret: true, entries: [tag('秘密人', { kind: 'person', person: 'p2' })] } } },
    ] }] }
    const s = new Sync(); s.sync(block as never)
    const ctx = { index: s.index, pageVisible: (_n: string, p: string) => p === 'a', holderVisible: () => true, targetVisible: () => true }
    const got = relatedOfNote('N', ['a', 'b'], ctx)
    expect(got.map((i) => [i.group, i.info.kind, i.sources[0]!.at?.page])).toEqual([['person', 'actor', 'a']])
  })
})
