// P8-F3 数据地基修复 真界面验收（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：
//   一、没有来源记录的图（像深水城：底图直接放在层级上、三层要素存在存档 layers 里）：不是当前图也能在「地图设置 · 文件与数据」看到底图和三层、真实数量，
//       能看表格；不出现「另有几个图层」之类的分流说法。
//   二、地图设置里换图 / 加一层：和导入同一套识别与放置，文件进「文件与数据」；同一张图片挂在两张图上，换掉其中一处，另一处照旧，原件字节还在；刷新后不出现两张底图。
//   预期按这里放进去的东西手写（5 / 2 / 1 个要素、两张图片的尺寸），不拿目录自己的输出当答案。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-f3-fix.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { deflateSync } from 'node:zlib'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-f/f3/fix`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }
function png(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = rgb[0]; raw[o + 1] = rgb[1]; raw[o + 2] = rgb[2] }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
const A = `${out}/甲图.png`, B = `${out}/乙图.png`, C = `${out}/新层.png`
await writeFile(A, png(640, 480, [200, 180, 140])); await writeFile(B, png(800, 600, [140, 180, 200])); await writeFile(C, png(320, 240, [180, 200, 140]))

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-f3-fix'), { ...options, viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 400) => page.waitForTimeout(ms)
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const shot = (name) => page.screenshot({ path: `${out}/${engine}-${name}.png` })
const treeRow = (name) => tid('map-tree').locator('.map-tnode', { has: page.locator('.map-row__label', { hasText: new RegExp(`^${name}$`) }) }).first()
const closeModal = async () => { for (let i = 0; i < 4 && (await page.locator('.trpg-modal').count()); i++) { await page.locator('.trpg-modal__close').first().click(); await settle(400) } }
const openFiles = async (name) => { await treeRow(name).locator('[data-testid="map-row-more"]').click(); await settle(250); await page.getByRole('menuitem', { name: /地图设置/ }).click(); await tid('map-files').waitFor(); await settle(1000) }
const basicTab = async () => { await tid('map-settings-tab').getByText('基本与层级').click(); await settle(400) }
const filesTab = async () => { await tid('map-settings-tab').getByText('文件与数据').click(); await settle(1000) }
const sceneOf = (name) => J(`(() => { const s = map.scenes.find(x => x.name === ${JSON.stringify(name)}); return s ? { id: s._id, levels: (s.levels ?? []).map(l => ({ id: l._id, bg: l.background?.src ?? null })) } : null })()`)
/** 存档里挂在这张图某层上的底图用途（来源编号）。 */
const baseUses = (id, level) => J(`map.mapSources.filter(s => s.uses.some(u => u.as === 'base' && u.scene === ${JSON.stringify(id)} && u.level === ${JSON.stringify(level)})).map(s => s.id)`)

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1560, h: 960 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'F3 数据地基修复', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)

  // ───── 夹具：旧城 = 层级上直接放的底图 + 存档 layers 里三层（没有任何来源记录）；另建一张「当前图」让旧城不是当前图 ─────
  await ev(`(async () => {
    const blob = new Blob([Uint8Array.from(atob('${png(1000, 800, [222, 205, 170]).toString('base64')}'), (c) => c.charCodeAt(0))], { type: 'image/png' })
    // 模拟旧存档：底图字节直接进资产库、放在层级上，不经导入、没有来源记录（以前的存档就是这样）
    const image = { kind: 'image', name: 'city', width: 1000, height: 800, src: await app.svc().assets.storeBytes(new Uint8Array(await blob.arrayBuffer()), 'image/png'), bytes: blob.size, type: 'image/png' }
    const id = await map.create({ name: '旧城', parent: null, image })
    const pt = (fid, name, x, y) => ({ type: 'Feature', id: fid, properties: { name }, geometry: { type: 'Point', coordinates: [x, y] } })
    map.addLayers(id, [
      { name: '地点', kind: 'place', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: [pt('p1', '跃马旅店', 100, 100), pt('p2', '铁匠铺', 200, 100), pt('p3', '杂货店', 300, 100), pt('p4', '神殿', 400, 100), pt('p5', '码头', 500, 100)] } },
      { name: '道路', kind: 'road', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'r1', properties: { name: '大街' }, geometry: { type: 'LineString', coordinates: [[0, 700], [900, 700]] } }, { type: 'Feature', id: 'r2', properties: { name: '小巷' }, geometry: { type: 'LineString', coordinates: [[450, 0], [450, 800]] } }] } },
      { name: '区块', kind: 'region', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'g1', properties: { name: '码头区' }, geometry: { type: 'Polygon', coordinates: [[[50, 40], [400, 40], [400, 280], [50, 280], [50, 40]]] } }] } },
    ])
    const other = await map.create({ name: '当前图', parent: null })
    map.open(other)
  })()`)
  await settle(1500)
  check('准备：旧城没有任何来源记录，当前图不是旧城', (await J(`map.mapSources.length`)) === 0 && (await J(`map.current.name`)) === '当前图')

  // ───── 一、不是当前图的旧城：文件与数据看得到底图和三层、真实数量 ─────
  await openFiles('旧城')
  const t1 = await tid('map-files').innerText()
  check('一 文件与数据：底图（直接放在层级上的）在', t1.includes('底图'), t1.slice(0, 400))
  check('一 文件与数据：地点 5 项、道路 2 项、区块 1 项', /地点[\s\S]*5 项/.test(t1) && /道路[\s\S]*2 项/.test(t1) && /区块[\s\S]*1 项/.test(t1), t1.slice(0, 500))
  check('一 格式名是中文（存着的种类：地点 / 道路 / 区块），不露英文内部名', /数据 · 地点 · 5 项/.test(t1) && !/\b(layer|feature|tiles|image)\b/.test(t1), t1.slice(0, 500))
  check('一 不出现「另有…图层」「早期」「还没读取」之类的分流说法', !/另有|早期|还没读取|还没有导入的文件/.test(t1), t1.slice(0, 500))
  await shot('1-legacy-files')
  const roadRow = tid('map-files-row').filter({ hasText: '道路' }).first()
  await roadRow.locator('[data-testid="map-tnode-more"]').click(); await settle(250)
  await page.getByRole('menuitem', { name: '查看表格…' }).click(); await settle(1200)
  const table = await page.locator('.trpg-modal').last().innerText()
  check('一 存档里的图层也能看表格（同一个按页读取入口）：大街、小巷两行', table.includes('大街') && table.includes('小巷'), table.slice(0, 300))
  await closeModal()

  // ───── 二、地图设置里换图：同一套识别与放置，进「文件与数据」 ─────
  await openFiles('旧城'); await basicTab()
  await tid('map-levels').getByRole('button', { name: '换图' }).first().click()
  await tid('map-settings-file').setInputFiles(A)
  const old = await sceneOf('旧城')
  await page.waitForFunction(`(() => { const p = ${pinia}; return p._s.get('map').mapSources.some(s => s.name === '甲图.png') })()`, null, { timeout: 60_000 }); await settle(1000)
  const s1 = await sceneOf('旧城')
  check('二 换图：底图换成甲图，来源记录挂在这一层当底图', s1.levels[0].bg !== old.levels[0].bg && (await baseUses(s1.id, s1.levels[0].id)).length === 1)
  await filesTab()
  const t2 = await tid('map-files').innerText()
  check('二 文件与数据：底图一行是甲图.png（带原件），三层还在', t2.includes('甲图.png') && /地点[\s\S]*5 项/.test(t2), t2.slice(0, 400))
  await closeModal()

  // 同一张甲图也放到「当前图」的层级上
  await openFiles('当前图'); await basicTab()
  await tid('map-levels').getByRole('button', { name: /放底图|换图/ }).first().click()
  await tid('map-settings-file').setInputFiles(A)
  await page.waitForFunction(`(() => { const p = ${pinia}; const m = p._s.get('map'); const s = m.scenes.find(x => x.name === '当前图'); return !!s?.levels?.[0]?.background?.src })()`, null, { timeout: 60_000 }); await settle(800)
  await closeModal()
  const cur = await sceneOf('当前图')
  // 旧城再换成乙图：只解除旧城这一层的甲图用途
  await openFiles('旧城'); await basicTab()
  await tid('map-levels').getByRole('button', { name: '换图' }).first().click()
  await tid('map-settings-file').setInputFiles(B)
  await page.waitForFunction(`(() => { const p = ${pinia}; return p._s.get('map').mapSources.some(s => s.name === '乙图.png') })()`, null, { timeout: 60_000 }); await settle(1000)
  const s2 = await sceneOf('旧城'), cur2 = await sceneOf('当前图')
  check('二 旧城换成乙图：旧城这一层只剩乙图一份底图用途', (await baseUses(s2.id, s2.levels[0].id)).length === 1 && (await J(`map.mapSources.find(s => s.uses.some(u => u.as === 'base' && u.scene === ${JSON.stringify(s2.id)}))?.name`)) === '乙图.png')
  check('二 当前图上的甲图照旧（底图地址没变、用途还在）', cur2.levels[0].bg === cur.levels[0].bg && (await baseUses(cur2.id, cur2.levels[0].id)).length === 1)
  const aHash = await J(`(() => { const s = map.mapSources.find(x => x.name === '甲图.png' && x.uses.length); return s?.files[0]?.hash ?? null })()`)
  check('二 甲图的原件字节还在资产库', !!aHash && (await J(`app.svc().db.blobs.get(${JSON.stringify(aHash)}).then(b => !!b)`)))
  await filesTab()
  const t3 = await tid('map-files').innerText()
  check('二 文件与数据：旧城只列乙图一份底图，不出现甲图', t3.includes('乙图.png') && !t3.includes('甲图.png'), t3.slice(0, 400))

  // 加一层（选底图）
  await basicTab()
  await tid('map-add-level').click()
  await tid('map-settings-file').setInputFiles(C)
  await page.waitForFunction(`(() => { const p = ${pinia}; return p._s.get('map').scenes.find(x => x.name === '旧城')?.levels?.length === 2 })()`, null, { timeout: 60_000 }); await settle(1000)
  await filesTab()
  const t4 = await tid('map-files').innerText()
  check('二 加一层：新层的底图「新层.png」进文件与数据', t4.includes('新层.png'), t4.slice(0, 500))
  await shot('2-after-replace')
  await closeModal()

  // ───── 刷新后仍是一份底图 ─────
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`); await page.locator('.trpg-ball').click(); await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(1200)
  const s3 = await sceneOf('旧城')
  check('刷新后：旧城第一层仍只有一份底图用途', (await baseUses(s3.id, s3.levels[0].id)).length === 1)
  await openFiles('旧城')
  const t5 = await tid('map-files').innerText()
  check('刷新后：文件与数据照样列出乙图、新层和三层', t5.includes('乙图.png') && t5.includes('新层.png') && /区块[\s\S]*1 项/.test(t5), t5.slice(0, 500))
  // 缓存在的时候：开「文件与数据」5 次、切层 10 次，读取线程不新起、GDAL 不初始化、不重新解析
  await closeModal()
  const st0 = await J(`app.svc().mapContent.stats()`)
  for (let i = 0; i < 5; i++) { await openFiles('旧城'); await closeModal() }
  await ev(`map.open(map.scenes.find(x => x.name === '旧城')._id)`); await settle(800)
  const lv = (await sceneOf('旧城')).levels.map((l) => l.id)
  for (let i = 0; i < 10; i++) { await ev(`map.openLevel(${JSON.stringify(lv[i % lv.length])})`); await settle(150) }
  const st1 = await J(`app.svc().mapContent.stats()`)
  check('缓存在：开图 5 次、切层 10 次，读取线程启动 / GDAL 初始化 / 重新解析都没有增加', st1.workerStarts === st0.workerStarts && st1.gdalInits === st0.gdalInits && st1.builds === st0.builds, JSON.stringify([st0, st1]))
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 600))
  await shot('error').catch(() => {})
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results }, null, 1))
  console.log(`${engine} 数据地基修复：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
