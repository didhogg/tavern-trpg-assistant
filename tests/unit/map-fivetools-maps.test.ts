// P8-3 2B 修：作者原样的地图数据（5etools 地图数据读取器，DND 5e 体系）——条目和区块多边形原样存、读出、证明对得上才画、挂到自己那张图上；
// FVTT 图钉走格式登记，一批多图不串。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { planOf } from './map-plan-of'
import type { ImportAnalysis } from '../../src/core/map/content/import'
import { atlasFolder, readMap } from '../../src/core/map/data'
import { featureName, layersOn } from '../../src/core/map/layers'
import { deleteFeatures, putRawFeature, rawFeature, renameFeatureWrite, restoreFeature, setFeatureGeometry, setFeatureProps } from '../../src/core/map/content/write'
import { pixelScale, sourceViews, type LoadedSource, type SceneFacts } from '../../src/core/map/content/views'
import { isFiveToolsMaps } from '../../src/core/map/sources/formats'
import { readFiveToolsMaps, readFvtt } from '../../src/core/map/sources/readers/json'
import type { SourceDoc } from '../../src/core/map/sources/records'
import { authorMapsOf, splitAuthorMaps } from '../../src/library/maps'

/** 官方 foundry.mjs 实跑的结果（怎么来的写在文件里）。 */
const OFFICIAL = JSON.parse(readFileSync(new URL('../fixtures/map-official-scene.json', import.meta.url), 'utf8')) as { cases: Array<{ scene: Record<string, unknown>; official: { levels: Array<{ cx: number; cy: number; sx: number; sy: number; ax: number; ay: number }>; img: { width: number; height: number } } }> }
const href = (path: string) => ({ type: 'internal', path })
const author = () => ({
  CoS: {
    id: 'CoS', name: '斯特拉德的诅咒', source: 'CoS', prop: 'adventure',
    chapters: [{ name: '第二章', ix: 2, images: [
      { type: 'image', imageType: 'map', id: '6c7', title: '巴洛维亚', href: href('adventure/CoS/a.webp'), width: 4800, height: 3200, grid: { type: 'square', size: 70 }, mapRegions: [{ area: '126', points: [[10, 10], [110, 10], [110, 60]] }, { area: '127', points: [[200, 200], [300, 200], [300, 300], [200, 300], [200, 200]] }] },
      { type: 'image', imageType: 'mapPlayer', title: '玩家版本', href: href('adventure/CoS/a-player.webp'), mapParent: { id: '6c7' } },
      { type: 'image', imageType: 'map', id: 'nr', title: '没有区块的图', href: href('adventure/CoS/b.webp'), width: 100, height: 100 },
    ] }],
  },
})
const facts = (over: Partial<SceneFacts> = {}): SceneFacts => ({ width: 4800, height: 3200, ...over })

describe('认格式：作者 MapsUtil 的返回（gendata-maps.json 同格式）', () => {
  it('认出作者结构；FVTT 场景、GeoJSON、别的 JSON 不认', () => {
    expect(isFiveToolsMaps(author())).toBe(true)
    expect(isFiveToolsMaps({ type: 'FeatureCollection', features: [] })).toBe(false)
    expect(isFiveToolsMaps({ _id: 'x', name: 's', levels: [] })).toBe(false)
    expect(isFiveToolsMaps({ CoS: { id: 'CoS', prop: 'monster', chapters: [] } })).toBe(false)
  })
})

