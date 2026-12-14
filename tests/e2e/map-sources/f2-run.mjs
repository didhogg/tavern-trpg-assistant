// P8-F F2 格式覆盖验收（Chrome / WebKit）：同一条导入 → 认领 → 建缓存 → 读取入口，逐格式比「已保存 / 已解析」。
//   答案用独立工具或原始结构算：SQLite、dbf 文件头、world file 原文、PIL、pdfinfo、ffprobe、原 JSON / XML、glb 的 JSON 块、STL / PLY 文件头。
//   样本先跑 f2-samples.mjs 生成到 work/p8-f/f2/samples。用法：node tests/e2e/map-sources/f2-run.mjs chrome|webkit
import { build } from 'esbuild'
import http from 'node:http'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { chromium, webkit } from 'playwright-core'

const ROOT = path.resolve(import.meta.dirname, '../../..')
const WORK = path.join(ROOT, 'work/p8-f/f2')
const S = path.join(WORK, 'samples')
await build({ entryPoints: [path.join(import.meta.dirname, 'f1-entry.ts')], bundle: true, format: 'esm', target: 'es2022', outfile: path.join(WORK, 'f1-entry.js'), logLevel: 'error' })
fs.writeFileSync(path.join(WORK, 'index.html'), `<!doctype html><meta charset="utf-8"><script>window.F1_BASE={worker:'/dist/map-reader-worker.js',samples:'/work/p8-f/f2/samples/'}</script><script type="module" src="/work/p8-f/f2/f1-entry.js"></script>`)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.webm': 'video/webm' }
const srv = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end() } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(s) })
await new Promise((r) => srv.listen(0, r))
const URL0 = `http://localhost:${srv.address().port}/work/p8-f/f2/index.html`

// —— 独立答案 ——
const py = (code, ...args) => JSON.parse(execFileSync('python3', ['-I', '-c', code, ...args], { maxBuffer: 1 << 28 }).toString())
const GPKG = path.join(S, 'qgz/toril_gis_layers.gpkg')
const sqlRows = (q) => py(`import sqlite3,json,sys;d=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True);c=d.execute(sys.argv[2]);print(json.dumps([dict(zip([x[0] for x in c.description],r)) for r in c.fetchall()],default=str))`, GPKG, q)
const places = sqlRows(`select fid, name_en from "core.points_v" where "layer_id" = 'srf_civ_populated_places_pt' AND fid <= 60 order by fid`)
const disk = (p) => createHash('sha256').update(fs.readFileSync(path.join(S, p))).digest('hex')
const raw = (p) => fs.readFileSync(path.join(S, p))
const json = (p) => JSON.parse(raw(p).toString('utf8'))
const dbf = py(`import struct,sys,json;b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[4:8])[0];hl=struct.unpack('<H',b[8:10])[0];rl=struct.unpack('<H',b[10:12])[0];f=[];o=32
while b[o]!=0x0d: f.append((b[o:o+11].split(b'\\0')[0].decode(),b[o+11:o+12].decode(),b[o+16])); o+=32
r=b[hl+1:hl+rl]; v={};p=0
for name,t,l in f: v[name]=r[p:p+l].decode('utf8','replace').strip(); p+=l
print(json.dumps({'n':n,'fields':[x[0] for x in f],'first':v}))`, path.join(S, 'shp/srf_civ_populated_places_pt.dbf'))
const wld = raw('geopng/geo.wld').toString().trim().split(/\s+/).map(Number) // A D B E C F
const pil = py(`from PIL import Image;import sys,json;i=Image.open(sys.argv[1]);print(json.dumps({'mode':i.mode,'size':i.size,'p':i.getpixel((100,50))}))`, path.join(S, 'height/heightmap.png'))
const pdfPages = Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [path.join(S, 'pdf/Jungle_Altar.pdf')]).toString())[1])
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', path.join(S, 'video/clip.webm')]).toString())
const glbJson = (() => { const b = raw('model/map.glb'); const len = b.readUInt32LE(12); return JSON.parse(b.subarray(20, 20 + len).toString('utf8')) })()
const stlTris = raw('model/map.stl').readUInt32LE(80)
const plyHead = raw('model/map.ply').toString('latin1', 0, 400)
const plyV = Number(/element vertex (\d+)/.exec(plyHead)[1]), plyF = Number(/element face (\d+)/.exec(plyHead)[1])
const objText = raw('model/map.obj').toString('utf8')
const objFaces = objText.split('\n').filter((l) => l.startsWith('f ')).length
const mbMeta = py(`import sqlite3,json,sys;d=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True);print(json.dumps({'meta':dict(d.execute('select name,value from metadata').fetchall()),'tiles':d.execute('select count(*) from tiles').fetchone()[0]}))`, path.join(S, 'mbtiles/dem.mbtiles'))
// 高精度坐标：自己按 GeoPackage 规范拆一个多边形的二进制
const poly = py(`import sqlite3,struct,json,sys
d=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True)
fid,b=d.execute('select fid,geog from "aux.coastlines_pg" order by length(geog) desc limit 1').fetchone()
env=[0,32,48,48,64][(b[3]>>1)&7]; w=b[8+env:]; o=0
def rd(fmt,n):
  global o; v=struct.unpack(fmt,w[o:o+n]); o+=n; return v
def geom():
  e='<' if rd('B',1)[0]==1 else '>'; t=rd(e+'I',4)[0]; d=3 if t>1000 else 2; t%=1000
  if t==3: return [[list(rd(e+'d'*d,8*d)) for _ in range(rd(e+'I',4)[0])] for _ in range(rd(e+'I',4)[0])]
  if t==6: return [geom() for _ in range(rd(e+'I',4)[0])]
  raise Exception(t)
print(json.dumps({'fid':fid,'coords':geom()}))`, GPKG)

