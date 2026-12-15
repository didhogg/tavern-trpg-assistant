// P8-F 地图数据地基 F-B（Chrome / WebKit）：执行文档 docs/handoff/P8-F_地图数据地基_执行文档.md §4 F-B。
// 测试数据：运行时从参考库只读取用，只在内存里，不进仓库（Fan Content / 商业地图，同「真包不进仓库」）：
//   HouseOfRest 白天四层 UVTT（原样）、Toril QGIS 工程（原样）+ 它的 GeoPackage（sql.js 在内存里每层留 5 条）、Bandit Cave PDF（原样）；
//   另现场生成：几张同名多层 PNG、一份 MBTiles、一段录屏视频（MediaRecorder，引擎不支持就写明跳过）。
// P8-F3 前端①起全部走新导入工作台（同一个入口、预览里调整、确认一次落地）：
// ① 四份 UVTT → 自动解析一份一张图 → 预览里把另三份拖进第一张（加成新的一层）→ 一张图 4 层、墙门灯在官方字段、楼层条真点切层后墙跟着换、padding 0（楼层高度不编）
// ② 把 ① 的场景当 FVTT 场景 JSON 再导一次 → 编号撞了换新、墙门灯原样
// ③ QGIS 工程 + GeoPackage → 只有数据 = 一张按数据范围的空白画布；图层名照工程、按 subset 取数、工程里没勾的藏着、分组与互斥关系在图层信息里、原件进资产库
//   （互斥组 → 镜片、分类配色属于前端②要素页 / 样式，那边验）
// ④ 几张同名多层图片 → 不按名字猜：一张一张图；预览里拖合成一张三层图
// ⑤ PDF、⑥ MBTiles、⑦ 视频：新导入链保存原件、读出结构、暂不显示（规划侧 12-15 第①单元第 2 问选 A：已批延期，能力回退待驾驶员确认）
//   → 核对：原件进资产库、挂在图上、状态如实写「暂不画」，不假装成底图
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-f-b-formats.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import initSqlJs from 'sql.js'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

const REF = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/'
const HOUSE = `${REF}HouseOfRest/UVTT/`
const QDIR = `${REF}Toril GIS地图数据/toril-gis-2026-12-13_3/`
const PDF = `${REF}Bandit Cave 11x16/Day/Bandit_Cave.pdf`
if (![HOUSE, QDIR, PDF].every(existsSync)) { console.log('参考库缺 HouseOfRest / Toril / Bandit Cave，跳过'); process.exit(0) }
if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}work/p8-f/shots-b-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

