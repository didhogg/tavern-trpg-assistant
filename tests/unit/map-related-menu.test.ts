// 【关联】一条的 ⋯（稿 §5.9.7 的三张菜单）和两头一起改（稿 §5.9.19 第 5、8、15 条）。
import { describe, expect, it } from 'vitest'
import { linksOf, type LinkItem, type LinksCtx } from '../../src/core/map/links-of'
import { refKey, type HolderRef } from '../../src/core/map/refs'
import { addRelsTo, dropRelTo, relEnvOf, relsIn, setRelTo, undoRel } from '../../src/core/map/rel-edit'
import { relMenu, toOf } from '../../src/ui/map-next/related/rel-menu'

type Row = Record<string, unknown>
const TAVERN: HolderRef = { kind: 'feature', layer: 'p', feature: 'a' }, POTION: HolderRef = { kind: 'entry', set: 'cn-official', prop: 'item', hash: 'potion_dmg' }
const quote = { note: 'n', page: 'p', quote: '柜台下有三瓶。' }
const show = (i: LinkItem, why = ''): string => relMenu(i, why).map((m) => `${m.sep ? '｜' : ''}${m.checked ? '✓' : ''}${m.label}${m.disabled ? `（${m.reason}）` : ''}`).join(' ')

describe('菜单', () => {
  const key = refKey(POTION), added = { to: POTION, at: 0 }
  it('你加的：改说明、设为秘密、去掉；又被提到也是这一份', () => { expect(show({ key, added, mentions: [] })).toBe('改说明 设为秘密 ｜去掉'); expect(show({ key, added: { ...added, secret: true }, mentions: [quote] })).toBe('改说明 ✓设为秘密 ｜去掉') })
  it('只有笔记提到的：没有去掉', () => expect(show({ key, mentions: [quote] })).toBe('看是哪几句 留在这里'))
  it('笔记没有菜单；网址、提到的资料都能留下，笔记不能', () => {
    expect(show({ key: '["note","n",null]', mentions: [quote], back: true })).toBe(''); expect(toOf({ key: '["note","n",null]', mentions: [] })).toBeNull()
    expect(toOf({ key: 'url:https://a.b/c', mentions: [quote] })).toEqual({ kind: 'url', url: 'https://a.b/c' }); expect(toOf({ key, mentions: [quote] })).toEqual(POTION)
  })
  it('只读：改动的几项变灰，写原因；看是哪几句照样能点', () => { expect(show({ key, added, mentions: [] }, '只读')).toBe('改说明（只读） 设为秘密（只读） ｜去掉（只读）'); expect(show({ key, mentions: [quote] }, '只读')).toBe('看是哪几句 留在这里（只读）') })
})

describe('以前绑在地点上的资料', () => {
  it('能留下，也能去掉', () => expect(show({ key: refKey(POTION), bound: ['{@item 药水|DMG}'], mentions: [] })).toBe('留在这里 ｜去掉'))
  it('只删点的那一个标签，同一格里别的留着；又加过的一起去掉；撤销逐字回去', () => {
    const m: Row = { scenes: [], layers: [{ id: 'p', scene: 's', name: '地点', data: { features: [{ id: 'a', properties: { name: '黑龙酒馆', libRefs: ['{@item 药水|DMG}', '{@creature 地精|MM}'] } }] } }], relLinks: [{ holder: TAVERN, type: 'entity', to: POTION }] }
    const p = dropRelTo(m, relEnvOf(() => m), TAVERN, POTION, ['{@item 药水|DMG}']), env = relEnvOf(() => p.map)
    expect(env.props(TAVERN)?.libRefs).toEqual(['{@creature 地精|MM}']); expect(relsIn(p.map, env, TAVERN)).toEqual([]); expect(JSON.stringify(undoRel(p.map, p))).toBe(JSON.stringify(m))
  })
})

describe('两头是同一条', () => {
  const empty: Row = { scenes: [], layers: [{ id: 'p', scene: 's', name: '地点', data: { features: [{ id: 'a', properties: { name: '黑龙酒馆' } }] } }] }
  const envOf = (m: Row): ReturnType<typeof relEnvOf> => relEnvOf(() => m), rels = (m: Row, h: HolderRef): unknown[] => relsIn(m, envOf(m), h).map((r) => [refKey(r.other as HolderRef), r.say ?? '', !!r.secret])
  const seen = (m: Row, h: HolderRef, full: boolean): number => linksOf(h, { full, rels: (x) => relsIn(m, envOf(m), x), bound: () => [], held: () => [], pages: () => [], entries: () => null, mentioners: () => [], entryOf: () => null, visible: () => true } satisfies LinksCtx).length
  it('从酒馆加，从药水那头改说明、设秘密、去掉，两头都跟着；一步步撤销回去', () => {
    const a = addRelsTo(empty, envOf(empty), TAVERN, [POTION]).map, b = setRelTo(a, envOf(a), POTION, TAVERN, { say: '藏在柜台下面' }), c = setRelTo(b.map, envOf(b.map), POTION, TAVERN, { secret: true }), d = dropRelTo(c.map, envOf(c.map), POTION, TAVERN)
    expect(rels(b.map, TAVERN)).toEqual([[refKey(POTION), '藏在柜台下面', false]]); expect(rels(b.map, POTION)).toEqual([[refKey(TAVERN), '藏在柜台下面', false]])
    for (const h of [TAVERN, POTION]) { expect(seen(c.map, h, true)).toBe(1); expect(seen(c.map, h, false)).toBe(0); expect(seen(d.map, h, true)).toBe(0) }
    const back = undoRel(undoRel(undoRel(d.map, d), c), b); expect(JSON.stringify(back)).toBe(JSON.stringify(a))
  })
  it('两头各加一次，只有一条', () => { const a = addRelsTo(empty, envOf(empty), TAVERN, [POTION]).map, b = addRelsTo(a, envOf(a), POTION, [TAVERN]); expect(b.rel).toBeNull(); expect(rels(a, TAVERN)).toHaveLength(1) })
})
