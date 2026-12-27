// 地图库带着关联和笔记挂接（驾驶员 2026-12-25）：真写进库、换一个实例读出来、再放回战役，逐字比。旧版本、只改关联、清理、整个备份、地图库包各一条。
import { createPinia, setActivePinia } from 'pinia'
import { computed } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import type { TrpgDatabase } from '../../src/core/db'
import { referencedAnywhere } from '../../src/core/files/blob-refs'
import { sha256Hex } from '../../src/core/hash'
import { exportSaves } from '../../src/core/transfer/exporter'
import { importSaves } from '../../src/core/transfer/importer'
import { readSaveFile } from '../../src/core/transfer/saveFile'
import { peopleNames } from '../../src/core/map/lineage-names'
import { peopleOut, type Lineage } from '../../src/core/map/lineage'
import { docsOfMap } from '../../src/core/map/library/docs'
import { trimmedBundle } from '../../src/core/map/library/export'
import { buildSave } from '../../src/core/map/library/save'
import { MapLibrary } from '../../src/core/map/library/service'
import { packMaps, unpackMaps } from '../../src/core/map/library/transfer'
import type { BaseDocs, Doc } from '../../src/core/map/overlay'
import { useMapOverlay } from '../../src/stores/map-overlay'
import { OWNER, setup } from '../helpers/harness'
import { PNG, withDb } from '../helpers/fixtures'

const F = 'trpg-assistant', id = (s: string): string => s.padEnd(16, '0'), S = id('scene'), PIC = sha256Hex(PNG)
const A: Lineage = { campaign: 'A', saves: ['a1'] }, B: Lineage = { campaign: 'B', saves: ['b1'] }
const spot = { kind: 'feature', layer: id('layer'), feature: 'f1' }, map = { kind: 'scene', scene: S }, tile = { kind: 'embedded', scene: S, field: 'tiles', id: id('tile') }, pin = { kind: 'embedded', scene: S, field: 'notes', id: id('pin') }
const kernel: Doc = { actors: [{ id: 'k5', name: '杜南', doc: { name: '杜南', items: [{ _id: 'k8', name: '银钥匙' }] } }] }
const RELS: Doc[] = [
  { holder: map, type: 'url', url: 'https://example.org/a', title: '百科', say: '看第二节', secret: true },
  { holder: spot, type: 'asset', src: `trpg-asset/${PIC}.png`, use: 'reference', name: '草图.png', say: '正面' },
  { holder: map, type: 'entity', to: { kind: 'feature', layer: spot.layer, feature: 'f2' }, say: '灯塔', secret: true },
  { holder: spot, type: 'entity', to: { kind: 'actor', actor: 'k5' }, say: '老板' },
  { holder: { kind: 'item', actor: 'k5', item: 'k8' }, type: 'entity', to: spot, say: '开这扇门', secret: true },
  { holder: tile, type: 'entity', to: spot, say: '门板' },
  { holder: pin, type: 'url', url: 'https://example.org/b' },
]
const NOTES: Doc[] = [{ holder: spot, note: id('note') }, { holder: map, note: id('note'), page: id('page') }, { holder: tile, note: id('note') }]
const block = (rels: Doc[] = RELS, notes: Doc[] = NOTES): Doc => ({
  folders: [{ _id: id('atlas'), name: '集', type: 'Scene', folder: null, sort: 1 }], sources: [],
  scenes: [{ _id: S, name: '酒馆', folder: id('atlas'), sort: 1, levels: [{ _id: id('level'), name: '一层' }], tiles: [{ _id: id('tile'), texture: { src: 'a.webp' } }], notes: [{ _id: id('pin'), entryId: id('note'), pageId: null, x: 1, y: 2, flags: { [F]: { pin: true } } }], flags: { [F]: {} } }],
  layers: [{ id: spot.layer, scene: S, name: '点', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: ['f1', 'f2'].map((x, i) => ({ type: 'Feature', id: x, geometry: { type: 'Point', coordinates: [i, i] }, properties: { name: x } })) } }],
  journal: [{ _id: id('note'), name: '店', pages: [{ _id: id('page'), name: '店', type: 'text', flags: { [F]: { entries: ['字'] } } }] }], relLinks: rels, noteLinks: notes,
})
/** 换过的编号写回原来的，好逐字比。 */
const same = (b: Doc, what: 'relLinks' | 'noteLinks'): Doc[] => { const one = (k: string): string => String(((b[k] as Doc[])[0] as Doc)._id ?? ((b[k] as Doc[])[0] as Doc).id); return (JSON.parse(JSON.stringify(b[what] ?? []).replaceAll(one('scenes'), S).replaceAll(one('layers'), spot.layer).replaceAll(one('journal'), id('note'))) as Doc[]) }
/** 格子的先后不算；连着的两头不分先后（人物、物品、资料连过来的，带走时翻成地图这一头）。别的逐字比。 */
const tidy = (v: unknown): unknown => (Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [c]) => a.localeCompare(c)).map(([k, x]) => [k, tidy(x)])) : v)
const sorted = (l: Doc[]): string[] => l.map(({ holder, to, ...x }) => JSON.stringify([[holder, to].map((e) => JSON.stringify(tidy(e)) ?? '').sort(), tidy(x)])).sort()
const docsIn = (b: Doc): BaseDocs => peopleOut(docsOfMap(b, String((b.scenes as Doc[])[0]!._id))!, A, peopleNames(kernel))
let n = 0
/** 从战役存进地图库（target = 更新哪一张），换一个实例读最新一份。 */
async function shelve(db: TrpgDatabase, b: Doc, target?: string): Promise<{ map: string; docs: BaseDocs }> {
  const docs = docsIn(b), scene = String(docs.scene._id), shelf = target ? [{ map: target, name: '酒馆', atlas: 'shelf', parent: null, sort: 1, updatedAt: 1, sourceKey: null }] : []
  const [e] = buildSave([{ scene, docs }], [{ scene, name: '', candidates: [], decision: target ? { kind: 'update', target } : { kind: 'new' } }], shelf, 'shelf', () => id(`n${++n}x`))
  await new MapLibrary(db).saveBatch([{ map: e!.map, docs: e!.docs }])
  const fresh = new MapLibrary(db); return { map: e!.map, docs: (await fresh.load((await fresh.latest(e!.map))!))! }
}
function land(docs: BaseDocs, line: Lineage, from: Doc = block(), start?: Doc): Doc {
  let m: unknown = start
  const o = useMapOverlay({ raw: computed(() => m), composition: computed(() => ({ block: m ?? {}, missing: [] })), write: (fn: (x: unknown) => Doc) => { m = fn(m) }, writeStored: () => undefined, stored: () => ({}), lineage: () => line, names: () => peopleNames(line === A ? kernel : { actors: [] }) } as never)
  o.addCopies([{ map: String(docs.scene._id), version: 'x', docs }], {}, from); return m as Doc
}
beforeEach(() => setActivePinia(createPinia()))

