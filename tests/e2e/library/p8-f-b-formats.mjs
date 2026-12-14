// P8-F 地图数据地基 F-B（Chrome / WebKit）：执行文档 docs/handoff/P8-F_地图数据地基_执行文档.md §4 F-B。
// 测试数据：运行时从参考库只读取用，只在内存里，不进仓库（Fan Content / 商业地图，同「真包不进仓库」）：
//   HouseOfRest 白天四层 UVTT（原样）、Toril QGIS 工程（原样）+ 它的 GeoPackage（sql.js 在内存里每层留 5 条）、Bandit Cave PDF（原样）；
//   另现场生成：几张同名多层 PNG、一份 MBTiles、一段录屏视频（MediaRecorder，引擎不支持就写明跳过）。
// ① 四份 UVTT 一次导入 → 一张图 4 层、高度往上叠、墙门灯在官方字段、楼层条真点切层后墙跟着换、padding 0
// ② 把 ① 的场景当 FVTT 场景 JSON 再导一次 → 编号撞了换新、墙门灯原样
// ③ QGIS 工程 + GeoPackage → 图层照工程（名字、分组）、按 subset 取数、经纬网不当道路、没勾的藏着、互斥组 = 镜片（下拉真点选项）、工程原件进资产库
// ④ 几张同名多层图片 → 一张图几层楼（日 / 夜同高）
// ⑤ PDF → 每页一张底图；⑥ MBTiles → 网墨卡托瓦片底图；⑦ 视频地图 → 底图是视频、画布放 <video>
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
const evj = async (code) => JSON.parse(await ev(`JSON.stringify(${code})`))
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
/** 选文件 → 等读完（导入页「正在读取」消失、出现认出或报错）。 */
async function pick(files) {
  await tid('map-file').setInputFiles(files)
  await page.waitForFunction(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; return !!r.querySelector('[data-testid="map-recog"]') || !!r.querySelector('.trpg-field__error, [role="alert"]') }, null, { timeout: 90_000 }).catch(() => {})
  await settle(400)
  return tid('map-recog').innerText().catch(() => '')
}
async function submit(name) {
  await tid('map-data-name').fill(name)
  await branchOnly()
  await tid('map-data-submit').click()
  await page.waitForFunction(() => !document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('.trpg-modal'), null, { timeout: 90_000 }).catch(() => {})
  await settle(1200)
}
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
  const r1 = await pick(uvtts)
  check(`认出：${uvtts.length} 层，墙门灯数`, r1.includes(`${uvtts.length} 层`) && r1.includes('墙') && r1.includes('门') && r1.includes('灯'), r1)
  check('VTT 场景只能新建（放进已有地图那项点不了）', await page.locator('[role="radio"], button', { hasText: '放进已有地图' }).first().isDisabled().catch(() => true))
  await shot('01-UVTT导入预览')
  await submit('安息之屋')
  const s1 = await cur(`({ n: s.levels.length, el: s.levels.map(l => l.elevation), pad: s.padding, grid: s.grid, walls: s.walls.length, doors: s.walls.filter(w => w.door === 1).length, lights: s.lights.length, l0: s.lights[0], bg: s.levels.map(l => l.background?.src) })`)
  check('一张图 4 层，每层底图进了图片表', s1.n === uvtts.length && s1.bg.every((b) => /^trpg-asset\/.+\.(png|webp|jpg)$/.test(b ?? '')), JSON.stringify(s1.bg))
  const bottoms = s1.el.map((e) => e.bottom)
  check('楼层高度往上叠（官方 Level elevation，4 × 每格距离）', new Set(bottoms).size === uvtts.length && s1.el.every((e) => e.top - e.bottom === 4 * s1.grid.distance), JSON.stringify(s1.el))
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
  const r2 = await pick([{ name: 'house-scene.json', mimeType: 'application/json', buffer: Buffer.from(fvtt) }])
  check('认出 FVTT 场景', r2.includes('层') && r2.includes('墙'), r2)
  await submit('安息之屋（FVTT 场景）')
  const s2 = await cur(`({ id: s._id, walls: s.walls.length, lights: s.lights.length, levels: s.levels.length })`)
  check('编号撞了换新、墙灯楼层原样', s2.id !== firstId && s2.walls === s1.walls && s2.lights === s1.lights && s2.levels === s1.n, JSON.stringify(s2))

  // ───── ③ QGIS 工程 + GeoPackage ─────
  await openImport()
  const r3 = await pick([{ name: 'toril_gis.qgs', mimeType: 'application/xml', buffer: qgsBuf }, { name: 'toril_gis_layers.gpkg', mimeType: 'application/geopackage+sqlite3', buffer: small.buf }])
  check('认出 QGIS 工程（层数、互斥组）', r3.includes('QGIS 工程') && r3.includes('互斥组'), r3)
  const rows = await page.locator('.map-gisrow').evaluateAll((xs) => xs.map((x) => ({ kind: x.getAttribute('data-kind'), name: x.querySelector('input.map-input')?.value })))
  const qgsNames = [...qgsBuf.toString('utf8').matchAll(/<layer-tree-layer [^>]*name="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, '&'))
  check('预览每行是工程里的一层（名字照工程）', rows.length > 0 && rows.every((r) => qgsNames.includes(r.name)), JSON.stringify(rows.map((r) => r.name)).slice(0, 300))
  const grat = rows.filter((r) => /Graticule/.test(r.name))
  check('经纬网不当道路', grat.length > 0 && grat.every((r) => r.kind !== 'road'), JSON.stringify(grat))
  const skipped3 = await tid('map-data-skipped').innerText().catch(() => '')
  check('栅格 / 说明表写明跳过原因', skipped3.includes('栅格') && skipped3.includes('说明表'), skipped3.slice(0, 200))
  await shot('04-QGIS导入预览')
  await submit('托瑞尔（工程）')
  const s3 = await evj(`(() => { const ls = camp.workspace.data.map.layers.filter(l => l.scene === map.current._id); const s = camp.workspace.data.map.scenes.find(x => x._id === map.current._id); return { n: ls.length, qgis: ls.filter(l => l.source?.kind === 'qgis').length, src: s.flags['trpg-assistant'].source, cats: ls.filter(l => l.style?.categories?.length).length, hidden: map.ui.hidden[map.current._id]?.length ?? 0, lenses: (map.ui.lenses[map.current._id] ?? []).map(l => l.name), layers: ls.map(l => ({ id: l.id, name: l.name, n: l.data.features.length, src: l.source?.key })) } })()`)
  check('图层都记着工程来源', s3.n > 0 && s3.qgis === s3.n, JSON.stringify({ n: s3.n, qgis: s3.qgis }))
  check('工程原件存进资产库（flags.source）', /^trpg-asset\/[0-9a-f]{64}\.qgs$/.test(s3.src ?? ''), s3.src)
  check('分类配色照工程', s3.cats > 0, String(s3.cats))
  check('工程里没勾的层先藏着', s3.hidden > 0, String(s3.hidden))
  check('互斥组 = 镜片', s3.lenses.some((n) => n.startsWith('PLANET LEVELS：')), JSON.stringify(s3.lenses))
  // 按 subset 取数：每层条数 = 小样里同一句 WHERE 查出来的
  const subsets = Object.fromEntries([...qgsBuf.toString('utf8').matchAll(/<layer-tree-layer [^>]*id="([^"]*)"[^>]*source="([^"]*)"/g)].map((m) => [m[1], m[2].replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#13;/g, '\r').replace(/&#10;/g, '\n').replace(/&amp;/g, '&')]))
  const bad = s3.layers.filter((l) => {
    const src = subsets[l.src]; if (!src) return true
    const table = /layername=([^|]*)/.exec(src)?.[1], where = /subset=(.*)$/s.exec(src)?.[1]
    return Number(small.db.exec(`SELECT count(*) FROM "${table}"${where ? ` WHERE ${where}` : ''}`)[0].values[0][0]) !== l.n
  })
  check('每层条数 = 工程 subset 条件在 GeoPackage 上查出的数', bad.length === 0, JSON.stringify(bad.slice(0, 3)))
  await tid('map-left-tab-features').click(); await settle(400)
  const before = (await evj(`map.ui.hidden[map.current._id] ?? []`)).length
  const lens = s3.lenses.find((n) => /Underdark/.test(n)) ?? s3.lenses[0]
  await pickSelect('map-lens', lens)
  const after = await evj(`({ lens: map.ui.lens[map.current._id], n: (map.ui.hidden[map.current._id] ?? []).length })`)
  check(`镜片下拉真点「${lens}」：开关跟着换`, String(after.lens).includes(lens) && after.n !== before, JSON.stringify({ before, after }))
  await shot('05-QGIS镜片')

  // ───── ④ 几张同名多层图片 ─────
  await openImport()
  const r4 = await pick([
    { name: 'Keep_Day_Lvl1.png', mimeType: 'image/png', buffer: png(400, 300, [200, 210, 180]) },
    { name: 'Keep_Night_Lvl1.png', mimeType: 'image/png', buffer: png(400, 300, [40, 50, 80]) },
    { name: 'Keep_Day_Lvl2.png', mimeType: 'image/png', buffer: png(400, 300, [220, 190, 160]) },
  ])
  check('认出：3 层楼', r4.includes('3 层楼'), r4)
  await submit('要塞')
  const s4 = await cur(`s.levels.map(l => ({ name: l.name, b: l.elevation.bottom, bg: l.background?.src }))`)
  const byName = Object.fromEntries(s4.map((l) => [l.name, l]))
  check('同层日 / 夜同高、第 2 层更高、每层有底图', byName['第 1 层 · Day']?.b === byName['第 1 层 · Night']?.b && byName['第 2 层 · Day']?.b > byName['第 1 层 · Day']?.b && s4.every((l) => l.bg), JSON.stringify(s4))

  // ───── ⑤ PDF ─────
  await openImport()
  const r5 = await pick([{ name: 'Bandit_Cave.pdf', mimeType: 'application/pdf', buffer: pdfBuf }])
  check('PDF 认出底图（页画成 PNG）', r5.includes('Bandit_Cave') && r5.includes('.png'), r5)
  await submit('强盗洞穴（PDF）')
  const s5 = await cur(`({ w: s.width, h: s.height, bg: s.levels[0].background?.src })`)
  check('PDF 页成了底图', s5.w > 100 && s5.h > 100 && /\.png$/.test(s5.bg ?? ''), JSON.stringify(s5))
  await shot('06-PDF底图')

  // ───── ⑥ MBTiles ─────
  await openImport()
  const r6 = await pick([{ name: 'world.mbtiles', mimeType: 'application/octet-stream', buffer: mbtiles }])
  check('认出瓦片底图（5 张、缩放 0–1）', r6.includes('瓦片底图') && r6.includes('5 张') && r6.includes('0–1'), r6)
  await submit('瓦片世界')
  const s6 = await cur(`({ tiles: s.levels[0].flags?.['trpg-assistant']?.tiles, w: s.width })`)
  check('网墨卡托瓦片底图、5 张瓦片进图片表', s6.tiles?.projection === 'webmercator' && Object.keys(s6.tiles?.files ?? {}).length === 5 && s6.w === 512, JSON.stringify({ p: s6.tiles?.projection, n: Object.keys(s6.tiles?.files ?? {}).length, w: s6.w }))
  await shot('07-MBTiles')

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
    await openImport()
    const r7 = await pick([{ name: `flow.${ext}`, mimeType: vid.type.split(';')[0], buffer: Buffer.from(vid.b64, 'base64') }])
    if (r7.includes(`flow.${ext}`)) {
      check('认出视频底图', true)
      await submit('流动地图')
      const s7 = await cur(`({ w: s.width, bg: s.levels[0].background?.src })`)
      const video = await page.evaluate(() => !!document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('.leaflet-pane video'))
      check('底图是视频原件、画布放 <video>', new RegExp(`\\.${ext}$`).test(s7.bg ?? '') && s7.w === 320 && video, JSON.stringify({ ...s7, video }))
      await shot('08-视频地图')
    } else skip('视频地图', `录出的视频这个引擎读不出尺寸：${r7 || (await tid('map-data-skipped').innerText().catch(() => ''))}`)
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
