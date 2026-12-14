// P8-F F-B：GeoPackage / 坐标系 / FVTT 场景 JSON / QGIS 工程。真样本 = 参考库 Toril（只读，运行时读；没有就跳过）。对照数从样本自己的表数（不写死）。
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { openSqlite } from '../../src/core/map/sqlite'
import { parseGeoPackage } from '../../src/core/map/vendor/loaders-geopackage/parse-geopackage'
import { crsKind, toLngLat } from '../../src/core/map/crs'
import { fvttScenesOf } from '../../src/core/map/import-registry'

const TORIL = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/Toril GIS地图数据'
const GPKG = `${TORIL}/toril_gis_layers.gpkg`

describe.skipIf(!existsSync(GPKG))('GeoPackage（Toril）', () => {
  it('每张要素表一层，属性列全在（修掉 loaders.gl 显示名为空时属性全丢）', async () => {
    const bytes = new Uint8Array(readFileSync(GPKG))
    const db = await openSqlite(bytes)
    const features = db.exec("SELECT table_name FROM gpkg_contents WHERE data_type='features'")[0]!.values.map((r) => String(r[0]))
    const out = await parseGeoPackage(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, { geopackage: { shape: 'tables' } }) as { tables: Array<{ name: string; table: { features: Array<{ properties: Record<string, unknown> }>; schema: { metadata: Record<string, string> } } }> }
    expect(out.tables.map((t) => t.name).sort()).toEqual([...features].sort())
    for (const t of out.tables) {
      const count = Number(db.exec(`SELECT count(*) FROM \`${t.name}\``)[0]!.values[0]![0])
      expect(t.table.features).toHaveLength(count)
      const cols = db.exec(`PRAGMA table_info(\`${t.name}\`)`)[0]!.values.map((r) => String(r[1]))
      const geom = String(db.exec(`SELECT column_name FROM gpkg_geometry_columns WHERE table_name='${t.name}'`)[0]!.values[0]![0])
      const pk = db.exec(`PRAGMA table_info(\`${t.name}\`)`)[0]!.values.filter((r) => Number(r[5]) > 0).map((r) => String(r[1]))
      const want = cols.filter((c) => c !== geom && !pk.includes(c)).sort()
      expect(Object.keys(t.table.features[0]!.properties).sort()).toEqual(want)
      expect(Object.keys(t.table.features[0]!.properties)).not.toContain('null')
      expect(crsKind(t.table.schema.metadata.crs)).toBe('geographic')
    }
    db.close()
  }, 60_000)
})

describe('坐标系换算', () => {
  const table = { type: 'geojson' as const, columns: [], rows: [{}], errors: [], geometries: [{ type: 'Point' as const, coordinates: [500000, 0, 12] }] }
  it('地理坐标系（自定义 GCS）原样，投影坐标系换成经纬度、高度留着', async () => {
    const geo = await toLngLat(table, 'GEOGCS["Toril GCS",DATUM["Toril",SPHEROID["Toril",6410000,160.25]],PRIMEM["FRIA",0],UNIT["degree",0.0174532925199433]]')
    expect(geo.table.geometries![0]).toEqual(table.geometries[0])
    expect(geo.note).toMatch(/Toril GCS/)
    // UTM 31N：东距 500000 / 北距 0 = 经度 3°、纬度 0°
    const utm = await toLngLat(table, 'PROJCS["WGS 84 / UTM zone 31N",GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]],PROJECTION["Transverse_Mercator"],PARAMETER["latitude_of_origin",0],PARAMETER["central_meridian",3],PARAMETER["scale_factor",0.9996],PARAMETER["false_easting",500000],PARAMETER["false_northing",0],UNIT["metre",1]]')
    const p = (utm.table.geometries![0] as { coordinates: number[] }).coordinates
    expect(p[0]).toBeCloseTo(3, 6)
    expect(p[1]).toBeCloseTo(0, 6)
    expect(p[2]).toBe(12)
  })
})

describe('FVTT 场景 JSON 认法', () => {
  it('单个 / 一组场景认出；GeoJSON、地图包不算', () => {
    const scene = { name: 'A', levels: [], walls: [], grid: { size: 100 } }
    expect(fvttScenesOf(scene)).toHaveLength(1)
    expect(fvttScenesOf([scene, { ...scene, name: 'B' }])).toHaveLength(2)
    expect(fvttScenesOf({ type: 'FeatureCollection', features: [] })).toHaveLength(0)
    expect(fvttScenesOf({ name: 'x', grid: {} })).toHaveLength(0)
    expect(fvttScenesOf({ name: 'v12', grid: { size: 100 }, background: { src: 'a.webp' }, walls: [] })).toHaveLength(1)
  })
})

