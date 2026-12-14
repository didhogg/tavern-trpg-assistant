// P8-F 地图数据地基 F-A（执行文档 §4 F-A）：地理配准、栅格层 / 模型 / 高度合同、坐标第三位、共用外框对齐、登记表挑读取项、存档第 13 版。
import { describe, expect, it } from 'vitest'
import { boundsGeoref, geoToPx, pxToGeo, readGeoref, scaleGeoref, svgGeoref, worldFileGeoref } from '../../src/core/map/georef'
import { baseOf, drawState, fromScenePx, toScenePx } from '../../src/core/map/base'
import { carryZ, projectLayer, readLayers, setFeatureGeometry, type LayerInput } from '../../src/core/map/layers'
import { putRaster, readRasters, type MapRaster } from '../../src/core/map/rasters'
import { modelsOf } from '../../src/core/map/models'
import { heightAt, registerHeightSampler } from '../../src/core/map/height'
import { defaultAlign, gisDrafts, planTable, tableToLayers } from '../../src/core/map/feature-import'
import { featuresTable } from '../../src/core/map/tavern-map/overlay-read'
import { loaderFor } from '../../src/core/map/import-registry'
import { analyzeFiles } from '../../src/core/map/data-import'
import { migrateRecord } from '../../src/core/migrate'
import { snapshotHash } from '../../src/core/snapshot-hash'
import { SCHEMA_VERSIONS } from '../../src/schemas/common'
import { MAP_FLAG, type LevelData } from '../../src/core/map/data'
import type { Feature } from 'geojson'

const close = (a: number[], b: number[], eps = 1e-6) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, -Math.log10(eps)))
// Toril SVG 导出的根节点写法（data-map-* + 4000×2000）
const TORIL_SVG = '<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="2000" viewBox="0 0 4000 2000" data-layer-id="coastlines_pg" data-map-west="-180.0" data-map-south="-90.0" data-map-east="180.0" data-map-north="90.0"></svg>'
const level = (flags: Record<string, unknown>): LevelData => ({ _id: 'L1', name: '1', background: { src: 'trpg-asset/x' }, flags: { [MAP_FLAG]: flags } })

describe('地理配准', () => {
  it('经纬范围铺满整张图：四角和中心换算正确，反算回原值', () => {
    const g = boundsGeoref({ west: -180, south: -90, east: 180, north: 90 }, 4000, 2000, 't')!
    close(geoToPx(g)(-180, 90), [0, 0]); close(geoToPx(g)(180, -90), [4000, 2000]); close(geoToPx(g)(0, 0), [2000, 1000])
    close(pxToGeo(g)(1000, 500), [-90, 45])
  })
  it('Toril SVG 根节点的经纬范围认得出；没写就是 null', () => {
    const g = svgGeoref(TORIL_SVG, 4000, 2000)!
    expect(g.source).toBe('svg-bounds')
    close(geoToPx(g)(-77.3153, 16.873), [(-77.3153 + 180) / 360 * 4000, (90 - 16.873) / 180 * 2000])
    expect(svgGeoref('<svg width="10" height="10"></svg>', 10, 10)).toBeNull()
  })
  it('world file：C / F 是左上像素中心，换成格角', () => {
    const g = worldFileGeoref('0.5\n0\n0\n-0.5\n100.25\n49.75\n')!
    close(pxToGeo(g)(0, 0), [100, 50]); close(geoToPx(g)(101, 49), [2, 2])
    expect(worldFileGeoref('1 2 3')).toBeNull()
  })
  it('底图换了尺寸：配准跟着缩放', () => {
    const g = scaleGeoref(boundsGeoref({ west: 0, south: 0, east: 10, north: 10 }, 100, 100, 't')!, 2, 2)
    close(geoToPx(g)(10, 0), [200, 200])
  })
  it('退化的配准（一条线）不收', () => {
    expect(readGeoref({ kind: 'affine', a: 1, b: 1, c: 0, d: 1, e: 1, f: 0 })).toBeNull()
  })
})

describe('底图：带配准的图片能画经纬度数据', () => {
  const g = boundsGeoref({ west: -180, south: -90, east: 180, north: 90 }, 4000, 2000, 't')!
  it('有配准 = 经纬度能画，正反换算一致；没配准 = 对不上', () => {
    const b = baseOf(level({ georef: g }))
    expect(drawState(b, { space: 'lnglat' }).state).toBe('ok')
    const to = toScenePx(b, { space: 'lnglat' })!, from = fromScenePx(b, { space: 'lnglat' })!
    close(from(...to(12.5, -33)), [12.5, -33])
    expect(drawState(baseOf(level({})), { space: 'lnglat' }).state).toBe('mismatch')
  })
})

