// 人物、物品只在自己那个战役里认（单元 3 §2.4）：放回同一个战役还连着；放进别的战役断开，正文的字一个不少；甲到乙再回甲不认错。
import { createPinia, setActivePinia } from 'pinia'
import { computed } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Lineage } from '../../src/core/map/lineage'
import { docsOfMap } from '../../src/core/map/library/docs'
import { sliceForExport } from '../../src/core/map/library/export'
import { forShelf } from '../../src/core/map/library/person-links'
import { buildSave } from '../../src/core/map/library/save'
import { quotesIn } from '../../src/core/map/note-mentions'
import type { BaseDocs, Doc } from '../../src/core/map/overlay'
import { useMapOverlay } from '../../src/stores/map-overlay'

const F = 'trpg-assistant', id = (s: string): string => s.padEnd(16, '0'), S = id('scene')
const A: Lineage = { campaign: 'A', saves: ['a1'] }, B: Lineage = { campaign: 'B', saves: ['b1'] }
const spot = { kind: 'feature', layer: id('layer'), feature: 'f1' }, who = { kind: 'actor', actor: 'kernel0000000005' }, sword = { kind: 'item', actor: 'kernel0000000005', item: 'kernel0000000008' }, book = { kind: 'entry', set: 'cn', prop: 'item', hash: 'x_dmg' }
const TEXT = ['找{@link 杜南|trpg:person/kernel0000000005}拿{@b {@link 银钥匙|trpg:item/kernel0000000005/kernel0000000008}}，看{@link 药水|trpg:entry/cn/item/x_dmg}。', { type: 'trpgCard', ref: 'trpg:person/kernel0000000005', name: '杜{南}', view: 'full' }, { type: 'trpgCard', ref: 'trpg:item/kernel0000000005/kernel0000000008', name: '银钥匙', view: 'card' }, { type: 'trpgText', runs: [{ t: '去问' }, { t: '杜南', m: ['b'], to: 'trpg:person/kernel0000000005' }, { t: '吧' }] }]
const CUT = ['找杜南拿{@b 银钥匙}，看{@link 药水|trpg:entry/cn/item/x_dmg}。', '杜｛南｝', '银钥匙', { type: 'trpgText', runs: [{ t: '去问' }, { t: '杜南', m: ['b'] }, { t: '吧' }] }]
const block = (): Doc => ({
  folders: [{ _id: id('atlas'), name: '集', type: 'Scene', folder: null, sort: 1 }], sources: [],
  scenes: [{ _id: S, name: '酒馆', folder: id('atlas'), sort: 1, levels: [{ _id: id('level'), name: '一层' }], flags: { [F]: {} } }],
  layers: [{ id: spot.layer, scene: S, name: '点', data: { features: [{ id: 'f1', properties: { name: '吧台', note: [id('note')] } }] } }],
  journal: [{ _id: id('note'), name: '店', pages: [{ _id: id('page'), name: '店', type: 'text', flags: { [F]: { entries: TEXT } } }] }],
  relLinks: [{ holder: spot, type: 'entity', to: who, say: '老板' }, { holder: sword, type: 'entity', to: spot, secret: true }, { holder: spot, type: 'entity', to: book, say: '柜台下' }, { holder: { ...book, hash: 'y_dmg' }, type: 'entity', to: spot }],
})
/** 一个战役：能放图进来，看得到放进来以后的样子。 */
function campaign(line: Lineage | null) {
  let m: unknown
  const o = useMapOverlay({ raw: computed(() => m), composition: computed(() => ({ block: m ?? {}, missing: [] })), write: (fn: (x: unknown) => Doc) => { m = fn(m) }, writeStored: () => undefined, stored: () => ({}), lineage: () => line } as never)
  const get = (): Doc => m as Doc
  return { get, land: (docs: BaseDocs, from: Doc) => o.addCopies([{ map: String(docs.scene._id), version: 'x', docs }], {}, from), entries: () => (((get().journal as Doc[])[0]!.pages as Doc[])[0]!.flags as Record<string, Doc>)[F]!.entries, ends: () => ((get().relLinks ?? []) as Doc[]).flatMap((r) => [(r.holder as Doc).kind, (r.to as Doc).kind]).filter((k) => k !== 'feature').sort(), rows: () => (get().relLinks ?? []) as Doc[] }
}
const pack = (b: Doc, line: Lineage | null): Doc => sliceForExport(b, (b.scenes as Doc[]).map((s) => ({ id: String(s._id), base: true, notes: true, state: false })), () => undefined, line).block
const only = (b: Doc): BaseDocs => docsOfMap(b, String((b.scenes as Doc[])[0]!._id))!
const shelved = (b: Doc, line: Lineage | null): BaseDocs => { let n = 0; const docs = forShelf(only(b), line); return buildSave([{ scene: String(docs.scene._id), docs }], [{ scene: String(docs.scene._id), name: '', candidates: [], decision: { kind: 'new' } }], [], 'shelf', () => id(`n${++n}x`))[0]!.docs }

