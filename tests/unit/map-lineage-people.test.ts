// 人物、物品带到别的战役（单元 3 §2.5）：留着断链，名字、说明、秘密一样不少；带回原来的战役自动接上；认不准的不接。
//   走真的出包、存到地图库、放进战役。断链里写着什么在这里自己解开来看，不问实现。
import { createPinia, setActivePinia } from 'pinia'
import { computed } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { countPeople, extWhy, localIndex, parseExt, peopleOut, type Lineage } from '../../src/core/map/lineage'
import { peopleNames } from '../../src/core/map/lineage-names'
import { docsOfMap } from '../../src/core/map/library/docs'
import { readSourceMaps } from '../../src/core/map/library/campaign-copy'
import { peopleLinks, sliceForExport } from '../../src/core/map/library/export'
import { buildSave } from '../../src/core/map/library/save'
import { readRelLinks } from '../../src/core/map/note-links'
import { mentionKeys } from '../../src/core/map/note-mentions'
import type { BaseDocs, Doc } from '../../src/core/map/overlay'
import { refKey } from '../../src/core/map/refs'
import { addRelsTo, relEnvOf, relsIn, swapRelTo, undoRel } from '../../src/core/map/rel-edit'
import { useMapOverlay } from '../../src/stores/map-overlay'

