// P8-F F3：统一访问层（旧导入 / 手画 / 新来源同一视图、同一组写入）、第 14 版来源记录、地图库修正层里的来源、FVTT 日志 / 冒险读取。
import { describe, expect, it } from 'vitest'
import { composeMap, deepFreeze, splitMap, type BaseDocs, type Doc } from '../../src/core/map/overlay'
import { docsOfMap, reIdDocs, trimDocs } from '../../src/core/map/library/docs'
import { entriesOf } from '../../src/core/map/library/merge'
import { legacyViews, parseSourceLayerId, sourceLayerId, sourceViews, nameFieldOf, type LoadedSource } from '../../src/core/map/content/views'
import { purgeLayer, restoreLayer, setLayerVisible, deleteFeatures, deleteLayer, patchLayer, putRawFeature, rawFeature, restoreFeature, renameFeatureWrite, setFeatureGeometry, setFeatureProps, setLayerSpatial } from '../../src/core/map/content/write'
import { batchOf, dropSceneSources, readSources, sourceDoc, type SourceDoc } from '../../src/core/map/sources/records'
import { georefFromGdal, type ImportAnalysis } from '../../src/core/map/content/import'
import { imagesOf, sourceCan } from '../../src/core/map/content/home'
import { planView } from '../../src/core/map/content/plan'
import { planOf } from './map-plan-of'
import { readMap } from '../../src/core/map/data'
import { fvttDrafts } from '../../src/core/map/content/vtt'
import { gridOf } from '../../src/core/map/grid'
import { readFvtt, fvttKindOf } from '../../src/core/map/sources/readers/json'
import { authorNameField, treeVisible, readProject } from '../../src/core/map/sources/readers/qgis'
import { featureName } from '../../src/core/map/layers'
import { collectAssetHashes } from '../../src/core/files/assets'
import { migrateRecord } from '../../src/core/migrate'
import { SCHEMA_VERSIONS } from '../../src/schemas/common'
import { snapshotHash } from '../../src/core/snapshot-hash'
import type { CatalogItem, OriginalFile } from '../../src/core/map/sources/types'

const H = (c: string) => c.repeat(64)
const file = (path: string, c: string): OriginalFile => ({ hash: H(c), name: path.split('/').pop()!, path, size: 10, mime: 'application/octet-stream', asset: `trpg-asset/${H(c)}.${path.split('.').pop()}` })
const item = (key: string, detail: Record<string, unknown> = {}, what: CatalogItem['what'] = 'thing'): CatalogItem => ({ key, name: key, kind: 'vector', what, count: 2, detail })
const feat = (id: string | number, props: Doc, coords: number[] = [10, 20]) => ({ type: 'Feature', id, geometry: { type: 'Point', coordinates: coords }, properties: props })
function src(over: Partial<SourceDoc> = {}): SourceDoc {
  return { id: 'S-1', reader: 'gdal', entry: 'towns.gpkg', deps: [], open: {}, uses: [{ as: 'data', scene: 'SC1' }], view: {}, name: 'towns.gpkg', batch: 'B1', files: [file('towns.gpkg', 'a')], ...over }
}
const loaded = (items: CatalogItem[], objs: Record<string, Array<{ id: string; value: unknown }>>): LoadedSource =>
  ({ key: 'k', items, objects: new Map(Object.entries(objs).map(([k, v]) => [k, v.map((o) => ({ item: k, ...o }))])), problems: [] })
const towns = () => loaded([item('towns', { geometryFields: [{ coordinateSystem: { wkt: 'GEOGCRS["WGS 84"]' } }] })], { towns: [{ id: '1', value: feat(1, { label: '深水城', pop: 100 }) }, { id: '2', value: feat(2, { label: '无冬城', pop: 50 }) }] })