describe('合同：栅格层 / 模型 / 坐标第三位', () => {
  const raster: MapRaster = { id: 'dem', scene: 's1', name: '高度', kind: 'raster', role: 'height', src: 'trpg-asset/dem', bounds: { x: 0, y: 0, w: 100, h: 50 }, encoding: { scale: 2, offset: -10, nodata: -32768 }, units: 'm' }
  const pts: LayerInput = { id: 'p', scene: 's1', name: 'p', kind: 'place', data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'a', geometry: { type: 'Point', coordinates: [1, 2, 30] }, properties: {} }] } }
  it('栅格层不算坏要素层；单独读得出，坏的列进 problems', () => {
    const raw = { layers: [pts, raster, { kind: 'raster', id: 'bad' }] }
    const l = readLayers(raw)
    expect(l.layers.map((x) => x.id)).toEqual(['p'])
    expect(l.problems).toEqual([])
    const r = readRasters(raw)
    expect(r.rasters.map((x) => x.id)).toEqual(['dem'])
    expect(r.problems).toEqual(['map.layers.2'])
    expect(readRasters(putRaster(raw, { ...raster, name: '新' })).rasters[0]!.name).toBe('新')
  })
  it('查高度：取样器读值 × scale + offset；无值 / 范围外 / 没取样器 = null', () => {
    expect(heightAt([raster], 's1', null, 10, 10)).toBeNull()
    const off = registerHeightSampler((_r, u, v) => (u < 0.5 ? 100 : v < 0.5 ? -32768 : 7))
    expect(heightAt([raster], 's1', null, 10, 10)).toEqual({ value: 190, units: 'm', raster: 'dem' })
    expect(heightAt([raster], 's1', null, 90, 10)).toBeNull()
    expect(heightAt([raster], 's1', null, 90, 40)!.value).toBe(4)
    expect(heightAt([raster], 's1', null, 200, 10)).toBeNull()
    off()
  })
  it('模型记录：坏的跳过', () => {
    const scene = { flags: { [MAP_FLAG]: { models: [{ id: 'm', src: 'trpg-asset/m', format: 'glb', role: 'terrain', frame: { upAxis: 'y' } }, { id: 'x' }] } } }
    expect(modelsOf(scene).map((m) => m.id)).toEqual(['m'])
  })
  it('坐标第三位：读、换算到像素、改形状都留着', () => {
    const l = readLayers({ layers: [{ ...pts, space: 'lnglat' }] }).layers[0]!
    expect(l.features[0]!.geometry).toEqual({ type: 'Point', coordinates: [1, 2, 30] })
    expect(projectLayer(l, (x, y) => [x * 10, y * 10]).features[0]!.geometry).toEqual({ type: 'Point', coordinates: [10, 20, 30] })
    const moved = setFeatureGeometry({ layers: [pts] }, 'p', 'a', { type: 'Point', coordinates: [5, 5] }, false)
    expect(readLayers(moved).layers[0]!.features[0]!.geometry).toEqual({ type: 'Point', coordinates: [5, 5, 30] })
  })
  it('改形状：同位置的顶点用原高度，加出来的顶点没有高度', () => {
    const old = { type: 'LineString' as const, coordinates: [[0, 0, 1], [10, 0, 2]] }
    expect(carryZ(old, { type: 'LineString', coordinates: [[0, 0], [5, 5], [10, 0]] })).toEqual({ type: 'LineString', coordinates: [[0, 0, 1], [5, 5], [10, 0, 2]] })
    expect(carryZ({ type: 'Point', coordinates: [0, 0] }, { type: 'Point', coordinates: [1, 1] })).toEqual({ type: 'Point', coordinates: [1, 1] })
  })
})