const F = 'trpg-assistant', id = (s: string): string => s.padEnd(16, '0'), S = id('scene'), S2 = id('scene2'), UP = id('up')
const A: Lineage = { campaign: 'A', saves: ['a1'] }, B: Lineage = { campaign: 'B', saves: ['b1'] }
const spot = { kind: 'feature', layer: id('layer'), feature: 'f1' }, far = { kind: 'feature', layer: id('layer2'), feature: 'g1' }, who = { kind: 'actor', actor: 'k5' }, sword = { kind: 'item', actor: 'k5', item: 'k8' }, book = { kind: 'entry', set: 'cn', prop: 'item', hash: 'x_dmg' }
/** 人物数据：k5 叫什么、手里那把叫什么。 */
const people = (name = '杜南', item = '银钥匙', more: Doc[] = []): Doc => ({ actors: [{ id: 'k5', name, doc: { name, items: [{ _id: 'k8', name: item }] } }, ...more] })
const TEXT = ['找{@link 杜南|trpg:person/k5}拿{@b {@link 银钥匙|trpg:item/k5/k8}}，看{@link 药水|trpg:entry/cn/item/x_dmg}。', { type: 'trpgCard', ref: 'trpg:person/k5', name: '杜南', view: 'full' }, { type: 'trpgCard', ref: 'trpg:item/k5/k8', name: '银钥匙' }, { type: 'trpgText', runs: [{ t: '去问' }, { t: '杜南', to: 'trpg:person/k5', m: ['b'] }, { t: '吧' }] }]
const block = (): Doc => ({
  folders: [{ _id: id('atlas'), name: '集', type: 'Scene', folder: null, sort: 1 }], sources: [],
  scenes: [{ _id: S, name: '酒馆', folder: id('atlas'), sort: 1, levels: [{ _id: id('level'), name: '一层' }, { _id: UP, name: '二层' }], flags: { [F]: {} } }, { _id: S2, name: '码头', folder: id('atlas'), sort: 2, levels: [{ _id: id('level2'), name: '一层' }], flags: { [F]: {} } }],
  layers: [{ id: spot.layer, scene: S, name: '点', fields: { name: 'name' }, data: { features: [{ id: 'f1', properties: { name: '吧台', note: [id('note')] } }] } }, { id: far.layer, scene: S2, name: '点', fields: { name: 'name' }, data: { features: [{ id: 'g1', properties: { name: '灯塔' } }] } }],
  journal: [{ _id: id('note'), name: '店', pages: [{ _id: id('page'), name: '店', type: 'text', flags: { [F]: { entries: TEXT } } }] }],
  relLinks: [{ holder: spot, type: 'entity', to: who, say: '老板' }, { holder: sword, type: 'entity', to: spot, secret: true }, { holder: spot, type: 'entity', to: book, say: '柜台下' }, { holder: who, type: 'entity', to: { kind: 'scene', scene: S, level: UP }, say: '常在二层' }, { holder: far, type: 'entity', to: { kind: 'scene', scene: S, level: UP }, say: '看得到灯' }],
})
/** 一个战役：能放图进来，看得到放进来以后的样子。 */
function campaign(line: Lineage | null, kernel: Doc) {
  let m: unknown
  const o = useMapOverlay({ raw: computed(() => m), composition: computed(() => ({ block: m ?? {}, missing: [] })), write: (fn: (x: unknown) => Doc) => { m = fn(m) }, writeStored: () => undefined, stored: () => ({}), lineage: () => line, names: () => peopleNames(kernel) } as never)
  const get = (): Doc => m as Doc
  return { get, land: (x: { docs: BaseDocs; from: Doc }) => o.addCopies([{ map: String(x.docs.scene._id), version: 'x', docs: x.docs }], {}, x.from), entries: () => (((get().journal as Doc[])[0]!.pages as Doc[])[0]!.flags as Record<string, Doc>)[F]!.entries }
}
/** 一头写成看得懂的字：断链解开看种类、编号、名字。 */
const end = (r: Doc): string => { if (r.kind !== 'ext') return r.kind === 'scene' ? `地图${r.level ? '某一层' : ''}` : r.kind === 'actor' ? `人${r.actor}` : r.kind === 'item' ? `物${r.actor}/${r.item}` : r.kind === 'entry' ? '资料' : '地点'; const v = JSON.parse(decodeURIComponent(String(r.ext).slice(4))) as unknown[]; return `断(${v[0] || '？'}|${v[2]}|${v[3]}|${v[4] ?? ''})` }
const rows = (b: Doc): string[] => ((b.relLinks ?? []) as Doc[]).map((r) => `${[end(r.holder as Doc), end(r.to as Doc)].sort().join(' — ')}${r.say ? `：${r.say}` : ''}${r.secret ? '（秘密）' : ''}`).sort()
const HOME = ['人k5 — 地图某一层：常在二层', '人k5 — 地点：老板', '地点 — 物k5/k8（秘密）', '地点 — 资料：柜台下'].sort()
const first = (b: Doc): string => String((b.scenes as Doc[])[0]!._id)
const pack = (b: Doc, line: Lineage | null, k: unknown) => { const one = first(b), p = sliceForExport(b, [{ id: one, base: true, notes: true, state: false }], () => undefined, line, k).block; return { docs: docsOfMap(p, one)!, from: p } }
const shelve = (b: Doc, line: Lineage | null, k: unknown) => { let n = 0; const one = first(b), docs = peopleOut(docsOfMap(b, one)!, line, peopleNames(k)); return { docs: buildSave([{ scene: one, docs }], [{ scene: one, name: '', candidates: [], decision: { kind: 'new' } }], [], 'shelf', () => id(`n${++n}x`))[0]!.docs, from: b } }
const why = (b: Doc, here: Lineage | null, k: Doc): string[] => [...new Set(readRelLinks(b.relLinks).flatMap((l) => (l.type === 'entity' ? [l.holder, l.to] : [])).flatMap((r) => (r.kind === 'ext' ? [extWhy(r.ext, localIndex(b, here, peopleNames(k)), here)] : [])))].sort()