describe('来源记录（第 14 版）', () => {
  it('两批导入同名同路径的文件互不覆盖：原件表随来源走，依赖只在自己那一批里找', () => {
    const a = src({ id: 'A', batch: 'B1', files: [file('data/x.shp', 'a'), file('data/x.dbf', 'b')], entry: 'data/x.shp', deps: ['data/x.dbf'] })
    const b = src({ id: 'B', batch: 'B2', files: [file('data/x.shp', 'c'), file('data/x.dbf', 'd')], entry: 'data/x.shp', deps: ['data/x.dbf'] })
    const { sources, problems } = readSources({ sources: [a, b] })
    expect(problems).toEqual([])
    expect(batchOf(sources, 'B1').files.map((f) => f.hash)).toEqual([H('a'), H('b')])
    expect(batchOf(sources, 'B2').files.map((f) => f.hash)).toEqual([H('c'), H('d')])
  })
  it('入口 / 依赖不在原件表里 = 坏记录（列进 problems，不进视图，存档不改）', () => {
    const bad = src({ deps: ['missing.dbf'] })
    expect(readSources({ sources: [bad] }).problems[0]).toMatch(/missing\.dbf/)
  })
  it('原件地址在记录里：存档 / 地图库导出按哈希自动带上原件', () => {
    expect([...collectAssetHashes({ sources: [src()] })]).toEqual([H('a')])
  })
  it('认领结果 → 存档记录只带自己用到的原件', () => {
    const all = [file('p.qgz', 'q'), file('t.gpkg', 't'), file('other.png', 'o')]
    const d = sourceDoc({ id: 'Q', reader: 'qgis', entry: 'p.qgz', deps: ['t.gpkg'], open: {}, uses: [], view: {} }, all, 'B9')
    expect(d.files.map((f) => f.path)).toEqual(['p.qgz', 't.gpkg'])
  })
  it('删一张图：只用在这张图的来源一起删；挂在别的图上的只去掉这张图的用途', () => {
    const only = src({ id: 'A' })
    const shared = src({ id: 'B', uses: [{ as: 'data', scene: 'SC1' }, { as: 'data', scene: 'SC2' }] })
    const out = dropSceneSources({ sources: [only, shared] }, 'SC1').sources as SourceDoc[]
    expect(out.map((s) => s.id)).toEqual(['B'])
    expect(out[0]!.uses).toEqual([{ as: 'data', scene: 'SC2' }])
  })
  it('13 → 14 不改内容，已保存的哈希不变', () => {
    const data = { map: { scenes: [{ _id: 'X', name: '旧图' }], layers: [{ id: 'L', scene: 'X', name: '旧层', kind: 'region', data: { type: 'FeatureCollection', features: [] } }] } }
    const out = migrateRecord('workspace', { schemaVersion: 13, data, savedHash: snapshotHash(data) })
    expect(out.schemaVersion).toBe(SCHEMA_VERSIONS.workspace)
    expect(out.data).toEqual(data)
    expect(out.savedHash).toBe(snapshotHash(data))
  })
})

describe('读取缓存键', () => {
  it('名称字段 / 显示 / 空间设置只改显示，不让读取缓存失效（键只看读取器、入口、依赖、读法）', async () => {
    const { cacheKey } = await import('../../src/core/map/sources/registry')
    const files = src().files
    const k1 = await cacheKey(src(), files)
    const k2 = await cacheKey(src({ view: { towns: { name: 'label', visible: false, chain: true } }, edits: { x: {} }, name: '改名', uses: [] }), files)
    expect(k2).toBe(k1)
    expect(await cacheKey(src({ open: { openOptions: ['X=1'] } }), files)).not.toBe(k1)
  })
})