beforeEach(() => setActivePinia(createPinia()))
describe.each([['地图包', (b: Doc, l: Lineage | null) => { const p = pack(b, l); return { docs: only(p), from: p } }], ['地图库', (b: Doc, l: Lineage | null) => ({ docs: shelved(b, l), from: b })]] as const)('%s', (_name, send) => {
  const go = (b: Doc, from: Lineage | null, to: Lineage | null) => { const x = send(b, from), c = campaign(to); c.land(x.docs, x.from); return c }
  it('放回同一个战役：人物、物品、说明、秘密都还连着；记在人物、资料那头的也跟着走', () => {
    const c = go(block(), A, A); expect(c.ends()).toEqual(['actor', 'entry', 'entry', 'item']); expect(c.entries()).toEqual(TEXT)
    expect(c.rows().find((r) => (r.to as Doc).kind === 'actor')).toMatchObject({ to: who, say: '老板' }); expect(c.rows().find((r) => (r.to as Doc).kind === 'item')).toMatchObject({ holder: { kind: 'feature' }, to: sword, secret: true })
  })
  it.each([['别的战役', A, B], ['没有章', null, A], ['这边读不出存档线', A, null]] as Array<[string, Lineage | null, Lineage | null]>)('%s：指着人物、物品的断开，资料的还在，字一个不少', (_n, from, to) => {
    const c = go(block(), from, to); expect(c.ends()).toEqual(['entry', 'entry']); expect(c.entries()).toEqual(CUT); expect(quotesIn(c.entries(), '["entry","cn","item","x_dmg"]')).toEqual(['找杜南拿银钥匙，看药水。'])
  })
  it('甲的图到乙，乙关联了自己的人，再带回甲：不认成甲的人', () => {
    const b = go(block(), A, B).get(), layer = String((b.layers as Doc[])[0]!.id), withOwn = { ...b, relLinks: [...b.relLinks as Doc[], { holder: { ...spot, layer }, type: 'entity', to: who, say: '乙的人' }] }
    const back = go(withOwn, B, A); expect(back.ends()).toEqual(['entry', 'entry']); expect(JSON.stringify(back.get())).not.toContain('乙的人'); expect((withOwn.relLinks as Doc[]).at(-1)).toMatchObject({ say: '乙的人' })
  })
})
it('两张图之间的一条：两张一起带走只有一行，说明还在', () => {
  const b = block(), S2 = id('scene2'); b.scenes = [...b.scenes as Doc[], { ...(b.scenes as Doc[])[0]!, _id: S2, name: '码头' }]; b.relLinks = [{ holder: spot, type: 'entity', to: { kind: 'scene', scene: S2 }, say: '从后门去' }]
  const p = pack(b, A), c = campaign(A); expect(p.relLinks).toHaveLength(1)
  const o = [S, S2].map((x) => docsOfMap(b, x)!); expect(o.map((d) => d.links?.rels.length)).toEqual([1, 1]); expect(o[1]!.links!.rels[0]).toMatchObject({ holder: { kind: 'scene', scene: S2 }, to: spot, say: '从后门去' }); expect(c.get()).toBeUndefined()
})
