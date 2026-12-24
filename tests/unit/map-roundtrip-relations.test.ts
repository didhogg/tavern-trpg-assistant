// 导出再导回，关系都在（P8-5-R 第 5c 步，规划 §4.11）：多级分组、跨分组的上下级、通往别的图的入口和传送点、手动次序；包外的目标照现有 ext 做法。
import { computed } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { sliceForExport } from '../../src/core/map/library/export'
import { docsOfMap, docsOfMaps } from '../../src/core/map/library/docs'
import { buildSave, planGroups } from '../../src/core/map/library/save'
import { movedScenes } from '../../src/core/map/feature-keys'
import type { Lineage } from '../../src/core/map/lineage'
import { useMapOverlay } from '../../src/stores/map-overlay'
import { factsDiff, mapFacts } from '../helpers/map-facts'

type Doc = Record<string, unknown>
const id = (n: string): string => n.padEnd(16, '0')
const A = id('sceneA'), B = id('sceneB'), C = id('sceneC')
const folder = (n: string, name: string, up: string | null, sort = 1): Doc => ({ _id: id(n), name, type: 'Scene', folder: up && id(up), sort })
const scene = (_id: string, name: string, at: string, sort: number, over: Doc = {}): Doc => ({ _id, name, folder: id(at), sort, levels: [{ _id: id('level1'), name: '一层' }], flags: { 'trpg-assistant': {} }, ...over })
const teleport = (uuids: string[], single = false): Doc => ({ _id: id('region1'), behaviors: [{ _id: id('beh1'), type: 'teleportToken', system: single ? { destination: uuids[0]! } : { destinations: uuids } }] })
const block = (): Doc => ({
  folders: [folder('atlas', '地牢', null), folder('floor1', '第一层', 'atlas'), folder('wing', '东翼', 'floor1'), folder('floor2', '第二层', 'atlas', 2), folder('unused', '没用到的', 'atlas', 3)],
  scenes: [
    scene(A, '大厅', 'wing', 300, { regions: [teleport([`Scene.${B}.Region.${id('r9')}`, `...${C}.Region.${id('r8')}`, `..${id('r7')}`])], tiles: [{ _id: id('tile1'), flags: { other: { location: { sceneId: B } } } }] }),
    scene(B, '地窖', 'floor2', 100, { flags: { 'trpg-assistant': { parent: A } } }),
    scene(C, '塔楼', 'floor2', 100, { regions: [teleport([`Scene.${A}.Region.${id('r1')}`], true)] }),
  ],
  layers: [{ id: id('layer1'), scene: A, name: '手画', data: { features: [{ id: 'f1', properties: { name: '楼梯', to: [B], relatedPlaces: [`scene:${C}`] } }] } }],
  journal: [], sources: [],
})
const pick = (x: string) => ({ id: x, base: true, notes: true, state: false })
const LIN: Lineage = { campaign: 'camp', saves: ['save1'] }

let store: unknown
const overlay = (here: Lineage | null = null) => useMapOverlay({ raw: computed(() => store), composition: computed(() => ({ block: store ?? {}, missing: [] })), write: (fn: (m: unknown) => Doc) => { store = fn(store) }, writeStored: () => undefined, stored: () => store ?? {}, lineage: () => here } as never)
const land = (src: Doc, ids: string[], target: { atlas?: string } = {}, here: Lineage | null = null) => overlay(here).addCopies(ids.map((x) => ({ map: x, version: 'package', docs: docsOfMap(src, x)! })), target, src)
const scenes = (): Doc[] => (store as { scenes: Doc[] }).scenes
const named = (n: string): Doc => scenes().find((s) => s.name === n)!
const pathOf = (s: Doc): string => { const all = (store as { folders: Doc[] }).folders; const out: string[] = []; for (let f = all.find((x) => x._id === s.folder); f; f = all.find((x) => x._id === f!.folder)) out.unshift(String(f.name)); return out.join('/') }

beforeEach(() => { setActivePinia(createPinia()); store = undefined })