describe('统一视图', () => {
  const legacyBlock = {
    scenes: [{ _id: 'X', name: '图', flags: { 'trpg-assistant': { source: `trpg-asset/${H('f')}.qgs` } } }],
    layers: [
      { id: 'D', scene: 'X', name: '手画 · 区块', kind: 'region', data: { type: 'FeatureCollection', features: [] }, source: { kind: 'drawn', key: 'drawn:region' } },
      { id: 'Q', scene: 'X', name: '工程层', kind: 'region', data: { type: 'FeatureCollection', features: [] }, source: { kind: 'qgis', key: 'lyr' } },
      { id: 'G', scene: 'X', name: 'GIS', kind: 'place', data: { type: 'FeatureCollection', features: [] }, source: { kind: 'gis', key: 'k' } },
      { id: 'U', scene: 'X', name: '没出处', kind: 'terrain', data: { type: 'FeatureCollection', features: [] } },
    ],
  }
  it('手画按 source.kind = drawn 认（不是「有没有出处」）；旧导入有没有原件按真实指向判断，判断不了保持原状', () => {
    const v = legacyViews(legacyBlock).layers
    expect(v.find((l) => l.id === 'D')!.origin).toEqual({ type: 'drawn' })
    expect(v.find((l) => l.id === 'Q')!.origin).toEqual({ type: 'legacy', original: 'has' })
    expect(v.find((l) => l.id === 'G')!.origin).toEqual({ type: 'legacy', original: 'none' })
    expect(v.find((l) => l.id === 'U')!.origin).toEqual({ type: 'legacy', original: 'unknown' })
  })
  it('旧数据：存着的种类「区块」照旧参与位置链，其余不参与；都参与附近', () => {
    const v = legacyViews(legacyBlock).layers
    expect(v.map((l) => [l.id, l.spatial!.chain, l.spatial!.nearby])).toEqual([['D', true, true], ['Q', true, true], ['G', false, true], ['U', false, true]])
  })
  it('新来源：每个数据子层一层，没有业务种类；要素 = 缓存对象，编号 = 原编号', () => {
    const [l] = sourceViews(src(), towns())
    expect(l!.id).toBe(sourceLayerId('S-1', 'data:SC1:', 'towns'))
    expect(parseSourceLayerId(l!.id)).toEqual({ source: 'S-1', use: 'data:SC1:', item: 'towns' })
    expect(l!.kind).toBeUndefined()
    expect(l!.space).toBe('lnglat')
    expect(l!.crs).toBe('GEOGCRS["WGS 84"]')
    expect(l!.features.map((f) => f.id)).toEqual(['1', '2'])
  })
  it('名称字段：没定就显示类型加「未命名」，不猜 name / label 之类的字段名；格式 / 作者定了照用；用户指定优先', () => {
    const s = src()
    const [l] = sourceViews(s, towns())
    expect(featureName(l!, l!.features[0]!)).toBe('地点（未命名）') // 没有名称字段：不拿编号充数
    const authored = loaded([item('towns', { naming: { field: 'label', by: 'author' } })], { towns: [{ id: '1', value: feat(1, { label: '深水城', alt: 'Waterdeep' }) }] })
    expect(nameFieldOf(s, authored.items[0]!)).toBe('label')
    const [l2] = sourceViews(s, authored)
    expect(featureName(l2!, l2!.features[0]!)).toBe('深水城')
    const [l3] = sourceViews(src({ view: { towns: { name: 'alt' } } }), authored)
    expect(featureName(l3!, l3!.features[0]!)).toBe('Waterdeep')
  })
  it('空间计算只看设置：附近默认 = 显示且有几何；当作区域默认 = 显示且里面有面，设置了照设置', () => {
    const [l] = sourceViews(src(), towns())
    expect(l!.spatial).toEqual({ nearby: true, chain: false }) // 都是点
    const face = (visible: boolean) => loaded([item('zones', { visible })], { zones: [{ id: '1', value: { type: 'Feature', id: '1', geometry: { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] }, properties: { name: '北地' } } }] })
    expect([true, false].map((v) => sourceViews(src(), face(v))[0]!.spatial!.chain)).toEqual([true, false])
    expect(sourceViews(src({ view: { zones: { chain: false } } }), face(true))[0]!.spatial!.chain).toBe(false)
    const hidden = loaded([item('towns', { visible: false })], { towns: [{ id: '1', value: feat(1, {}) }] })
    expect(sourceViews(src(), hidden)[0]!.spatial).toEqual({ nearby: false, chain: false })
    expect(sourceViews(src({ view: { towns: { chain: true, nearby: false } } }), towns())[0]!.spatial).toEqual({ nearby: false, chain: true, set: { nearby: false, chain: true } })
    const table = loaded([item('notes')], { notes: [{ id: 'a', value: { type: 'Feature', id: 'a', geometry: null, properties: { x: 1 } } }] })
    expect(sourceViews(src(), table)[0]!.spatial!.nearby).toBe(false)
  })
  it('没读出对象的子层：只出图层（pending），显示 / 附近按目录判断', () => {
    const catOnly = { ...towns(), objects: new Map() }
    const [l] = sourceViews(src(), catOnly)
    expect(l!.pending).toBe(true)
    expect(l!.features).toEqual([])
    expect(l!.visible).toBe(true)
    expect(l!.spatial).toEqual({ nearby: true, chain: true }) // 里面有没有面还不知道：先当有，读进来再看
    const [h] = sourceViews(src({ view: { towns: { visible: false } } }), catOnly)
    expect(h!.visible).toBe(false)
  })
  it('工程引用的文件不单独出图层；从图上删掉的子层不出', () => {
    expect(sourceViews(src({ parent: 'Q' }), towns())).toEqual([])
    expect(sourceViews(src({ view: { towns: { removed: true } } }), towns())).toEqual([])
  })
})

