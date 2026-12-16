// P8 UNIT 4 画图 / 网格 / 测距（Chrome / WebKit）：执行文档 docs/handoff/P8-U4_画图网格测距_执行文档.md §7。
// 底图用仓库测试图（1200×900），要素现场生成。空图三个工具变灰 → 比例未校准点开网格 → 6 种网格 / 格宽 / 偏移 / 换算 / 退出后显示 / 拉手 / Alt+滚轮
// → 画区块（多边形、吸附格点、矩形、徒手）、道路、图钉（分类下拉真点）→ 撤销重做 → 改导入要素 + 恢复原位 → 墙 / 门（门态下拉真点）/ 模板 → 选中删除撤销
// → 物件层行、镜片（下拉真点）→ 测距（直线 + 5e 官方对角线）→ 附近半径按格 → 三档宽度截图。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-u4-draw.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}work/p8-u4/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-u4-draw'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(8000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
const shot = (name) => page.locator('.trpg-window').screenshot({ path: `${shots}/${name}.png` })
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const pe = () => page.evaluate(() => document.body.style.pointerEvents)
async function pickSelect(testid, label) {
  await tid(testid).first().click(); await settle(250)
  await page.locator('.trpg-select-item', { hasText: label }).first().click(); await settle(400)
  return (await pe()) === ''
}
async function pickMenu(trigger, label) {
  await trigger.click(); await settle(250)
  await page.getByRole('menuitem', { name: label }).first().click(); await settle(400)
}
async function screenOf(x, y) {
  const vb = JSON.parse(await ev('JSON.stringify(map.viewBounds)'))
  const box = await tid('map-canvas').boundingBox()
  return { x: box.x + ((x - vb.minX) / (vb.maxX - vb.minX)) * box.width, y: box.y + ((y - vb.minY) / (vb.maxY - vb.minY)) * box.height }
}
async function clickAt(x, y, wait = 250) { const p = await screenOf(x, y); await page.mouse.click(p.x, p.y); await settle(wait) }
async function dblAt(x, y) { const p = await screenOf(x, y); await page.mouse.dblclick(p.x, p.y); await settle(400) }
/** 手画层（某种要素）里的要素。 */
const drawnOf = (kind) => ev(`JSON.stringify(map.sceneLayers.find(l => l.source?.key === 'drawn:${kind}')?.features ?? [])`).then(JSON.parse)
const onGrid = (v) => Math.abs(((v - 10) % 50 + 50) % 50) < 0.01 || Math.abs(((v - 10) % 50 + 50) % 50 - 50) < 0.01

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '画图测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)

  // ───── 1 空图：三个工具变灰 ─────
  await ev(`map.create({ name: '空图', parent: null })`); await settle(500)
  check('空图：画图 / 网格 / 测距变灰「先导入底图」', await tid('map-tool-draw').isDisabled() && await tid('map-tool-grid').isDisabled() && await tid('map-tool-ruler').isDisabled()
    && (await tid('map-tool-draw').getAttribute('title')) === '先导入底图')

  // ───── 2 有底图的图 + 导入的要素 ─────
  await ev(`(async () => {
    const blob = await (await fetch('/tests/fixtures/p8-1-floor.svg')).blob()
    const mapWithImage = async (input, file) => { const id = await map.create(input); await map.placeFile(file, { scene: id, level: map.scenes.find((s) => s._id === id).levels[0]._id, as: 'base' }); map.open(id); return id } // 正式入口：建图 + 放底图（和地图设置同一条路）
    const image = new File([blob], 'floor.svg', { type: 'image/svg+xml' })
    const city = await mapWithImage({ name: '测试城', parent: null }, image)
    map.open(city)
    const item = (name, type, coordinates, props = {}) => ({ type: 'Feature', id: name, properties: { name, ...props }, geometry: { type, coordinates } })
    map.addLayers(city, [
      { name: '地点', kind: 'place', space: 'px', fields: { name: 'name', category: 'cat' }, style: { categories: [{ id: 'inn', name: '旅店', color: '#c0392b' }] }, data: { type: 'FeatureCollection', features: [item('客栈', 'Point', [600, 450], { cat: 'inn' })] } },
      { name: '区块', kind: 'region', space: 'px', data: { type: 'FeatureCollection', features: [item('海区', 'Polygon', [[[400, 300], [800, 300], [800, 600], [400, 600], [400, 300]]])] } },
    ])
  })()`)
  await settle(900)
  check('左下状态：比例未校准', (await tid('map-scale').innerText()) === '比例未校准')
  await tid('map-scale').click(); await settle(400)
  check('点「比例未校准」= 打开网格工作台', await ev(`map.ui.tool === 'grid' && map.ui.workbench === 'grid'`) && await tid('map-grid-bench').isVisible())

  // ───── 3 网格 ─────
  await tid('map-grid-type-1').click(); await settle(200)
  await tid('map-grid-size').fill('50'); await tid('map-grid-size').press('Enter'); await settle(200)
  await tid('map-grid-x').fill('10'); await tid('map-grid-x').press('Enter'); await settle(200)
  await tid('map-grid-y').fill('10'); await tid('map-grid-y').press('Enter'); await settle(200)
  await tid('map-grid-distance').fill('5'); await tid('map-grid-distance').press('Enter'); await settle(200)
  await tid('map-grid-units').fill('尺'); await tid('map-grid-units').press('Enter'); await settle(700)
  // P8-3 A2（设计 v5 T4）：校准时只在画布预览，药丸 [应用校准] 才写存档 —— 这里先核对草稿，最后应用时再核对存档
  check('网格草稿：方格 50 像素、1 格 5 尺、偏移 10（还没写存档）', await ev(`(() => { const g = map.grid; return g.type === 1 && g.size === 50 && g.distance === 5 && g.units === '尺' && g.shiftX === -10 && g.shiftY === -10 && map.gridDirty })()`), await ev(`JSON.stringify(map.grid)`))
  await tid('map-left-tab-features').click(); await settle(300)
  check('左下状态：5尺/格；物件层出现网格那一行', (await tid('map-scale').innerText()) === '5尺/格' && (await tid('map-object-row').first().innerText()).includes('网格 · 方格 5尺/格'))
  await shot('01-网格校准')
  for (const t of [2, 3, 4, 5]) { await tid(`map-grid-type-${t}`).click(); await settle(150) }
  check('四种六角都能切（最后 = 平顶偶 5）', await ev(`map.grid.type === 5`))
  await shot('02-六角网格')
  await tid('map-grid-type-1').click(); await settle(500)
  // 拉手：原点往右下拖 20 屏幕像素；Alt+滚轮改格宽
  const handle = page.locator('.map-grid-handle--origin')
  const hb = await handle.boundingBox()
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down(); await page.mouse.move(hb.x + hb.width / 2 + 20, hb.y + hb.height / 2 + 20, { steps: 6 }); await page.mouse.up(); await settle(700)
  const moved = await ev(`map.grid.shiftX`)
  check('拖「0,0」拉手 = 挪网格', moved < -10, String(moved))
  await tid('map-grid-x').fill('10'); await tid('map-grid-x').press('Enter'); await tid('map-grid-y').fill('10'); await tid('map-grid-y').press('Enter'); await settle(600)
  const cb = await tid('map-canvas').boundingBox()
  await page.mouse.move(cb.x + 200, cb.y + 200); await page.keyboard.down('Alt'); await page.mouse.wheel(0, -200); await page.keyboard.up('Alt'); await settle(700)
  const sz = await ev(`map.grid.size`)
  check('Alt+滚轮细调格宽（地图不缩放）', sz > 50, String(sz))
  await tid('map-grid-size').fill('50'); await tid('map-grid-size').press('Enter'); await settle(200)
  await settle(300)
  if (!(await ev('map.gridShown'))) { await tid('map-grid-shown').click(); await settle(200) }
  await tid('map-grid-apply').click(); await settle(900)
  check('[应用校准]：网格写进官方 Scene.grid + shiftX/Y、退出工具；退出后显示网格（本机开关）', await ev(`(() => { const s = map.current; return s.grid.type === 1 && s.grid.size === 50 && s.grid.distance === 5 && s.grid.units === '尺' && s.shiftX === -10 && s.shiftY === -10 && !map.ui.tool && map.gridShown })()`), await ev(`JSON.stringify({ g: map.current.grid, x: map.current.shiftX, y: map.current.shiftY, tool: map.ui.tool, shown: map.gridShown })`))

  // ───── 4 画图：区块（多边形 + 吸附格点） ─────
  await tid('map-tool-draw').click(); await settle(400)
  check('画图工作台：两行九种 + 撤销重做', await tid('map-draw').isVisible() && await page.locator('.map-draw__kind').count() === 9 && await tid('map-draw-undo').isVisible())
  await shot('03-画图工作台')
  await tid('map-draw-kind-region').click()
  await clickAt(63, 712); await clickAt(212, 708); await clickAt(208, 860); await dblAt(208, 860); await settle(500)
  let regions = await drawnOf('region')
  const ring = regions[0]?.geometry?.coordinates?.[0] ?? []
  check('多边形区块进「手画 · 区块」层，顶点吸到格点', regions.length === 1 && ring.length === 4 && ring.every(([x, y]) => onGrid(x) && onGrid(y)), JSON.stringify(ring))
  check('画完右栏进它的详情', await ev(`map.selected?.kind === 'region' && map.selected.id.endsWith('/' + ${JSON.stringify(regions[0]?.id ?? '')})`))
  await tid('map-draw-undo').click(); await settle(500)
  check('撤销 = 这块没了', (await drawnOf('region')).length === 0)
  await tid('map-draw-redo').click(); await settle(500)
  check('重做 = 回来了', (await drawnOf('region')).length === 1)
  // 矩形
  await tid('map-draw-mode-rect').click()
  await clickAt(260, 60); await clickAt(410, 140); await settle(500)
  regions = await drawnOf('region')
  check('矩形区块', regions.length === 2 && regions[1].geometry.coordinates[0].length === 5)
  // 徒手（关掉网格吸附，免得点都挤一起）
  await pickMenu(tid('map-draw-snap'), '✓ 网格'); await settle(200)
  await tid('map-draw-mode-free').click()
  { const a = await screenOf(900, 720), b = await screenOf(1100, 860)
    await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, a.y, { steps: 8 }); await page.mouse.move(b.x, b.y, { steps: 8 }); await page.mouse.move(a.x, b.y, { steps: 8 }); await page.mouse.up(); await settle(600) }
  regions = await drawnOf('region')
  check('徒手区块（简化后至少 4 点、闭合）', regions.length === 3 && regions[2].geometry.coordinates[0].length >= 4)
  await pickMenu(tid('map-draw-snap'), '网格'); await settle(200)
  check('吸附下拉：网格开回来', await ev(`true`) && (await tid('map-draw-snap').innerText()).includes('网格'))
  // 道路
  await tid('map-draw-kind-road').click()
  await clickAt(20, 40); await clickAt(250, 40); await dblAt(380, 30)
  const roads = await drawnOf('road')
  check('道路 = 折线（LineString）', roads.length === 1 && roads[0].geometry.type === 'LineString' && roads[0].geometry.coordinates.length >= 2)
  // 图钉（分类下拉真点）
  await tid('map-draw-kind-place').click(); await settle(200)
  check('图钉分类下拉：真点「旅店」', await pickSelect('map-draw-category', '旅店'))
  await clickAt(1000, 80); await settle(500)
  const pins = await drawnOf('place')
  check('图钉 = 地点（分类抄进手画层）', pins.length === 1 && pins[0].properties.category === 'inn' && await ev(`map.sceneLayers.find(l => l.source?.key === 'drawn:place').style.categories.some(c => c.id === 'inn')`))

  // ───── 5 改导入的要素 + 恢复原位 ─────
  await ev(`map.clearSelection()`); await settle(200)
  await clickAt(600, 450); await settle(500)
  check('点导入的地点：选中它、亮出可拖点', await ev(`map.selected?.kind === 'place'`) && await page.locator('.map-edit-pin').count() === 1)
  { const pin = await page.locator('.map-edit-pin').boundingBox(); const to = await screenOf(661, 512)
    await page.mouse.move(pin.x + pin.width / 2, pin.y + pin.height / 2); await page.mouse.down(); await page.mouse.move(to.x, to.y, { steps: 8 }); await page.mouse.up(); await settle(600) }
  const movedPin = await ev(`JSON.stringify(map.featureAt(map.selected.id).feature)`).then(JSON.parse)
  check('拖动改位置（吸到格点）+ 记下原形状', onGrid(movedPin.geometry.coordinates[0]) && movedPin.properties['trpg-assistant']?.origin?.coordinates?.[0] === 600, JSON.stringify(movedPin.geometry))
  check('改过的出 [恢复原位]', await tid('map-draw-restore').isVisible())
  await tid('map-draw-restore').click(); await settle(500)
  check('恢复原位：形状回去、记录删掉', await ev(`(() => { const f = map.featureAt(map.selected.id).feature; return f.geometry.coordinates[0] === 600 && !f.properties['trpg-assistant'] })()`))

  // ───── 6 墙 / 门 / 模板 ─────
  await ev(`map.clearSelection()`)
  await tid('map-draw-kind-wall').click(); await settle(200)
  await clickAt(860, 160); await clickAt(1050, 160); await settle(900)
  check('单段实墙 = 官方 Wall（门 0）', await ev(`map.walls.length === 1 && map.walls[0].door === 0 && map.current.walls[0].move !== undefined`))
  await tid('map-draw-kind-door').click(); await settle(200)
  check('门态下拉：真点「锁着」', await pickSelect('map-draw-door', '锁着'))
  await tid('map-draw-mode-chain').click()
  await clickAt(860, 210); await clickAt(960, 210); await clickAt(1060, 260); await dblAt(1060, 260); await settle(1200)
  check('连续折线门：两段、门 1、锁着', await ev(`map.walls.filter(w => w.door === 1 && w.ds === 2).length === 2`))
  await tid('map-draw-kind-template').click(); await settle(200)
  await tid('map-draw-tpl-size').fill('20'); await settle(100)
  await clickAt(150, 400); await settle(1000)
  check('圆形模板 = 官方 Region（半径 20 尺 = 4 格 = 200 像素）', await ev(`map.templates.length === 1 && map.templates[0].shape.type === 'circle' && map.templates[0].shape.radius === 200 && map.current.regions[0].flags['trpg-assistant'].template === true`))
  await tid('map-draw-tpl-cone').click(); await settle(200)
  await clickAt(1150, 400); await clickAt(1150, 520); await settle(1000)
  check('锥形模板：起点 + 方向（朝下 = 90°）', await ev(`map.templates.length === 2 && map.templates[1].shape.type === 'cone' && Math.abs(map.templates[1].shape.rotation - 90) < 1`))
  await shot('04-墙门模板')
  // 选中墙删掉再撤销
  await tid('map-draw-kind-region').click(); await tid('map-draw-mode-polygon').click(); await settle(200)
  await clickAt(985, 160); await settle(400)
  check('点墙 = 选中墙（亮出两头）', await ev(`map.walls.length === 3`) && await page.locator('.leaflet-marker-icon.marker-icon').count() >= 2)
  await tid('map-draw-delete').click(); await settle(900)
  check('删除选中的墙', await ev(`map.walls.length === 2`))
  await tid('map-draw-undo').click(); await settle(900)
  check('撤销删除 = 墙回来', await ev(`map.walls.length === 3`))
  await tid('map-tool-exit').click(); await settle(500)
  check('药丸 [‹ 退出]：退出画图（没有半成品不弹窗）、撤销记录清空', await ev(`!map.ui.tool && map.drawHistory.past.length === 0`) && (await tid('map-leave-confirm').count()) === 0)

  // ───── 7 物件层行 + 镜片 ─────
  await page.locator('[data-testid="map-left-tab-features"]').click(); await settle(400)
  const rows = await tid('map-object-row').allInnerTexts()
  check('物件层三行：网格 / 墙与门 (3) / 范围模板 (2)', rows.length === 3 && rows[1].includes('墙与门 (3)') && rows[2].includes('范围模板 (2)'), rows.join('|'))
  check('镜片下拉：真点「仅地理」= 物件层全隐', await pickSelect('map-lens', '仅地理') && await ev(`['obj:grid','obj:walls','obj:templates'].every(k => map.hiddenKeys.has(k)) && !map.sceneLayers.some(l => map.hiddenKeys.has(l.id))`))
  check('镜片下拉：真点「战术格子」= 要素层全隐、物件层全显', await pickSelect('map-lens', '战术格子') && await ev(`map.sceneLayers.every(l => map.hiddenKeys.has(l.id)) && !map.hiddenKeys.has('obj:walls')`))
  await shot('05-战术格子镜片')
  await pickSelect('map-lens', '跑团默认')

  // ───── 8 测距 ─────
  await tid('map-tool-ruler').click(); await settle(300)
  await clickAt(35, 35); await dblAt(185, 185); await settle(600)
  const rulerText = await page.locator('canvas[data-testid="map-objects"]').getAttribute('data-ruler')
  check('测距：画布上显示格数与尺（直线 4.2 格）', /4\.2 格/.test(rulerText ?? '') && /尺/.test(rulerText ?? ''), String(rulerText))
  const official = await ev(`map.measureRule ? map.measureRule(map.gridOn, [{ x: 35, y: 35 }, { x: 185, y: 185 }]) : null`)
  check('5e 测距：结算小窗官方网格类（对角线 3 格 = 15 尺）', official === 15, String(official))
  await shot('06-测距')
  await page.keyboard.press('Escape'); await settle(300)
  check('Esc 退出测距', await ev(`!map.ui.tool`))

  // ───── 9 附近半径按格 ─────
  await ev(`map.placeParty({ x: 600, y: 450 })`); await settle(500)
  const unit = await tid('map-radius-unit').innerText().catch(() => '')
  check('有网格：附近半径显示格与尺', /格/.test(unit) && /尺/.test(unit), unit)

  // ───── 10 三档宽度（画图工作台开着） ─────
  await tid('map-tool-draw').click(); await settle(400)
  for (const [w, name] of [[1248, 'wide'], [640, 'mid'], [420, 'stack']]) {
    const win = await page.locator('.trpg-window').boundingBox()
    const h = await page.locator('.trpg-resize').boundingBox()
    const x = h.x + h.width / 2, y = h.y + h.height / 2
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + w - win.width, y, { steps: 12 }); await page.mouse.up(); await settle(700)
    check(`${name}：画图工作台没有横向溢出`, (await tid('map-page').getAttribute('data-layout')) === name && await tid('map-draw').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    await shot(`07-${name}`)
  }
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
