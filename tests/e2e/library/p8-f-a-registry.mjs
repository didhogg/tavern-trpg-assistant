// P8-F 地图数据地基 F-A（Chrome / WebKit）：执行文档 docs/handoff/P8-F_地图数据地基_执行文档.md §4 F-A。
// 测试数据：运行时从参考库只读裁一小份 Toril GIS（SVG 底图 + 海岸线 / 城镇 / 经纬网三层 GeoJSON），只在内存里用、不进仓库（Fan Content，同 U3「真包不进仓库」）；
//          另现场生成一张 PNG + world file + 经纬度 GeoJSON。
// ① Toril 四个文件一次导入 → 导入页「认出：底图（带地理配准）· 数据 3 张表」、默认「按经纬度」→ 一张图：经纬度原样存、楼层带配准、
//    城镇画在 (经度+180)/360×4000 处，三层都画出来，经纬网仍是一层（种类可改）
// ② 放进已有地图：再导一层 → 默认按经纬度，对上同一套配准
// ③ PNG + 同名 .pgw + GeoJSON → 底图带 world file 配准，点落在 world file 算出的像素上；认不出的文件列进「跳过」
// ④ 原有导入回归由 p8-u3-features 负责。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-f-a-registry.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

const TORIL = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/Toril GIS地图数据/'
if (!existsSync(TORIL)) { console.log('参考库没有 Toril GIS，跳过'); process.exit(0) }
if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}work/p8-f/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

