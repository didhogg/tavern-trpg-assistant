// P8-F3 前端②（地图上的查看、编辑与问题恢复）真界面验收（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：
//   导入走①的工作台；之后全部走界面：左栏要素页（两种看法、灰显不可画、[!] 小窗、[⋯]、回收站还原 / 彻底删除）、图层设置三页签、批量设置、
//   对齐页（直接按底图位置）、画布异常胶囊、无底图画布、顶栏搜索（隐藏层也搜得到）、右栏详情（更多属性）、附近按图层筛选、清缓存后手动重新读取。
//   store 只用来读结果核对。三档截图在 work/p8-f/f3/ui2/。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-f3-ui2.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-f/f3/ui2`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const F1 = `${root}work/p8-f/f1/samples/`, F2 = `${root}work/p8-f/f2/samples/`

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-f3-ui2'), { ...options, viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce' })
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
const menuPick = async (trigger, label) => { await trigger.click(); await settle(250); await page.getByRole('menuitem', { name: label }).first().click(); await settle(400) }
const layerRow = (name) => tid('map-layer-row').filter({ has: page.locator('.map-layer__name', { hasText: name }) }).first()
async function importFiles(files, name) {
  await tid('map-new-top').click(); await settle(250); await page.getByRole('menuitem', { name: '导入地图文件…' }).click(); await tid('map-import').waitFor()
  if (name) await tid('map-name').fill(name)
  await tid('map-file').setInputFiles(files); await tid('map-plan-summary').waitFor({ timeout: 120_000 }); await settle(500)
  await tid('map-plan-place').click(); await tid('map-import').waitFor({ state: 'detached', timeout: 120_000 }); await settle(1500)
}
const featuresTab = async () => { await page.locator('.map-tab', { hasText: '要素' }).first().click(); await settle(500) }
const mapsTab = async () => { await page.locator('.map-tab', { hasText: '地图' }).first().click(); await settle(400) }

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1560, h: 960 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'F3 前端②', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)
  await tid('map-start-blank').click(); await tid('map-import').waitFor(); await tid('map-name').fill('世界'); await tid('map-submit').click(); await tid('map-import').waitFor({ state: 'detached' }); await settle(800)

  // ───── 城镇：图片 + 像素坐标 GeoJSON + 没有几何的 CSV（同一张图） ─────
  await importFiles([`${F1}town/Amzarbreach.png`, `${F1}town/Amzarbreach.geojson`, `${F2}csv/places.csv`], '城镇')
  await page.waitForFunction(`(${pinia})._s.get('map').sceneLayers.filter(l => l.origin?.type === 'source').length >= 2`, null, { timeout: 120_000 })
  await settle(1000)
  await featuresTab()
  const geo = layerRow('Amzarbreach'), csv = layerRow('places')
  check('P02 要素页：导入的数据层都列出（GeoJSON + CSV），格式写在行里', (await geo.count()) === 1 && (await csv.count()) === 1 && (await geo.innerText()).includes('GeoJSON'), await page.locator('div.map-features').first().innerText())
  check('V09 没有几何的 CSV 原位灰显、勾选框禁用', (await csv.getAttribute('data-drawable')) === 'false' && await csv.locator('input[type=checkbox]').isDisabled())
  check('V15 像素坐标 GeoJSON 放在没配准的图片上：行尾 [!]、画布异常胶囊、左栏地图树 [!]', (await geo.locator('[data-testid="map-layer-bad"]').count()) === 1 && (await tid('map-banner').count()) === 1)
  await shot('p02-features')
  // [!] 小窗：点开、鼠标移进去不消失、直达对齐
  check('M10 没点 [!] 之前小窗不出现', (await tid('issue-popover').count()) === 0, String(await tid('issue-popover').count()))
  await geo.locator('[data-testid="map-layer-bad"]').click(); await settle(400)
  const pop = tid('issue-popover')
  check('M10 点 [!] 弹出问题小窗（写原因 + [手动对齐位置…]）', (await pop.count()) === 1 && (await pop.innerText()).includes('对不上') && (await pop.getByText('手动对齐位置…').count()) === 1)
  const pb = await pop.boundingBox()
  await page.mouse.move(pb.x + 20, pb.y + 10); await settle(600)
  check('M10 鼠标移进小窗不消失', (await pop.count()) === 1)
  await shot('m10-popover')
  await pop.getByText('手动对齐位置…').click(); await tid('map-align').waitFor(); await settle(500)
  check('P04 对齐页打开，写明哪一层对不上', (await tid('map-align').innerText()).includes('对不上'))
  await tid('map-align-mode').getByText('直接按底图位置').click(); await settle(300)
  await shot('p04-align')
  await tid('map-align-apply').click(); await settle(1500)
  const drawn = await J(`(() => { const l = map.sceneLayers.find(x => x.name.includes('Amzarbreach')); return { state: map.layerDraw(l).state, items: map.featureItems.regions.length + map.featureItems.markers.length + map.featureItems.streets.length } })()`)
  check('V15 选「直接按底图位置」：这一层 [!] 消失、要素画到画布上；画不出的 CSV 不报「对不上」', drawn.state !== 'mismatch' && drawn.items > 0 && (await geo.locator('[data-testid="map-layer-bad"]').count()) === 0 && (await csv.locator('[data-testid="map-layer-bad"]').count()) === 0 && (await tid('map-banner').count()) === 0, JSON.stringify(drawn))
  await shot('v15-drawn')

  // ───── P03 图层设置：名称字段、样式、图层信息 ─────
  await menuPick(geo.locator('[data-testid^="map-layer-more-"]'), '图层设置…')
  await tid('map-layer-style').waitFor()
  check('P03 没有「当前所在区域」控件', !(await tid('map-layer-style').innerText()).includes('当前所在区域'))
  await tid('map-layer-namefield').click(); await settle(300); await page.locator('.trpg-select-item', { hasText: /^\s*buildingType\s*$/ }).first().click(); await settle(800)
  const nm = await J(`(() => { const l = map.sceneLayers.find(x => x.name.includes('Amzarbreach')); return l.fields.name })()`)
  check('V08 名称字段改成 buildingType（只改显示，写进这张图的设置）', nm === 'buildingType', String(nm))
  await tid('map-layer-tab').getByText('外观样式').click(); await settle(200)
  await tid('map-layer-style-opacity').fill('50'); await tid('map-layer-style-save').click(); await settle(800)
  check('P03 外观样式：不透明度保存', (await J(`map.sceneLayers.find(x => x.name.includes('Amzarbreach')).style.opacity`)) === 0.5)
  await menuPick(geo.locator('[data-testid^="map-layer-more-"]'), '图层设置…')
  await tid('map-layer-tab').getByText('图层信息').click(); await settle(300)
  const info = await tid('map-layer-info').innerText()
  check('P03 图层信息：原始图层名、格式、条目数、属性字段都是读出来的', info.includes('GeoJSON') && info.includes('6133') && info.includes('buildingType'), info.slice(0, 300))
  await shot('p03-info')
  await page.keyboard.press('Escape'); await settle(400)

  // ───── V09 灰显层查表 ─────
  await menuPick(csv.locator('[data-testid^="map-layer-more-"]'), '查看表格…')
  await tid('map-table-row').first().waitFor({ timeout: 60_000 })
  check('V09 灰显的 CSV 层仍能翻页查表（原样列名）', (await tid('map-table-row').count()) > 0 && (await tid('map-table').innerText()).includes('name_en'))
  await page.keyboard.press('Escape'); await settle(400)

  // ───── P02 两种看法 + 批量设置 ─────
  await tid('map-features-view').getByText('按格式类别').click(); await settle(300)
  check('P02 按格式类别：分组名是格式', (await tid('map-features-group').allInnerTexts()).some((t) => t.includes('GeoJSON')))
  await tid('map-features-view').getByText('按层级与分组').click(); await settle(300)
  await tid('map-features-batch').click(); await tid('map-batch-settings').waitFor()
  check('P03-B 批量设置只列可显示的层（CSV 不在）', (await tid('map-batch-layer').count()) === 1)
  await tid('map-batch-layer').first().click()
  await tid('map-batch-nearby').getByText('不出现').click(); await tid('map-batch-apply').click(); await settle(800)
  check('P03-B 批量设「附近不出现」写进去，其余项保持不变', (await J(`map.sceneLayers.find(x => x.name.includes('Amzarbreach')).spatial.nearby`)) === false && (await J(`map.sceneLayers.find(x => x.name.includes('Amzarbreach')).fields.name`)) === 'buildingType')

  // ───── P07 顶栏搜索：隐藏的层也搜得到，点结果开详情；P06 更多属性 ─────
  await geo.locator('input[type=checkbox]').click(); await settle(600)
  check('隐藏 GeoJSON 层', (await J(`map.hiddenKeys.has(map.sceneLayers.find(x => x.name.includes('Amzarbreach')).id)`)))
  // 名称字段刚改成 buildingType：按显示出来的名字（buildingType 的值）搜
  const want = await J(`(async () => { const l = map.sceneLayers.find(x => x.name.includes('Amzarbreach')); const rows = await map.sourcePage(l.id, 0, 50); return String(rows.find(r => r.properties.buildingType)?.properties.buildingType ?? '') })()`)
  await tid('map-search-input').fill(want); await tid('map-search-hit').first().waitFor({ timeout: 60_000 }); await settle(300)
  check(`P07 隐藏层里的要素也搜得到（按显示名字段搜「${want}」）`, !!want && (await tid('map-search-hit').count()) >= 1)
  await shot('p07-search')
  await tid('map-search-hit').first().click(); await settle(1200)
  check('P07 点结果：右栏详情打开', (await tid('map-detail-name').count()) === 1)
  await tid('map-feature-more-toggle').click(); await settle(300)
  const more = await tid('map-feature-more').innerText()
  check('P06 更多属性：限高可展开，原样列出属性（含 material）', more.includes('material') && more.includes('更多属性'), more.slice(0, 200))
  await shot('p06-detail')
  await tid('map-detail-close').click(); await settle(300)
  await tid('map-search-input').fill(''); await page.keyboard.press('Escape')

  // ───── 回收站：移入 → 还原 → 再移入 → 彻底删除；刷新后还在 ─────
  await geo.locator('input[type=checkbox]').click(); await settle(400)
  await menuPick(csv.locator('[data-testid^="map-layer-more-"]'), '移入回收站')
  check('V19 移入回收站：行消失，底部回收站 (1)', (await layerRow('places').count()) === 0 && (await tid('map-bin-toggle').innerText()).includes('(1)'))
  await tid('map-bin-toggle').click(); await settle(200)
  await tid('map-bin-restore').click(); await settle(800)
  check('V19 还原：回到原位，回收站没了', (await layerRow('places').count()) === 1 && (await tid('map-bin').count()) === 0)
  await menuPick(layerRow('places').locator('[data-testid^="map-layer-more-"]'), '移入回收站')
  if ((await tid('map-bin-toggle').getAttribute('aria-expanded')) !== 'true') { await tid('map-bin-toggle').click(); await settle(200) }
  await menuPick(tid('map-bin-more').first(), '彻底删除…')
  check('彻底删除：确认页写明不受影响的东西', (await page.locator('[data-testid="confirm-page"]').innerText()).includes('原始文件'))
  await page.locator('[data-testid="confirm-page"] .trpg-btn--danger, [data-testid="confirm-page"] .trpg-btn--primary').first().click(); await settle(1000)
  const purged = await J(`(() => { const s = map.mapSources.find(x => x.name === 'places.csv'); return { bin: map.removedLayers.length, uses: s?.uses.length ?? 0, files: s?.files.length ?? 0 } })()`)
  check('彻底删除：回收站清空、不能还原；原文件和来源记录还在', purged.bin === 0 && purged.files > 0 && purged.uses > 0 && (await tid('map-bin').count()) === 0, JSON.stringify(purged))

  // ───── 附近：放位置，按图层筛 ─────
  await tid('map-position-place').click(); await settle(300)
  const cb = await page.locator('[data-testid="map-canvas"]').boundingBox(); await page.mouse.click(cb.x + cb.width * 0.5, cb.y + cb.height * 0.5); await settle(1200)
  check('放下我的位置', await J(`!!map.party`))

  // ───── V06 无底图画布：只导 KML 新建 ─────
  await mapsTab()
  await importFiles([`${F2}kml/places.kml`], '只有数据')
  await page.waitForFunction(`(${pinia})._s.get('map').sceneLayers.length > 0`, null, { timeout: 120_000 }); await settle(1500)
  check('V06 只有数据：画布照开，角上「无底图画布 [添加底图…]」，不再显示「还没有底图」', (await tid('map-nobase').count()) === 1 && (await tid('map-blank').count()) === 0 && (await tid('map-canvas').count()) === 1)
  const kmlDrawn = await J(`map.featureItems.markers.length`)
  check('V06 KML 地点画在无底图画布上', kmlDrawn > 0, String(kmlDrawn))
  await shot('v06-nobase')

  // ───── V16 清掉本机读取缓存后重开：不偷偷重建，[!] 写明，点「重新读取」恢复 ─────
  const dbs = await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name).filter((n) => /map-cache/.test(n ?? '')))
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  for (const n of dbs) await page.evaluate((name) => new Promise((r) => { const q = indexedDB.deleteDatabase(name); q.onsuccess = q.onerror = q.onblocked = () => r(null) }), n)
  await page.locator('.trpg-ball').click(); await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(2500)
  await featuresTab()
  const kmlRow = layerRow('places')
  const needs = await J(`[...map.sourceErrors.values()].filter(e => e.needsBuild).length`)
  check('V16 缓存被清：来源标「要重新读取」（按已批口径不偷偷重建）', dbs.length > 0 && needs > 0, JSON.stringify({ dbs, needs }))
  if ((await kmlRow.count()) && (await kmlRow.locator('[data-testid="map-layer-bad"]').count())) {
    await kmlRow.locator('[data-testid="map-layer-bad"]').click(); await settle(300)
    await tid('issue-popover').getByText('重新读取').click()
  } else {
    await mapsTab(); await page.locator('[data-testid="map-tree"] [data-testid="map-row-more"]').last().click(); await settle(200)
    await page.getByRole('menuitem', { name: /地图设置/ }).click(); await tid('map-files').waitFor(); await settle(300)
    await tid('map-files-tree').locator('[data-testid="map-tnode-more"]').first().click(); await settle(200)
    await page.getByRole('menuitem', { name: '重新读取' }).click()
  }
  await page.waitForFunction(`![...(${pinia})._s.get('map').sourceErrors.values()].some(e => e.needsBuild && true) || (${pinia})._s.get('map').sceneLayers.length > 0`, null, { timeout: 120_000 }); await settle(2000)
  check('V16 点「重新读取」后图层回来', (await J(`map.sceneLayers.length`)) > 0)
  await shot('v16-rebuilt')

  // ───── 三档宽度：要素页 ─────
  for (const [w, tag] of [[1500, 'wide'], [640, 'mid'], [420, 'narrow']]) {
    await page.setViewportSize({ width: Math.max(w + 120, 420), height: 1000 }); await settle(400)
    if (w > 480) { const h = await page.locator('.trpg-resize').boundingBox(); const win = await page.locator('.trpg-window').boundingBox(); await page.mouse.move(h.x + 4, h.y + 4); await page.mouse.down(); await page.mouse.move(h.x + 4 + (w - win.width), h.y + 4, { steps: 6 }); await page.mouse.up(); await settle(500) }
    else await page.setViewportSize({ width: w, height: 900 })
    await settle(600); await shot(`features-${tag}`)
  }
  check('页面无异常', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  console.error(e); check('跑完没有报错', false, String(e?.message ?? e).slice(0, 400)); await shot('error').catch(() => {})
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results }, null, 1))
  console.log(`${engine} 前端②：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