describe('读出：每个作者图条目一项（原样，不画），带区块的图再一项区块（面，原字段）', () => {
  const r = readFiveToolsMaps(author())
  it('条目：地图、玩家版、没有区块的图都有一项，条目整份原样；默认不显示；没有几何', () => {
    const entries = r.items.filter((i) => i.kind === 'mapEntry')
    expect(entries.map((i) => i.detail.libraryMap)).toEqual(['6c7', 'href:adventure/CoS/a-player.webp', 'nr'])
    expect(entries.every((i) => i.detail.visible === false && Array.isArray(i.detail.geometryFields) && i.detail.geometryFields.length === 0)).toBe(true)
    expect(r.objects.get('CoS/6c7/entry')![0]!.value).toEqual(author().CoS.chapters[0]!.images[0])
    expect(r.objects.get('CoS/nr/entry')![0]!.value).toEqual(author().CoS.chapters[0]!.images[2])
  })
  it('区块：只有带 mapRegions 的主图出；写明哪张库图、原图宽高、几何、坐标是像素', () => {
    const reg = r.items.filter((i) => i.kind === 'mapRegions')
    expect(reg).toHaveLength(1)
    expect(reg[0]).toMatchObject({ key: 'CoS/6c7/mapRegions', count: 2 })
    expect(reg[0]!.detail).toMatchObject({ libraryMap: '6c7', corpus: 'CoS', prop: 'adventure', pixelFrame: { width: 4800, height: 3200 }, coords: 'pixel', idSource: 'index' })
  })
  it('对象编号 = 作者数组里的原位置「#序号」，area 只是属性（用来回正文）；点串补成闭合的面，原字段全在', () => {
    const feats = r.objects.get('CoS/6c7/mapRegions')!
    expect(feats.map((f) => f.id)).toEqual(['#0', '#1'])
    const a = feats[0]!.value as { geometry: unknown; properties: Record<string, unknown> }
    expect(a.geometry).toEqual({ type: 'Polygon', coordinates: [[[10, 10], [110, 10], [110, 60], [10, 10]]] })
    expect(a.properties).toMatchObject({ area: '126', libRef: { prop: 'adventure', corpus: 'CoS', area: '126' } })
    expect(Object.keys(a.properties)).not.toContain('points')
  })
  it('同一张图 area 重复（CoS 巴洛维亚 0fb / 106 各两个）：全部保留，各有自己的编号，area 照旧', () => {
    const dup = author()
    ;(dup.CoS.chapters[0]!.images[0] as { mapRegions: unknown[] }).mapRegions = [{ area: '106', points: [[0, 0], [5, 0], [5, 5]] }, { area: '0fb', points: [[1, 1], [2, 1], [2, 2]] }, { area: '106', points: [[10, 10], [15, 10], [15, 15]] }, { area: '0fb', points: [[7, 7], [8, 7], [8, 8]] }]
    const f = readFiveToolsMaps(dup).objects.get('CoS/6c7/mapRegions')!
    expect(f.map((x) => x.id)).toEqual(['#0', '#1', '#2', '#3'])
    expect(f.map((x) => (x.value as { properties: { area: string } }).properties.area)).toEqual(['106', '0fb', '106', '0fb'])
  })
  it('区块点数不够的不画并写问题，但别的区块的序号不顺延（不用过滤后的顺序改身份）', () => {
    const bad = author()
    ;(bad.CoS.chapters[0]!.images[0] as { mapRegions: unknown[] }).mapRegions = [{ area: 'a', points: [[0, 0], [1, 1]] }, { area: 'b', points: [[0, 0], [5, 0], [5, 5]] }]
    const p = readFiveToolsMaps(bad)
    expect(p.objects.get('CoS/6c7/mapRegions')!.map((x) => x.id)).toEqual(['#1'])
    expect(p.problems.length).toBeGreaterThan(0)
  })
})

describe('作者原样数据按图拆开（一次提取，不每张图重来）', () => {
  it('一张主图连它的玩家版一份，没有区块的图、孤儿玩家版各有一份；条目一字不改', () => {
    const parts = splitAuthorMaps(author())
    expect(parts.map((p) => p.key).sort()).toEqual(['6c7', 'nr'])
    const main = parts.find((p) => p.key === '6c7')!.data as { CoS: { chapters: Array<{ images: Array<Record<string, unknown>> }> } }
    expect(main.CoS.chapters[0]!.images).toEqual([author().CoS.chapters[0]!.images[0], author().CoS.chapters[0]!.images[1]])
    const orphan = author(); orphan.CoS.chapters[0]!.images = [orphan.CoS.chapters[0]!.images[1]!] as never
    expect(splitAuthorMaps(orphan).map((p) => p.key)).toEqual(['href:adventure/CoS/a-player.webp'])
  })
})