describe('统一写入：新来源只记修改，原件和缓存不动', () => {
  const block = () => ({ layers: [], sources: [src()] })
  const lid = sourceLayerId('S-1', 'data:SC1:', 'towns')
  const view = (b: Doc) => sourceViews(readSources(b).sources[0]!, towns())[0]!
  it('改属性：只记改了的键；删属性记删除；值是对象时整个换掉', () => {
    const b1 = setFeatureProps(block(), lid, ['1'], { note: ['N1'], pop: undefined })
    const f = view(b1).features[0]!
    expect(f.properties).toEqual({ label: '深水城', note: ['N1'] })
    const e = (b1.sources as SourceDoc[])[0]!.edits!
    expect(Object.keys(e)).toEqual([JSON.stringify(['towns', '1'])])
    const b2 = setFeatureProps(setFeatureProps(block(), lid, ['1'], { meta: { a: 1, b: 2 } }), lid, ['1'], { meta: { c: 3 } })
    expect(view(b2).features[0]!.properties.meta).toEqual({ c: 3 })
  })
  it('删要素 = 删除标记（原件里还在）；撤销按这条修改整格换回', () => {
    const b0 = block()
    const before = rawFeature(b0, lid, '2')
    const b1 = deleteFeatures(b0, lid, ['2'])
    expect(view(b1).features.map((f) => f.id)).toEqual(['1'])
    const b2 = putRawFeature(b1, lid, '2', before)
    expect(view(b2).features.map((f) => f.id)).toEqual(['1', '2'])
    expect((b2.sources as SourceDoc[])[0]!.edits).toBeUndefined()
  })
  it('改形状只记新形状；恢复原位去掉形状、属性修改留着', () => {
    const b1 = setFeatureGeometry(setFeatureProps(block(), lid, ['1'], { tag: 'x' }), lid, '1', { type: 'Point', coordinates: [5, 6] }, true)
    expect(view(b1).features[0]!.geometry).toEqual({ type: 'Point', coordinates: [5, 6] })
    expect(view(b1).features[0]!.edited).toEqual({ geometry: true })
    const b2 = restoreFeature(b1, lid, '1')
    expect(view(b2).features[0]!.geometry).toEqual({ type: 'Point', coordinates: [10, 20] })
    expect(view(b2).features[0]!.properties.tag).toBe('x')
  })
  it('改名 / 样式进子层设置，不改原件里的名字；删层 = 这张图上不出', () => {
    const b1 = patchLayer(block(), lid, { name: '城镇', style: { color: '#f00' } })
    expect(view(b1).name).toBe('城镇')
    expect(view(b1).style).toEqual({ color: '#f00' })
    expect(sourceViews(readSources(deleteLayer(block(), lid)).sources[0]!, towns())).toEqual([])
  })
  it('批量设空间计算 / 名称字段：新来源和旧数据各记在自己身上，回到默认 = 去掉', () => {
    const b = { layers: [{ id: 'G', scene: 'SC1', name: 'GIS', kind: 'place', data: { type: 'FeatureCollection', features: [] }, fields: {} }], sources: [src()] }
    const b1 = setLayerSpatial(b, [lid, 'G'], { chain: true, name: 'label' })
    expect(view(b1).spatial!.chain).toBe(true)
    expect(view(b1).fields.name).toBe('label')
    expect((b1.layers as Doc[])[0]).toMatchObject({ spatial: { chain: true }, fields: { name: 'label' } })
    const b2 = setLayerSpatial(b1, [lid, 'G'], { chain: undefined })
    expect(view(b2).spatial!.chain).toBe(false)
    expect((b2.layers as Doc[])[0]!.spatial).toBeUndefined()
  })
  it('改名（M4 B1）：导入层没有名称字段时同一步先设名称字段再写值；有字段时只写该字段；对象的原名不被改动', () => {
    // 这份来源里「label」没被识别成名称列（view 里没有 name 设置）：名称字段为空
    expect(view(block()).fields.name).toBeUndefined()
    const b1 = renameFeatureWrite(block(), lid, '1', view(block()).fields.name, '新名字')
    const v1 = view(b1)
    expect(v1.fields.name).toBe('name')
    expect(v1.features.find((f) => f.id === '1')!.properties.name).toBe('新名字')
    expect(v1.features.find((f) => f.id === '2')!.properties).not.toHaveProperty('name')
    // 已有名称字段：只写那一列，不动图层设置
    const named = setLayerSpatial(block(), [lid], { name: 'label' })
    const b2 = renameFeatureWrite(named, lid, '2', 'label', '无冬堡')
    expect(view(b2).fields.name).toBe('label')
    expect(view(b2).features.find((f) => f.id === '2')!.properties.label).toBe('无冬堡')
    expect(featureName(view(b2), view(b2).features.find((f) => f.id === '2')!)).toBe('无冬堡')
  })
  it('改名（旧层）：没有名称字段的旧层同一步设上 fields.name', () => {
    const b = { layers: [{ id: 'G', scene: 'SC1', name: 'GIS', kind: 'place', data: { type: 'FeatureCollection', features: [feat('a', { x: 1 })] }, fields: {} }] }
    const b1 = renameFeatureWrite(b, 'G', 'a', undefined, '酒馆')
    const l = (b1.layers as Doc[])[0]!
    expect(l.fields).toEqual({ name: 'name' })
    expect(((l.data as { features: Doc[] }).features[0]!.properties as Doc).name).toBe('酒馆')
  })
  it('旧导入 / 手画的层照原来的写法改（不经来源）', () => {
    const b = { layers: [{ id: 'G', scene: 'SC1', name: 'GIS', kind: 'place', data: { type: 'FeatureCollection', features: [feat('a', { name: 'x' })] } }] }
    const b1 = setFeatureProps(b, 'G', ['a'], { name: 'y' })
    expect(((b1.layers as Doc[])[0]!.data as { features: Doc[] }).features[0]!.properties).toEqual({ name: 'y' })
  })
})