// ───── 样本（内存） ─────
const uvttNames = (await readdir(HOUSE)).filter((f) => /_Day_Lvl\d.*\.dd2vtt$/.test(f)).sort()
const uvtts = await Promise.all(uvttNames.map(async (name) => ({ name, mimeType: 'application/json', buffer: await readFile(`${HOUSE}${name}`) })))
const uvttRaw = uvtts.map((u) => JSON.parse(u.buffer.toString('utf8')))
const SQL = await initSqlJs()
const qgsBuf = await readFile(`${QDIR}toril_gis.qgs`)
async function trimmedGpkg() {
  const db = new SQL.Database(await readFile(`${QDIR}toril_gis_layers.gpkg`))
  for (const [n] of db.exec("SELECT name FROM sqlite_master WHERE type='trigger'")[0]?.values ?? []) db.run(`DROP TRIGGER "${n}"`)
  for (const [t] of db.exec("SELECT table_name FROM gpkg_contents WHERE data_type='features'")[0].values) {
    const info = db.exec(`PRAGMA table_info("${t}")`)[0].values
    const pk = info.find((r) => r[5] > 0)[1]
    const part = info.some((r) => r[1] === 'layer_id') ? 'PARTITION BY layer_id' : ''
    db.run(`DELETE FROM "${t}" WHERE "${pk}" NOT IN (SELECT "${pk}" FROM (SELECT "${pk}", row_number() OVER (${part} ORDER BY "${pk}") AS k FROM "${t}") WHERE k <= 5)`)
  }
  // 删了行，GeoPackage 自己记的条数（gpkg_ogr_contents）也要跟着改，不然文件前后矛盾（新读取器会核对 GDAL 报的条数，矛盾就拒读）
  if (db.exec("SELECT name FROM sqlite_master WHERE name='gpkg_ogr_contents'").length) for (const [t] of db.exec('SELECT table_name FROM gpkg_ogr_contents')[0]?.values ?? []) db.run(`UPDATE gpkg_ogr_contents SET feature_count = (SELECT count(*) FROM "${t}") WHERE table_name = ?`, [t])
  db.run('VACUUM')
  const out = Buffer.from(db.export())
  return { buf: out, db: new SQL.Database(out) }
}
const small = await trimmedGpkg()
const pdfBuf = await readFile(PDF)

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }
function png(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = rgb[0]; raw[o + 1] = rgb[1]; raw[o + 2] = rgb[2] }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
const mbtiles = (() => {
  const db = new SQL.Database()
  db.run('CREATE TABLE metadata (name text, value text); CREATE TABLE tiles (zoom_level integer, tile_column integer, tile_row integer, tile_data blob)')
  db.run("INSERT INTO metadata VALUES ('name','测试瓦片'),('format','png'),('bounds','-180,-85.0511,180,85.0511'),('minzoom','0'),('maxzoom','1')")
  const t = (c) => png(256, 256, c)
  db.run('INSERT INTO tiles VALUES (0,0,0,?),(1,0,0,?),(1,0,1,?),(1,1,0,?),(1,1,1,?)', [t([200, 220, 240]), t([240, 200, 200]), t([200, 240, 200]), t([240, 240, 200]), t([220, 200, 240])])
  const out = Buffer.from(db.export()); db.close(); return out
})()

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-f-b-formats'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const skip = (name, why) => console.log(`- ${name}（跳过：${why}）`)
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const evj = async (code) => JSON.parse(await ev(`JSON.stringify(await (${code}))`))
const settle = (ms = 400) => page.waitForTimeout(ms)
const branchOnly = async () => { const b = page.locator('[data-testid="map-owner-branch"]'); if (await b.count()) await b.last().check() }
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const tid = (id) => page.locator(`[data-testid="${id}"]`)
async function openImport() {
  if (await tid('map-start-import').count()) await tid('map-start-import').click()
  else {
    if (!(await tid('map-new-top').count())) { if (await tid('map-left-tab-maps').count()) await tid('map-left-tab-maps').click(); else await tid('map-ear-left').first().click(); await settle(400) }
    if (!(await tid('map-new-top').count())) { await tid('map-left-tab-maps').click(); await settle(300) }
    await tid('map-new-top').click(); await settle(300); await page.locator('.trpg-dropdown__item', { hasText: '导入地图文件' }).first().click()
  }
  await settle(500)
}
/** 选文件 → 等工作台出预览（态 C）。交回底栏「即将写入」。 */
async function pick(files, name = '') {
  if (name) await tid('map-name').fill(name)
  await tid('map-file').setInputFiles(files)
  await tid('map-plan-summary').waitFor({ timeout: 120_000 }); await settle(500)
  return tid('map-plan-summary').innerText()
}
async function submit() {
  await tid('map-plan-place').click()
  await page.waitForFunction(() => !document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid="map-import"]'), null, { timeout: 120_000 }).catch(() => {})
  await settle(1500)
}
/** HTML5 拖放：抓手 → 目标行上（出落点按钮）→ 放在落点按钮上。 */
async function drag(grip, target, zone) {
  const dt = await page.evaluateHandle(() => new DataTransfer())
  await grip.dispatchEvent('dragstart', { dataTransfer: dt }); await settle(100)
  await target.dispatchEvent('dragover', { dataTransfer: dt }); await settle(200)
  await target.locator('.map-tnode__zone', { hasText: zone }).first().dispatchEvent('drop', { dataTransfer: dt }); await settle(400)
}
const planFile = (name) => tid('map-plan-file').filter({ hasText: name }).first()
const planMap = (name) => tid('map-plan-tree').locator('.map-tnode[data-kind="map"]', { has: page.locator('.map-row__label', { hasText: name }) }).first()
async function pickSelect(testid, label) {
  await tid(testid).first().click(); await settle(250)
  await page.locator('.trpg-select-item', { hasText: label }).first().click(); await settle(400)
}
const cur = (expr) => evj(`(() => { const s = camp.workspace.data.map.scenes.find(x => x._id === map.current._id); return ${expr} })()`)

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '格式测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)

  // ───── ① 四份 UVTT ─────
  await openImport()
  const r0 = await pick(uvtts)
  check(`自动解析：${uvtts.length} 份 UVTT 各成一张待建图`, (await tid('map-plan-map').count()) === uvtts.length, r0)
  const first = uvttNames[0].replace(/\.[^.]+$/, '')
  for (const n of uvttNames.slice(1)) await drag(planFile(n).locator('.map-tnode__grip'), planMap(first), '加成新的一层')
  const r1 = await tid('map-plan-summary').innerText()
  check(`预览里拖成一张图 ${uvtts.length} 层`, (await tid('map-plan-map').count()) === 1 && r1.includes(`1 张地图、${uvtts.length} 个层级`), r1)
  await shot('01-UVTT导入预览')
  await submit()
  const s1 = await cur(`({ n: s.levels.length, el: s.levels.map(l => l.elevation), pad: s.padding, grid: s.grid, walls: s.walls.length, doors: s.walls.filter(w => w.door === 1).length, lights: s.lights.length, l0: s.lights[0], bg: s.levels.map(l => l.background?.src) })`)
  check('一张图 4 层，每层底图进了图片表', s1.n === uvtts.length && s1.bg.every((b) => /^trpg-asset\/.+\.(png|webp|jpg)$/.test(b ?? '')), JSON.stringify(s1.bg))
  check('网格 = 文件的每格像素，padding 0', s1.grid.size === uvttRaw[0].resolution.pixels_per_grid && s1.pad === 0, JSON.stringify({ grid: s1.grid, pad: s1.pad }))
  const fileDoors = uvttRaw.reduce((n, r) => n + r.portals.filter((p) => p.closed).length, 0)
  check('墙 / 门 / 灯进了官方字段（门不超过文件里的数，图外的不放）', s1.walls > 0 && s1.doors > 0 && s1.doors <= fileDoors && s1.lights > 0, JSON.stringify({ walls: s1.walls, doors: s1.doors, fileDoors, lights: s1.lights }))
  check('灯的范围 = 格数 × 官方每格距离、亮区一半', s1.l0.config.dim > 0 && s1.l0.config.bright === s1.l0.config.dim / 2 && s1.l0.config.dim % s1.grid.distance === 0, JSON.stringify(s1.l0.config))
  const wallsHere = async () => evj('map.walls.map(w => w.id)')
  const w1 = await wallsHere()
  const lv1 = await ev('map.level?._id')
  const own1 = await cur(`s.walls.filter(w => w.levels.includes(${JSON.stringify(lv1)})).length`)
  check('画布只画这层的墙', w1.length === own1 && w1.length < s1.walls, `${w1.length} / 本层 ${own1} / 全部 ${s1.walls}`)
  await shot('02-UVTT第一层')
  const floorBtns = page.locator('[data-testid="map-floors"] button')
  check('楼层条有 4 个按钮', (await floorBtns.count()) === uvtts.length, String(await floorBtns.count()))
  // 点一层有墙的楼（楼层条从上往下排；顶层是屋顶，图内可能一段墙都没有）
  const withWalls = await cur(`s.levels.filter(l => l._id !== ${JSON.stringify(lv1)} && s.walls.some(w => w.levels.includes(l._id))).map(l => l.name)`)
  await floorBtns.filter({ hasText: withWalls[0] ?? '' }).first().click(); await settle(600)
  const lv2 = await ev('map.level?._id'), w2 = await wallsHere()
  const own2 = await cur(`s.walls.filter(w => w.levels.includes(${JSON.stringify(lv2)})).map(w => w._id)`)
  check('点楼层条换层：画的墙换成那层自己的', lv2 !== lv1 && own2.length > 0 && w2.length === own2.length && w2.every((id) => own2.includes(id) && !w1.includes(id)), `${lv1} → ${lv2}：画 ${w2.length}，那层 ${own2.length}，和上一层重 ${w2.filter((id) => w1.includes(id)).length}`)
  await shot('03-UVTT顶层')

  // ───── ② FVTT 场景 JSON（把 ① 的场景导出来再导） ─────
  const fvtt = await ev(`JSON.stringify(camp.workspace.data.map.scenes.find(x => x._id === map.current._id))`)
  const firstId = JSON.parse(fvtt)._id
  await openImport()
  const r2 = await pick([{ name: 'house-scene.json', mimeType: 'application/json', buffer: Buffer.from(fvtt) }], '安息之屋（FVTT 场景）')
  check('认出 FVTT 场景：一张待建图（场景自带的层级）', (await tid('map-plan-map').count()) === 1 && r2.includes('1 张地图'), r2)
  await submit()
  const s2 = await cur(`({ id: s._id, walls: s.walls.length, lights: s.lights.length, levels: s.levels.length })`)
  check('编号撞了换新、墙灯楼层原样', s2.id !== firstId && s2.walls === s1.walls && s2.lights === s1.lights && s2.levels === s1.n, JSON.stringify(s2))

  // ───── ③ QGIS 工程 + GeoPackage ─────
  await openImport()
  const r3 = await pick([{ name: 'toril_gis.qgs', mimeType: 'application/xml', buffer: qgsBuf }, { name: 'toril_gis_layers.gpkg', mimeType: 'application/geopackage+sqlite3', buffer: small.buf }], '托瑞尔（工程）')
  check('QGIS 工程：只有数据 → 一张只有数据的待建图，GeoPackage 跟着工程走', (await tid('map-plan-map').count()) === 1 && (await planFile('toril_gis.qgs').innerText()).includes('关联文件') && r3.includes('1 份数据'), r3)
  await shot('04-QGIS导入预览')
  await submit()
  await page.waitForFunction(`(${pinia})._s.get('map').allLayers.filter(l => l.scene === (${pinia})._s.get('map').current._id && l.origin?.type === 'source').length > 10`, null, { timeout: 120_000 }).catch(async (e) => {
    console.log('诊断', JSON.stringify(await evj(`({ content: (map.mapContent(map.current._id)?.groups ?? []).flatMap(g => g.entries).map(e => ({ name: e.name, format: e.format, role: e.role, state: e.state, error: e.error, parts: e.parts.length })), errs: [...map.sourceErrors.entries()], layers: map.allLayers.filter(l => l.scene === map.current._id).length, scene: { w: map.current.width, h: map.current.height, lv: map.current.levels?.length, geo: !!map.current.levels?.[0]?.flags?.['trpg-assistant']?.georef } })`)).slice(0, 1500))
    throw e
  })
  const qgsNames = [...qgsBuf.toString('utf8').matchAll(/<layer-tree-layer [^>]*name="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, '&'))
  const s3 = await evj(`(() => { const ls = map.allLayers.filter(l => l.scene === map.current._id && l.origin?.type === 'source' && l.meta?.reader === 'qgis'); return { n: ls.length, names: ls.map(l => l.meta.originalName), hidden: ls.filter(l => !l.visible).length, grouped: ls.filter(l => l.meta.group?.length).length, exclusive: ls.filter(l => l.meta.exclusive).length, layers: ls.map(l => ({ src: l.origin.item, n: l.count })), files: map.mapSources.filter(s => s.reader === 'qgis' || s.reader === 'gdal').flatMap(s => s.files.map(f => f.hash)) } })()`)
  check('图层名照工程', s3.n > 0 && s3.names.every((n) => qgsNames.includes(n)), JSON.stringify(s3.names.slice(0, 8)))
  check('工程里没勾的层先藏着', s3.hidden > 0, String(s3.hidden))
  check('工程分组与互斥关系记在图层信息里', s3.grouped > 0 && s3.exclusive > 0, JSON.stringify({ grouped: s3.grouped, exclusive: s3.exclusive }))
  const missing = await evj(`(async () => { const hs = map.mapSources.filter(s => s.reader === 'qgis' || s.reader === 'gdal').flatMap(s => s.files.map(f => f.hash)); const got = await app.svc().db.blobs.bulkGet(hs); return hs.filter((h, i) => !got[i]).length })()`)
  check('工程原件和 GeoPackage 都在资产库（按哈希）', s3.files.length >= 2 && missing === 0, JSON.stringify({ files: s3.files.length, missing }))
  // 按 subset 取数：每层条数 = 小样里同一句 WHERE 查出来的（只核对读出条数的层）
  const subsets = Object.fromEntries([...qgsBuf.toString('utf8').matchAll(/<layer-tree-layer [^>]*id="([^"]*)"[^>]*source="([^"]*)"/g)].map((m) => [m[1], m[2].replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#13;/g, '\r').replace(/&#10;/g, '\n').replace(/&amp;/g, '&')]))
  const counted = s3.layers.filter((l) => typeof l.n === 'number' && subsets[l.src] && /layername=/.test(subsets[l.src]))
  const bad = counted.filter((l) => {
    const src = subsets[l.src]
    const table = /layername=([^|]*)/.exec(src)?.[1], where = /subset=(.*)$/s.exec(src)?.[1]
    return Number(small.db.exec(`SELECT count(*) FROM "${table}"${where ? ` WHERE ${where}` : ''}`)[0].values[0][0]) !== l.n
  })
  check('每层条数 = 工程 subset 条件在 GeoPackage 上查出的数', counted.length > 0 && bad.length === 0, JSON.stringify({ counted: counted.length, bad: bad.slice(0, 3) }))
  await shot('05-QGIS落地')

  // ───── ④ 几张同名多层图片：不按名字猜；预览里拖合 ─────
  await openImport()
  const r4 = await pick([
    { name: 'Keep_Day_Lvl1.png', mimeType: 'image/png', buffer: png(400, 300, [200, 210, 180]) },
    { name: 'Keep_Night_Lvl1.png', mimeType: 'image/png', buffer: png(400, 300, [40, 50, 80]) },
    { name: 'Keep_Day_Lvl2.png', mimeType: 'image/png', buffer: png(400, 300, [220, 190, 160]) },
  ])
  check('同名图片不按名字猜：各成一张待建图', (await tid('map-plan-map').count()) === 3, r4)
  await drag(planMap('Keep_Night_Lvl1').locator('.map-tnode__grip').first(), planMap('Keep_Day_Lvl1'), '合成它的层级')
  await drag(planMap('Keep_Day_Lvl2').locator('.map-tnode__grip').first(), planMap('Keep_Day_Lvl1'), '合成它的层级')
  check('预览里拖合成一张三层图', (await tid('map-plan-map').count()) === 1 && (await tid('map-plan-summary').innerText()).includes('1 张地图、3 个层级'))
  await submit()
  const s4 = await cur(`s.levels.map(l => ({ name: l.name, bg: l.background?.src }))`)
  check('一张图三层、层名照文件名、每层有底图', s4.length === 3 && s4.every((l) => l.bg) && ['Keep_Day_Lvl1', 'Keep_Night_Lvl1', 'Keep_Day_Lvl2'].every((n) => s4.some((l) => l.name === n)), JSON.stringify(s4))

  // ───── ⑤ PDF、⑥ MBTiles：保存原件、暂不显示（已批延期） ─────
  const savedOnly = async (file, name, reader) => {
    await openImport()
    const r = await pick([file], name)
    const row = await planFile(file.name).innerText()
    await submit()
    const got = await evj(`(async () => { const s = map.mapSources.find(x => x.name === ${JSON.stringify(file.name)}); const b = s ? await app.svc().db.blobs.get(s.files[0].hash) : null; return { reader: s?.reader, uses: s?.uses.length ?? 0, stored: !!b, scene: map.current?.name, bg: !!map.current?.levels?.[0]?.background?.src } })()`)
    check(`${reader}：进新导入链保存原件、挂在新图上，不假装成底图（预览：${row.split('\n')[0]}）`, got.uses > 0 && got.stored && got.scene === name && !got.bg, JSON.stringify({ r, got }))
  }
  await savedOnly({ name: 'Bandit_Cave.pdf', mimeType: 'application/pdf', buffer: pdfBuf }, '强盗洞穴（PDF）', 'PDF')
  await shot('06-PDF保存')
  await savedOnly({ name: 'world.mbtiles', mimeType: 'application/octet-stream', buffer: mbtiles }, '瓦片世界', 'MBTiles')

  // ───── ⑦ 视频地图（页面里录一段画布） ─────
  const vid = await page.evaluate(async () => {
    if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null
    const type = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((t) => MediaRecorder.isTypeSupported(t))
    if (!type) return null
    const c = document.createElement('canvas'); c.width = 320; c.height = 240
    const g = c.getContext('2d'); const rec = new MediaRecorder(c.captureStream(15), { mimeType: type }); const parts = []
    rec.ondataavailable = (e) => parts.push(e.data)
    rec.start(100)
    for (let i = 0; i < 12; i++) { g.fillStyle = `hsl(${i * 30},60%,50%)`; g.fillRect(0, 0, 320, 240); await new Promise((r) => setTimeout(r, 70)) }
    await new Promise((r) => { rec.onstop = r; rec.stop() })
    const b = new Blob(parts, { type }); const buf = new Uint8Array(await b.arrayBuffer())
    let s = ''; for (const x of buf) s += String.fromCharCode(x)
    return { type, b64: btoa(s) }
  })
  if (!vid) skip('视频地图', `${engine} 的 MediaRecorder 录不了视频`)
  else {
    const ext = vid.type.includes('webm') ? 'webm' : 'mp4'
    await savedOnly({ name: `flow.${ext}`, mimeType: vid.type.split(';')[0], buffer: Buffer.from(vid.b64, 'base64') }, '流动地图', '视频')
  }

  check('没有页面报错', pageErrors.length === 0, pageErrors.join(' | '))
} catch (e) {
  check('流程没有中断', false, String(e?.stack ?? e).slice(0, 600))
  await shot('99-中断').catch(() => {})
} finally {
  const bad = results.filter((r) => !r.ok)
  console.log(`\n${engine}：${results.length - bad.length}/${results.length} 通过`)
  clearTimeout(killer)
  await ctx.close(); server.close()
  process.exit(bad.length ? 1 : 0)
}