describe('画：证明等比例、没有偏移才换算；证明不了就如实提示、不画', () => {
  const doc = (part?: string): SourceDoc => ({ id: 'S1', reader: '5etools-maps', entry: 'CoS.maps.1.json', deps: [], open: {}, uses: [{ as: 'data', scene: 'SC1', ...(part ? { part } : {}) }], view: {}, name: 'CoS.maps.1.json', batch: 'B', files: [] })
  const loaded = (): LoadedSource => { const r = readFiveToolsMaps(author()); return { key: 'k', items: r.items, objects: new Map([...r.objects].map(([k, v]) => [k, v.map((o) => ({ item: k, ...o }))])), problems: [] } as unknown as LoadedSource }
  const reg = (l: ReturnType<typeof sourceViews>) => l.find((x) => x.meta?.readerKind === 'mapRegions')!
  it('场景宽高 = 原图 2 倍：坐标 ×2；空间 = 场景像素；原件坐标不改', () => {
    const l = reg(sourceViews(doc(), loaded(), [], () => facts({ width: 9600, height: 6400 })))
    expect(l.space).toBe('px')
    expect(l.features[0]!.geometry).toEqual({ type: 'Polygon', coordinates: [[[20, 20], [220, 20], [220, 120], [20, 20]]] })
    expect(loaded().objects.get('CoS/6c7/mapRegions')![0]!.value).toMatchObject({ geometry: { coordinates: [[[10, 10], [110, 10], [110, 60], [10, 10]]] } })
  })
  it('宽高比例不一致 / 底图转过或镜像过 / 找不到场景：不画，写明原因（不默认成 1 倍）', () => {
    const turned = { x: 0, y: 0, width: 4800, height: 3200, px: 2400, py: 1600, rotation: 90, mirrorX: false, mirrorY: false }
    for (const f of [facts({ width: 9600, height: 6000 }), facts({ picture: turned }), facts({ picture: { ...turned, rotation: 0, mirrorX: true } })]) {
      const l = reg(sourceViews(doc(), loaded(), [], () => f))
      expect(l.features.every((x) => x.geometry === null)).toBe(true)
      expect(l.meta!.problems.length).toBeGreaterThan(0)
    }
    const none = reg(sourceViews(doc(), loaded()))
    expect(none.features.every((x) => x.geometry === null)).toBe(true)
    expect(none.meta!.problems[0]).toMatch(/找不到/)
    expect(pixelScale({ width: 100, height: 50 }, facts({ width: 200, height: 100 }))).toEqual({ k: 2, dx: 0, dy: 0 })
  })
  it('场景有留边、底图挪过：区块跟的是原图自己的像素，照画（以前误当成对不上）', () => {
    const l = reg(sourceViews(doc(), loaded(), [], () => facts({ origin: { x: 1938, y: 1506 } })))
    expect(l.features[0]!.geometry).toMatchObject({ coordinates: [[[10, 10], [110, 10], [110, 60], [10, 10]]] })
  })
})

describe('FVTT 图钉：走格式登记（notes → 点，场景像素），一批多图不串，同图不同层级不串', () => {
  const note = (id: string, x: number, levels: string[] = []) => ({ _id: id, x, y: 5, text: id, levels })
  const scenes = [
    { _id: 'A', name: '图 A', levels: [{ _id: 'LA' }], notes: [note('a1', 1), note('a2', 2)] },
    { _id: 'B', name: '图 B', levels: [{ _id: 'LB1' }, { _id: 'LB2' }], notes: [note('b1', 3, ['LB1']), note('b2', 4, ['LB2']), note('b3', 5)] },
  ]
  const fvtt = () => { const r = readFvtt(scenes as never); return { key: 'k', items: r.items, objects: new Map([...r.objects].map(([k, v]) => [k, v.map((o) => ({ item: k, ...o }))])), problems: [] } as unknown as LoadedSource }
  const src = (uses: SourceDoc['uses']): SourceDoc => ({ id: 'F', reader: 'fvtt', entry: 's.json', deps: [], open: {}, uses, view: {}, name: 's.json', batch: 'B', files: [] })
  const f = () => facts({ width: 100, height: 100 })
  const pins = (ls: ReturnType<typeof sourceViews>, scene: string) => ls.filter((l) => l.scene === scene && l.meta?.readerKind === 'notes').flatMap((l) => l.features.map((x) => x.id))
  it('读出 notes：位置字段、像素坐标、名字字段、层级字段', () => {
    const it = readFvtt(scenes as never).items.find((x) => x.kind === 'notes')!
    expect(it.detail).toMatchObject({ pointFields: ['x', 'y'], coords: 'pixel', levelField: 'levels', naming: { field: 'text', by: 'format' } })
  })
  it('同一份来源挂到两张图（各写自己的 part）：各图只出自己场景的图钉', () => {
    const ls = sourceViews(src([{ as: 'data', scene: 'M1', part: 'A' }, { as: 'data', scene: 'M2', part: 'B' }]), fvtt(), [], () => f())
    expect(pins(ls, 'M1')).toEqual(['a1', 'a2'])
    expect(pins(ls, 'M2')).toEqual(['b1', 'b2', 'b3'])
    expect(ls.filter((l) => l.scene === 'M1').every((l) => l.meta?.readerKind !== 'Scene')).toBe(true)
    expect(ls.find((l) => l.scene === 'M1' && l.meta?.readerKind === 'notes')!.features[0]!.geometry).toEqual({ type: 'Point', coordinates: [1, 5] })
  })
  it('旧导入（没写 part、来源里有好几个场景）：不画图钉（分不清是哪张图的），其余照旧', () => {
    const ls = sourceViews(src([{ as: 'data', scene: 'M1' }]), fvtt(), [], () => f())
    expect(ls.filter((l) => l.meta?.readerKind === 'notes').every((l) => l.features.every((x) => x.geometry === null))).toBe(true)
  })
  it('同一张图不同层级：看 LB1 只出 b1 和没写层级的 b3，看 LB2 只出 b2、b3', () => {
    const ls = sourceViews(src([{ as: 'data', scene: 'M2', part: 'B' }]), fvtt(), [], () => f())
    const ids = (level: string) => layersOn(ls, 'M2', level).filter((l) => l.meta?.readerKind === 'notes').flatMap((l) => l.features.map((x) => x.id))
    expect(ids('LB1')).toEqual(['b1', 'b3'])
    expect(ids('LB2')).toEqual(['b2', 'b3'])
  })
  it('场景有留边、偏移：图钉减去参照底图左上角（官方算出来的位置）；用户之后重新校准网格，原件里的图钉不跟着跑', () => {
    for (const { scene, official } of OFFICIAL.cases) {
      const lv = official.levels[0]!, corner = [lv.cx - official.img.width * lv.sx * lv.ax, lv.cy - official.img.height * lv.sy * lv.ay]
      const r = readFvtt([{ ...scene, _id: 'A', name: '图', notes: [note('a1', 700)] }] as never)
      const ld = { key: 'k', items: r.items, objects: new Map([...r.objects].map(([k, v]) => [k, v.map((o) => ({ item: k, ...o }))])), problems: [] } as unknown as LoadedSource
      for (const now of [facts(), facts({ origin: { x: 999, y: 999 } })]) {
        const p = sourceViews(src([{ as: 'data', scene: 'M1', part: 'A' }]), ld, [], () => now).find((x) => x.meta?.readerKind === 'notes')!.features[0]!.geometry as { coordinates: number[] }
        expect(p.coordinates[0]).toBeCloseTo(700 - corner[0]!, 6)
        expect(p.coordinates[1]).toBeCloseTo(5 - corner[1]!, 6)
      }
    }
  })
  it('找不到场景（没法确认原点）：不画并写原因', () => {
    const ls = sourceViews(src([{ as: 'data', scene: 'M1', part: 'A' }]), fvtt(), [], () => null)
    const l = ls.find((x) => x.meta?.readerKind === 'notes')!
    expect(l.features.every((x) => x.geometry === null)).toBe(true)
    expect(l.meta!.problems.join('')).toMatch(/场景/)
  })
})

