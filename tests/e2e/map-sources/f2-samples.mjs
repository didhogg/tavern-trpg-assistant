// P8-F F2 样本：参考库有的只读复制；没有的用格式自己的作者工具生成最小样本（执行文档 F2「缺样本可用作者工具生成」）：
//   GDAL（gdal3.js node 版）出 MBTiles / PMTiles / KML / GPX / CSV / FlatGeobuf / 带 world file 的 PNG；ffmpeg 出视频；
//   glTF-Transform 把 glb 拆成 gltf + bin；three 的导出器出 OBJ / PLY；topojson-server 出 TopoJSON；Foundry 实测导出的场景（P8-0 探针）。
//   CityJSON、3D Tiles 用官方公开样例（下载）。输出 work/p8-f/f2/samples，不进仓库。
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { zipSync, strToU8 } from 'fflate'
import initGdalJs from 'gdal3.js/node.js'

globalThis.requestAnimationFrame ??= (cb) => setTimeout(cb, 0) // three 的导出器在 node 里要它

const ROOT = path.resolve(import.meta.dirname, '../../..')
const R = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据'
const OUT = path.join(ROOT, 'work/p8-f/f2/samples')
const F1 = path.join(ROOT, 'work/p8-f/f1/samples')
const mk = (p) => fs.mkdirSync(path.join(OUT, p), { recursive: true })
const cp = (from, to) => { mk(path.dirname(to)); fs.copyFileSync(from, path.join(OUT, to)) }
const put = (to, bytes) => { mk(path.dirname(to)); fs.writeFileSync(path.join(OUT, to), bytes) }
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

// —— 参考库原件 ——
for (const f of fs.readdirSync(path.join(R, 'Toril GIS地图数据/toril-gis-shapefiles/layers')).filter((n) => n.startsWith('srf_civ_populated_places_pt.'))) cp(path.join(R, 'Toril GIS地图数据/toril-gis-shapefiles/layers', f), `shp/${f}`)
cp(path.join(R, '3d fantasy map/fantasy-map-archipelago-meshy-heightmap.png'), 'height/heightmap.png')
cp(path.join(R, '3d fantasy map/fantasy-map-archipelago-meshy.glb'), 'model/map.glb')
cp(path.join(R, '3d fantasy map/fantasy-map-archipelago-meshy.stl'), 'model/map.stl')
cp(path.join(R, 'fantasytowngenerator example/Amzarbreach.svg'), 'svg/Amzarbreach.svg')
cp(path.join(R, 'Jungle Altar 35x30/Day/Jungle_Altar.pdf'), 'pdf/Jungle_Altar.pdf')

// —— QGIS：.qgz（zip 里放工程）；SQL 筛选与不支持的数据接口各改一层 ——
const qgs = fs.readFileSync(path.join(F1, 'toril/toril_gis.qgs'), 'utf8')
put('qgz/toril_gis.qgz', zipSync({ 'toril_gis.qgs': strToU8(qgs) }))
for (const f of ['toril_gis_layers.gpkg', 'data/dem_v4.tif']) cp(path.join(F1, 'toril', f), `qgz/${f}`)
const sqlQgs = qgs
  .replace(/layername=core\.points_v\|subset="layer_id" = 'srf_civ_populated_places_pt'/, `layername=core.points_v|subset=SELECT * FROM "core.points_v" WHERE "layer_id" = 'srf_civ_populated_places_pt'`)
  .replace(/(<layername>Rivers<\/layername>[\s\S]*?<provider[^>]*>)ogr(<\/provider>)/, '$1memory$2')
if (sqlQgs === qgs) throw new Error('改写 QGIS 样本没成功')
put('qgis-variants/toril_variants.qgs', sqlQgs)
for (const f of ['toril_gis_layers.gpkg', 'data/dem_v4.tif']) cp(path.join(F1, 'toril', f), `qgis-variants/${f}`)