beforeEach(() => setActivePinia(createPinia()))
describe.each([['地图包', pack], ['地图库', shelve]] as const)('%s', (_n, send) => {
  const go = (b: Doc, from: Lineage | null, k: Doc, to: Lineage | null, k2: Doc) => { const c = campaign(to, k2); c.land(send(b, from, k)); return c }
  /** 只看人物、物品、资料那几条（另一张图没带走，它那条另说）。 */
  const mine = (b: Doc): string[] => rows(b).filter((r) => !r.includes('看得到灯'))

  it('放回原来的战役：两头的关联、说明、秘密、指着哪一层、正文三处，和原来一样', () => { const c = go(block(), A, people(), A, people()); expect(mine(c.get())).toEqual(HOME); expect(c.entries()).toEqual(TEXT) })
  it('到别的战役：一样不少地留着，写着名字，不连那边同号的人；说得出为什么', () => {
    const c = go(block(), A, people(), B, people('莉娜', '短弓')), D = '断(A|actor|k5|杜南)', K = '断(A|item|k5/k8|杜南 · 银钥匙)'
    expect(mine(c.get())).toEqual([`${[D, '地图某一层'].sort().join(' — ')}：常在二层`, `${[D, '地点'].sort().join(' — ')}：老板`, `${[K, '地点'].sort().join(' — ')}（秘密）`, '地点 — 资料：柜台下'].sort())
    const text = JSON.stringify(c.entries()); expect(text).not.toMatch(/trpg:(person|item)\/k5/); expect(text.match(/杜南/g)!.length).toBeGreaterThanOrEqual(3)
    const keys = mentionKeys(c.entries()); expect(keys.filter((k) => k.startsWith('ext:')).map((k) => parseExt(k)!.name).sort()).toEqual(['杜南', '杜南 · 银钥匙']); expect(why(c.get(), B, people('莉娜', '短弓'))).toEqual(expect.arrayContaining(['别的战役的人物', '别的战役的物品']))
    const inRel = readRelLinks(c.get().relLinks).flatMap((l) => (l.type === 'entity' ? [refKey(l.holder), refKey(l.to)] : [])); for (const k of keys.filter((x) => x.startsWith('ext:'))) expect(inRel).toContain(k)
  })
  it('在乙加上乙的人：带出去再放回乙，接上乙的；再带回甲，甲的接上，乙的留着', () => {
    const kb = people('莉娜', '短弓'), b = go(block(), A, people(), B, kb).get(), here = { kind: 'feature' as const, layer: String((b.layers as Doc[])[0]!.id), feature: 'f1' }, own = addRelsTo(b, relEnvOf(() => b), here, [{ kind: 'actor', actor: 'k5' }]).map
    const again = go(own, B, kb, B, kb).get(); expect(rows(again)).toContain('人k5 — 地点'); expect(rows(again).filter((r) => r.includes('断(A|actor|k5|杜南)'))).toHaveLength(2)
    const back = go(own, B, kb, A, people()); expect(mine(back.get()).filter((r) => !r.includes('莉娜'))).toEqual(HOME); expect(rows(back.get()).filter((r) => r.includes('断(B|actor|k5|莉娜)'))).toHaveLength(1); expect(back.entries()).toEqual(TEXT)
  })
  it('认不准的不接：同号换了个人、改过名、另一条存档；各说各的原因', () => {
    const other: Lineage = { campaign: 'A', saves: ['a9', 'a0'] }
    for (const [line, k, said] of [[A, people('赵六', '银钥匙'), '没接上：改过名，或者已经删了'], [A, { actors: [] }, '没接上：改过名，或者已经删了'], [other, people(), '另一条存档里的人物']] as Array<[Lineage, Doc, string]>) { const c = go(block(), A, people(), line, k); expect(rows(c.get()).some((r) => /人k5|物k5/.test(r))).toBe(false); expect(JSON.stringify(c.entries())).not.toContain('trpg:person/k5'); expect(why(c.get(), line, k)).toContain(said) }
  })
  it('后来的存档算同一条线，接得上；读不出存档线的，写不知道来自哪个战役', () => {
    expect(mine(go(block(), A, people(), { campaign: 'A', saves: ['a2', 'a1'] }, people()).get())).toEqual(HOME)
    const c = go(block(), null, people(), A, people()); expect(rows(c.get()).some((r) => /人k5/.test(r))).toBe(false); expect(why(c.get(), A, people())).toContain('不知道来自哪个战役')
  })
})