describe('摆放：作者原样地图数据按完整身份（资料包 + 类型 + 书编号 + 图身份）挂到自己那张图', () => {
  const lib = (map: string, set = 'S') => ({ set, prop: 'adventure', corpus: 'CoS', map })
  const analysis = (maps: string[], packOfData = 'S', sceneSet = 'S'): ImportAnalysis => {
    const r = readFiveToolsMaps(splitAuthorMaps(author()).find((x) => x.key === '6c7')!.data) // 导入时每张主图一份（连它的玩家版）
    return {
      batch: 'B', files: [], problems: [], fresh: [],
      states: [{ id: 'F', name: 'CoS.scenes.json', reader: 'fvtt', saved: { ok: true, missing: [] }, read: { ok: true }, items: [], problems: [] }, { id: 'M', name: 'CoS.maps.1.json', reader: '5etools-maps', saved: { ok: true, missing: [] }, read: { ok: true }, items: r.items, problems: [] }] as never,
      loaded: {
        F: { key: 'k', items: [{ key: 'scenes', name: 'scenes', kind: 'Scene', what: 'structure', count: maps.length, detail: {} }], objects: new Map(), problems: [] },
        M: { key: 'k2', items: r.items, objects: new Map(), problems: [] },
      } as never,
      docs: [
        { id: 'F', reader: 'fvtt', entry: 'CoS.scenes.json', deps: [], open: {}, uses: [], view: {}, name: 'CoS.scenes.json', batch: 'B', files: [] },
        { id: 'M', reader: '5etools-maps', entry: 'CoS.maps.1.json', deps: [], open: {}, uses: [], view: {}, name: 'CoS.maps.1.json', batch: 'B', files: [], location: { kind: 'library', pack: packOfData, ref: 'adventure:CoS' } },
      ] as never,
      vtt: { F: { scenes: maps.map((m) => ({ id: `sc-${m}`, name: m, levels: [{ id: `L-${m}`, name: '一层' }], library: lib(m, sceneSet) })), journal: 0 } },
    }
  }
  const view = readMap({ folders: [atlasFolder('AT1', '既有')], scenes: [] }).view
  const target = { mode: 'new' as const, atlas: { name: '冒险' }, parent: null, name: '' }
  it('这张图这次新建了 = 原样数据挂到它上面（整张图用）', async () => {
    const plan = await planOf(analysis(['6c7', 'other']), target, view)
    const put = plan.puts.find((p) => p.source === 'M')!
    expect(put).toMatchObject({ as: 'data', level: null })
    expect(plan.maps.find((m) => m.key === (put as { map: { key: string } }).map.key)?.fvtt?.scene).toBe('sc-6c7')
  })
  it('身份对不上（这次没导这张图 / 资料包不同）= 不乱挂，也不当散数据挂到唯一的那张图上', async () => {
    expect((await planOf(analysis(['other']), target, view)).puts.find((p) => p.source === 'M')).toBeUndefined()
    expect((await planOf(analysis(['other']), target, view)).maps).toHaveLength(1)
    expect((await planOf(analysis(['6c7'], 'OTHER-PACK', 'S'), target, view)).puts.find((p) => p.source === 'M')).toBeUndefined()
  })
})

