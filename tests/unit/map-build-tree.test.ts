// 关系清单 → 地图树（P8-5-R R1 第 1 步）。建树只看关系：这里用的来源没有任何格式信息。读取器交关系的部分用各格式的最小原件。
import { describe, expect, it } from 'vitest'
import { buildPlan } from '../../src/core/map/content/build-tree'
import { linkFrames, settle, type MapRelations, type Relation, type RelNode } from '../../src/core/map/content/relations'
import { relationsOf } from '../../src/core/map/content/relate'
import type { ImportAnalysis } from '../../src/core/map/content/import'
import type { AutoTarget } from '../../src/core/map/content/plan'
import { atlasFolder, readMap } from '../../src/core/map/data'
import { readGeoJson } from '../../src/core/map/sources/readers/json'
import { floorOf, readProject } from '../../src/core/map/sources/readers/qgis'
import type { SourceDoc } from '../../src/core/map/sources/records'
import type { CatalogItem } from '../../src/core/map/sources/types'
import { underOf } from '../../src/stores/map-corpus-source'

const empty = readMap({}).view
const fresh: AutoTarget = { mode: 'new', atlas: { name: '' }, parent: null, name: '' }
const e = (source: string, item?: string) => (item === undefined ? { source } : { source, item })
const rel = (kind: Relation['kind'], from: string, to: string, sure: Relation['sure'] = 'stated'): Relation => ({ kind, from: e(from), to: e(to), sure, why: '' })
const map = (id: string, over: Partial<RelNode> = {}): RelNode => ({ end: e(id), role: 'map', name: id, ...over })
const folder = (id: string): RelNode => ({ end: e(id), role: 'folder', name: id })
const base = (id: string, over: Partial<RelNode> = {}): RelNode => ({ end: e(id), role: 'layer', name: id, seed: { level: { base: id } }, alone: 'extra', ...over })
const data = (id: string, over: Partial<RelNode> = {}): RelNode => ({ end: e(id), role: 'layer', name: id, alone: 'own', ...over })
const build = (nodes: RelNode[], relations: Relation[] = [], target = fresh, view = empty) => buildPlan({ nodes, relations }, target, view)

describe('文件夹和上下级', () => {
  it('最外层文件夹 = 地图集，中间的 = 子文件夹；没有地图的文件夹不建', () => {
    const p = build([folder('甲'), folder('乙'), folder('空'), map('m')], [rel('folder', '乙', '甲'), rel('folder', '空', '甲'), rel('folder', 'm', '乙')])
    expect(p.atlases.map((x) => x.name)).toEqual(['甲'])
    expect(p.folders!.map((x) => [x.name, x.parent])).toEqual([['乙', null]])
    expect(p.maps[0]).toMatchObject({ folder: { key: p.folders![0]!.key }, atlas: { key: p.atlases[0]!.key } })
  })
  it('几个顶层文件夹各是一个地图集；不在文件夹里的图进默认地图集', () => {
    const p = build([folder('甲'), folder('乙'), map('a'), map('b'), map('c')], [rel('folder', 'a', '甲'), rel('folder', 'b', '乙')])
    expect(p.atlases.map((x) => x.name)).toEqual(['甲', '乙', '默认地图集'])
    expect(new Set(p.maps.map((m) => JSON.stringify(m.atlas))).size).toBe(3)
  })
  it('用户指定了已有的地图集：作者文件夹放进去，同名的接着用', () => {
    const view = readMap({ folders: [atlasFolder('A', '集'), { ...atlasFolder('S', '甲'), folder: 'A' }], scenes: [] }).view
    const p = build([folder('甲'), map('a')], [rel('folder', 'a', '甲')], { mode: 'new', atlas: { id: 'A' }, parent: null, name: '' }, view)
    expect([p.atlases, p.folders, p.maps[0]!.folder]).toEqual([[], undefined, { id: 'S' }])
  })
  it('下级和文件夹都写了：两个都保留', () => {
    const p = build([folder('甲'), map('a'), map('b')], [rel('folder', 'a', '甲'), rel('folder', 'b', '甲'), rel('child', 'b', 'a')])
    expect(p.maps.find((m) => m.name === 'b')!.parent).toEqual({ key: p.maps.find((m) => m.name === 'a')!.key })
  })
  it('写法互相矛盾、绕成圈：降成「只是像」，不擅自选', () => {
    const two = [rel('child', 'c', 'a'), rel('child', 'c', 'b')], ring = [rel('child', 'a', 'b'), rel('child', 'b', 'a')]
    for (const relations of [two, ring]) {
      expect(settle({ nodes: [], relations }).relations.map((r) => r.sure)).toEqual(['hint', 'hint'])
      expect(build([map('a'), map('b'), map('c')], relations).maps.every((m) => m.parent === null)).toBe(true)
    }
  })
})

