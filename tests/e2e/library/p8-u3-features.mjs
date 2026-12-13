// P8 UNIT 3 要素层（Chrome / WebKit）：执行文档 docs/handoff/P8-U3_要素层_执行文档.md §7。
// 测试包都在这里现场生成（真包「仅供个人本地使用」不进仓库）：tavern-map 备份包（图片 / 网墨卡托瓦片各一个）、像素 GeoJSON、经纬度 KML。
// 导包 → 画布有要素、点中详情（所在 / 来源 / 链接）→ 左栏开关 / 分类 / 全隐全显 / 镜片（下拉真点选项）→ 批量清单（改分类 / 链接到地图 / 删除）
// → 搜这张图 → 只要数据不要底图（画布 [导入底图]、左栏照列、画布点不到）→ 放底图后画出来 → 对不上（横幅 + 地图树感叹号 + 不画）→ [⋯] 管理数据删掉
// → 瓦片包 → 空图 [导入数据] → 切页面回来开关还在 → 三档截图。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-u3-features.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { deflateSync } from 'node:zlib'
import { zipSync, strToU8 } from 'fflate'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}work/p8-u3/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

// ───── 测试文件 ─────
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }
/** 纯色 PNG（rgb = [r, g, b]）。 */
function png(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = rgb[0]; raw[o + 1] = rgb[1]; raw[o + 2] = rgb[2] } }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
const ref = (path, type = 'image/png') => ({ $tmlFile: path, type })
const backupZip = (pkg, personal, files) => Buffer.from(zipSync({
  'manifest.json': strToU8(JSON.stringify({ format: 'tavern-map-backup', version: 1, name: pkg.name, parts: Object.keys(personal), data: 'map-package.json', personal: 'personal.json' })),
  'map-package.json': strToU8(JSON.stringify(pkg)),
  'personal.json': strToU8(JSON.stringify(personal)),
  ...Object.fromEntries(Object.entries(files).map(([k, v]) => [k, new Uint8Array(v)])),
}))
const cityPkg = {
  id: 'pk-city', name: '测试城', kind: 'image', source: 'fandom', sourceLabel: '测试来源', sourceKey: 'test:city', width: 1000, height: 800,
  image: ref('tavern-map-files/image.png'), imageName: 'city.png', imageType: 'image/png', imageWidth: 1000, imageHeight: 800,
  categories: [{ id: 'inn', name: '旅店', color: '#c0392b' }, { id: 'shop', name: '商店', color: '#2980b9' }], groups: [],
  markers: [
    { id: 'm1', name: '跃马旅店', categoryId: 'inn', x: 0.5, y: 0.5, description: '原来的说明', sourceLinks: [{ id: 'l1', kind: 'source', title: '维基条目', url: 'https://example.org/inn' }] },
    { id: 'm2', name: '铁匠铺', categoryId: 'shop', x: 0.8, y: 0.2 },
    { id: 'm3', name: '杂货店', categoryId: 'shop', x: 0.2, y: 0.8 },
  ],
  regions: [{ id: 'r1', name: '码头区', polygons: [[[0.05, 0.05], [0.4, 0.05], [0.4, 0.35], [0.05, 0.35]]] }, { id: 'r2', name: '城中区', polygons: [[[0.3, 0.3], [0.7, 0.3], [0.7, 0.7], [0.3, 0.7]]] }],
  streets: [{ id: 's1', name: '大街', type: 'main', points: [[0.02, 0.95], [0.98, 0.95]], properties: [['Name', '大街'], ['Type', 'main'], ['Width', '6 步']] }],
  createdAt: 0, updatedAt: 0,
}
const cityPersonal = {
  notes: { m1: '这条笔记这次不导入' },
  sources: { m1: '改过的旅店说明' },
  pins: { version: 1, overrides: { m2: { x: 0.75, y: 0.25 } }, customPins: [{ id: 'c1', name: '我的藏宝点', categoryId: 'tavern-map:custom-pin', x: 0.6, y: 0.62, custom: true, links: [], createdAt: 1, updatedAt: 1 }], history: {}, updatedAt: 1 },
}
const CITY_ZIP = backupZip(cityPkg, cityPersonal, { 'tavern-map-files/image.png': png(1000, 800, [222, 205, 170]) })
const wb = { minX: 0.5, maxX: 0.75, minY: 0.25, maxY: 0.5 }
const tilePkg = {
  id: 'pk-tile', name: '瓦片镇', kind: 'tiles', source: 'mapgenie', sourceLabel: '瓦片测试', sourceKey: 'test:tile', width: 1, height: 1,
  tile: { template: '', minZoom: 2, maxZoom: 2, xMin: 2, yMin: 1, count: 1, projection: 'webmercator', order: 'zyx', worldBounds: wb, backgroundColor: '#2f90b0' },
  tileFiles: { '2/1/2': ref('tavern-map-files/tileFiles/2_1_2.png') },
  categories: [{ id: 'poi', name: '地标', color: '#8e44ad' }], groups: [],
  markers: [{ id: 't1', name: '瓦片钟楼', categoryId: 'poi', x: 0.625, y: 0.375 }], regions: [], streets: [], createdAt: 0, updatedAt: 0,
}
const TILE_ZIP = backupZip(tilePkg, {}, { 'tavern-map-files/tileFiles/2_1_2.png': png(256, 256, [120, 170, 120]) })
const VEC = Buffer.from(JSON.stringify({ type: 'FeatureCollection', features: [
  { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[-500, -400], [500, -400], [500, 400], [-500, 400], [-500, -400]]] }, properties: { name: '城墙内', type: 'district' } },
  { type: 'Feature', geometry: { type: 'LineString', coordinates: [[-450, 0], [450, 0]] }, properties: { name: '主路', type: 'road' } },
] }))
const KML = Buffer.from(`<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document>
<Placemark><name>远方灯塔</name><Point><coordinates>120.1,30.2,0</coordinates></Point></Placemark>
<Placemark><name>远方渡口</name><Point><coordinates>120.3,30.4,0</coordinates></Point></Placemark>
</Document></kml>`)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-u3-features'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
/** P8-L1 起本战役导入默认「收进地图库」；这套老测试测的是本分支的图 → 有「存到哪里」就选「只放本分支」。 */
const branchOnly = async () => { const b = page.locator('[data-testid="map-owner-branch"]'); if (await b.count()) await b.last().check() }
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const has = async (id) => (await tid(id).count()) > 0
const modal = page.locator('.trpg-modal')
const pe = () => page.evaluate(() => document.body.style.pointerEvents)
async function pickSelect(testid, label) {
  await tid(testid).first().click(); await settle(250)
  await page.locator('.trpg-select-item', { hasText: label }).first().click(); await settle(400)
  return (await pe()) === ''
}
/** MoreMenu：点开 → 点菜单项。 */
async function pickMenu(trigger, label) {
  await trigger.click(); await settle(250)
  await page.getByRole('menuitem', { name: label }).first().click(); await settle(400)
}
/** 场景像素 → 屏幕点（按画布视野线性换算；图片地图精确，小范围瓦片近似）。 */
async function screenOf(x, y) {
  const vb = JSON.parse(await ev('JSON.stringify(map.viewBounds)'))
  const box = await tid('map-canvas').boundingBox()
  return { x: box.x + ((x - vb.minX) / (vb.maxX - vb.minX)) * box.width, y: box.y + ((y - vb.minY) / (vb.maxY - vb.minY)) * box.height }
}
const drawn = () => ev('JSON.stringify({ r: map.featureItems.regions.length, s: map.featureItems.streets.length, m: map.featureItems.markers.length })').then(JSON.parse)
async function importData(files, { into = false } = {}) {
  if (!into) {
    // 一张图都没有：画布中央起手卡 [导入地图文件]；有图：左栏 [+] → 导入地图文件…
    if (await tid('map-start-import').count()) await tid('map-start-import').click()
    else {
      if (!(await tid('map-new-top').count())) { if (await tid('map-left-tab-maps').count()) await tid('map-left-tab-maps').click(); else await tid('map-ear-left').first().click(); await settle(400) }
      if (!(await tid('map-new-top').count())) { await tid('map-left-tab-maps').click(); await settle(300) }
      await tid('map-new-top').click(); await settle(300); await page.locator('.trpg-dropdown__item', { hasText: '导入地图文件' }).first().click() }
    await settle(500)
  }
  const input = into ? tid('map-data-file') : tid('map-file')
  await input.setInputFiles(files); await settle(1200)
}
const layerRow = (name) => page.locator('[data-testid="map-layer-row"]', { has: page.locator('.map-layer__name', { hasText: name }) })

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '要素测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)

  // ───── 1 导入 tavern-map 备份包（图片底图） ─────
  await importData([{ name: '测试城.tavern-map.zip', mimeType: 'application/zip', buffer: CITY_ZIP }])
  check('选了地图包：弹窗换到「导入地图数据」页，认出包和数量', (await has('map-data-package')) && (await tid('map-recog').innerText()).includes('地点 3'), await tid('map-recog').innerText().catch(() => ''))
  const personal = await tid('map-data-personal').innerText()
  check('个人数据说明：图钉、改过的来源文字这次导入；笔记这次不导入', personal.includes('自建图钉 1') && personal.includes('挪过的图钉 1') && personal.includes('改过的来源文字 1') && personal.includes('这次不导入') && personal.includes('笔记 1'), personal)
  check('底图：包里的图片（可以换 / 不要）', (await tid('map-data-base').innerText()).includes('city.png') && (await has('map-data-base-replace')) && (await has('map-data-base-drop')))
  await shot('01-导入包预览')
  await branchOnly()
  await tid('map-data-submit').click(); await settle(1500)
  check('导入后：弹窗关了，打开「测试城」', (await modal.count()) === 0 && (await ev('map.current?.name')) === '测试城')
  const d1 = await drawn()
  check('画布画出：区块 2、道路 1、地点 4（含自建图钉）', d1.r === 2 && d1.s === 1 && d1.m === 4, JSON.stringify(d1))
  check('存档里的图层：三层、像素坐标、说明转成笔记', (await ev(`JSON.stringify(camp.workspace.data.map.layers.map(l => [l.kind, l.space, l.data.features.length]))`)) === '[["place","px",4],["region","px",2],["road","px",1]]'
    && (await ev(`JSON.stringify(camp.workspace.data.map.journal)`)).includes('改过的旅店说明'))
  check('挪过的图钉用新位置（0.75 × 1000）', (await ev(`camp.workspace.data.map.layers[0].data.features.find(f => f.id === 'm2').geometry.coordinates[0]`)) === 750)
  // 7b ⑨（UNIT 3 旧账）：tavern-map 包里的个人笔记跟着导入，成一条手写笔记（没有 origin）挂在那个地点上
  check('个人笔记导成手写笔记挂上', await ev(`(() => { const j = camp.workspace.data.map.journal.find(j => JSON.stringify(j.pages).includes('这条笔记这次不导入')); return !!j && !j.flags['trpg-assistant'].origin && camp.workspace.data.map.layers.some(l => l.data.features.some(f => (f.properties.note ?? []).includes(j._id))) })()`))

  // 点画布上的地点 → 详情
  let pt = await screenOf(500, 400)
  await page.mouse.click(pt.x, pt.y); await settle(500)
  check('点画布上的「跃马旅店」：右栏详情（名称 / 所在：城中区）', (await tid('map-detail-name').innerText()) === '跃马旅店' && (await page.locator('.map-detail__where').innerText()).includes('城中区'), await page.locator('.map-detail__where').innerText().catch(() => ''))
  const info = await tid('map-feature-info').innerText()
  check('基本无来源正文，首层无返回',info.includes('图层') && info.includes('地点') && info.includes('分类') && await tid('map-feature-cat').innerText() === '旅店' && !info.includes('改过的旅店说明') && !(await has('map-detail-tab-info')) && !(await has('map-detail-back')))
  await tid('feature-edit').click()
  await tid('feature-name').fill('旅馆')
  await tid('feature-apply').click()
  check('改名', await tid('map-detail-name').innerText() === '旅馆')
  await tid('feature-edit').click()
  await tid('feature-name').fill('跃马旅店')
  await tid('feature-apply').click()
  await tid('map-detail-tab-notes').click()
  // UNIT 7 改版（12-13）起笔记 = 条目卡：点标题展开阅读，[✎] 原地改；来源网页链接在 [关联] 里
  const noteCard = tid('note-held-tab').locator('[data-testid="note-item"]').first()
  await noteCard.locator('[data-testid="note-item-head"]').click(); await settle(400)
  const note = await noteCard.innerText()
  await tid('map-detail-tab-links').click(); await settle(200)
  await tid('rel-tab-links').click(); await settle(200)  // 7b：[关联] 每类一个子页签，网页链接在自己的子页签
  const links = await tid('map-detail').innerText()
  await tid('map-detail-tab-notes').click(); await settle(300)
  check('笔记包含改过的说明和来源链接',note.includes('改过的旅店说明') && links.includes('维基条目'))
  const card1 = tid('note-held-tab').locator('[data-testid="note-item"]').first()
  if ((await card1.locator('[data-testid="note-item-head"]').getAttribute('aria-expanded')) !== 'true') { await card1.locator('[data-testid="note-item-head"]').click(); await settle(400) }
  await card1.locator('[data-testid="note-edit"]').click(); await settle(300)
  await card1.locator('[data-testid="note-doc"]').click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('手改笔记')
  await card1.locator('[data-testid="note-done"]').click(); await settle(500)
  check('笔记改后写回', await ev("JSON.stringify(camp.workspace.data.map.journal).includes('手改笔记')"))
  await tid('map-feature-info').getByLabel('添加标签').click()
  await tid('map-feature-info').getByLabel('标签名称').fill('据点')
  await tid('map-feature-info').getByLabel('标签名称').press('Enter')
  check('标签加入页头', (await tid('map-feature-info').innerText()).includes('据点'))
  await tid('note-add').click(); await settle(900)
  await page.keyboard.press('Enter'); await page.keyboard.type('手写笔记'); await settle(900)
  await tid('map-detail-actions').getByRole('button', { name: /配子图/ }).click()
  check('没有子图可从主动作进入关联',await tid('map-detail-tab-links').getAttribute('aria-selected') === 'true')
  await tid('map-detail-tab-notes').click()
  check('手写笔记自动保存',await ev("JSON.stringify(camp.workspace.data.map.journal).includes('手写笔记')"))
  await settle(400)
  await shot('02-地点详情')
  pt = await screenOf(80, 60)
  await page.mouse.click(pt.x, pt.y); await settle(500)
  check('点区块里的空地：选中区块「码头区」', (await tid('map-detail-name').innerText()) === '码头区')
  await tid('map-detail-tab-triggers').click()
  check('区域触发页',await tid('map-detail-tab-triggers').getAttribute('aria-selected') === 'true')
  await tid('map-detail-back').click()
  check('返回上一实体', await tid('map-detail-name').innerText() === '跃马旅店')
  await tid('map-detail-close').click()
  check('关闭回首页', !(await has('map-detail-name')))
  await page.mouse.click(pt.x, pt.y); await settle(300)
  pt = await screenOf(950, 500)
  await page.mouse.click(pt.x, pt.y); await settle(400)
  check('点不在任何要素上：取消选中', (await ev('map.ui.selected')) === null)

  // ───── 2 左栏「要素」：开关 / 分类 / 全隐全显 / 镜片 ─────
  await tid('map-left-tab-features').click(); await settle(400)
  check('左栏「要素」：三层，标签右侧 [＋]', (await page.locator('[data-testid="map-layer-row"]').count()) === 3 && (await has('map-features-add')))
  await layerRow('道路').locator('.trpg-check').click(); await settle(300)
  check('关掉「道路」：画布不画道路', (await drawn()).s === 0)
  await layerRow('地点').locator('.map-row__twist').click(); await settle(300)
  await page.locator('.map-cat[data-cat="shop"] .trpg-check').click(); await settle(300)
  check('地点层展开分类，关掉「商店」：画布地点 4 → 2，行上写 2/4', (await drawn()).m === 2 && (await layerRow('地点').locator('.map-layer__name').innerText()).includes('2/4'))
  await ev(`map.select('place', map.sceneLayers.find(l => l.kind === 'place').id + '/m3')`); await settle(300)
  check('选中被藏起来的「杂货店」：详情顶部提示「所属分类「商店」已隐藏」', (await tid('map-detail-notice').innerText()).includes('商店'))
  await tid('map-detail-notice-action').click(); await settle(300)
  check('点 [重新显示]：分类回来、提示消失', (await drawn()).m === 4 && !(await has('map-detail-notice')))
  await ev('map.clearSelection()')
  // P8-L U-L0a BUG-4：成对属性里的 Name / Type 和上面的标题、分类重复，不再列；标题 + 操作吸在栏顶
  await ev(`map.select('road', map.sceneLayers.find(l => l.kind === 'road').id + '/s1')`); await settle(400)
  const roadInfo = await tid('map-feature-info').innerText()
  check('道路「大街」属性表：没有重复的 Name / Type 行，别的属性（Width）还在', !/\bName\b/.test(roadInfo) && !/\bType\b/.test(roadInfo) && roadInfo.includes('Width'), roadInfo.replace(/\n/g, ' | '))
  check('详情标题和主操作吸在右栏顶上', (await page.locator('[data-testid="map-detail-head"]').evaluate((el) => getComputedStyle(el).position)) === 'sticky')
  await ev('map.clearSelection()')
  await tid('map-features-none').click(); await settle(300)
  const none = await drawn()
  check('[全隐]：什么都不画', none.r + none.s + none.m === 0)
  await tid('map-features-all').click(); await settle(300)
  check('[全显]：全部回来', JSON.stringify(await drawn()) === JSON.stringify(d1))
  await layerRow('区块').locator('.trpg-check').click(); await settle(300)
  await tid('map-lens-save').click(); await tid('map-lens-name').fill('不看区块'); await tid('map-lens-ok').click(); await settle(300)
  check('存镜片「不看区块」', (await ev(`JSON.stringify(map.ui.lenses[map.current._id])`)).includes('不看区块'))
  check('镜片下拉选「跑团默认」（真点选项）：全部显示', (await pickSelect('map-lens', '跑团默认')) && (await drawn()).r === 2)
  check('再选「不看区块（我的）」：区块藏起', (await pickSelect('map-lens', '不看区块')) && (await drawn()).r === 0)
  await shot('03-要素标签')

  // ───── 3 批量清单 ─────
  await tid('map-features-all').click(); await settle(200)
  await pickMenu(page.locator(`[data-testid^="map-layer-more-"]`).nth(2), '打开批量清单')
  check('图层 [⋯] → 批量清单：底部工作台，列出地点层 4 项', (await has('map-batch')) && (await tid('map-batch-count').innerText()).includes('4'))
  await tid('map-batch-search').fill('店'); await settle(300)
  check('搜「店」：2 项（跃马旅店、杂货店）', (await tid('map-batch-count').innerText()).includes('2'))
  await tid('map-batch-search').fill(''); await settle(200)
  await page.locator('[data-testid="map-batch-row"][data-feature="m2"] .trpg-check').click()
  await page.locator('[data-testid="map-batch-row"][data-feature="m3"] .trpg-check').click(); await settle(300)
  check('勾两项：顶部换成批量操作条', (await tid('map-batch-ops').innerText()).includes('已选 2 项'))
  await pickMenu(tid('map-batch-reassign'), '分类 → 旅店')
  check('[改上级 / 分类] → 旅店：两项分类改了', (await ev(`JSON.stringify(map.sceneLayers.find(l => l.kind === 'place').features.filter(f => ['m2','m3'].includes(f.id)).map(f => f.properties.categoryId))`)) === '["inn","inn"]')
  await ev(`map.create({ name: '旅店地下室', parent: null })`); await settle(400)
  await ev(`map.open(map.scenes.find(s => s.name === '测试城')._id)`); await settle(800)
  await tid('map-left-tab-features').click(); await settle(200)
  await pickMenu(page.locator(`[data-testid^="map-layer-more-"]`).nth(2), '打开批量清单')
  await page.locator('[data-testid="map-batch-row"][data-feature="m1"] .trpg-check').click(); await settle(200)
  await pickMenu(tid('map-batch-link'), '旅店地下室')
  check('[链接到地图] → 旅店地下室：写进 ④ 通往', (await ev(`JSON.stringify(map.sceneLayers.find(l => l.kind === 'place').features.find(f => f.id === 'm1').properties.to)`)).includes(await ev(`map.scenes.find(s => s.name === '旅店地下室')._id`)))
  await tid('map-batch-cancel').click(); await settle(200)
  await page.locator('[data-testid="map-batch-row"][data-feature="m1"] td').nth(1).click(); await settle(500)
  await tid('map-detail-tab-links').click()
  check('点清单的行：右栏详情 = 跃马旅店，通往有按钮，[进入子图] 能点', (await tid('map-detail-name').innerText()) === '跃马旅店' && (await has('rel-map-row')) && !(await tid('map-detail-actions').getByRole('button', { name: /进入子图/ }).isDisabled()))
  await page.locator('[data-testid="map-batch-row"][data-feature="c1"] .trpg-check').click(); await settle(200)
  await tid('map-batch-delete').click(); await settle(400)
  await page.locator('.trpg-modal').getByRole('button', { name: '删除' }).click(); await settle(500)
  check('删除自建图钉：清单 3 项、画布地点 3', (await tid('map-batch-count').innerText()).includes('3') && (await drawn()).m === 3)
  await shot('04-批量清单')
  await tid('map-detail-actions').getByRole('button', { name: /进入子图/ }).click(); await settle(700)
  check('[进入子图 ▸]：打开「旅店地下室」', (await ev('map.current?.name')) === '旅店地下室')
  await ev(`map.open(map.scenes.find(s => s.name === '测试城')._id)`); await settle(800)
  await page.locator('[data-testid="map-workbench"] [data-testid="map-workbench-close"], [data-testid="map-workbench-done"]').first().click().catch(() => {})
  await ev(`map.ui.workbench = null`); await settle(300)

  // ───── 4 搜这张图 ─────
  check('顶栏「搜这张图」出现', (await page.locator('.map-top__search').count()) === 1)
  await page.locator('.map-top__search input').click(); await page.locator('.map-top__search input').fill('铁匠'); await settle(400)
  await page.getByRole('option', { name: /铁匠铺/ }).click(); await settle(600)
  check('搜「铁匠」选中：右栏详情 = 铁匠铺', (await tid('map-detail-name').innerText()) === '铁匠铺')
  await ev('map.clearSelection()')

  // ───── 5 只要数据、不要底图 ─────
  await importData([{ name: 'asius.geojson', mimeType: 'application/geo+json', buffer: VEC }])
  check('GeoJSON：认出两层（区块 / 道路），新建地图说明「平移到左上角」', (await page.locator('.map-gisrow').count()) === 2 && (await tid('map-data-gis').innerText()).includes('asius'))
  check('分类列下拉真点选项「（不用）」：不报错', await pickSelect('map-data-catcol', '（不用）'))
  await tid('map-data-name').fill('矢量城'); await branchOnly(); await tid('map-data-submit').click(); await settle(1200)
  check('分类列选了「不用」：这一层没有分类列', (await ev(`JSON.stringify(map.sceneLayers.map(l => l.fields.category ?? null))`)) === '[null,null]')
  check('只有数据的新图：画布显示「还没有底图」+ [导入底图文件]', (await ev('map.current?.name')) === '矢量城' && (await has('map-blank')))
  await tid('map-left-tab-features').click(); await settle(300)
  check('左栏照常列出两层，并说明还没有底图', (await page.locator('[data-testid="map-layer-row"]').count()) === 2 && (await has('map-features-nobase')))
  check('画布不画、点不到（没有画布）', (await drawn()).r === 0 && !(await has('map-canvas')))
  const sz = await ev(`JSON.stringify([map.current.width, map.current.height])`)
  check('场景尺寸 = 数据外框（1000×800）', sz === '[1000,800]', sz)
  await shot('05-只有数据')
  // 放底图（地图设置里给这一层放图）→ 数据按整张图缩放、画出来
  await ev(`(async () => { const blob = await (await fetch('/tests/fixtures/p8-1-floor.svg')).blob(); const img = await map.readFile(new File([blob], 'floor.svg', { type: 'image/svg+xml' })); await map.setLevelImage(map.current._id, map.levels[0]._id, img) })()`); await settle(1200)
  const after = await drawn()
  const ring = JSON.parse(await ev(`JSON.stringify(map.sceneLayers.find(l => l.kind === 'region').features[0].geometry.coordinates[0][2])`))
  check('放了底图：数据画出来，坐标按整张图跟着缩放（右下角 = 底图右下角）', after.r === 1 && after.s === 1 && Math.abs(ring[0] - (await ev('map.current.width'))) < 1 && Math.abs(ring[1] - (await ev('map.current.height'))) < 1, `${JSON.stringify(after)} ${JSON.stringify(ring)}`)

  // ───── 6 对不上：经纬度数据放进图片底图 ─────
  await ev(`map.open(map.scenes.find(s => s.name === '测试城')._id)`); await settle(800)
  await tid('map-left-tab-features').click(); await settle(200)
  await tid('map-features-add').click(); await settle(500)
  await tid('map-data-file').setInputFiles([{ name: '远方.kml', mimeType: 'application/vnd.google-earth.kml+xml', buffer: KML }]); await settle(1200)
  check('KML：认出经纬度，默认「按外框铺满底图」', (await page.locator('[data-testid="map-data-align"] [aria-checked="true"], [data-testid="map-data-align"] [data-state="on"], [data-testid="map-data-align"] [aria-pressed="true"]').first().innerText().catch(() => '')).includes('铺满'))
  await page.locator('[data-testid="map-data-align"]').getByText('按经纬度').click(); await settle(200)
  await branchOnly()
  await tid('map-data-submit').click(); await settle(1200)
  check('经纬度数据进图片底图：画布顶上横幅报错（带 [管理数据]）', (await tid('map-banner').innerText()).includes('对不上') && (await has('map-banner-action')))
  check('左栏这一层标感叹号和原因', (await layerRow('远方').locator('[data-testid="map-layer-bad"]').count()) === 1)
  await tid('map-left-tab-maps').click(); await settle(300)
  check('地图树「测试城」一行出感叹号', (await page.locator('.map-row[data-scene] [data-testid="map-row-bad"]').count()) === 1)
  check('对不上的数据不画（画布仍是原来那三层）', (await drawn()).m === 3)
  await shot('06-对不上横幅')
  await tid('map-banner-action').click(); await settle(600)
  check('[管理数据] → 这张图的数据列表，对不上的那层写明', (await tid('map-data-existing').innerText()).includes('远方') && (await has('map-data-bad')))
  check('数据列表不重复类别名（不是「地点 · 地点 N」，是「地点 · N 项」）', !(await tid('map-data-existing').innerText()).includes('地点 · 地点') && (await tid('map-data-existing').innerText()).includes('项'), await tid('map-data-existing').innerText())
  await page.locator('[data-testid="map-data-existing"] li', { hasText: '远方' }).locator('[data-testid="map-data-delete"]').click(); await settle(400)
  await page.locator('.trpg-modal').getByRole('button', { name: '删除' }).last().click(); await settle(600)
  await page.locator('.trpg-modal').getByRole('button', { name: '关闭' }).first().click(); await settle(400)
  check('删掉那层：横幅和感叹号都没了', !(await has('map-banner')) && (await page.locator('[data-testid="map-row-bad"]').count()) === 0)

  // ───── 7 瓦片包 ─────
  await importData([{ name: '瓦片镇.zip', mimeType: 'application/zip', buffer: TILE_ZIP }])
  check('瓦片包：底图写「瓦片 · 包里 1 张」', (await tid('map-data-base').innerText()).includes('包里 1 张'))
  await branchOnly()
  await tid('map-data-submit').click(); await settle(1800)
  check('导入瓦片包：画布是瓦片（缩放显示 z）、画出地点', (await ev('map.current?.name')) === '瓦片镇' && (await tid('map-zoom-text').innerText()).startsWith('z') && (await drawn()).m === 1)
  check('瓦片从图片表取出来显示了', (await page.locator('.leaflet-tile-loaded').count()) >= 1)
  pt = await screenOf(...JSON.parse(await ev(`JSON.stringify(Object.values(map.featurePoint(map.sceneLayers[0].id + '/t1')))`)))
  await page.mouse.click(pt.x, pt.y); await settle(500)
  check('点瓦片图上的地点：详情 = 瓦片钟楼', (await tid('map-detail-name').innerText().catch(() => '')) === '瓦片钟楼')
  await shot('07-瓦片包')

  // 插件窗口收着时打开一张没存过镜头的图（真机 12-12 踩到：画布 0×0 时算出缩放 −22 并存成镜头）→ 再打开窗口要正常看全图
  await ev(`(() => { delete map.local.cameras[map.current._id]; map.open(map.scenes.find(s => s.name === '测试城')._id) })()`); await settle(500)
  await page.locator('.trpg-window [aria-label="收起助手"]').click(); await settle(500)
  check('收起插件窗口', !(await page.evaluate(`${pinia}._s.get('ui').windowOpen`)))
  await ev(`map.open(map.scenes.find(s => s.name === '瓦片镇')._id)`); await settle(800)
  check('窗口收着时打开瓦片镇：不存坏镜头', !(await ev(`String(map.local.cameras[map.current._id]?.zoom ?? 'none')`)).startsWith('-'))
  await page.locator('.trpg-ball').click(); await settle(1500)
  const zt = await tid('map-zoom-text').innerText(), tl = await page.locator('.leaflet-tile-loaded').count(), dm = (await drawn()).m
  check('再打开窗口：瓦片镇正常显示（缩放 z2 左右、画出地点、瓦片出来）', /^z[1-4]/.test(zt) && dm === 1 && tl >= 1, `${zt} tiles=${tl} m=${dm}`)
  // P8-L U-L0a BUG-1/2/3：地图集管理里瓦片图不显示假像素尺寸；缩略图固定小尺寸；只有一个 [新建地图集]
  await tid('map-left-tab-maps').click(); await settle(300)
  await tid('map-manage-btn').click(); await settle(500)
  const tileFacts = await page.locator('[data-testid="map-manage-row"]', { hasText: '瓦片镇' }).locator('[data-testid="map-manage-row-facts"]').innerText()
  check('地图集管理：瓦片镇写底图种类，不写 宽×高', tileFacts.includes('瓦片') && !tileFacts.includes('×'), tileFacts)
  const tb = await page.locator('[data-testid="map-manage-row"] .map-thumb').first().boundingBox()
  check('地图集管理：缩略图是 44×32 小图（没被笔记参考图样式撑成整行）', !!tb && tb.width <= 48 && tb.height <= 36, JSON.stringify(tb))
  check('地图管理：只有一个新建集按钮（BUG-3）', (await page.locator('.trpg-modal').getByRole('button', { name: '新建集' }).count()) === 1)
  await page.locator('.trpg-modal__close').first().click(); await settle(400)

  // ───── 8 空图 [导入数据]；切页面回来开关还在 ─────
  await ev(`map.open(map.scenes.find(s => s.name === '旅店地下室')._id)`); await settle(500)
  await tid('map-left-tab-features').click(); await settle(300)
  check('没数据的图：左栏「要素」显示 [导入数据]', (await has('map-features-import')))
  await ev(`map.open(map.scenes.find(s => s.name === '测试城')._id)`); await settle(800)
  await layerRow('道路').locator('.trpg-check').click(); await settle(200)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(500)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(900)
  check('切到人物再回来：「要素」标签和关掉的道路都还在', (await tid('map-left-tab-features').getAttribute('aria-selected')) === 'true' && (await drawn()).s === 0)
  await layerRow('道路').locator('.trpg-check').click(); await settle(200)

  // ───── 9 三档宽度截图 ─────
  for (const [w, name] of [[1248, '08-宽'], [640, '09-中'], [420, '10-窄']]) {
    await page.evaluate((ww) => localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: ww, h: 868 })), w)
    await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`); await settle(1500)
    if (!(await page.evaluate(`${pinia}._s.get('ui').windowOpen`))) { await page.locator('.trpg-ball').click(); await settle(800) }
    if (!(await has('map-page'))) { await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(900) }
    await page.waitForFunction(`!!(${pinia})._s.get('map')?.sceneLayers?.length`)
    await ev(`map.select('place', map.sceneLayers.find(l => l.kind === 'place').id + '/m1')`); await settle(800)
    await shot(name)
  }
  check('三档截图拍完（自己看）', true)
  check('没有页面报错', pageErrors.length === 0, pageErrors.join(' | '))
} catch (e) {
  console.error(e); check('脚本跑完', false, String(e).slice(0, 400))
  await shot('99-出错').catch(() => {})
} finally {
  clearTimeout(killer)
  await writeFile(`${shots}/results.json`, JSON.stringify({ results, pageErrors }, null, 2))
  const bad = results.filter((r) => !r.ok)
  console.log(bad.length ? `FAILED ${bad.length}/${results.length}` : `ALL PASS ${results.length}`)
  await ctx.close(); server.close()
  process.exit(bad.length ? 1 : 0)
}