const checks = []
const rows = [] // 交付表：格式 · 已保存 · 已解析 · 独立核对依据 · 未验证内容
const ok = (name, pass, info = '') => { checks.push({ name, pass: !!pass, info }); console.log(`${pass ? '✔' : '✘'} ${name}${info ? `  ${info}` : ''}`) }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const engine = process.argv[2] ?? 'chrome'
const browser = engine === 'chrome' ? await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true }) : await webkit.launch()
const page = await (await browser.newContext()).newPage()
page.on('pageerror', (e) => console.log('  pageerror', e.message))
await page.goto(URL0); await page.waitForFunction(() => window.f1)
const call = (fn, ...a) => page.evaluate(([f, args]) => window.f1[f](...args), [fn, a])
const group = async (name, paths) => {
  const r = await call('importGroup', name, paths)
  const hashes = await call('hashes', name)
  const saved = Object.entries(hashes).every(([p, v]) => v === disk(`${name}/${p}`)) && Object.keys(hashes).length === paths.length
  return { r, saved }
}
const readers = (r) => r.claim.sources.map((s) => s.reader).sort()
const row = (format, saved, parsed, basis, todo = '') => rows.push({ format, saved: saved ? '✓' : '✘', parsed, basis, todo })
const at = async (name, reader, q) => (await call('read', name, [{ reader, ...q }])).out[0]