describe('导出再导回', () => {
  it('整批：两份关系清单逐条一致，编号全部换新，没用到的分组不带', () => {
    const src = block(), out = sliceForExport(src, [A, B, C].map(pick), () => undefined, LIN).block
    expect((out.folders as Doc[]).map((f) => f.name)).toEqual(['地牢', '第一层', '东翼', '第二层'])
    const refs = land(out, [A, B, C])
    const label = new Map([[A, '大厅'], [B, '地窖'], [C, '塔楼']])
    expect(factsDiff(mapFacts(src, label), mapFacts(store, new Map(refs.map((r) => [r.map, label.get(r.from!)!]))))).toEqual({ lost: [], extra: [] })
    expect(refs.some((r) => label.has(r.map))).toBe(false)
    expect(JSON.stringify(store)).not.toContain('ext:')
  })
  it('比较函数自己查得出差别：少一级分组、入口指回旧编号', () => {
    const label = new Map([[A, '大厅'], [B, '地窖'], [C, '塔楼']]), before = mapFacts(block(), label)
    const flat = block(); (flat.scenes as Doc[])[0]!.folder = id('atlas')
    expect(factsDiff(before, mapFacts(flat, label)).lost.length).toBeGreaterThan(0)
    const stale = JSON.parse(JSON.stringify(block()).replace(`"to":["${B}"]`, `"to":["${id('oldone')}"]`)) as Doc
    expect(factsDiff(before, mapFacts(stale, label)).lost).toHaveLength(1)
  })
  it('放进指定的地图集：里面的多级分组照样重建，跨分组的上下级还在；次序照原来手动排的', () => {
    store = { folders: [folder('mine', '我的集', null)], scenes: [], layers: [] }
    const src = block(); (src.scenes as Doc[])[1]!.flags = { 'trpg-assistant': {} }
    land(src, [A, B, C], { atlas: id('mine') })
    expect(scenes().map(pathOf).sort()).toEqual(['我的集/第一层/东翼', '我的集/第二层', '我的集/第二层'].sort())
    const order = [...scenes()].sort((x, y) => Number(x.sort) - Number(y.sort)).map((s) => s.name)
    expect(order).toEqual(['地窖', '塔楼', '大厅'])
  })
  it('只导其中一张：指到包外的入口、传送点写成 ext（传送点不写进官方字段）；另一张随后导进同一条存档线就接回来', () => {
    const one = sliceForExport(block(), [pick(A)], () => undefined, LIN).block
    land(one, [A], {}, LIN)
    const lonely = named('大厅') as { regions: Array<{ behaviors: Array<{ system: { destinations: string[] }; flags: Doc }> }> }
    expect(lonely.regions[0]!.behaviors[0]!.system.destinations).toEqual([`..${id('r7')}`])
    expect(JSON.stringify(lonely.regions[0]!.behaviors[0]!.flags)).toContain('ext:')
    const to = (): string => ((store as { layers: Array<{ data: { features: Array<{ properties: { to: string[] } }> } }> }).layers[0]!.data.features[0]!.properties.to[0]!)
    expect(to()).toMatch(/^ext:/)
    land(sliceForExport(block(), [pick(B)], () => undefined, LIN).block, [B], {}, LIN)
    expect(to()).toBe(named('地窖')._id)
    expect((named('大厅') as typeof lonely).regions[0]!.behaviors[0]!.system.destinations).toEqual([`..${id('r7')}`, `Scene.${String(named('地窖')._id)}.Region.${id('r9')}`])
  })
  it('存到地图库：一批图之间的入口、传送点跟着换成书架编号', () => {
    const src = block(), items = [A, B].map((x) => ({ scene: x, docs: docsOfMap(src, x)! }))
    let n = 0
    const [a, b] = buildSave(items, items.map((i) => ({ scene: i.scene, name: '', candidates: [], decision: { kind: 'new' as const } })), [], 'shelfAtlas', () => id(`new${++n}x`))
    expect(a!.docs.layers[0]!.data).toMatchObject({ features: [{ properties: { to: [b!.map] } }] })
    expect(JSON.stringify(a!.docs.scene.regions)).toContain(`Scene.${b!.map}.Region.`)
    expect(JSON.stringify(a!.docs.scene.tiles)).toContain(b!.map)
  })
  it('图钉只指一页：整个地图集一起导出、导回带整篇；只导其中一张照旧只带那一页', () => {
    const src = block(), pages = ['p1', 'p2', 'p3'].map((p) => ({ _id: id(p), name: p }))
    src.journal = [{ _id: id('note1'), name: '地牢指南', pages }]
    ;(src.scenes as Doc[])[0]!.notes = [{ _id: id('pin1'), entryId: id('note1'), pageId: id('p2') }]
    const pagesOf = (b: unknown): unknown[] => (b as { journal: Array<{ pages: Doc[] }> }).journal[0]!.pages.map((p) => p.name)
    const whole = sliceForExport(src, [A, B, C].map(pick), () => undefined, LIN).block
    expect(pagesOf(whole)).toEqual(['p1', 'p2', 'p3'])
    expect(pagesOf({ journal: docsOfMaps(whole, [A, B, C]).get(A)!.notes })).toEqual(['p1', 'p2', 'p3'])
    expect(pagesOf(sliceForExport(src, [pick(A)], () => undefined, LIN).block)).toEqual(['p2'])
  })
  it('存到地图库：章节分组在书架的目标集里照样建一份；书架同一级已有同名分组就沿用', () => {
    const src = block(), at = (src.scenes as Doc[]).map((s) => ({ scene: String(s._id), folder: s.folder }))
    let n = 0
    const got = planGroups(at, src.folders as Doc[], () => 'shelfAtlas', [{ _id: 'have2', name: '第二层', folder: 'shelfAtlas' }, { _id: 'other', name: '第一层', folder: 'another' }], () => `g${++n}`)
    expect(got.folders.map((f) => [f._id, f.name, f.folder])).toEqual([['g1', '第一层', 'shelfAtlas'], ['g2', '东翼', 'g1']])
    expect([...got.of]).toEqual([[A, 'g2'], [B, 'have2'], [C, 'have2']])
  })
  it('日志正文里官方写法的地图链接跟着换；指到包外的原文不动', () => {
    const src = block(), body = `<p>@UUID[Scene.${B}]{地窖} @UUID[Scene.${A}.Region.${id('r1')}]{门} @UUID[Scene.${id('outside')}]{别处} @UUID[JournalEntry.${id('note1')}.JournalEntryPage.${id('p1')}]{本页}</p>`
    src.journal = [{ _id: id('note1'), name: '说明', pages: [{ _id: id('p1'), text: { content: body } }] }]
    ;(src.scenes as Doc[])[0]!.notes = [{ _id: id('pin1'), entryId: id('note1'), pageId: id('p1') }]
    land(sliceForExport(src, [A, B, C].map(pick), () => undefined, LIN).block, [A, B, C])
    const note = (store as { journal: Array<{ _id: string; pages: Array<{ text: { content: string } }> }> }).journal[0]!, now = note.pages[0]!.text.content
    expect(note._id).not.toBe(id('note1'))
    expect(now).toBe(body.replace(B, String(named('地窖')._id)).replace(A, String(named('大厅')._id)).replace(id('note1'), note._id))
  })
  it('手动关联：说明、秘密、书里哪一处、哪一层楼都跟着走，指着的编号换成新的；导进另一个战役也一样', () => {
    const src = block(), f1 = { kind: 'feature', layer: id('layer1'), feature: 'f1' }, entry = { kind: 'entry', set: 'cn', prop: 'book', hash: 'dmg', part: 'sec:0a7' }
    src.relLinks = [{ holder: f1, type: 'entity', to: entry, say: '看这一节' }, { holder: f1, type: 'entity', to: { kind: 'scene', scene: B, level: id('level1') }, secret: true }, { holder: { kind: 'scene', scene: A }, type: 'url', url: 'https://a.b', title: '百科', say: '来历', secret: true }, { holder: { kind: 'scene', scene: B }, type: 'entity', to: { kind: 'embedded', scene: A, field: 'tiles', id: id('tile1') } }]
    const out = sliceForExport(src, [A, B, C].map(pick), () => undefined, LIN).block
    for (const here of [LIN, null, { campaign: 'other', saves: ['x'] }] as Array<Lineage | null>) {
      store = undefined; land(out, [A, B, C], {}, here)
      const a = String(named('大厅')._id), b = String(named('地窖')._id), layer = String((store as { layers: Doc[] }).layers[0]!.id), g1 = { ...f1, layer }, rows = (store as { relLinks: Doc[] }).relLinks
      expect([a, b]).not.toEqual([A, B])
      const want = [{ holder: g1, type: 'entity', to: entry, say: '看这一节' }, { holder: g1, type: 'entity', to: { kind: 'scene', scene: b, level: id('level1') }, secret: true }, { holder: { kind: 'scene', scene: a }, type: 'url', url: 'https://a.b', title: '百科', say: '来历', secret: true }, { holder: { kind: 'embedded', scene: a, field: 'tiles', id: id('tile1') }, type: 'entity', to: { kind: 'scene', scene: b } }] // 两头都在包里：先放的那张图记着，还是一条
      expect(rows).toHaveLength(4); for (const w of want) expect(rows).toContainEqual(w)
    }
  })
  it('同一张场景在两份文件里各有一份：各换各的编号，先放的那张自己的编号不动', () => {
    const placed = [{ source: 'one', was: A, now: A }, { source: 'all', was: A, now: C }, { source: 'all', was: B, now: B }]
    expect([...movedScenes(placed, 'one')]).toEqual([])
    expect([...movedScenes(placed, 'all')]).toEqual([[A, C]])
    expect([...movedScenes([{ source: 'x', was: A, now: C }], 'y')]).toEqual([[A, C]])
  })
})