describe('库侧：作者原样（没装 / 没解析时不抛错）', () => {
  it('没装 / 没解析 = null', async () => {
    const lib = { currentView: async () => ({ installedBooks: async () => ['X'], installedAdventures: async () => ['X'], derivedGet: async () => null }) } as never
    expect(await authorMapsOf(lib, 'cn-official', 'adventure', 'CoS', ['6c7'])).toBeNull()
    expect(await authorMapsOf(lib, 'cn-official', 'adventure', 'X', ['6c7'])).toBeNull()
  })
})

describe('导出地图包 → 重新导入：来源记录、各图的 part、作者原件一个不少', async () => {
  const { packMaps, unpackMaps } = await import('../../src/core/map/library/transfer')
  const { withDb } = await import('../helpers/fixtures')
  const { sourceDoc, readSources } = await import('../../src/core/map/sources/records')
  const bytes = new TextEncoder().encode(JSON.stringify(splitAuthorMaps(author()).find((x) => x.key === '6c7')!.data))
  const { sha256Hex } = await import('../../src/core/hash')
  const hash = sha256Hex(bytes)
  const file = { hash, name: 'CoS.maps.1.json', path: 'CoS.maps.1.json', size: bytes.length, mime: 'application/json', asset: `trpg-asset/${hash}.json` }
  const sceneBytes = new TextEncoder().encode('[]')
  const hash2 = sha256Hex(sceneBytes)
  const file2 = { hash: hash2, name: 'CoS.scenes.json', path: 'CoS.scenes.json', size: sceneBytes.length, mime: 'application/json', asset: `trpg-asset/${hash2}.json` }
  it('地图包里的来源记录（含每个用途的 part 和原件哈希）原样带出、原样收回，原件字节在包里', async () => {
    await withDb(async (db) => {
      await db.blobs.put({ hash, bytes, mime: 'application/json', size: bytes.length, createdAt: 1 } as never)
      await db.blobs.put({ hash: hash2, bytes: sceneBytes, mime: 'application/json', size: sceneBytes.length, createdAt: 1 } as never)
      const maps = sourceDoc({ id: 'S-M', reader: '5etools-maps', entry: 'CoS.maps.1.json', deps: [], open: {}, uses: [{ as: 'data', scene: 'SC1' }], view: {}, location: { kind: 'library', pack: 'cn-official', ref: 'adventure:CoS' } } as never, [file], 'B1')
      const fv = sourceDoc({ id: 'S-F', reader: 'fvtt', entry: 'CoS.scenes.json', deps: [], open: {}, uses: [{ as: 'data', scene: 'SC1', part: 'kernel1' }, { as: 'data', scene: 'SC2', part: 'kernel2' }], view: {} } as never, [file2], 'B1')
      const block = { scenes: [{ _id: 'SC1', name: 'a' }, { _id: 'SC2', name: 'b' }], sources: [{ ...maps, uses: [{ as: 'data', scene: 'SC1' }] }, fv] }
      const out = (await unpackMaps(await packMaps(db, block, { bases: [], versions: [], objects: [] }, 'test')))!
      const got = readSources({ sources: out.block.sources as never }).sources
      expect(got.find((s) => s.id === 'S-F')!.uses.map((u) => u.part)).toEqual(['kernel1', 'kernel2'])
      const m = got.find((s) => s.id === 'S-M')!
      expect(m.reader).toBe('5etools-maps')
      expect(m.location).toMatchObject({ kind: 'library', pack: 'cn-official' })
      expect(m.files[0]!.hash).toBe(hash)
      expect(out.images.has(hash) || [...out.images.keys()].includes(hash)).toBe(true)
    })
  })
})

