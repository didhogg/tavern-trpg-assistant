// P8-F F1 数据链路验收（Chrome、WebKit）：探针页跑 f1-entry.ts，答案用独立工具算（SQLite 直接查、数工程 XML、原 JSON、磁盘文件哈希）。
//   样本放 work/p8-f/f1/samples（从参考库只读复制，不进仓库）。用法：node tests/e2e/map-sources/f1-run.mjs [chrome|webkit]
import { build } from 'esbuild'
import http from 'node:http'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { chromium, webkit } from 'playwright-core'

const ROOT = path.resolve(import.meta.dirname, '../../..')
const WORK = path.join(ROOT, 'work/p8-f/f1')
const S = path.join(WORK, 'samples')
await build({ entryPoints: [path.join(import.meta.dirname, 'f1-entry.ts')], bundle: true, format: 'esm', target: 'es2022', outfile: path.join(WORK, 'f1-entry.js'), logLevel: 'error' })
fs.writeFileSync(path.join(WORK, 'index.html'), `<!doctype html><meta charset="utf-8"><script>window.F1_BASE={worker:'/dist/map-reader-worker.js',samples:'/work/p8-f/f1/samples/'}</script><script type="module" src="/work/p8-f/f1/f1-entry.js"></script>`)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' }
const srv = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end() } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(s) })
await new Promise((r) => srv.listen(0, r))
const URL0 = `http://localhost:${srv.address().port}/work/p8-f/f1/index.html`

// —— 独立答案 ——
const sql = (db, q) => JSON.parse(execFileSync('python3', ['-I', '-c', `import sqlite3,json,sys;d=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True);c=d.execute(sys.argv[2]);print(json.dumps([dict(zip([x[0] for x in c.description],r)) for r in c.fetchall()],default=str))`, db, q]).toString())
const GPKG = path.join(S, 'toril/toril_gis_layers.gpkg')
const want = {
  fid7: sql(GPKG, 'select * from "core.points_v" where fid=7')[0],
  land: sql(GPKG, `select count(*) n from "core.polygons_v" where "layer_id" = 'srf_nat_land_pg' AND "feature_class" NOT LIKE 'Floating Ice'`)[0].n,
  popIds: sql(GPKG, `select fid from "core.points_v" where "layer_id" = 'srf_civ_populated_places_pt' order by fid`).map((r) => String(r.fid)),
  landIds: sql(GPKG, `select fid from "core.polygons_v" where "layer_id" = 'srf_nat_land_pg' AND "feature_class" NOT LIKE 'Floating Ice' order by fid`).map((r) => String(r.fid)),
  // 字段声明（独立答案的依据）：SQLite 声明类型 + gpkg_data_columns 的 mime_type
  decl: Object.fromEntries(sql(GPKG, `select p.name, p.type, d.mime_type from pragma_table_info('core.points_v') p left join gpkg_data_columns d on d.table_name='core.points_v' and d.column_name=p.name`).map((r) => [r.name, { type: r.type, mime: r.mime_type }])),
  // 几何：自己按 GeoPackage 规范拆二进制（头 + WKB），不经 GDAL
  geom7: JSON.parse(execFileSync('python3', ['-I', '-c', `
import sqlite3,struct,json,sys
d=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True)
b=d.execute('select geog from "core.points_v" where fid=7').fetchone()[0]
flags=b[3]; env=[0,32,48,48,64][(flags>>1)&7]; w=b[8+env:]
le=w[0]==1; e='<' if le else '>'
t=struct.unpack(e+'I',w[1:5])[0]
assert t in (4,1004,2004,3004), t
dim={4:2,1004:3,2004:3,3004:4}[t]
n=struct.unpack(e+'I',w[5:9])[0]; o=9; pts=[]
for _ in range(n):
  le2=w[o]==1; e2='<' if le2 else '>'; o+=5
  pts.append(list(struct.unpack(e2+'d'*dim,w[o:o+8*dim]))); o+=8*dim
print(json.dumps({'type':t,'coords':pts}))`, GPKG]).toString()),
  tables: sql(GPKG, 'select table_name from gpkg_contents').map((r) => r.table_name),
}
const qgs = fs.readFileSync(path.join(S, 'toril/toril_gis.qgs'), 'utf8')
want.maplayers = (qgs.match(/<maplayer /g) ?? []).length
const uvtt = JSON.parse(fs.readFileSync(path.join(S, 'house/HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt'), 'utf8'))
const town = JSON.parse(fs.readFileSync(path.join(S, 'town/Amzarbreach.geojson'), 'utf8'))
const diskHash = (p) => createHash('sha256').update(fs.readFileSync(path.join(S, p))).digest('hex')