describe('地图库：来源跟底本走，修改各战役各记各的', () => {
  const scene = { _id: 'SC1', name: '城', levels: [{ _id: 'lv1', name: '地面' }], flags: {} }
  const V1: BaseDocs = deepFreeze({ scene, layers: [], notes: [], nfolders: [], sources: [src() as unknown as Doc] })
  const lookup = (v: string) => (v === 'v1' ? V1 : undefined)
  const stored = (): Doc => ({ refs: [{ map: 'SC1', version: 'v1' }], scenes: [], layers: [], journal: [], folders: [], positions: [], groups: [] })
  it('合成出底本的来源；在战役里改要素只记进本战役的修正（底本不动）', () => {
    const b = composeMap(stored(), lookup).block
    expect((b.sources as Doc[])[0]).toBe(V1.sources[0])
    const edited = setFeatureProps(b, sourceLayerId('S-1', 'data:SC1:', 'towns'), ['1'], { note: ['N1'] })
    const split = splitMap(edited, lookup)
    expect(split.sources).toEqual([])
    const patch = (split.patches as Record<string, { docs: Record<string, Doc> }>).SC1!.docs['source:S-1']!
    expect(Object.keys(patch)).toEqual(['edits'])
    // 另一个战役用同一底本：看不到这条修改
    const other = composeMap(stored(), lookup).block
    expect((other.sources as SourceDoc[])[0]!.edits).toBeUndefined()
    // 合回来还是改过的样子
    const again = composeMap(split, lookup).block
    expect(Object.keys((again.sources as SourceDoc[])[0]!.edits!)).toEqual([JSON.stringify(['towns', '1'])])
  })
  it('一张图的条目带上它的来源；另存新底本换新编号、用途改挂新场景，原件和读法原样（读取缓存照样共用）', () => {
    const block = { scenes: [scene], layers: [], journal: [], folders: [], sources: [src(), src({ id: 'S-2', uses: [{ as: 'data', scene: 'OTHER' }] })] }
    const d = docsOfMap(block, 'SC1')!
    expect(d.sources.map((s) => s.id)).toEqual(['S-1'])
    let n = 0
    const re = reIdDocs(d, () => `N${++n}`)
    const s = re.sources[0] as unknown as SourceDoc
    expect(s.id).not.toBe('S-1')
    expect(s.uses).toEqual([{ as: 'data', scene: re.scene._id }])
    expect(s.files).toEqual(src().files)
    expect(s.entry).toBe('towns.gpkg')
    expect(entriesOf(d).has('source:S-1')).toBe(true)
  })
  it('存回时不带要素 = 来源只留读法和原件，不带对原对象的修改', () => {
    const d: BaseDocs = { scene, layers: [], notes: [], nfolders: [], sources: [{ ...src(), edits: { x: { properties: { a: 1 } } } } as unknown as Doc] }
    expect(trimDocs(d, { features: false, notes: true }).sources[0]).not.toHaveProperty('edits')
    expect(trimDocs(d, { features: true, notes: true }).sources[0]).toHaveProperty('edits')
  })
})

describe('FVTT 日志 / 冒险', () => {
  const journal = { _id: 'J1', name: '传闻', pages: [{ _id: 'p1', name: '一', type: 'text', text: { content: '<p>x</p>' } }], folder: null, flags: {} }
  it('日志导出：日志原样一项（编号 _id），日志页一项', () => {
    expect(fvttKindOf(journal)).toBe('JournalEntry')
    const r = readFvtt(journal)
    expect(r.items.map((i) => [i.key, i.kind, i.count])).toEqual([['journal', 'JournalEntry', 1], ['J1/pages', 'pages', 1]])
    expect(r.objects.get('journal')![0]!.value).toBe(journal)
  })
  it('冒险：每个嵌入集合各一项，冒险自己的字段进 root；没 _id 的集合不分项、如实写', () => {
    const adv = { _id: 'A1', name: '冒险', caption: 'c', scenes: [{ _id: 'S1', name: '洞', levels: [], walls: [] }], journal: [journal], actors: [{ _id: 'a1', name: '兽人' }], items: [{ name: '没编号' }] }
    expect(fvttKindOf(adv)).toBe('Adventure')
    const r = readFvtt(adv)
    expect(r.items.filter((i) => !i.key.includes('/')).map((i) => [i.key, i.kind])).toEqual([['scenes', 'Scene'], ['journal', 'JournalEntry'], ['actors', 'Actor']])
    expect(r.root).toMatchObject({ documentName: 'Adventure', _id: 'A1', caption: 'c', items: { count: 1 } })
    expect(r.problems[0]).toMatch(/items/)
  })
  it('场景导出照旧', () => {
    expect(fvttKindOf({ _id: 'S', name: '洞', levels: [], walls: [] })).toBe('Scene')
    expect(fvttKindOf({ name: 'x' })).toBeNull()
  })
})

