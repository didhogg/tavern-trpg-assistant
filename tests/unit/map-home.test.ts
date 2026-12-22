// 每样内容放到哪（P8-5-R R1 第 1b 步）：一项恰好一个家；读取器只报「是什么」和有没有位置。
import { describe, expect, it } from 'vitest'
import { homeOf } from '../../src/core/map/content/home'
import { sourceViews, type LoadedSource } from '../../src/core/map/content/views'
import { setFeatureProps } from '../../src/core/map/content/write'
import { sourceLayerId } from '../../src/core/map/content/views'
import { noteRefs } from '../../src/core/map/journal'
import { readFvtt, readGeoJson, readUvttJson } from '../../src/core/map/sources/readers/json'
import { layerItem, planLayer, readProject } from '../../src/core/map/sources/readers/qgis'
import type { SourceDoc } from '../../src/core/map/sources/records'
import type { CatalogItem, What } from '../../src/core/map/sources/types'
import { detailProps } from '../../src/ui/map-next/detail-props'
import { inFeatureList } from '../../src/ui/map-next/feature-model'

const homes = (items: readonly CatalogItem[]) => Object.fromEntries(items.map((i) => [i.key, homeOf(i)]))
const it0 = (what: What, detail: Record<string, unknown> = {}, count: number | null = 1): CatalogItem => ({ key: 'k', name: 'k', kind: 'x', what, count, detail })

describe('一项一个家', () => {
  it('按次序：结构、画面、文章、无关各有去处；东西看有没有位置；空的不列', () => {
    expect((['structure', 'picture', 'article', 'foreign'] as const).map((w) => homeOf(it0(w)))).toEqual(['tree', 'canvas', 'note', 'outside'])
    expect([homeOf(it0('thing', { geometryFields: [{}] })), homeOf(it0('thing', { geometryFields: [] })), homeOf(it0('thing', { placed: true })), homeOf(it0('thing'), false)]).toEqual(['feature', 'table', 'feature', 'table'])
    expect(homeOf(it0('thing', {}, 0))).toBeNull()
  })
  it('一个冒险包里什么都有：按项拆开，各去各家', () => {
    const doc = (o: object) => ({ _id: 'a', name: 'n', ...o })
    const r = readFvtt({ name: '包', scenes: [doc({ width: 1, height: 1, grid: {}, walls: [{ _id: 'w', c: [0, 0, 1, 1] }], levels: [{ _id: 'l' }] })], folders: [doc({ type: 'Scene' })], journal: [doc({ pages: [{ _id: 'p' }] })], actors: [doc({})], macros: [doc({})] })
    expect(homes(r.items)).toMatchObject({ scenes: 'tree', folders: 'tree', 'a/walls': 'feature', 'a/levels': 'tree', journal: 'note', 'a/pages': 'note', actors: 'outside', macros: 'outside' })
  })
  it('没几何的 GeoJSON 是表；UVTT 的墙门灯是要素、内嵌图是画面', () => {
    const fc = (geometry: unknown) => readGeoJson({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry, properties: {} }] }).items
    expect([homeOf(fc(null)[0]!), homeOf(fc({ type: 'Point', coordinates: [1, 2] })[0]!)]).toEqual(['table', 'feature'])
    const u = readUvttJson(JSON.stringify({ format: 0.3, resolution: { map_origin: { x: 0, y: 0 }, map_size: { x: 1, y: 1 }, pixels_per_grid: 1 }, line_of_sight: [[{ x: 0, y: 0 }, { x: 1, y: 1 }]], portals: [], lights: [{ position: { x: 0, y: 0 } }], image: 'iVBORw0KGgo=' }))
    expect(homes(u.items)).toMatchObject({ image: 'canvas', line_of_sight: 'feature', lights: 'feature', portals: null })
  })
  it('工程写明没有几何的图层是表', () => {
    const l = (g: string) => { const p = readProject(`<qgis><projectlayers><maplayer type="vector" geometry="${g}"><id>a</id><layername>a</layername><provider>ogr</provider><datasource>x.gpkg</datasource></maplayer></projectlayers></qgis>`).layers[0]!; return layerItem(p, planLayer('p.qgs', p, () => true), 3, []) }
    expect([homeOf(l('No geometry')), homeOf(l('Polygon'))]).toEqual(['table', 'feature'])
  })
})

describe('界面照这个家来', () => {
  const src = (over: Partial<SourceDoc> = {}): SourceDoc => ({ id: 'S', reader: 'geojson', entry: 'a.geojson', name: 'a.geojson', deps: [], open: {}, uses: [{ as: 'data', scene: 'M' }], view: {}, batch: 'B', files: [], ...over }) as SourceDoc
  const load = (items: CatalogItem[], objects: LoadedSource['objects'] = new Map()): LoadedSource => ({ key: 'k', items, objects, problems: [] })
  it('要素页只列点得到的：表、还没有画法的墙不摆灰行，但数据还在（文件与数据里能查）', () => {
    const views = sourceViews(src(), load([{ ...it0('thing', { geometryFields: [{}] }), key: '点' }, { ...it0('thing', { geometryFields: [] }), key: '表' }, { ...it0('thing', { placed: true }), key: '墙' }, { ...it0('foreign'), key: '角色' }, { ...it0('article'), key: '文章' }], new Map([['墙', [{ item: '墙', id: 'w', value: { c: [0, 0, 1, 1] } }]]])))
    expect(views.map((v) => v.meta!.originalName).length).toBe(3)
    expect(views.filter(inFeatureList).map((v) => v.origin!.item)).toEqual(['点'])
  })
  it('作者自带的 note 文字是普通字段：不当笔记编号，挂了笔记以后原文还在', () => {
    const feat = { type: 'Feature', geometry: { type: 'Point', coordinates: [1, 2] }, properties: { note: '井里有东西' } }
    const items = [{ ...it0('thing', { geometryFields: [{}] }), key: '点' }], objects = new Map([['点', [{ item: '点', id: '1', value: feat }]]])
    const plain = sourceViews(src(), load(items, objects))[0]!
    expect(noteRefs(plain.features[0]!.properties.note)).toEqual([])
    expect(detailProps(plain, plain.features[0]!).map((x) => [x.key, x.text])).toEqual([['note', '井里有东西']])
    const id = sourceLayerId('S', plain.id.split('.')[2]!, '点')
    const raw = setFeatureProps({ sources: [src()] }, plain.id ?? id, ['1'], { note: ['N1'] }) as { sources: SourceDoc[] }
    const held = sourceViews(raw.sources[0]!, load(items, objects))[0]!.features[0]!
    expect(noteRefs(held.properties.note)).toEqual(['N1'])
    expect(held.authorNote).toBe('井里有东西')
  })
})