describe('对齐：一次导入共用一个外框', () => {
  // 仿 Toril：海岸线外框宽、城镇外框窄；同一个经纬点在两张表里要落在同一个像素
  const coast = featuresTable([{ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[-176, -53], [178, -53], [178, 83], [-176, 83], [-176, -53]]] }, properties: { name: '陆' } } as Feature], {})
  const towns = featuresTable([
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-122, -26, 15] }, properties: { name: '甲' } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [41, 53] }, properties: { name: '乙' } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [-176, 83] }, properties: { name: '角' } },
  ] as Feature[], {})
  const target = { width: 4000, height: 2000, mercator: false }
  it('铺满：共用外框时海岸线角点和城镇「角」落在同一像素（各自铺满就错开）；高度跟着走', () => {
    const { drafts } = gisDrafts([{ table: coast, name: '海岸' }, { table: towns, name: '城镇' }], { align: 'fit', flip: true, target, mode: 'into', plans: [], fields: {} })
    const corner = (drafts[0]!.data.features[0]!.geometry as { coordinates: number[][][] }).coordinates[0]![3]!
    const town = drafts[1]!.data.features.find((f) => f.properties?.name === '角')!.geometry as { coordinates: number[] }
    close(town.coordinates, corner)
    expect((drafts[1]!.data.features[0]!.geometry as { coordinates: number[] }).coordinates).toHaveLength(3)
    const own = tableToLayers(towns, '城镇', { align: 'fit', target, flip: true })[0]!.data.features.find((f) => f.properties?.name === '角')!.geometry as { coordinates: number[] }
    expect(Math.abs(own.coordinates[0]! - corner[0]!) + Math.abs(own.coordinates[1]! - corner[1]!)).toBeGreaterThan(1)
  })
  it('底图带配准：默认按经纬度原样存', () => {
    const g = boundsGeoref({ west: -180, south: -90, east: 180, north: 90 }, 4000, 2000, 't')!
    expect(defaultAlign({ geographic: true }, { ...target, georef: g })).toBe('geo')
    const { drafts } = gisDrafts([{ table: towns, name: '城镇' }], { align: 'geo', flip: false, target: { ...target, georef: g }, mode: 'into', plans: [], fields: {} })
    expect(drafts[0]!.space).toBe('lnglat')
    expect((drafts[0]!.data.features[0]!.geometry as { coordinates: number[] }).coordinates).toEqual([-122, -26, 15])
  })
  it('经度正好 -180..180 的表（经纬网）也认作经纬度', () => {
    const grid = featuresTable([{ type: 'Feature', geometry: { type: 'LineString', coordinates: [[-180, 0], [180, 0]] }, properties: {} } as Feature], {})
    expect(planTable(grid, '网')[0]!.geographic).toBe(true)
  })
})

describe('登记表', () => {
  const f = (name: string, body: string) => new File([body], name)
  it('按内容、再按扩展名挑读取项', async () => {
    expect((await loaderFor(f('a.png', 'x')))?.id).toBe('image')
    expect((await loaderFor(f('a.geojson', '{}')))?.id).toBe('json')
    expect((await loaderFor(f('a.pgw', '1\n0\n0\n-1\n0\n0')))?.id).toBe('world-file')
    expect((await loaderFor(f('a.prj', 'GEOGCS[]')))?.id).toBe('prj')
    expect((await loaderFor(f('a.png.aux.xml', '<PAMDataset><GeoTransform>0,1,0,0,0,-1</GeoTransform></PAMDataset>')))?.id).toBe('aux-xml')
    expect((await loaderFor(f('a.kml', '<kml/>')))?.id).toBe('gis')
    expect(await loaderFor(f('a.xyz123', ''))).toBeNull()
  })
  it('一组文件：GeoJSON 读成表、.prj 配上、没配对的 world file 和认不出的列进跳过', async () => {
    const gj = JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [1, 2] }, properties: { name: 'A' } }] })
    const r = await analyzeFiles([f('towns.geojson', gj), f('towns.prj', 'GEOGCS["Toril GCS"]'), f('lonely.pgw', '1\n0\n0\n-1\n0\n0'), f('readme.xyz123', 'hi')])
    expect(r.kind).toBe('gis')
    if (r.kind !== 'gis') return
    expect(r.tables).toHaveLength(1)
    expect(r.crs).toEqual({ towns: 'GEOGCS["Toril GCS"]' })
    expect(r.skipped.map((s) => s.name).sort()).toEqual(['lonely.pgw', 'readme.xyz123'])
    expect(r.base).toBeNull()
  })
  it('Fandom 的 JSON 仍交给互动地图包读取器', async () => {
    const fandom = JSON.stringify({ mapImage: 'x.jpg', markers: [{ id: 1, position: [1, 2], popup: { title: 'a' }, categoryId: 'c' }], categories: [{ id: 'c', listId: 1, name: 'c' }], mapBounds: [[0, 0], [10, 10]] })
    const r = await analyzeFiles([f('Waterdeep_map.json', fandom)]).catch((e: Error) => e)
    // 读取器认出是包（缺底图时它自己报原因），不再当成 GeoJSON 读
    if (r instanceof Error) expect(r.message).not.toMatch(/GeoJSON|没有数据/)
    else expect(r.kind).toBe('package')
  })
})

describe('存档第 13 版', () => {
  it('12 → 13 不改内容，已保存的哈希不变', () => {
    const data = { map: { scenes: [], layers: [] } }
    const rec = { schemaVersion: 12, data, savedHash: snapshotHash(data) }
    const out = migrateRecord('workspace', rec)
    expect(out.schemaVersion).toBe(SCHEMA_VERSIONS.workspace)
    expect(SCHEMA_VERSIONS.workspace).toBe(14)
    expect(out.data).toEqual(data)
    expect(out.savedHash).toBe(snapshotHash(data))
    expect(migrateRecord('save', { schemaVersion: 12, snapshot: data }).snapshot).toEqual(data)
  })
})