describe('存进地图库再放回来', () => {
  it('网址、图片、地点、人物、物品、图块、图钉的关联，带说明和秘密；三处笔记挂接：逐字一样', async () => {
    await withDb(async (db) => {
      const got = land((await shelve(db, block())).docs, A)
      expect(sorted(same(got, 'relLinks'))).toEqual(sorted(RELS)); expect(sorted(same(got, 'noteLinks'))).toEqual(sorted(NOTES))
    })
  })
  it('放进别的战役：人物、物品留着断链，写着名字；再从那边存一次、带回来，自动接上', async () => {
    await withDb(async (db) => {
      const there = land((await shelve(db, block())).docs, B), text = JSON.stringify(there.relLinks)
      expect((there.relLinks as Doc[]).length).toBe(RELS.length); expect(text).not.toContain('"actor":"k5"'); expect(decodeURIComponent(text)).toContain('杜南')
      expect(sorted(same(land((await shelve(db, there)).docs, A), 'relLinks'))).toEqual(sorted(RELS))
    })
  })
})
describe('版本', () => {
  it('以前存的版本没有这一格：照旧读，读了不写库；放进已有关联的战役，那边的一条不少', async () => {
    await withDb(async (db) => {
      const { links: _gone, ...old } = docsIn(block()), lib = new MapLibrary(db), v = await lib.createVersion(S, old)
      expect('links' in v).toBe(false)
      const was = JSON.stringify([await db.mapVersions.toArray(), await db.mapObjects.toArray(), await db.mapBases.toArray()]), docs = (await new MapLibrary(db).load(v.id))!
      expect('links' in docs).toBe(false); expect(JSON.stringify([await db.mapVersions.toArray(), await db.mapObjects.toArray(), await db.mapBases.toArray()])).toBe(was)
      const got = land(docs, A, block(), block()); expect(sorted(got.relLinks as Doc[])).toEqual(sorted(RELS)); expect(sorted(got.noteLinks as Doc[])).toEqual(sorted(NOTES))
    })
  })
  it('只改了关联，也认得出有改动；清空了读出来是空的，不是“没有这一格”；旧的那一份一字不变', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db), d = docsIn(block()), v1 = await lib.createVersion(S, d)
      expect((await lib.createVersion(S, docsIn(block()))).id).toBe(v1.id)
      const v2 = await lib.createVersion(S, docsIn(block(RELS.slice(0, 2)))); expect(v2.id).not.toBe(v1.id); expect(v2.layer!.set.map(([k]) => k)).toEqual(['links'])
      const v3 = await lib.createVersion(S, docsIn(block([], []))), fresh = new MapLibrary(db)
      expect((await fresh.load(v2.id))!.links!.rels).toHaveLength(2); expect((await fresh.load(v3.id))!.links).toEqual({ notes: [], rels: [] }); expect((await fresh.load(v1.id))!.links).toEqual(d.links)
    })
  })
  it('更新已有的一张、覆盖原始版本，都换成新的关联；覆盖成没有的，不留着上次那一格', async () => {
    await withDb(async (db) => {
      const a = await shelve(db, block()), b = await shelve(db, block(RELS.slice(0, 1)), a.map); expect(b.map).toBe(a.map); expect(b.docs.links!.rels).toHaveLength(1)
      const lib = new MapLibrary(db), v = await lib.createVersion(S, docsIn(block())); await lib.overwrite(S, v.id, docsIn(block(RELS.slice(0, 3)))); expect((await new MapLibrary(db).load(v.id))!.links!.rels).toHaveLength(3)
      await lib.overwrite(S, v.id, docsIn(block([], []))); expect((await new MapLibrary(db).load(v.id))!.links).toBeUndefined()
    })
  })
  it('清理：删掉一张，另一张还用着的关联不被清掉；关联里的图片算有人用', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db), d = docsIn(block()), other = { ...d, scene: { ...d.scene, _id: id('other') } }
      const v = await lib.createVersion(S, d); await lib.createVersion(id('other'), other); await lib.purge(id('other'))
      expect((await new MapLibrary(db).load(v.id))!.links).toEqual(d.links); expect((await referencedAnywhere(db, [PIC])).has(PIC)).toBe(true)
      await lib.purge(S); expect(await db.mapObjects.count()).toBe(0)
    })
  })
})
describe('带出去', () => {
  it('整个备份导出，在另一台导入：关联和挂接逐字一样', async () => {
    let bytes: Blob | null = null, version = '', want: BaseDocs['links']
    await withDb(async (db) => {
      const h = await setup(db), lib = new MapLibrary(db), d = docsIn(block()); await h.campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: '甲' })
      await db.blobs.put({ hash: PIC, bytes: PNG, mime: 'image/png', size: PNG.length, createdAt: 1 })
      await lib.createVersion(S, docsIn(block(RELS.slice(0, 1)))); version = (await lib.createVersion(S, d)).id; want = d.links
      bytes = (await exportSaves({ db, now: h.clock, appVersion: '1.0.0', mapLibrary: lib }, { type: 'backup' })).blob
    })
    await withDb(async (db) => {
      const h = await setup(db), lib = new MapLibrary(db), rec = await readSaveFile(bytes!)
      await importSaves({ db, campaign: h.campaign, now: h.clock, hasRule: () => true, mapLibrary: lib }, rec, { owner: OWNER, selectedIds: rec.saves.map((s) => s.id) })
      expect((await new MapLibrary(db).load(version))!.links).toEqual(want)
    })
  })
  it('地图库包：导出、导进来都带着；不带笔记的，关联照样带', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db), rels = RELS.filter((r) => r.type !== 'asset'), d = docsIn(block(rels)), v = await lib.createVersion(S, d), base = (await lib.base(S))!
      const open = async (bundle: Awaited<ReturnType<MapLibrary['bundle']>>): Promise<Doc> => (await unpackMaps(await packMaps(db, { refs: [{ map: S, version: bundle.versions.at(-1)!.id, name: '酒馆' }], folders: [] }, bundle, '1.0.0')))!.block
      const all = await open(await lib.bundle([v.id])); expect(sorted(all.relLinks as Doc[])).toEqual(sorted(d.links!.rels)); expect(sorted(all.noteLinks as Doc[])).toEqual(sorted(d.links!.notes))
      const bare = await open(trimmedBundle([{ base, versions: [{ rec: v, docs: (await lib.load(v.id))! }] }])); expect(sorted(bare.relLinks as Doc[])).toEqual(sorted(d.links!.rels)); expect(bare.noteLinks ?? []).toEqual([])
    })
  })
})