describe('FVTT 场景自带网格 → 导入即已校准（D03-M3 T4 / D09 后端补齐）', () => {
  const draftsOf = (scenes: Record<string, unknown>[]) => fvttDrafts(src({ reader: 'fvtt', entry: 'scenes.json', files: [file('scenes.json', 'f')] }), loaded([], { scenes: scenes.map((v) => ({ id: String(v._id), value: v })) }), async () => new Uint8Array())
  it('有格宽、不是「无网格」：标 gridCalibrated，distance / units / shiftX / shiftY / color / alpha 与别的模块的 flags 原样', async () => {
    const scene = { _id: 'S1', name: '洞', grid: { type: 1, size: 140, distance: 10, units: 'm', color: '#112233', alpha: 0.4 }, shiftX: 12, shiftY: -4, flags: { other: { keep: 1 } } }
    const [d] = await draftsOf([scene])
    expect(d!.data.flags).toEqual({ other: { keep: 1 }, 'trpg-assistant': { gridCalibrated: true } })
    expect(d!.data.grid).toEqual(scene.grid)
    expect([d!.data.shiftX, d!.data.shiftY]).toEqual([12, -4])
    expect(gridOf(d!.data)).toMatchObject({ size: 140, distance: 10, units: 'm', shiftX: 12, shiftY: -4, color: '#112233', alpha: 0.4, calibrated: true })
  })
  it('六角网格也是自带网格；原来就有 trpg-assistant flags 时并进去不覆盖', async () => {
    const [d] = await draftsOf([{ _id: 'S2', name: '蜂巢', grid: { type: 4, size: 80 }, flags: { 'trpg-assistant': { gridVisible: true } } }])
    expect(d!.data.flags).toEqual({ 'trpg-assistant': { gridVisible: true, gridCalibrated: true } })
  })
  it('无网格（type 0）、格宽 0 / 缺失、没有 grid：不标，保持「比例未校准」', async () => {
    const ds = await draftsOf([{ _id: 'A', name: 'a', grid: { type: 0, size: 100 } }, { _id: 'B', name: 'b', grid: { type: 1, size: 0 } }, { _id: 'C', name: 'c' }, { _id: 'D', name: 'd', grid: { type: 1 } }])
    for (const d of ds) expect(gridOf(d.data)?.calibrated ?? false).toBe(false)
  })
})

describe('FVTT 只有图块、没有整张背景的场景（5B0：有效场景能入库，对象与资源依赖原样）', () => {
  const tile = { _id: 't1', x: 100, y: 200, width: 300, height: 150, rotation: 30, alpha: 0.5, hidden: false, texture: { src: 'tex/floor.png' } }
  const withDeps = (files: ReturnType<typeof file>[], scenes: Record<string, unknown>[]) => fvttDrafts(src({ reader: 'fvtt', entry: 'scenes.json', files: [file('scenes.json', 'f'), ...files] }), loaded([], { scenes: scenes.map((v) => ({ id: String(v._id), value: v })) }), async () => new Uint8Array([7]))
  it('没有 background、levels 为空：照样出草稿；图块的位置 / 尺寸 / 旋转 / 透明度原样，图块用到的图片文件随场景存下，不写「底图没选进来」', async () => {
    const [d] = await withDeps([file('tex/floor.png', 'a')], [{ _id: 'S', name: '拼图场景', levels: [], walls: [], tiles: [tile] }])
    expect(d!.data.tiles).toEqual([tile])
    expect(Object.keys(d!.files ?? {})).toEqual(['tex/floor.png'])
    expect(d!.notes.join('')).not.toContain('底图')
    expect(d!.images).toEqual({})
  })
  it('图块引用的文件这批里没有：引用原样留着，照实写「没一起选进来」，不丢图块', async () => {
    const [d] = await withDeps([], [{ _id: 'S', name: '拼图场景', levels: [], walls: [], tiles: [tile] }])
    expect(d!.data.tiles).toEqual([tile])
    expect(d!.notes.join('')).toContain('tex/floor.png')
  })
})

describe('QGIS 作者设置', () => {
  const qgs = `<qgis><layer-tree-group><layer-tree-group name="g" checked="Qt::Unchecked"><layer-tree-layer id="a" name="A" checked="Qt::Checked"/></layer-tree-group><layer-tree-layer id="b" name="B" checked="Qt::Checked"/></layer-tree-group>
<projectlayers><maplayer type="vector"><id>a</id><layername>A</layername><previewExpression>"Town Name"</previewExpression></maplayer><maplayer type="vector"><id>b</id><layername>B</layername><previewExpression>concat(a, b)</previewExpression></maplayer></projectlayers></qgis>`
  it('显示名字段只认「就是一个字段」的写法，真表达式不跑；默认显示看自己和上级的勾', () => {
    const p = readProject(qgs)
    expect(authorNameField(p.layers[0]!.node)).toBe('Town Name')
    expect(authorNameField(p.layers[1]!.node)).toBeNull()
    expect(treeVisible(p.root.layerTree, 'a')).toBe(false)
    expect(treeVisible(p.root.layerTree, 'b')).toBe(true)
  })
  it('互斥的几个组 = 几层楼：没勾的那一层，里面勾着的图层照样显示（勾的意思是现在看哪层）；组里自己没勾的还是不显示', () => {
    const t = readProject(`<qgis><layer-tree-group><layer-tree-group name="层" checked="Qt::Checked" mutually-exclusive="1"><layer-tree-group name="上" checked="Qt::Checked"><layer-tree-layer id="a" name="A" checked="Qt::Checked"/></layer-tree-group><layer-tree-group name="下" checked="Qt::Unchecked"><layer-tree-layer id="b" name="B" checked="Qt::Checked"/><layer-tree-layer id="c" name="C" checked="Qt::Unchecked"/></layer-tree-group></layer-tree-group></layer-tree-group><projectlayers/></qgis>`).root.layerTree
    expect(['a', 'b', 'c'].map((id) => treeVisible(t, id))).toEqual([true, true, false])
  })
})