it('以前存进地图库的裸编号、以前的四格断链：读得出，说明还在，不碰巧认成同号的人', () => {
  const old = `ext:${encodeURIComponent(JSON.stringify(['A', ['a1'], 'scene', S2]))}`; expect(parseExt(old)).toEqual({ campaign: 'A', saves: ['a1'], kind: 'scene', key: S2 })
  const b = block(); b.relLinks = [...b.relLinks as Doc[], { holder: spot, type: 'entity', to: { kind: 'ext', ext: old }, say: '去码头' }]
  const c = campaign(A, people()); c.land({ docs: docsOfMap(b, S)!, from: b })
  expect(rows(c.get())).toContain(`${['断(？|actor|k5|)', '地点'].sort().join(' — ')}：老板`); expect(rows(c.get()).some((r) => r.includes('去码头'))).toBe(true); expect(why(c.get(), A, people())).toContain('不知道来自哪个战役')
})
it('别的图的地点指着这张图的二层：出去再回来，还指着二层，说明还在', () => {
  const p = sliceForExport(block(), [{ id: S, base: true, notes: true, state: false }], () => undefined, A, people()).block, c = campaign(B, people('莉娜')); c.land({ docs: docsOfMap(p, S)!, from: p })
  const row = ((c.get().relLinks as Doc[]).find((r) => r.say === '看得到灯'))!; expect(end(row.holder as Doc)).toBe('断(A|feature|' + `${far.layer}/g1|灯塔)`); expect((row.to as Doc).level).toBe(UP)
})
it('换成别的：说明和秘密跟过去；新的那条本来就有就并成一条；撤销逐字一样', () => {
  const c = campaign(B, people('莉娜', '短弓')); c.land(pack(block(), A, people())); const m = c.get(), env = relEnvOf(() => m), here = { kind: 'feature' as const, layer: String((m.layers as Doc[])[0]!.id), feature: 'f1' }, was = JSON.stringify(m)
  const from = relsIn(m, env, here).find((r) => r.say === '老板')!.other, to = { kind: 'actor' as const, actor: 'k5' }, p = swapRelTo(m, env, here, from, to)
  expect(rows(p.map).filter((r) => r.includes('老板'))).toEqual(['人k5 — 地点：老板']); expect(JSON.stringify(undoRel(p.map, p))).toBe(was)
  const key = relsIn(m, env, here).find((r) => r.secret)!.other, two = addRelsTo(m, env, here, [to]).map, q = swapRelTo(two, relEnvOf(() => two), here, key, to); expect(rows(q.map).filter((r) => r.startsWith('人k5 — 地点'))).toEqual(['人k5 — 地点（秘密）']); expect(JSON.stringify(undoRel(q.map, q))).toBe(JSON.stringify(two))
})
describe('换成别的：只换那一头', () => {
  const inn = { kind: 'scene' as const, scene: S }, up = { kind: 'scene', scene: S, level: UP }, gone = { kind: 'ext' as const, ext: `ext:${encodeURIComponent(JSON.stringify(['A', ['a1'], 'actor', 'k5', '杜南']))}` }, k7 = { kind: 'actor' as const, actor: 'k7' }
  const go = (relLinks: Doc[], more: Doc = {}): { rows: Doc[]; map: Doc } => { const m: Doc = { ...block(), ...more, relLinks }, was = JSON.stringify(m), p = swapRelTo(m, relEnvOf(() => m), inn, gone, k7); expect(JSON.stringify(undoRel(p.map, p))).toBe(was); return { rows: (p.map.relLinks ?? []) as Doc[], map: p.map } }
  it('指着二层的还指着二层', () => { expect(go([{ holder: gone, type: 'entity', to: up, say: '常在二层' }]).rows).toEqual([{ holder: k7, type: 'entity', to: up, say: '常在二层' }]) })
  it('两行还是两行，各自的说明、秘密都在', () => {
    expect(go([{ holder: inn, type: 'entity', to: gone, say: '老板' }, { holder: spot, type: 'entity', to: book }, { holder: gone, type: 'entity', to: up, say: '常在二层', secret: true }]).rows)
      .toEqual([{ holder: inn, type: 'entity', to: k7, say: '老板' }, { holder: spot, type: 'entity', to: book }, { holder: k7, type: 'entity', to: up, say: '常在二层', secret: true }])
  })
  it('和已有的成了同一条：并起来，两边的说明都在，有一份是秘密就是秘密；一样的字不写两遍', () => {
    expect(go([{ holder: k7, type: 'entity', to: inn, say: '新老板' }, { holder: inn, type: 'entity', to: gone, say: '老板', secret: true }]).rows).toEqual([{ holder: k7, type: 'entity', to: inn, say: '新老板；老板', secret: true }])
    expect(go([{ holder: k7, type: 'entity', to: inn, say: '老板' }, { holder: inn, type: 'entity', to: gone, say: '老板' }]).rows).toEqual([{ holder: k7, type: 'entity', to: inn, say: '老板' }])
  })
  it('在地图自己格子里的搬到 relLinks，格子里别的不动', () => {
    const b = block(), scenes = (b.scenes as Doc[]).map((x) => (x._id === S ? { ...x, flags: { [F]: { relatedPlaces: [gone.ext, `scene:${S2}`] } } } : x)), r = go([], { scenes })
    expect(r.rows).toEqual([{ holder: inn, type: 'entity', to: k7 }]); expect((((r.map.scenes as Doc[])[0]!.flags as Doc)[F] as Doc).relatedPlaces).toEqual([`scene:${S2}`])
  })
  it('一行记不下两头的楼层：说一句，什么都不动', () => { const m: Doc = { ...block(), relLinks: [{ holder: gone, type: 'entity', to: up }] }; expect(() => swapRelTo(m, relEnvOf(() => m), inn, gone, { kind: 'scene', scene: S2, level: id('level2') })).toThrow('整张地图') })
})
it('从别的战役复制，再存到地图库，带回那个战役：接上', () => {
  const got = readSourceMaps({ id: 'a1', ownerKey: 'c', ownerLabel: '', ruleId: 'r', name: '甲', note: '', kind: 'manual', createdAt: 1, updatedAt: 1, snapshot: { map: block(), kernel: people() } } as never, '甲'); if (got.state !== 'ok') throw new Error(got.state)
  const kb = people('莉娜', '短弓'), one = got.source.items.find((i) => i.id === S)!, b = campaign(B, kb); b.land({ docs: peopleOut(one.docs, A, peopleNames(people())), from: got.source.block })
  expect(rows(b.get()).some((r) => r.includes('断(A|actor|k5|杜南)'))).toBe(true); const a = campaign(A, people()); a.land(shelve(b.get(), B, kb)); expect(rows(a.get()).filter((r) => !r.includes('看得到灯'))).toEqual(HOME); expect(a.entries()).toEqual(TEXT)
})
it('几处：关联一条算一处，正文一个引用算一处；关掉笔记只数关联；放进来以后只数断开的', () => {
  expect(peopleLinks(block(), [{ id: S, notes: true }])).toBe(8); expect(peopleLinks(block(), [{ id: S, notes: false }])).toBe(3); expect(peopleLinks(block(), [{ id: S2, notes: true }])).toBe(0)
  const c = campaign(B, people('莉娜')); c.land(pack(block(), A, people())); const d = [docsOfMap(c.get(), first(c.get()))!]; expect(countPeople(d, true)).toBe(8); const h = campaign(A, people()); h.land(pack(block(), A, people())); expect(countPeople([docsOfMap(h.get(), first(h.get()))!], true)).toBe(0)
})