describe('导入来的图钉 / 区块可以改（和手画一视同仁）：改名、移动、恢复、删除、撤销重做；原件不动', () => {
  const doc = (id = 'S1', part?: string): SourceDoc => ({ id, reader: '5etools-maps', entry: 'CoS.maps.1.json', deps: [], open: {}, uses: [{ as: 'data', scene: 'SC1', ...(part ? { part } : {}) }], view: {}, name: 'CoS.maps.1.json', batch: 'B', files: [] })
  const loaded = (): LoadedSource => { const r = readFiveToolsMaps(author()); return { key: 'k', items: r.items, objects: new Map([...r.objects].map(([k, v]) => [k, v.map((o) => ({ item: k, ...o }))])), problems: [] } as unknown as LoadedSource }
  const view = (raw: { sources: SourceDoc[] }, i = 0, f = facts({ width: 9600, height: 6400 })) => sourceViews(raw.sources[i]!, loaded(), [], () => f).find((x) => x.meta?.readerKind === 'mapRegions')!
  const raw0 = () => ({ sources: [doc('S1'), doc('S2')] }) as { sources: SourceDoc[] }
  const feat = (l: ReturnType<typeof view>) => l.features.find((x) => x.id === '#0')!

  it('区块改名只改显示名 name，作者的 area（正文关联编号）和 libRef 一个字不动', () => {
    const raw = raw0(); const l = view(raw)
    expect(l.fields.name).toBe('name')
    expect(feat(l).properties.name).toBeUndefined() // 作者没给名字：126 是正文关联编号，不当名字
    const next = renameFeatureWrite(raw, l.id, '#0', l.fields.name, '铁匠铺') as unknown as { sources: SourceDoc[] }
    const f = feat(view(next))
    expect(f.properties).toMatchObject({ name: '铁匠铺', area: '126', libRef: { area: '126' } })
    expect(loaded().objects.get('CoS/6c7/mapRegions')![0]!.value).toMatchObject({ properties: { area: '126' } })
  })
  it('2 倍的图移动区块：改动记的就是看到的场景像素，重新读不再乘 2；恢复原位回到原件换算的样子', () => {
    const raw = raw0(); const l = view(raw)
    const g0 = feat(l).geometry as { coordinates: number[][][] }
    expect(g0.coordinates[0]![0]).toEqual([20, 20])
    const moved = { ...g0, coordinates: g0.coordinates.map((ring) => ring.map(([x, y]) => [x! + 7, y! + 3])) } as never
    const next = setFeatureGeometry(raw, l.id, '#0', moved, true) as unknown as { sources: SourceDoc[] }
    const f = feat(view(next))
    expect((f.geometry as { coordinates: number[][][] }).coordinates[0]![0]).toEqual([27, 23])
    expect(f.edited).toEqual({ geometry: true })
    const back = restoreFeature(next, l.id, '#0') as unknown as { sources: SourceDoc[] }
    expect((feat(view(back)).geometry as { coordinates: number[][][] }).coordinates[0]![0]).toEqual([20, 20])
  })
  it('删除、撤销、重做：重做把「删除标记」原样放回去，不会变成恢复', () => {
    const raw = raw0(); const l = view(raw)
    const before = rawFeature(raw, l.id, '#0')
    const del = deleteFeatures(raw, l.id, ['#0']) as unknown as { sources: SourceDoc[] }
    expect(view(del).features.some((x) => x.id === '#0')).toBe(false)
    const after = rawFeature(del, l.id, '#0')
    const undone = putRawFeature(del, l.id, '#0', before) as unknown as { sources: SourceDoc[] }
    expect(view(undone).features.some((x) => x.id === '#0')).toBe(true)
    const redone = putRawFeature(undone, l.id, '#0', after) as unknown as { sources: SourceDoc[] }
    expect(view(redone).features.some((x) => x.id === '#0')).toBe(false)
  })
  it('同一份原件两份副本（两条来源记录）：改一份，另一份不动', () => {
    const raw = raw0(); const l1 = view(raw, 0), l2 = view(raw, 1)
    const next = deleteFeatures(setFeatureProps(raw, l1.id, ['#0'], { name: '只改第一份' }), l1.id, ['#1']) as unknown as { sources: SourceDoc[] }
    expect(feat(view(next, 0)).properties.name).toBe('只改第一份')
    expect(view(next, 0).features.some((x) => x.id === '#1')).toBe(false)
    expect(feat(view(next, 1)).properties.name).toBeUndefined()
    expect(view(next, 1).features.some((x) => x.id === '#1')).toBe(true)
    expect(l2.id).not.toBe(l1.id)
  })
  it('图钉（FVTT notes）：改名、移动、删除也一样，改动不写进原对象', () => {
    const scenesDoc = [{ _id: 'A', name: '图 A', levels: [{ _id: 'LA' }], notes: [{ _id: 'a1', x: 10, y: 20, text: '旧名', levels: [] }, { _id: 'a2', x: 30, y: 40, text: '二', levels: [] }] }]
    const r = readFvtt(scenesDoc as never)
    const ld = { key: 'k', items: r.items, objects: new Map([...r.objects].map(([k, v]) => [k, v.map((o) => ({ item: k, ...o }))])), problems: [] } as unknown as LoadedSource
    const s: SourceDoc = { id: 'F', reader: 'fvtt', entry: 's.json', deps: [], open: {}, uses: [{ as: 'data', scene: 'M1', part: 'A' }], view: {}, name: 's.json', batch: 'B', files: [] }
    const pins = (raw: { sources: SourceDoc[] }) => sourceViews(raw.sources[0]!, ld, [], () => facts({ width: 100, height: 100 })).find((x) => x.meta?.readerKind === 'notes')!
    const raw = { sources: [s] }; const l = pins(raw)
    let next = renameFeatureWrite(raw, l.id, 'a1', l.fields.name, '新名') as unknown as { sources: SourceDoc[] }
    next = setFeatureGeometry(next, l.id, 'a1', { type: 'Point', coordinates: [15, 25] }, true) as unknown as { sources: SourceDoc[] }
    next = deleteFeatures(next, l.id, ['a2']) as unknown as { sources: SourceDoc[] }
    const v = pins(next)
    expect(v.features.map((x) => x.id)).toEqual(['a1'])
    expect(v.features[0]!.geometry).toEqual({ type: 'Point', coordinates: [15, 25] })
    expect(v.features[0]!.properties.text).toBe('新名')
    expect(ld.objects.get('A/notes')![0]!.value).toMatchObject({ x: 10, y: 20, text: '旧名' })
  })
})