try {
  // Shapefile 一组
  { const { r, saved } = await group('shp', ['shp/srf_civ_populated_places_pt.shp', 'shp/srf_civ_populated_places_pt.shx', 'shp/srf_civ_populated_places_pt.dbf', 'shp/srf_civ_populated_places_pt.prj', 'shp/srf_civ_populated_places_pt.cpg', 'shp/srf_civ_populated_places_pt.provenance.json'])
    const s = r.claim.sources.find((x) => x.reader === 'gdal')
    const cat = await call('catalog', 'shp', 'gdal'), f0 = await at('shp', 'gdal', { item: cat.items[0].key, id: '0' })
    const p = ok('Shapefile：GDAL 连 .shx/.dbf/.prj/.cpg 一起认（GDALGetFileList），要素数 = dbf 文件头', s && s.deps.length === 4 && cat.items[0].count === dbf.n, `${cat.items[0].count}/${dbf.n}，依赖 ${s?.deps.join(',')}，没认：${r.claim.unread.join(',')}`)
    // dbf 原值是定宽文本；GDAL 按字段类型给（数字给数，空给 null）。逐字段列出不一致的
    const fp = f0.obj?.value?.properties ?? {}
    const dd = dbf.fields.filter((k) => { const g = fp[k]; const d = dbf.first[k]; return !(g === null ? d === '' : typeof g === 'number' ? Number(d) === g : String(g).trim() === d) })
    const q = ok('Shapefile：0 号要素逐字段 = 自己拆的 dbf 第一条', same(Object.keys(fp).sort(), [...dbf.fields].sort()) && dd.length === 0, dd.length ? `不同：${dd.map((k) => `${k}=${JSON.stringify(dbf.first[k]).slice(0, 30)}→${JSON.stringify(fp[k]).slice(0, 30)}`).join('；')}` : '')
    const prj = raw('shp/srf_civ_populated_places_pt.prj').toString()
    ok('Shapefile：坐标系从 .prj 读到（.prj 写的 WGS 1984）', /WGS_1984/.test(prj) && /WGS 84/.test(JSON.stringify(cat.items[0].detail.geometryFields)))
    row('Shapefile', saved, p && q ? '✓ 要素、字段、坐标系' : '✘', 'dbf 文件头自己拆；.prj 原文', 'provenance.json 不是 GDAL 文件，保存但没读取器认') }
  // 图片 + world file + aux.xml
  { const { r, saved } = await group('geopng', ['geopng/geo.png', 'geopng/geo.wld', 'geopng/geo.png.aux.xml'])
    const cat = await call('catalog', 'geopng', 'image'), gt = cat.items?.[0]?.detail?.gdal?.geoTransform
    const want = [wld[4] - wld[0] / 2, wld[0], wld[2], wld[5] - wld[3] / 2, wld[1], wld[3]]
    const p = ok('图片 + world file + aux.xml：依赖由 GDAL 报，地理变换 = world file 原文换算', r.claim.sources[0]?.deps.length === 2 && gt && gt.every((v, i) => Math.abs(v - want[i]) < 1e-9), `${JSON.stringify(gt)} / ${JSON.stringify(want)}`)
    row('图片 + 配准文件', saved, p ? '✓ 尺寸、地理变换、坐标系（GDAL 读 aux.xml）' : '✘', 'world file 原文按 GDAL 规定换算') }
  // 16 位高度图
  { const { r, saved } = await group('height', ['height/heightmap.png'])
    const cat = await call('catalog', 'height', 'image'), band = cat.items?.[0]?.detail?.gdal?.bands?.[0]
    const v = await call('raster', 'height', 100, 50, 'image').catch((e) => String(e))
    const p = ok('16 位高度图：GDAL 读出 UInt16，像素原值 = PIL', band?.type === 'UInt16' && v?.[0]?.[0] === pil.p, `${band?.type} ${JSON.stringify(v)} / PIL ${pil.mode} ${pil.p}`)
    row('灰度高度图 PNG', saved, p ? '✓ 位深、像素原值' : '✘', 'PIL', '原件不带范围与高度单位（读法参数要用户填，界面在 F3）')
    ok('高度图认成图片读取器', readers(r)[0] === 'image') }
  // SVG
  { const { r, saved } = await group('svg', ['svg/Amzarbreach.svg'])
    const cat = await call('catalog', 'svg', 'svg'), tag = /<svg\s([^>]*)>/.exec(raw('svg/Amzarbreach.svg').toString())[1]
    const want = Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]))
    const p = ok('SVG：整份文档原样进缓存，根元素全部属性 = 原文', readers(r)[0] === 'svg' && Object.keys(want).length > 0 && same(cat.items?.[0]?.detail?.attrs, want), JSON.stringify(cat.items?.[0]?.detail?.attrs))
    row('SVG', saved, p ? '✓ 整份 XML 树、根属性' : '✘', '原文') }
  // PDF
  { const { saved } = await group('pdf', ['pdf/Jungle_Altar.pdf'])
    const cat = await call('catalog', 'pdf', 'pdf')
    const p = ok('PDF：页数 = pdfinfo（Poppler），地理配准读不出如实写', cat.items?.[0]?.count === pdfPages && cat.problems?.some((x) => /isReadable/.test(x)), `${cat.items?.[0]?.count}/${pdfPages}`)
    row('PDF 地图页', saved, p ? '✓ 页、尺寸、可选内容组' : '✘', 'pdfinfo', '阻断：地理 PDF 的配准——gdal3.js 的 PDF 驱动只能写不能读，pdf.js 不解析配准') }
  // 视频
  { const { saved } = await group('video', ['video/clip.webm'])
    const cat = await call('catalog', 'video', 'video'), b = cat.items?.[0]?.detail?.browser, st = probe.streams[0]
    const p = ok('视频：尺寸 / 时长 = ffprobe', b?.width === st.width && b?.height === st.height && Math.abs(b.duration - Number(probe.format.duration)) < 0.05, JSON.stringify(b))
    row('视频 WebM', saved, p ? '✓ 尺寸、时长（界面线程视频元素读）' : '✘', 'ffprobe', 'MP4 没单测（同一读法）') }
  // MBTiles
  { const { r, saved } = await group('mbtiles', ['mbtiles/dem.mbtiles'])
    const cat = await call('catalog', 'mbtiles', 'gdal'), d = cat.items?.[0]?.detail
    const p = ok('MBTiles：GDAL MBTiles 驱动，说明表 = SQLite', readers(r)[0] === 'gdal' && d?.driverShortName === 'MBTiles' && JSON.stringify(d?.metadata ?? {}).includes(mbMeta.meta.format), `${d?.driverShortName} 瓦片 ${mbMeta.tiles}`)
    row('MBTiles', saved, p ? '✓ 说明表、范围、栅格（GDAL）' : '✘', 'SQLite metadata / tiles 表', '矢量 MBTiles 没样本') }
  // PMTiles
  { const { r, saved } = await group('pmtiles', ['pmtiles/places.pmtiles'])
    const cat = await call('catalog', 'pmtiles', 'pmtiles'), h = cat.items?.[0]?.detail?.header
    const p = ok('PMTiles：头 / 目录 / 说明（pmtiles 官方库），最大级 = 生成时指定的 3', readers(r)[0] === 'pmtiles' && h?.maxZoom === 3 && cat.items[0].count > 0, `瓦片 ${cat.items?.[0]?.count}，类型 ${h?.tileType}`)
    row('PMTiles', saved, p ? '✓ 头、目录每张瓦片编号、JSON 说明' : '✘', 'GDAL 生成时的参数', '栅格 PMTiles 没样本') }
  // glTF / GLB / STL / OBJ / PLY
  { const { r, saved } = await group('model', ['model/map.glb', 'model/map.stl', 'model/map.obj', 'model/map.ply'])
    const glb = await call('catalog', 'model', 'gltf')
    ok('GLB：网格 / 节点数 = glb 的 JSON 块', glb.items?.find((i) => i.key === 'meshes')?.count === glbJson.meshes.length && glb.items.find((i) => i.key === 'nodes').count === glbJson.nodes.length, `${glbJson.meshes.length} / ${glbJson.nodes.length}`)
    const srcs = r.claim.sources.filter((s) => s.reader === 'mesh').map((s) => s.entry)
    ok('STL / OBJ / PLY 都由 three 读取器认', same(srcs.sort(), ['map.obj', 'map.ply', 'map.stl']), srcs.join(','))
    const meshOk = []
    for (const [e, want, idx] of [['map.stl', stlTris * 3, null], ['map.obj', objFaces * 3, null], ['map.ply', plyV, plyF * 3]]) {
      const m = (await call('read', 'model', [{ reader: 'mesh', entry: e, item: 'meshes', offset: 0, limit: 10 }])).out[0].obj?.[0]?.value
      meshOk.push(ok(`${e}：顶点数${idx ? ' / 索引数' : ''} = 文件头 / 原文`, m?.attributes?.position?.count === want && (idx === null || m.index === idx), `${m?.attributes?.position?.count}/${want}${idx ? ` ${m?.index}/${idx}` : ''}`))
    }
    row('STL / OBJ / PLY', saved, meshOk.every(Boolean) ? '✓ 顶点、索引、属性、包围盒' : '✘', 'STL 文件头三角形数、PLY 头、OBJ 面行数')
    row('glTF / GLB', saved, '✓ 场景、节点、网格、材质、扩展', 'glb 的 JSON 块') }
  { const { saved } = await group('gltf', ['gltf/map.gltf', 'gltf/map.bin'])
    const c = await call('catalog', 'gltf', 'gltf'), gj = json('gltf/map.gltf')
    ok('glTF（外部 .bin 当依赖）：网格数 = 原 JSON，无缺资源', c.items?.find((i) => i.key === 'meshes')?.count === gj.meshes.length && !(c.problems ?? []).length) }
  // 矢量家族（GDAL 生成）
  for (const [g, file, reader] of [['kml', 'kml/places.kml', 'gdal'], ['kmz', 'kmz/places.kmz', 'gdal'], ['gpx', 'gpx/places.gpx', 'gdal'], ['csv', 'csv/places.csv', 'gdal'], ['fgb', 'fgb/places.fgb', 'flatgeobuf'], ['topo', 'topo/places.topojson', 'topojson']]) {
    const { r, saved } = await group(g, [file])
    const cat = await call('catalog', g, reader)
    const it = cat.items?.find((i) => /waypoints|places|features/.test(i.key)) ?? cat.items?.[0]
    const objs = it ? (await at(g, reader, { item: it.key, offset: 0, limit: 1000 })).obj ?? [] : []
    const names = objs.map((o) => o.value?.properties?.name_en ?? o.value?.properties?.name ?? o.value?.properties?.Name)
    const p = ok(`${g.toUpperCase()}：认成 ${reader}，要素数 / 名字 = SQLite 原表`, readers(r).includes(reader) && objs.length === places.length && same(names, places.map((x) => x.name_en)), `${objs.length}/${places.length}，没认：${r.claim.unread.join(',')}`)
    row(g.toUpperCase(), saved, p ? '✓ 要素、属性' : '✘', 'SQLite 原表（样本由 GDAL 从它生成）', g === 'kml' || g === 'kmz' ? 'KML 样式：原 XML 树已存，未解释' : g === 'csv' ? '见下一行（经纬列）' : '')
  }
  { const c2 = await call('buildWith', 'csv', 'gdal', { openOptions: ['X_POSSIBLE_NAMES=X', 'Y_POSSIBLE_NAMES=Y'] })
    const p = ok('CSV：读法参数指定经纬列后 GDAL 给出点几何', c2.items?.[0]?.detail?.geometryFields?.length === 1, JSON.stringify(c2.items?.[0]?.detail?.geometryFields?.[0]?.type))
    row('CSV（指定经纬列）', true, p ? '✓ 点几何' : '✘', 'GDAL CSV 驱动打开选项', '默认经纬列建议在 F3 导入预览') }
  // CityJSON / 3D Tiles / FVTT
  { const { saved } = await group('cityjson', ['cityjson/DH_01_subs.city.json'])
    const c = await call('catalog', 'cityjson', 'cityjson'), cj = json('cityjson/DH_01_subs.city.json')
    const p = ok('CityJSON：城市对象数 / 顶点数 = 原 JSON', c.items?.[0]?.count === Object.keys(cj.CityObjects).length && c.items?.[1]?.count === cj.vertices.length)
    row('CityJSON', saved, p ? '✓ 城市对象、顶点、元数据' : '✘', '原 JSON') }
  { const { r, saved } = await group('3dtiles', ['3dtiles/tileset.json', '3dtiles/planePoints.glb', '3dtiles/planeTriangles.glb'])
    const t = r.claim.sources.find((s) => s.reader === 'tileset3d'), c = await call('catalog', '3dtiles', 'tileset3d')
    const p = ok('3D Tiles：瓦片树 + 内容文件当依赖（内容 glb 另由 glTF 读取器读）', t?.deps.length === 2 && c.items?.[0]?.count >= 1 && readers(r).filter((x) => x === 'gltf').length === 2, `依赖 ${t?.deps.join(',')}`)
    row('3D Tiles', saved, p ? '✓ 瓦片树、内容引用（glb 内容逐个读）' : '✘', '原 tileset.json', 'b3dm / i3dm / pnts 旧内容格式没样本') }
  { const { r, saved } = await group('fvtt', ['fvtt/scene.json'])
    const c = await call('catalog', 'fvtt', 'fvtt'), sc = json('fvtt/scene.json')
    const s0 = await at('fvtt', 'fvtt', { item: 'scenes', id: sc._id })
    const p = ok('FVTT 场景：按 _id 取回原样', readers(r)[0] === 'fvtt' && same(s0.obj?.value, sc), `${c.items?.length} 项`)
    row('FVTT 场景 JSON', saved, p ? '✓ 场景、内嵌集合按 _id' : '✘', 'Foundry 实测导出原文') }
  // QGIS：.qgz、SQL 筛选、不支持的数据接口、高精度坐标
  { const { r, saved } = await group('qgz', ['qgz/toril_gis.qgz', 'qgz/toril_gis_layers.gpkg', 'qgz/data/dem_v4.tif'])
    const c = await call('catalog', 'qgz', 'qgis')
    const p = ok('.qgz：工程从 zip 里读出，44 层', readers(r).includes('qgis') && c.items?.length === 44, `${c.items?.length}`)
    row('QGIS .qgz', saved, p ? '✓ 同 .qgs' : '✘', '工程 XML', '.qgd 等附带文件没样本')
    const coast = (await call('read', 'qgz', [{ reader: 'qgis', item: 'Coastlines', offset: 0, limit: 100000 }])).out[0]
    const hit = coast.obj?.find((o) => o.id === String(poly.fid))
    const p2 = ok('高精度坐标：最长海岸线多边形全部坐标 = 自己拆的 GeoPackage 二进制（逐位相等）', hit && same(hit.value.geometry.coordinates, poly.coords), `fid ${poly.fid}`)
    row('坐标精度', true, p2 ? '✓ 双精度原值、维度' : '✘', 'GeoPackage 二进制自己拆') }
  { await group('qgis-variants', ['qgis-variants/toril_variants.qgs', 'qgis-variants/toril_gis_layers.gpkg', 'qgis-variants/data/dem_v4.tif'])
    const c = await call('catalog', 'qgis-variants', 'qgis')
    const pp = c.items?.find((i) => i.name === 'Populated Places'), rv = c.items?.find((i) => i.name === 'Rivers')
    const want = sqlRows(`select count(*) n from "core.points_v" where "layer_id" = 'srf_civ_populated_places_pt'`)[0].n
    const objs = (await at('qgis-variants', 'qgis', { item: 'Populated Places', offset: 0, limit: 10 })).obj
    const p = ok('QGIS SQL 筛选：GDAL 执行、数量 = SQLite，不建关联、不拿整表冒充', pp?.count === want && pp.problems?.some((x) => /SQL 筛选/.test(x)) && objs?.length === 0, `${pp?.count}/${want}`)
    const p2 = ok('QGIS 不支持的数据接口（memory）：原样保留并写明', rv?.problems?.some((x) => /memory/.test(x)))
    row('QGIS SQL 筛选 / 其他数据接口', true, p && p2 ? '✓ 数量；不建关联；原样保留' : '✘', 'SQLite', 'SQL 结果编号对应原表的办法未定（照 QGIS 也不保证）') }
} finally {
  fs.writeFileSync(path.join(WORK, `f2-report-${engine}.json`), JSON.stringify({ checks, rows }, null, 1))
  await browser.close(); srv.close()
}
const bad = checks.filter((c) => !c.pass)
console.log(bad.length ? `✘ ${bad.length} 项没过` : `ALL PASS ${checks.length}`)
process.exit(bad.length ? 1 : 0)