const QDIR = `${TORIL}/toril-gis-2026-12-13_3`
describe.skipIf(!existsSync(`${QDIR}/toril_gis.qgs`))('QGIS 工程（Toril）', () => {
  it('图层树：每层要么读出、要么写明跳过原因；互斥组照工程；配色 / 标注列照工程', async () => {
    const { readQgisProject } = await import('../../src/core/map/qgis')
    const xml = readFileSync(`${QDIR}/toril_gis.qgs`, 'utf8')
    const p = await readQgisProject(xml)
    const treeLayers = (xml.match(/<layer-tree-layer /g) ?? []).length
    expect(p.layers.length + p.skipped.length).toBe(treeLayers)
    expect(p.exclusive.length).toBe((xml.match(/<layer-tree-group [^>]*mutually-exclusive="1"/g) ?? []).length)
    expect(p.skipped.every((s) => s.reason)).toBe(true)
    const grat = p.layers.find((l) => /Graticule/.test(l.name))!
    expect(grat.kind).not.toBe('road')
    expect(grat.group).toContain('Graticule')
    const cat = p.layers.find((l) => l.fields.category)
    expect(cat?.style.categories?.length).toBeGreaterThan(0)
    expect(p.layers.every((l) => l.style.qgis?.renderer)).toBe(true)
  })

  it('每层的数据 = gpkg 表按工程 subset 条件取（行数和 SQLite 直接查一致）', async () => {
    const { readQgisProject } = await import('../../src/core/map/qgis')
    const { qgisTables } = await import('../../src/core/map/qgis-import')
    const p = await readQgisProject(readFileSync(`${QDIR}/toril_gis.qgs`, 'utf8'))
    const bytes = readFileSync(`${QDIR}/toril_gis_layers.gpkg`)
    const file = new File([bytes], 'toril_gis_layers.gpkg')
    const q = await qgisTables(p, new Map([['toril_gis_layers.gpkg', file]]), new Map())
    const db = await openSqlite(new Uint8Array(bytes))
    for (const l of p.layers) {
      const t = q.tables.find((x) => x.hint.source?.key === l.id)
      if (!t) { expect(q.skipped.some((s) => s.name === l.name)).toBe(true); continue }
      const n = Number(db.exec(`SELECT count(*) FROM \`${l.table}\`${l.subset ? ` WHERE ${l.subset}` : ''}`)[0]!.values[0]![0])
      expect(t.table.rows.length, l.name).toBe(n)
      expect(t.hint.visible).toBe(l.checked)
    }
    db.close()
  }, 120_000)
})

describe('多张图片 = 多层楼（atlas 楼层认法）', () => {
  it('有层号：按层号排、日夜同高；没层号：同一层的几个版本', async () => {
    const { uvttFloorGroups } = await import('../../src/core/map/uvtt-scene')
    const house = ['HouseOfRest_IMG_Night_Lvl2_14x17.jpg', 'HouseOfRest_IMG_Day_Lvl1_14x17.jpg', 'HouseOfRest_IMG_Day_Lvl2_14x17.jpg', 'HouseOfRest_IMG_Night_Lvl1_14x17.jpg'].map((fileName) => ({ fileName }))
    const g = uvttFloorGroups(house, { unnumbered: 'variants' })
    expect(g.levels.map((l) => [l.name, l.floor])).toEqual([['第 1 层 · Day', 0], ['第 1 层 · Night', 0], ['第 2 层 · Day', 1], ['第 2 层 · Night', 1]])
    const troll = [0, 1, 2].map((n) => ({ fileName: `TrollskullAlley_WM_Summer_Day_Repaired_Lvl${n}_16x16.jpg` }))
    expect(uvttFloorGroups(troll, { unnumbered: 'variants' }).levels.map((l) => l.floor)).toEqual([0, 1, 2])
    const cave = ['Bandit_Cave.jpg', 'Bandit_Cave_Gridless.jpg', 'Bandit_Cave_Night.jpg', 'Bandit_Cave_Night_Lit.jpg'].map((fileName) => ({ fileName }))
    const c = uvttFloorGroups(cave, { unnumbered: 'variants' })
    expect(c.levels.every((l) => l.floor === 0)).toBe(true)
    expect(c.levels.map((l) => l.name)).toEqual(['第 1 层', 'Gridless', 'Night', 'Night Lit'])
  })
})

describe('MBTiles', () => {
  it('TMS 行号换成 XYZ，范围换成世界坐标，每张瓦片一个文件', async () => {
    const { readMbtiles, archiveSize } = await import('../../src/core/map/tile-archives')
    const db = await openSqlite(new Uint8Array(0))
    db.run('CREATE TABLE metadata (name text, value text); CREATE TABLE tiles (zoom_level integer, tile_column integer, tile_row integer, tile_data blob)')
    db.run("INSERT INTO metadata VALUES ('name','测试'),('format','png'),('bounds','-180,-85.0511,180,85.0511')")
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47])
    db.run('INSERT INTO tiles VALUES (0,0,0,?),(1,0,0,?),(1,1,1,?)', [png, png, png])
    const bytes = db.export()
    db.close()
    const a = await readMbtiles(new File([bytes as BlobPart], 'x.mbtiles'))
    expect(Object.keys(a.files).sort()).toEqual(['0/0/0', '1/0/1', '1/1/0'].sort()) // z1 行 0（TMS 下面）= y 1
    expect(a.tiles).toMatchObject({ minZoom: 0, maxZoom: 1, projection: 'webmercator' })
    expect(a.tiles.worldBounds!.minX).toBeCloseTo(0, 6)
    expect(a.tiles.worldBounds!.maxX).toBeCloseTo(1, 6)
    expect(a.tiles.worldBounds!.minY).toBeCloseTo(0, 3)
    expect(archiveSize(a)).toEqual({ width: 512, height: 512 })
    expect(a.name).toBe('测试')
  })
})