describe('区块名字 = 对应正文那一节的标题', () => {
  it('作者没给名字用标题；用户改过名的以用户的为准；查不到标题就没有名字，不拿编号充数', () => {
    const r = readFiveToolsMaps(author()), ld = { key: 'k', items: r.items, objects: new Map([...r.objects].map(([k, v]) => [k, v.map((o) => ({ item: k, ...o }))])), problems: [] } as unknown as LoadedSource
    const s0: SourceDoc = { id: 'S1', reader: '5etools-maps', entry: 'x', deps: [], open: {}, uses: [{ as: 'data', scene: 'SC1' }], view: {}, name: 'x', batch: 'B', files: [] }
    const view = (s: SourceDoc, title?: string) => sourceViews(s, ld, [], () => facts(), (_s, ref) => ((ref as { area: string }).area === '126' ? title : undefined)).find((x) => x.meta?.readerKind === 'mapRegions')!
    const l = view(s0, 'E5. 教堂')
    expect(featureName(l, l.features[0]!)).toBe('E5. 教堂')
    const renamed = (renameFeatureWrite({ sources: [s0] }, l.id, '#0', 'name', '我的教堂') as unknown as { sources: SourceDoc[] }).sources[0]!
    expect(featureName(l, view(renamed, 'E5. 教堂').features[0]!)).toBe('我的教堂')
    const none = view(s0)
    expect(featureName(none, none.features[0]!)).toBe('区域（未命名）')
  })
})

describe('旧缓存（0.6.76 读出来的）不用重建就能改', () => {
  it('区块名字字段登记成 area、对象里没有 name：按显示名 name 处理，改名不碰 area', () => {
    const r = readFiveToolsMaps(author())
    const items = r.items.map((i) => (i.kind === 'mapRegions' ? { ...i, detail: { ...i.detail, naming: { field: 'area', by: 'format' }, viewOnly: true } } : i))
    const objects = new Map([...r.objects].map(([k, v]) => [k, v.map((o) => { const val = o.value as { properties?: Record<string, unknown> }; if (k.endsWith('/mapRegions') && val.properties) { const { name: _n, ...rest } = val.properties; return { item: k, ...o, value: { ...val, properties: rest } } } return { item: k, ...o } })]))
    const ld = { key: 'k', items, objects, problems: [] } as unknown as LoadedSource
    const s: SourceDoc = { id: 'S1', reader: '5etools-maps', entry: 'x', deps: [], open: {}, uses: [{ as: 'data', scene: 'SC1' }], view: {}, name: 'x', batch: 'B', files: [] }
    const l = sourceViews(s, ld, [], () => facts({ width: 9600, height: 6400 })).find((x) => x.meta?.readerKind === 'mapRegions')!
    expect(l.fields.name).toBe('name')
    expect(l.features[0]!.properties.name).toBeUndefined()
    const next = renameFeatureWrite({ sources: [s] }, l.id, '#0', l.fields.name, '新名') as unknown as { sources: SourceDoc[] }
    const f = sourceViews(next.sources[0]!, ld, [], () => facts({ width: 9600, height: 6400 })).find((x) => x.meta?.readerKind === 'mapRegions')!.features[0]!
    expect(f.properties).toMatchObject({ name: '新名', area: '126' })
  })
})