describe('底图、数据、楼层', () => {
  it('底图和数据有关系 = 一张图；只是像 = 各自成图', () => {
    expect(build([base('图'), data('线')], [rel('data', '线', '图', 'computed')])).toMatchObject({ maps: [{ name: '图' }], levels: [{ base: '图' }], puts: [{ source: '线', as: 'data', level: null }] })
    expect(build([base('图'), data('线')], [rel('data', '线', '图', 'hint')]).maps).toHaveLength(2)
  })
  it('同一张底图被两张图引用：只建一张', () => {
    expect(build([map('a'), map('b'), base('图')], [rel('base', '图', 'a'), rel('base', '图', 'b')]).maps).toHaveLength(1)
  })
  it('一份来源按部分分楼层：每层写明出哪一部分', () => {
    const floor = (n: string): RelNode => ({ end: e('工程', n), role: 'layer', name: n, seed: { level: {}, part: n } })
    const p = build([map('工程', { end: e('工程', 'map') }), floor('上'), floor('下')], ['上', '下'].map((n) => ({ kind: 'floor' as const, from: e('工程', n), to: e('工程', 'map'), sure: 'stated' as const, why: '' })))
    expect(p.levels.map((l) => l.name)).toEqual(['上', '下'])
    expect(p.puts.map((x) => x.as === 'data' && x.part)).toEqual(['上', '下'])
  })
  it('坐标系写明了且相同才放一起；不同、没写都不放一起', () => {
    const nodes = [data('a', { frame: 'x' }), data('b', { frame: 'x' }), data('c', { frame: 'y' }), data('d'), data('f')]
    expect(build(nodes, linkFrames(nodes)).maps.map((m) => m.name)).toEqual(['a', 'c', 'd', 'f'])
  })
  it('写成笔记的表：不成图、不当数据，记下挂到哪张图', () => {
    const p = build([base('图'), data('线'), data('表')], [rel('data', '线', '图', 'computed'), rel('note', '表', '线', 'computed')])
    expect(p.maps).toHaveLength(1)
    expect(p.puts.map((x) => x.source)).toEqual(['线'])
    expect(p.notes).toEqual([{ source: '表', map: { key: p.maps[0]!.key }, to: e('线') }])
  })
})

describe('读取器交的事实', () => {
  const point = (x: number, y: number, crs?: string) => readGeoJson({ type: 'FeatureCollection', ...(crs ? { crs: { type: 'name', properties: { name: crs } } } : {}), features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [x, y] }, properties: {} }] })
  const batch = (items: CatalogItem[][]): ImportAnalysis => {
    const docs = items.map((_, i) => ({ id: `d${i}`, reader: 'geojson', entry: `${i}.geojson`, name: `${i}.geojson`, deps: [], open: {}, uses: [], view: {}, batch: 'B', files: [] }) as SourceDoc)
    return { batch: 'B', files: [], docs, states: docs.map((d, i) => ({ id: d.id, name: d.name, reader: d.reader, saved: { ok: true, missing: [] }, read: { ok: true }, items: items[i], problems: [] })) as unknown as ImportAnalysis['states'], loaded: Object.fromEntries(docs.map((d, i) => [d.id, { key: 'k', items: items[i]!, objects: new Map(), problems: [] }])), vtt: {}, fresh: [], problems: [] }
  }
  it('没写坐标系 = 不知道：数值再像经纬度也不当经纬度，不和写明了的并在一起', async () => {
    expect(point(10, 20).items[0]!.detail.frame).toBeUndefined()
    const r: MapRelations = await relationsOf(batch([point(10, 20).items, point(11, 21).items, point(10, 20, 'urn:ogc:def:crs:OGC:1.3:CRS84').items, point(1e6, 2e6, 'urn:ogc:def:crs:EPSG::3857').items]))
    expect(r.nodes.map((n) => n.frame)).toEqual([undefined, undefined, 'earth', 'earth'])
    expect(buildPlan(r, fresh, empty).maps).toHaveLength(3)
  })
  it('别的星球的经纬度和地球的不并在一起', async () => {
    const wkt = 'GEOGCRS["甲星",DATUM["甲星",ELLIPSOID["甲星",9000000,150]],PRIMEM["零",0],CS[ellipsoidal,2]]'
    const other: CatalogItem = { ...point(1, 2).items[0]!, detail: { crs: wkt } }
    const frames = (await relationsOf(batch([[other], point(1, 2, 'urn:ogc:def:crs:OGC:1.3:CRS84').items]))).nodes.map((n) => n.frame)
    expect(frames[1]).toBe('earth')
    expect(frames[0]).not.toBe('earth')
  })
  it('互斥组的成员是组 = 楼层；成员是单个图层 = 只是开关', () => {
    const layer = (id: string) => `<layer-tree-layer id="${id}" name="${id}"/>`
    const tree = readProject(`<qgis><layer-tree-group>${layer('o')}<layer-tree-group name="层" mutually-exclusive="1"><layer-tree-group name="上">${layer('a')}<layer-tree-group name="细">${layer('b')}</layer-tree-group></layer-tree-group><layer-tree-group name="下">${layer('c')}</layer-tree-group></layer-tree-group><layer-tree-group name="网" mutually-exclusive="1">${layer('d')}</layer-tree-group></layer-tree-group></qgis>`).root.layerTree
    expect(['o', 'a', 'b', 'c', 'd'].map((id) => floorOf(tree, id))).toEqual([null, '层 / 上', '层 / 上', '层 / 下', null])
  })
  it('书里的上下级：图所在的小节被另一张图的区块指到；往外找最近的一层', () => {
    const img = (id: string, areas: string[] = []) => ({ type: 'image', imageType: 'map', id, href: { type: 'internal', path: `${id}.webp` }, mapRegions: areas.map((area) => ({ area })) })
    const book = [{ id: 'ch', entries: [img('大', ['s1']), { id: 's1', entries: [{ id: 's2', entries: [img('小')] }] }, { id: 's9', entries: [img('无关')] }] }]
    expect(underOf(book, ['大', '小', '无关'])).toEqual([['小', '大']])
    expect(underOf(book, ['小'])).toEqual([])
  })
})