describe('导入落地方案', () => {
  it('GDAL 地理变换 → 仿射配准；没有配准时 GDAL 的默认值不当配准', () => {
    expect(georefFromGdal([-7.2, 0.036, 0, 7.2, 0, -0.036])).toMatchObject({ a: 0.036, b: 0, c: -7.2, d: 0, e: -0.036, f: 7.2 })
    expect(georefFromGdal([0, 1, 0, 0, 0, 1])).toBeUndefined()
  })
  it('图片按文件名排成楼层；数据挂到图上；工程引用的文件也挂上（原件随图走）但不单独出图层；读不了的照样挂上保存', async () => {
    const files = [file('b.png', 'b'), file('a.png', 'a'), file('p.qgs', 'p'), file('t.gpkg', 't'), file('z.xyz', 'z')]
    const docs: SourceDoc[] = [
      { ...src({ id: 'IB', reader: 'image', entry: 'b.png', files: [files[0]!], uses: [] }), name: 'b.png' },
      { ...src({ id: 'IA', reader: 'image', entry: 'a.png', files: [files[1]!], uses: [] }), name: 'a.png' },
      src({ id: 'Q', reader: 'qgis', entry: 'p.qgs', deps: ['t.gpkg'], files: [files[2]!, files[3]!], uses: [] }),
      src({ id: 'T', reader: 'gdal', entry: 't.gpkg', files: [files[3]!], uses: [], parent: 'Q' }),
      src({ id: 'N', reader: 'none', entry: 'z.xyz', files: [files[4]!], uses: [] }),
    ]
    const ok = (id: string, items: CatalogItem[]) => ({ id, name: id, reader: '', saved: { ok: true, missing: [] }, read: { ok: true as const }, items: items.map((i) => ({ ...i, read: true, display: { ok: true as const }, problems: [] })), problems: [] })
    const img = loaded([{ ...item('image', { width: 100, height: 50 }, 'picture'), kind: 'image/png' }], {})
    const a: ImportAnalysis = {
      batch: 'B1', files, docs, problems: [],
      states: [ok('IB', img.items), ok('IA', img.items), ok('Q', [item('lyr')]), ok('T', [item('t')]), { id: 'N', name: 'N', reader: 'none', saved: { ok: true, missing: [] }, read: { ok: false, reason: '没有读取器' }, items: [], problems: [] }],
      loaded: { IB: img, IA: img, Q: loaded([item('lyr')], {}), T: loaded([item('t')], {}) }, vtt: {}, fresh: [],
    }
    const images = imagesOf(a)
    expect(images.map((l) => l.source)).toEqual(['IA', 'IB'])
    expect(images[0]!.image).toMatchObject({ width: 100, height: 50, src: files[1]!.asset })
    expect(a.docs.filter((d) => !d.parent && sourceCan(a, d).data).map((d) => d.id)).toEqual(['Q'])
    // 没有读取器的文件：不当数据落库，进「跳过」并写原因；同批已有明确的地图资料（数据）时，没有配准的普通图片归属不明 = 可选，默认不导入
    const view = readMap({}).view
    const shown = planView(a, await planOf(a, { mode: 'new', atlas: { name: '集' }, parent: null, name: '' }, view), view).files
    expect(shown.filter((f) => f.category === 'skipped').map((f) => [f.source, !!f.reason])).toEqual([['N', true]])
    expect(shown.filter((f) => f.candidate).map((f) => f.source).sort()).toEqual(['IA', 'IB'])
  })
  it('SVG 根元素的 data-map-*（作者自定义）原样留着、不当配准；有 GDAL 明确配准的照用（驾驶员 12-15 裁决）', () => {
    const f = file('w.svg', 'w')
    const d = { ...src({ id: 'S', reader: 'svg', entry: 'w.svg', files: [f], uses: [] }), name: 'w.svg' }
    const st = (items: CatalogItem[]) => ({ id: 'S', name: 'S', reader: 'svg', saved: { ok: true, missing: [] }, read: { ok: true as const }, items: items.map((i) => ({ ...i, read: true, display: { ok: true as const }, problems: [] })), problems: [] })
    const run = (attrs: Record<string, string>, gdal?: unknown) => {
      const l = loaded([{ ...item('svg', { attrs, ...(gdal ? { gdal } : {}) }, 'picture'), kind: 'image/svg+xml' }], {})
      return imagesOf({ docs: [d], states: [st(l.items)], loaded: { S: l }, vtt: {} })[0]!.image
    }
    const full = { width: '4000', height: '2000', 'data-map-west': '-180', 'data-map-south': '-90', 'data-map-east': '180', 'data-map-north': '90' }
    expect(run({ width: '4000', height: '2000' }).georef).toBeUndefined()
    expect(run(full).georef).toBeUndefined()
    expect(run({ width: '4000', height: '2000', 'data-map-west': '-180' }).georef).toBeUndefined()
    // 与既有（GDAL 读出的）明确配准冲突：照用明确配准，data-map-* 不参与
    expect(run(full, { size: [4000, 2000], geoTransform: [0, 10, 0, 0, 0, -10] }).georef).toMatchObject({ a: 10, e: -10, source: 'gdal' })
  })
})