// 真实样本（作者 5etools 的 gendata-maps.json，只读）：区块数量从原文件现算，不写死；样本不在就跳过。
const REAL = `${process.env.TRPG_REFERENCE ?? '/Users/xxx/DND- reference（DO NO DELETE！）'}/5etools-src-main/data/generated/gendata-maps.json`
describe.skipIf(!existsSync(REAL))('真实 5etools 区块：改形状、恢复、删除、撤销；原件字节一个都不变', () => {
  const real = existsSync(REAL) ? JSON.parse(readFileSync(REAL, 'utf8')) as Record<string, { chapters?: Array<{ images?: Array<{ id?: string; mapRegions?: unknown[]; width?: number; height?: number }> }> }> : {}
  const pick = Object.values(real).flatMap((b) => (b.chapters ?? []).flatMap((c) => c.images ?? [])).find((i) => (i.mapRegions?.length ?? 0) >= 3 && i.width && i.height)
  const raw0 = JSON.stringify(real)
  it('区块数 = 原文件里这张图的 mapRegions 数；移动一个后只有它变，恢复原位回到原样；删除再撤销回来', () => {
    expect(pick).toBeTruthy()
    const r = readFiveToolsMaps(real)
    const key = [...r.objects.keys()].find((k) => k.endsWith('/mapRegions') && k.includes(`/${pick!.id}/`))!
    expect(r.objects.get(key)!.length).toBe(pick!.mapRegions!.length)
    const ld = { key: 'k', items: r.items, objects: new Map([...r.objects].map(([k, v]) => [k, v.map((o) => ({ item: k, ...o }))])), problems: [] } as unknown as LoadedSource
    const doc: SourceDoc = { id: 'S1', reader: '5etools-maps', entry: 'gendata-maps.json', deps: [], open: {}, uses: [{ as: 'data', scene: 'SC1' }], view: {}, name: 'gendata-maps.json', batch: 'B', files: [] }
    const f = facts({ width: pick!.width!, height: pick!.height! })
    const lay = (raw: { sources: SourceDoc[] }) => sourceViews(raw.sources[0]!, ld, [], () => f).find((x) => x.meta?.readerKind === 'mapRegions' && x.id.includes(String(pick!.id)))!
    const raw = { sources: [doc] }
    const l = lay(raw)
    expect(l.features.length).toBe(pick!.mapRegions!.length)
    const first = l.features[0]!
    const g = first.geometry as { type: 'Polygon'; coordinates: number[][][] }
    const moved = { ...g, coordinates: g.coordinates.map((ring) => ring.map(([x, y]) => [x! + 5, y! + 5])) } as never
    const after = setFeatureGeometry(raw, l.id, first.id, moved, true) as unknown as { sources: SourceDoc[] }
    const lm = lay(after)
    expect(lm.features.find((x) => x.id === first.id)!.edited).toEqual({ geometry: true })
    expect(lm.features.filter((x) => x.id !== first.id).every((x) => !x.edited)).toBe(true) // 只有被改的那一个变
    const back = restoreFeature(after, l.id, first.id) as unknown as { sources: SourceDoc[] }
    expect(lay(back).features.find((x) => x.id === first.id)!.geometry).toEqual(g)
    const before = rawFeature(raw, l.id, first.id)
    const del = deleteFeatures(raw, l.id, [first.id]) as unknown as { sources: SourceDoc[] }
    expect(lay(del).features.some((x) => x.id === first.id)).toBe(false)
    expect(lay(putRawFeature(del, l.id, first.id, before) as unknown as { sources: SourceDoc[] }).features.some((x) => x.id === first.id)).toBe(true)
    expect(JSON.stringify(real)).toBe(raw0) // 原件内容一字不改
  })
})