// ───── Toril 小样（内存） ─────
const svgText = await readFile(`${TORIL}toril-gis-svg/layers/coastlines_pg.svg`, 'utf8')
const svgRoot = /<svg\b[^>]*>/.exec(svgText)[0]
const svgPaths = (svgText.match(/<path\b[^>]*\/>/g) ?? []).sort((a, b) => a.length - b.length).slice(0, 40)
const TORIL_SVG = Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>\n${svgRoot}\n<rect width="4000" height="2000" fill="#cfe3ef"/>\n${svgPaths.map((p) => p.replace('class="layer-fill"', 'fill="#d9c9a3" stroke="#6b5a3a"')).join('\n')}\n</svg>\n`)
const layerOf = async (name, n, pick) => {
  const d = JSON.parse(await readFile(`${TORIL}toril-gis-geojson/layers/${name}`, 'utf8'))
  const keep = ['uuid', 'layer_id', 'feature_class', 'feature_rank', 'name_en']
  const fs = d.features.filter((f) => f.geometry && (!pick || pick(f))).slice(0, n).map((f) => ({ ...f, properties: Object.fromEntries(keep.map((k) => [k, f.properties[k]])) }))
  return { json: { type: 'FeatureCollection', crs: d.crs, features: fs }, buf: Buffer.from(JSON.stringify({ type: 'FeatureCollection', crs: d.crs, features: fs })) }
}
const pts = (g) => JSON.stringify(g.coordinates).split('[').length
const coast = await layerOf('coastlines_pg.geojson', 12, (f) => pts(f.geometry) < 80)
const towns = await layerOf('srf_civ_populated_places_pt.geojson', 30, (f) => f.properties.feature_rank === 3 && f.properties.name_en)
const grid = await layerOf('glb_con_graticule_ln.geojson', 6)
const town0 = towns.json.features[0]
const town0xy = town0.geometry.type === 'Point' ? town0.geometry.coordinates : town0.geometry.coordinates[0]
const [tLng, tLat] = town0xy

// ───── PNG + world file ─────
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }
function png(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = rgb[0]; raw[o + 1] = rgb[1]; raw[o + 2] = rgb[2] }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
// 800×600 的图，左上角格角 = (100°, 50°)，每像素 0.01°：world file 写的是左上像素中心
const WORLD = Buffer.from('0.01\n0\n0\n-0.01\n100.005\n49.995\n')
const ISLE = Buffer.from(JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [103, 47.5] }, properties: { name: '灯塔' } }] }))

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-f-a-registry'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
const branchOnly = async () => { const b = page.locator('[data-testid="map-owner-branch"]'); if (await b.count()) await b.last().check() }
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const has = async (id) => (await tid(id).count()) > 0
const modal = page.locator('.trpg-modal')
async function openImport() {
  if (await tid('map-start-import').count()) await tid('map-start-import').click()
  else {
    if (!(await tid('map-new-top').count())) { if (await tid('map-left-tab-maps').count()) await tid('map-left-tab-maps').click(); else await tid('map-ear-left').first().click(); await settle(400) }
    if (!(await tid('map-new-top').count())) { await tid('map-left-tab-maps').click(); await settle(300) }
    await tid('map-new-top').click(); await settle(300); await page.locator('.trpg-dropdown__item', { hasText: '导入地图文件' }).first().click()
  }
  await settle(500)
}
const drawn = () => ev('JSON.stringify({ r: map.featureItems.regions.length, s: map.featureItems.streets.length, m: map.featureItems.markers.length })').then(JSON.parse)
const near = (a, b, eps = 0.5) => Math.abs(a - b) <= eps
const alignValue = () => page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; const g = r.querySelector('[data-testid="map-data-align"]'); return g?.querySelector('[aria-checked="true"], [data-state="on"], [aria-pressed="true"]')?.textContent?.trim() ?? null })

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '地基测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)

  // ───── ① Toril：SVG 底图 + 三层 GeoJSON 一次导入 ─────
  await openImport()
  await tid('map-file').setInputFiles([
    { name: 'coastlines_pg.svg', mimeType: 'image/svg+xml', buffer: TORIL_SVG },
    { name: 'coastlines_pg.geojson', mimeType: 'application/geo+json', buffer: coast.buf },
    { name: 'srf_civ_populated_places_pt.geojson', mimeType: 'application/geo+json', buffer: towns.buf },
    { name: 'glb_con_graticule_ln.geojson', mimeType: 'application/geo+json', buffer: grid.buf },
    { name: 'README.toril', mimeType: 'text/plain', buffer: Buffer.from('说明') },
  ]); await settle(1500)
  const recog = await tid('map-recog').innerText().catch(() => '')
  check('认出：底图（带地理配准）· 数据 3 张表', recog.includes('coastlines_pg.svg') && recog.includes('带地理配准') && recog.includes('数据 3 张表'), recog)
  const skipped = await tid('map-data-skipped').innerText().catch(() => '')
  check('认不出的文件列进「跳过」', skipped.includes('README.toril') && skipped.includes('不认识的格式'), skipped)
  check('有底图就显示「怎么对到底图上」，默认按经纬度', (await has('map-data-align')) && ((await alignValue()) ?? '').includes('按经纬度'), String(await alignValue()))
  const layerNames = await page.locator('.map-gisrow input.map-input').evaluateAll((xs) => xs.map((x) => x.value))
  check('经纬网单独一层（种类按形状先填「道路」，可改）', layerNames.filter((n) => n.startsWith('glb_con_graticule_ln')).length === 1 && layerNames.length === 3, JSON.stringify(layerNames))
  await shot('01-Toril导入预览')
  await tid('map-data-name').fill('托瑞尔小样')
  await branchOnly()
  await tid('map-data-submit').click(); await settle(2000)
  check('导入后打开「托瑞尔小样」', (await modal.count()) === 0 && (await ev('map.current?.name')) === '托瑞尔小样', await ev('map.current?.name'))
  const info = JSON.parse(await ev(`JSON.stringify({ w: map.current.width, h: map.current.height, g: map.current.levels[0].flags['trpg-assistant']?.georef, spaces: camp.workspace.data.map.layers.filter(l => l.scene === map.current._id).map(l => l.space) })`))
  check('场景 4000×2000，楼层记了配准（来源 svg-bounds）', info.w === 4000 && info.h === 2000 && info.g?.source === 'svg-bounds', JSON.stringify(info))
  check('三层都按经纬度原样存', info.spaces.length === 3 && info.spaces.every((s) => s === 'lnglat'), JSON.stringify(info.spaces))
  const raw0 = JSON.parse(await ev(`JSON.stringify(camp.workspace.data.map.layers.find(l => l.scene === map.current._id && l.kind === 'place').data.features[0].geometry.coordinates)`))
  check('存的是原坐标（没拉伸）', JSON.stringify(raw0) === JSON.stringify(town0.geometry.coordinates), JSON.stringify(raw0))
  const d1 = await drawn()
  check(`画布画出：城镇 ${towns.json.features.length}、海岸 ${coast.json.features.length}、经纬网`, d1.m === towns.json.features.length && d1.r >= coast.json.features.length && d1.s >= grid.json.features.length, JSON.stringify(d1))
  const m0 = JSON.parse(await ev(`JSON.stringify(map.featureItems.markers.find(m => m.id === ${JSON.stringify(String(town0.id ?? 'f1'))}) ?? map.featureItems.markers[0])`))
  const ex = (tLng + 180) / 360 * 4000, ey = (90 - tLat) / 180 * 2000
  check('城镇落在 (经度+180)/360×4000、(90−纬度)/180×2000', near(m0.x, ex) && near(m0.y, ey), `${m0.x},${m0.y} vs ${ex},${ey}`)
  await shot('02-Toril画布')

  // ───── ② 放进已有地图：再导一层（默认按经纬度） ─────
  if (!(await page.locator('.map-row[data-scene]').count())) { if (await tid('map-left-tab-maps').count()) await tid('map-left-tab-maps').click(); else await tid('map-ear-left').first().click(); await settle(400) }
  await page.locator('.map-row[data-scene]', { hasText: '托瑞尔小样' }).first().locator('[data-testid="map-row-more"]').click()
  await settle(300)
  const dataItem = page.getByRole('menuitem', { name: /要素数据/ })
  if (await dataItem.count()) { await dataItem.first().click(); await settle(600) }
  check('从 [⋯] 打开「要素数据」', await has('map-data-import'))
  if (await has('map-data-import')) {
    const more = await layerOf('srf_civ_populated_places_pt.geojson', 50, (f) => f.properties.feature_rank === 5 && f.properties.name_en)
    await tid('map-data-file').setInputFiles([{ name: 'villages.geojson', mimeType: 'application/geo+json', buffer: more.buf }]); await settle(1200)
    check('放进带配准的图：默认按经纬度', ((await alignValue()) ?? '').includes('按经纬度'), String(await alignValue()))
    await tid('map-data-submit').click(); await settle(1500)
    const d2 = await drawn()
    check('新的一层画上去、对上同一套配准', d2.m === towns.json.features.length + more.json.features.length, JSON.stringify(d2))
  }

  // ───── ③ PNG + world file + GeoJSON ─────
  await openImport()
  await tid('map-file').setInputFiles([
    { name: 'isle.png', mimeType: 'image/png', buffer: png(800, 600, [180, 210, 230]) },
    { name: 'isle.pgw', mimeType: 'text/plain', buffer: WORLD },
    { name: 'isle-points.geojson', mimeType: 'application/geo+json', buffer: ISLE },
  ]); await settle(1500)
  const recog3 = await tid('map-recog').innerText().catch(() => '')
  check('认出：isle.png（带地理配准）', recog3.includes('isle.png') && recog3.includes('带地理配准'), recog3)
  await tid('map-data-name').fill('小岛')
  await branchOnly()
  await tid('map-data-submit').click(); await settle(2000)
  const g3 = JSON.parse(await ev(`JSON.stringify(map.current.levels[0].flags['trpg-assistant']?.georef ?? null)`))
  check('楼层配准来自 world file', g3?.source === 'world-file', JSON.stringify(g3))
  const m3 = JSON.parse(await ev('JSON.stringify(map.featureItems.markers[0] ?? null)'))
  check('灯塔 (103°, 47.5°) 落在像素 (300, 250)', m3 && near(m3.x, 300) && near(m3.y, 250), JSON.stringify(m3))
  await shot('03-world-file')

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