import { georefFromRanges, georefFromPoints } from '../../src/core/map/georef'
import { treePlace } from '../../src/core/map/sources/readers/qgis'

it('同一来源两张图分开显隐、移除和还原；原件不变', () => {
  const s = src({ uses: [{ as: 'data', scene: 'A' }, { as: 'data', scene: 'B' }] })
  const id = sourceLayerId(s.id, 'data:A:', 'towns')
  const raw = setLayerVisible({ sources: [s] }, [id], false)
  const views = (block: Doc) => sourceViews(readSources(block).sources[0]!, towns())
  expect(views(raw).map(l => l.visible)).toEqual([false, true])
  expect(views(raw)[0]!.spatial?.nearby).toBe(true)
  const gone = deleteLayer(raw, id)
  expect(views(gone).map(l => l.scene)).toEqual(['B'])
  expect(views(restoreLayer(gone, id))).toEqual(views(raw))
  expect(s.uses[0]!.view).toBeUndefined()
})
it('范围映射和控制点给出相同的平面坐标', () => {
  const r = georefFromRanges({ minX: -5, minY: -5, maxX: 5, maxY: 5 }, { x: 0, y: 0, width: 20, height: 20 }, true)
  const pairs = [[0,0],[20,0],[0,20]].map(([x,y]) => ({px:{x,y},data:{x:x/2-5,y:y/2-5}}))
  const points = georefFromPoints(pairs)
  for (const g of [r, points.georef]) expect(g).toMatchObject({ a:expect.closeTo(0.5,13), c:expect.closeTo(-5,13), e:expect.closeTo(0.5,13), f:expect.closeTo(-5,13) })
  expect(() => georefFromPoints([...pairs.slice(0,2),pairs[0]!])).toThrow()
})
it('工程组、互斥及原顺序', () => {
  const layer = (id:string) => ({type:'layer' as const,id,name:id,attrs:{}})
  expect(treePlace({type:'group',name:'',attrs:{},children:[layer('one'),{type:'group',name:'世界',attrs:{'mutually-exclusive':'1'},children:[layer('two')]}]},'two')).toEqual({group:['世界'],order:1,exclusive:'世界'})
})
it('回收站彻底删除（驾驶员 12-15 批准）：新来源只在这张图上标「彻底删除」，别的图、原件、共用修改不动；旧图层整层去掉', () => {
  const s = src({ uses: [{ as: 'data', scene: 'A' }, { as: 'data', scene: 'B' }], edits: { '["towns","1"]': { properties: { tag: 'x' } } } })
  const id = sourceLayerId(s.id, 'data:A:', 'towns')
  const views = (block: Doc) => sourceViews(readSources(block).sources[0]!, towns())
  const purged = purgeLayer(deleteLayer({ sources: [s] }, id), id)
  expect(views(purged).map(l => l.scene)).toEqual(['B'])
  const after = readSources(purged).sources[0]!
  expect(after.uses[0]!.view).toEqual({ towns: { removed: true, purged: true } })
  expect(after.files).toEqual(s.files)
  expect(after.edits).toEqual(s.edits)
  const legacy = { layers: [{ id: 'G', scene: 'A', name: 'GIS', kind: 'place', data: { type: 'FeatureCollection', features: [] }, fields: {}, removed: true }, { id: 'H', scene: 'A', name: '留着', kind: 'place', data: { type: 'FeatureCollection', features: [] }, fields: {} }] }
  expect((purgeLayer(legacy, 'G').layers as Doc[]).map(l => l.id)).toEqual(['H'])
  expect(() => purgeLayer(legacy, 'nope')).toThrow(/找不到/)
})

describe('绘图的秘密（登记了 hiddenField 的都一样）：看现在的值，不看原件', () => {
  const layer = (hidden: boolean | undefined, edits: SourceDoc['edits'], detail: Doc = { hiddenField: 'hidden' }) => sourceViews(src({ ...(edits ? { edits } : {}) }), loaded([item('draw', detail)], { draw: [{ id: 'd', value: { _id: 'd', x: 1, y: 2, shape: { type: 'r', width: 3, height: 4 }, ...(hidden === undefined ? {} : { hidden }) } }] }))[0]!
  const set = (on: boolean): SourceDoc['edits'] => ((setFeatureProps({ sources: [src()] } as Doc, sourceLayerId('S-1', 'data:SC1:', 'draw'), ['d'], { hidden: on }).sources as SourceDoc[])[0]!.edits)
  it('原件写着、没写，用户设、用户取消，四种都照现在的', () => { expect([layer(true, undefined), layer(undefined, undefined), layer(undefined, set(true)), layer(true, set(false))].map((l) => l.features[0]!.gm === true)).toEqual([true, false, true, false]) })
  it('登记了哪一格写在图层上；没登记的不能设秘密，有同名字段也不算', () => { expect(layer(true, undefined).secretField).toBe('hidden'); const no = layer(true, undefined, {}); expect([no.secretField, no.features[0]!.gm]).toEqual([undefined, undefined]) })
})