// —— GDAL 生成 ——
const Gdal = await initGdalJs({ path: path.relative(process.cwd(), path.join(ROOT, 'node_modules/gdal3.js/dist/package')) })
const gpkg = (await Gdal.open(path.join(F1, 'toril/toril_gis_layers.gpkg'))).datasets[0]
const out = async (fn, args, name, dest) => { try { const o = await Gdal[fn](gpkg, ['--config', 'OGR2OGR_USE_ARROW_API', 'NO', ...args], name); put(dest, await Gdal.getFileBytes(o)) } catch (e) { console.log('生成失败', dest, JSON.stringify(e).slice(0, 200)) } }
const pts = ['-where', `"layer_id" = 'srf_civ_populated_places_pt' AND fid <= 60`, '-select', 'name_en,feature_class,layer_id', '-a_srs', 'EPSG:4326', 'core.points_v']
await out('ogr2ogr', ['-f', 'KML', '-dsco', 'NameField=name_en', ...pts], 'p.kml', 'kml/places.kml')
put('kmz/places.kmz', zipSync({ 'doc.kml': fs.readFileSync(path.join(OUT, 'kml/places.kml')) }))
await out('ogr2ogr', ['-f', 'GPX', '-nlt', 'POINT', '-dsco', 'GPX_USE_EXTENSIONS=YES', ...pts], 'p.gpx', 'gpx/places.gpx')
await out('ogr2ogr', ['-f', 'CSV', '-lco', 'GEOMETRY=AS_XY', '-nlt', 'POINT', ...pts], 'p.csv', 'csv/places.csv')
await out('ogr2ogr', ['-f', 'FlatGeobuf', ...pts], 'p.fgb', 'fgb/places.fgb')
await out('ogr2ogr', ['-f', 'PMTiles', '-dsco', 'MAXZOOM=3', ...pts], 'p.pmtiles', 'pmtiles/places.pmtiles')
await out('ogr2ogr', ['-f', 'GeoJSON', ...pts], 'p.geojson', 'topo/places.source.geojson')
const dem = (await Gdal.open(path.join(F1, 'toril/data/dem_v4.tif'))).datasets[0]
const png = await Gdal.gdal_translate(dem, ['-of', 'PNG', '-ot', 'Byte', '-scale', '-srcwin', '4800', '2300', '400', '400', '-co', 'WORLDFILE=YES'], 'geo.png')
console.log('GDAL 输出', JSON.stringify(png), JSON.stringify((await Gdal.getOutputFiles()).map((f) => f.path)))
for (const f of (await Gdal.getOutputFiles())) if (/geo\.(png|wld|pgw)|geo\.png\.aux\.xml/.test(f.path)) put(`geopng/${path.basename(f.path).replace(/^geo\.png\./, 'geo.')}`, await Gdal.getFileBytes(f.path))
const m3857 = await Gdal.gdal_translate(dem, ['-of', 'GTiff', '-ot', 'Byte', '-scale', '-srcwin', '4800', '2300', '256', '256', '-a_srs', 'EPSG:3857', '-a_ullr', '0', '2504688', '2504688', '0'], 'm.tif')
const m = (await Gdal.open(m3857.local)).datasets[0]
const mb = await Gdal.gdal_translate(m, ['-of', 'MBTiles'], 'm.mbtiles')
put('mbtiles/dem.mbtiles', await Gdal.getFileBytes(mb))

// —— TopoJSON（topojson-server，格式作者的库）——
const { topology } = await import('topojson-server')
put('topo/places.topojson', JSON.stringify(topology({ places: JSON.parse(fs.readFileSync(path.join(OUT, 'topo/places.source.geojson'), 'utf8')) })))

// —— glTF（glTF-Transform 把 glb 写成 gltf + bin）；OBJ / PLY（three 导出器，用 STL 的网格）——
const { NodeIO } = await import('@gltf-transform/core')
const io = new NodeIO()
const doc = await io.read(path.join(OUT, 'model/map.glb'))
mk('gltf'); await io.write(path.join(OUT, 'gltf/map.gltf'), doc)
const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js')
const THREE = await import('three')
const stl = fs.readFileSync(path.join(OUT, 'model/map.stl'))
const geom = new STLLoader().parse(stl.buffer.slice(stl.byteOffset, stl.byteOffset + stl.byteLength))
const mesh = new THREE.Mesh(geom)
const { OBJExporter } = await import('three/examples/jsm/exporters/OBJExporter.js')
const { PLYExporter } = await import('three/examples/jsm/exporters/PLYExporter.js')
put('model/map.obj', new OBJExporter().parse(mesh))
put('model/map.ply', Buffer.from(new PLYExporter().parse(mesh, () => {}, { binary: true })))

// —— 视频（ffmpeg 测试图样，2 秒）——
mk('video'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=size=160x120:rate=10', '-t', '2', '-c:v', 'libvpx-vp9', path.join(OUT, 'video/clip.webm')])

// —— FVTT 场景：P8-0 探针里真 Foundry 导出的 Scene.toObject() ——
const frame = JSON.parse(fs.readFileSync(path.join(ROOT, 'work/p8-0/out/frame-chrome-ab.json'), 'utf8'))
put('fvtt/scene.json', JSON.stringify(frame.a.steps[9].value.toObject, null, 1))

// —— 官方公开样例 ——
const dl = async (url, dest) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url} ${r.status}`); put(dest, Buffer.from(await r.arrayBuffer())) }
const cj = (await fetch('https://api.github.com/repos/cityjson/cjio').then((r) => r.json())).default_branch
await dl(`https://raw.githubusercontent.com/cityjson/cjio/${cj}/tests/data/DH_01_subs.city.json`, 'cityjson/DH_01_subs.city.json').catch((e) => console.log('CityJSON 样例下载失败', e.message))
const T = 'https://raw.githubusercontent.com/CesiumGS/3d-tiles-samples/main/1.1/MultipleContents'
await dl(`${T}/tileset.json`, '3dtiles/tileset.json').then(async () => {
  const ts = JSON.parse(fs.readFileSync(path.join(OUT, '3dtiles/tileset.json'), 'utf8'))
  const uris = []; const walk = (t) => { for (const c of [t.content, ...(t.contents ?? [])]) if (c?.uri) uris.push(c.uri); (t.children ?? []).forEach(walk) }; walk(ts.root)
  for (const u of uris) await dl(`${T}/${u}`, `3dtiles/${u}`)
}).catch((e) => console.log('3D Tiles 样例下载失败', e.message))
console.log('样本：', execFileSync('find', [OUT, '-type', 'f']).toString().split('\n').filter(Boolean).map((p) => p.slice(OUT.length + 1)).join('  '))