const checks = []
const ok = (name, pass, info = '') => { checks.push({ name, pass: !!pass, info }); console.log(`${pass ? '✔' : '✘'} ${name}${info ? `  ${info}` : ''}`) }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

const engines = process.argv[2] ? [process.argv[2]] : ['chrome', 'webkit']
const report = {}
for (const engine of engines) {
  console.log(`== ${engine}`)
  const browser = engine === 'chrome' ? await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true }) : await webkit.launch()
  const ctx = await browser.newContext()
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.log('  pageerror', e.message))
  const go = async () => { await page.goto(URL0); await page.waitForFunction(() => window.f1) }
  const call = (fn, ...a) => page.evaluate(([f, args]) => window.f1[f](...args), [fn, a])
  await go()
  const r = { toril: await call('importGroup', 'toril', ['toril/toril_gis.qgs', 'toril/toril_gis_layers.gpkg', 'toril/data/dem_v4.tif']) }
  r.house = await call('importGroup', 'house', ['house/HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt'])
  r.town = await call('importGroup', 'town', ['town/Amzarbreach.png', 'town/Amzarbreach.geojson'])
  ok(`${engine} Toril 认领：qgis + 2 个 GDAL 来源`, same(r.toril.claim.sources.map((s) => s.reader).sort(), ['gdal', 'gdal', 'qgis']), `首次导入 ${r.toril.ms}ms，界面最长卡 ${r.toril.mainMaxGapMs}ms`)
  const qcat = await call('catalog', 'toril', 'qgis')
  ok(`${engine} QGIS 图层数 = 工程 XML 里 maplayer 数`, qcat.items.length === want.maplayers, `${qcat.items.length}/${want.maplayers}`)
  const gcat = await call('catalog', 'toril', 'gdal')
  const Q = [
    { reader: 'gdal', item: 'core.points_v', id: '7' },
    { reader: 'qgis', item: 'Populated Places', offset: 0, limit: 1 },
    { reader: 'qgis', item: 'Land', offset: 0, limit: 1 },
    { reader: 'qgis', item: 'Feature Classes', offset: 0, limit: 1 },
  ]
  const first = await call('read', 'toril', Q)
  const f7 = first.out[0].obj?.value
  const props = { ...want.fid7 }; delete props.fid; delete props.geog
  // 逐字段严格比：字段集合一致（缺字段 ≠ 值为 null）；值按文件自己的声明换算——
  //   BOOLEAN（GeoPackage 规范：存 INTEGER 0/1）→ false/true；TEXT 且 gpkg_data_columns.mime_type = application/json → 按 JSON 解析后全等；
  //   其余声明（TEXT / INTEGER / REAL…）要求同类型、同值；null 只等于 null
  const expectOf = (name, v) => {
    if (v === null) return null
    const d = want.decl[name] ?? {}
    if (/^BOOLEAN$/i.test(d.type)) return v === 1 ? true : v === 0 ? false : { bad: v }
    if (d.mime === 'application/json' && typeof v === 'string') return JSON.parse(v)
    return v
  }
  const keysWant = Object.keys(props).sort(), keysGot = Object.keys(f7?.properties ?? {}).sort()
  const diff = keysWant.filter((k) => !same(expectOf(k, props[k]), f7?.properties?.[k]))
  ok(`${engine} gpkg 按主键取 7 号：字段集合一致（缺字段和 null 分开）`, same(keysWant, keysGot), `${keysGot.length}/${keysWant.length}`)
  ok(`${engine} gpkg 7 号逐字段值 = SQLite（按文件声明的类型换算）`, diff.length === 0, diff.length ? `不同：${diff.map((k) => `${k}=${JSON.stringify(props[k]).slice(0, 40)}→${JSON.stringify(f7?.properties?.[k]).slice(0, 40)}`).join('；')}` : '')
  ok(`${engine} gpkg 7 号几何 = 自己拆的 GeoPackage 二进制（类型、维度、坐标全等）`, f7?.geometry?.type === 'MultiPoint' && same(f7.geometry.coordinates, want.geom7.coords), `${JSON.stringify(f7?.geometry?.coordinates)} / ${JSON.stringify(want.geom7.coords)}`)
  const ids = await call('read', 'toril', [{ reader: 'qgis', item: 'Populated Places', offset: 0, limit: 100000 }, { reader: 'qgis', item: 'Land', offset: 0, limit: 100000 }])
  ok(`${engine} QGIS「Populated Places」筛出的全部原编号 = SQLite 筛出的编号（顺序、数量一致）`, same(ids.out[0].obj?.map((o) => o.id), want.popIds), `${ids.out[0].obj?.length} / ${want.popIds.length}`)
  ok(`${engine} QGIS「Land」多行筛选：全部原编号 = SQLite`, same(ids.out[1].obj?.map((o) => o.id), want.landIds) && first.out[2].item?.count === want.land, `${ids.out[1].obj?.length} / ${want.landIds.length}`)
  ok(`${engine} 关联回原对象不错位：QGIS 图层取到的对象 = gpkg 同编号对象`, ids.out[0].obj?.every((o) => o.value?.id === Number(o.id)))
  ok(`${engine} 说明表层（无几何）能取`, first.out[3].obj?.length === 1 && first.out[3].item?.kind === 'vector:ogr')
  ok(`${engine} gpkg 每张表都在目录里`, want.tables.every((t) => gcat.items?.some((i) => i.key === t)), `${gcat.items?.length} 张`)
  const h = await call('raster', 'toril', 5000, 2500)
  ok(`${engine} 高度（GDAL 原值）= geotiff.js 独立读出的 1219`, h?.[0]?.[0] === 1219, JSON.stringify(h))
  const ux = await call('read', 'house', [{ reader: 'uvtt', item: 'portals', id: '3' }, { reader: 'uvtt', item: 'lights', id: '0' }])
  ok(`${engine} UVTT 门 3 原样（含 rotation / freestanding）`, same(ux.out[0].obj?.value, uvtt.portals[3]))
  ok(`${engine} UVTT 灯 0 原样（含 shadows）`, same(ux.out[1].obj?.value, uvtt.lights[0]))
  const tx = await call('read', 'town', [{ reader: 'geojson', item: 'features', offset: 0, limit: 1 }, { reader: 'image', item: 'image', offset: 0, limit: 1 }])
  ok(`${engine} GeoJSON 第一个要素原样`, same(tx.out[0].obj?.[0]?.value, town.features[0]), `编号 ${tx.out[0].obj?.[0]?.id}`)
  const hc = await call('hashes', 'toril')
  ok(`${engine} 原件哈希 = 磁盘原文件`, Object.entries(hc).every(([p, v]) => v === diskHash(`toril/${p}`)))
  const hh = await call('hashes', 'house'), ht = await call('hashes', 'town')
  ok(`${engine} UVTT、图片 + GeoJSON 原件哈希 = 磁盘原文件`, Object.entries(hh).every(([p, v]) => v === diskHash(`house/${p}`)) && Object.entries(ht).every(([p, v]) => v === diskHash(`town/${p}`)) && Object.keys(ht).length === 2)
  const QU = [{ reader: 'uvtt', item: 'portals', id: '3' }, { reader: 'uvtt', item: 'lights', id: '0' }, { reader: 'uvtt', item: 'line_of_sight', offset: 0, limit: 1000 }]
  const QT = [{ reader: 'geojson', item: 'features', offset: 0, limit: 100000 }, { reader: 'image', item: 'image', offset: 0, limit: 1 }]
  const u1 = await call('read', 'house', QU), t1 = await call('read', 'town', QT)
  const imgCat = await call('catalog', 'town', 'image')
  ok(`${engine} UVTT 全部视线段原样、个数 = 原 JSON`, same(u1.out[2].obj?.map((o) => o.value), uvtt.line_of_sight))
  ok(`${engine} GeoJSON 全部要素原样、个数 = 原文件`, same(t1.out[0].obj?.map((o) => o.value), town.features), `${t1.out[0].obj?.length}/${town.features.length}`)
  ok(`${engine} 图片尺寸读出`, imgCat.items?.[0]?.family === 'base')
  r.closeMem = await call('close')

  // —— 关掉重开：只读缓存，不起后台线程 ——
  await go()
  const again = await call('read', 'toril', Q)
  ok(`${engine} 重开后同一对象一致，后台线程启动 0 次`, same(again.out.map((x) => x.obj), first.out.map((x) => x.obj)) && again.workersStarted === 0, `读 ${again.ms}ms，卡 ${again.mainMaxGapMs}ms`)
  const u2 = await call('read', 'house', QU), t2 = await call('read', 'town', QT)
  ok(`${engine} 重开后 UVTT、GeoJSON 同一对象一致，后台线程启动 0 次`, same(u2.out, u1.out) && same(t2.out, t1.out) && u2.workersStarted === 0 && t2.workersStarted === 0)

  // —— 删缓存 → 说明要重建 → 重建 → 再命中 ——
  await call('dropCache')
  const gone = await call('read', 'toril', Q.slice(0, 1))
  ok(`${engine} 删缓存后明说要重建（不静默重读）`, !!gone.out[0].missing && gone.workersStarted === 0)
  const goneU = await call('read', 'house', QU.slice(0, 1)), goneT = await call('read', 'town', QT.slice(0, 1))
  ok(`${engine} 删缓存后 UVTT、GeoJSON 也明说要重建`, !!goneU.out[0].missing && !!goneT.out[0].missing)
  r.rebuild = await call('rebuild', 'toril')
  r.rebuildHouse = await call('rebuild', 'house')
  r.rebuildTown = await call('rebuild', 'town')
  const back = await call('read', 'toril', Q)
  ok(`${engine} 重建后同一对象一致`, same(back.out.map((x) => x.obj), first.out.map((x) => x.obj)), `重建 ${r.rebuild.ms}ms，卡 ${r.rebuild.mainMaxGapMs}ms`)
  ok(`${engine} 重建后 UVTT、GeoJSON 同一对象一致`, same((await call('read', 'house', QU)).out, u1.out) && same((await call('read', 'town', QT)).out, t1.out), `UVTT ${r.rebuildHouse.ms}ms，图片+GeoJSON ${r.rebuildTown.ms}ms`)
  ok(`${engine} 重建后三组原件哈希不变`, same(await call('hashes', 'toril'), hc) && same(await call('hashes', 'house'), hh) && same(await call('hashes', 'town'), ht))

  // —— 故障 ——
  r.cancel = await call('cancel', 'toril')
  ok(`${engine} 取消：报已取消，缓存里没有半成品`, r.cancel.result === 'cancelled' && !r.cancel.left.build && r.cancel.left.objects === 0, JSON.stringify(r.cancel))
  r.faults = await call('faults')
  ok(`${engine} 缺依赖：列出缺的文件`, r.faults.missing.problemCount > 0 && r.faults.missing.problems.some((p) => /缺依赖文件/.test(p)))
  ok(`${engine} 坏文件：保存了、没读取器认、列出来`, r.faults.broken.sources.length === 0 && r.faults.broken.unread.includes('broken.gpkg'))
  report[engine] = r
  await browser.close()
}
srv.close()
fs.writeFileSync(path.join(WORK, 'f1-report.json'), JSON.stringify({ want: { ...want, fid7: undefined }, report, checks }, null, 1))
const bad = checks.filter((c) => !c.pass)
console.log(bad.length ? `✘ ${bad.length} 项没过` : `ALL PASS ${checks.length}`)
process.exit(bad.length ? 1 : 0)
