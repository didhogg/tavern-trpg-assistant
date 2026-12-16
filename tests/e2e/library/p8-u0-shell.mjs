// P8 UNIT 0 外壳补完（Chrome / WebKit）：执行文档 docs/handoff/P8-U0_外壳补完_执行文档.md §6。
// 用专用构建（__MAP_SHELL_FIXTURE__ = true，输出到 work/p8-u0/dist，不动正式 dist）打开测试用假登记：两个假工具、假工作台、假详情种类、假胶囊、假左栏标签。
// 工具互斥 + 三种退出 → 空白图上变灰 → 工作台升起 / 压条 → 详情两态 + 耳标小圆点 → 左栏标签搜索 → ◎ 进入放位置 → 图钉点选 / 拖动 / 拖出图外弹回
// → 切页面、关窗口、刷新后界面态都在 → 中档左栏盖出保留 → 窄档悬窗 / 细条 → 弹窗仍在最上层；截图自查。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-u0-shell.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

const DIST = `${root}work/p8-u0/dist`
if (!process.env.SKIP_BUILD) await buildAll({ outDir: DIST, define: { __MAP_SHELL_FIXTURE__: 'true' } })
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}work/p8-u0/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT, distDir: DIST })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-u0-shell'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const modal = page.locator('.trpg-modal')
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const has = async (id) => (await tid(id).count()) > 0
const boot = async () => { await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`) }
const windowOpen = () => page.evaluate(`${pinia}._s.get('ui').windowOpen`)
async function toMap() {
  if (!(await windowOpen())) { await page.locator('.trpg-ball').click(); await settle(600) }
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(900)
}
const pressed = (id) => tid(`map-tool-${id}`).getAttribute('aria-pressed')
const disabled = (id) => tid(`map-tool-${id}`).isDisabled()
const pos = () => ev(`JSON.stringify(camp.workspace.data.map.positions)`)
const lay = () => tid('map-page').getAttribute('data-layout')
const mapW = () => tid('map-page').evaluate((el) => Math.round(el.getBoundingClientRect().width))
/** 像用户一样拖插件窗口右下角改宽度。 */
async function mapWidthTo(target) {
  for (let k = 0; k < 3; k++) {
    const d = target - (await mapW())
    if (Math.abs(d) < 6) break
    const h = await page.locator('.trpg-resize').boundingBox()
    const x0 = h.x + h.width / 2, y0 = h.y + h.height / 2
    await page.mouse.move(x0, y0); await page.mouse.down()
    for (let i = 1; i <= 12; i++) { await page.mouse.move(x0 + (d * i) / 12, y0); await page.waitForTimeout(16) }
    await page.mouse.up(); await settle(500)
  }
  await settle(400)
  return mapW()
}
async function pinBox() { return page.locator('[data-testid="map-canvas"] .map-pin').boundingBox() }
/** 按下 → 分几步挪 → 松开（真鼠标事件）。 */
async function dragBy(x, y, dx, dy) {
  await page.mouse.move(x, y); await page.mouse.down()
  for (let i = 1; i <= 10; i++) { await page.mouse.move(x + (dx * i) / 10, y + (dy * i) / 10); await page.waitForTimeout(16) }
  await page.mouse.up(); await settle(500)
}
const canvasBox = () => tid('map-canvas').boundingBox()
/** 把界面态拍下来比对（切页面 / 关窗口 / 刷新前后）。 */
const uiSnap = async () => ({
  store: await ev(`JSON.stringify({ tool: map.ui.tool, workbench: map.ui.workbench, folded: map.ui.folded, selected: map.ui.selected, tab: map.ui.detailTab, leftTab: map.ui.leftTab, q: map.ui.queries })`),
  dom: {
    tool: await pressed('fx-draw'), folded: await tid('map-workbench').getAttribute('data-folded'),
    detail: (await has('map-detail')) ? await tid('map-detail-name').innerText() : null,
    tab: (await has('fx-tab-links')) ? 'links' : (await has('fx-tab-notes')) ? 'notes' : null,
    search: (await has('map-left-search')) ? await tid('map-left-search').inputValue() : null,
    scroll: (await has('map-left-body')) ? await tid('map-left-body').evaluate((el) => el.scrollTop) : null,
  },
})

try {
  await page.goto(url); await boot()
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await boot()
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '外壳测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await toMap()
  await ev(`(async () => {
    const blob = await (await fetch('/tests/fixtures/p8-1-floor.svg')).blob()
    const mapWithImage = async (input, file) => { const id = await map.create(input); await map.placeFile(file, { scene: id, level: map.scenes.find((s) => s._id === id).levels[0]._id, as: 'base' }); map.open(id); return id } // 正式入口：建图 + 放底图（和地图设置同一条路）
    const img = new File([blob], 'floor.svg', { type: 'image/svg+xml' })
    await map.create({ name: '空白图', parent: null })
    await mapWithImage({ name: '城', parent: null }, img)
  })()`)
  await settle(900)
  check('准备：打开「城」（有底图）', (await ev('map.current?.name')) === '城')

  // ───── 1 工具条：互斥 + 三种退出 ─────
  check('顶栏②工具条出现（两个测试工具均已登记），没有 [退出工具]', (await has('map-toolbar')) && (await page.locator('.map-tool[data-testid^="map-tool-fx-"]').count()) === 2 && !(await has('map-tool-exit')))
  await tid('map-tool-fx-draw').click(); await settle(400)
  check('选「测试画图」：它亮、另一个变灰、最左出现 [退出工具]', (await pressed('fx-draw')) === 'true' && (await disabled('fx-ruler')) && (await has('map-tool-exit')))
  check('工作台贴画布底升起（不是悬窗），带标题右侧按钮', (await has('map-workbench')) && !(await tid('map-workbench').getAttribute('data-float')) && (await has('fx-bench-actions')))
  check('顶中引导条显示工具的引导字和 [完成]', (await tid('map-guide').innerText()).includes('测试工具') && (await has('map-guide-done')))
  await shot('01-工具开着-工作台')
  await page.keyboard.press('Escape'); await settle(400)
  check('Esc 退出工具：工作台收起、两个工具都可选', (await pressed('fx-draw')) === 'false' && !(await has('map-workbench')) && !(await disabled('fx-ruler')) && !(await has('map-tool-exit')))
  await tid('map-tool-fx-draw').click(); await settle(300)
  await tid('map-workbench-done').click(); await settle(300)
  check('工作台 [完成] 退出工具', (await ev('map.ui.tool')) === null && !(await has('map-workbench')))
  await tid('map-tool-fx-ruler').click(); await settle(300)
  check('「测试测距」没有工作台：不升起工作台，也没有引导条', !(await has('map-workbench')) && !(await has('map-guide')))
  await tid('map-tool-exit').click(); await settle(300)
  check('[退出工具] 退出', (await ev('map.ui.tool')) === null)
  await tid('map-tool-fx-draw').click(); await settle(300)
  await tid('map-guide-done').click(); await settle(300)
  check('引导条 [完成] 退出', (await ev('map.ui.tool')) === null)

  // 压条
  await tid('map-tool-fx-draw').click(); await settle(300)
  const hOpen = (await tid('map-workbench').boundingBox()).height
  await tid('map-workbench-fold').click(); await settle(300)
  const hFold = (await tid('map-workbench').boundingBox()).height
  check('⌄ 压成 32px 细条（只剩标题），再点展开', hFold <= 33 && hOpen > 100 && !(await tid('fx-bench-body').isVisible()), `${hOpen} → ${hFold}`)
  await shot('02-工作台压条')
  await tid('map-workbench-fold').click(); await settle(300)
  check('展开回来', (await tid('fx-bench-body').isVisible()))

  // 换到空白图：要底图的工具退出并变灰，不要底图的照常
  await ev(`map.open(map.scenes.find(s => s.name === '空白图')._id)`); await settle(600)
  check('换到空白图：「测试画图」自动退出并变灰（提示先导入底图），「测试测距」可选', (await ev('map.ui.tool')) === null && (await disabled('fx-draw')) && (await tid('map-tool-fx-draw').getAttribute('title')) === '先导入底图' && !(await disabled('fx-ruler')))
  await shot('03-空白图工具变灰')
  await ev(`map.open(map.scenes.find(s => s.name === '城')._id)`); await settle(800)

  // ───── 2 详情两态 ─────
  await ev(`map.select('fixture', 'a')`); await settle(400)
  check('点中假东西：右栏切到详情（返回 / 名称 / 所在 / 主动作行 / 标签）', (await tid('map-right').getAttribute('data-state')) === 'detail' && (await tid('map-detail-name').innerText()) === '测试地点甲' && (await tid('map-detail-actions').locator('button').count()) === 2 && (await has('fx-tab-notes')))
  check('主动作行：不能用的按钮灰着、悬停说明原因', (await tid('map-detail-actions').locator('button').nth(1).isDisabled()) && (await tid('map-detail-actions').locator('button').nth(1).getAttribute('title')) === '测试：不能移')
  await tid('map-detail-tab-links').click(); await settle(300)
  check('切到「关联」标签', (await has('fx-tab-links')) && !(await has('fx-tab-notes')))
  await shot('04-详情态')
  await tid('map-detail-close').click(); await settle(300)
  check('[关闭详情] 回默认态', (await tid('map-right').getAttribute('data-state')) === 'home' && (await has('map-position')))
  await ev(`map.select('fixture', 'a')`); await settle(300)
  check('再点中同种东西：记得上次看的「关联」标签', await has('fx-tab-links'))
  await page.locator('.map-side--right [data-testid="map-ear-right"]').click(); await settle(300)
  check('右栏收着时有选中：耳标亮小圆点（右栏不自己弹出）', !(await has('map-right')) && (await has('map-ear-dot')))
  await ev(`map.select('fixture', 'b')`); await settle(300)
  check('收着时再选别的：仍不弹出', !(await has('map-right')))
  await shot('05-右栏收着-耳标亮点')
  await tid('map-ear-right').click(); await settle(300)
  check('点耳标打开：直接是详情（测试地点乙）', (await tid('map-detail-name').innerText()) === '测试地点乙')
  await ev(`map.open(map.scenes.find(s => s.name === '空白图')._id)`); await settle(500)
  check('换图：选中清掉，回默认态', (await ev('map.ui.selected')) === null && !(await has('map-detail')))
  await ev(`map.open(map.scenes.find(s => s.name === '城')._id)`); await settle(800)

  // ───── 3 左栏标签统一搜索 / 左下胶囊 ─────
  await tid('map-left-tab-fx-tab').click(); await settle(300)
  check('假左栏标签：外壳画的搜索框用登记的提示字', (await tid('map-left-search').getAttribute('placeholder')) === '搜测试项…')
  await tid('map-left-search').fill('1'); await settle(300)
  const shown = await tid('fx-tab-body').locator('div').count()
  check('标签内容收到搜索字（只剩含 1 的项）', shown > 0 && shown < 40, String(shown))
  await tid('map-left-tab-maps').click(); await settle(300)
  check('切回 [地图]：搜索框是空的（各标签各记各的），头部是集名', (await tid('map-left-search').inputValue()) === '' && (await has('map-atlas-switch')))
  await tid('map-left-tab-fx-tab').click(); await settle(300)
  check('再回假标签：搜索字还在', (await tid('map-left-search').inputValue()) === '1')
  await tid('map-left-search').fill(''); await settle(300)
  await tid('map-left-body').evaluate((el) => { el.scrollTop = 300 }); await settle(300)
  check('左下胶囊：缩放倍数 │ 测试胶囊', (await tid('map-status').innerText()).includes('测试胶囊') && (await has('map-zoom-text')))

  // ───── 4 ◎ 没放位置 = 进入放位置；图钉点选 / 拖动 ─────
  check('还没放位置：◎ 可点（意思是去放置）', !(await tid('map-locate').isDisabled()) && (await tid('map-locate').getAttribute('aria-label')) === '放置我的位置')
  await tid('map-locate').click(); await settle(300)
  check('点 ◎ 进入放位置：顶中引导条「点地图放置… Esc 取消」', (await ev('map.ui.picking')) === true && (await tid('map-guide').innerText()).includes('Esc 取消'))
  const cb = await canvasBox()
  await page.mouse.click(cb.x + cb.width * 0.5, cb.y + cb.height * 0.5); await settle(600)
  const p0 = await pos()
  check('点画布放下：有图钉、引导条消失', (await page.locator('[data-testid="map-canvas"] .map-pin').count()) === 1 && !(await has('map-guide')) && p0.includes('"point"'), p0)
  // 没选中时拖图钉 = 拖地图，位置不变
  let b = await pinBox()
  await dragBy(b.x + b.width / 2, b.y + b.height / 2, 60, 40)
  check('没选中时拖图钉：位置不变（拖的是地图）', (await pos()) === p0)
  b = await pinBox()
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 3); await settle(400)
  check('点图钉：描边高亮（选中），右栏位置卡标出选中、提示可拖', (await page.locator('.map-pin--selected').count()) === 1 && (await tid('map-position').getAttribute('data-selected')) === 'true' && (await has('map-position-drag-hint')))
  await shot('06-图钉选中')
  b = await pinBox()
  await dragBy(b.x + b.width / 2, b.y + b.height / 3, 80, 50)
  const p1 = await pos()
  check('选中后拖图钉：位置变了，仍在同一张图', p1 !== p0 && p1.includes(await ev('map.current._id')), `${p0} → ${p1}`)
  // 拖到图外：弹回原处
  await page.locator('.map-zoom button').nth(1).click(); await settle(300)
  await page.locator('.map-zoom button').nth(1).click(); await settle(500)
  b = await pinBox()
  const c2 = await canvasBox()
  await dragBy(b.x + b.width / 2, b.y + b.height / 3, c2.x + 6 - (b.x + b.width / 2), c2.y + 6 - (b.y + b.height / 3))
  const b2 = await pinBox()
  check('拖到图外：位置不变、图钉弹回原处', (await pos()) === p1 && Math.abs(b2.x - b.x) < 3 && Math.abs(b2.y - b.y) < 3, `${JSON.stringify(b)} ${JSON.stringify(b2)}`)
  const cb3 = await canvasBox()
  await page.mouse.click(cb3.x + cb3.width * 0.8, cb3.y + cb3.height * 0.2); await settle(400)
  check('点空白：取消选中', (await page.locator('.map-pin--selected').count()) === 0)
  await tid('map-fit').click(); await settle(400)

  // ───── 5 界面态：切页面 / 关窗口 / 刷新后都在 ─────
  await tid('map-tool-fx-draw').click(); await settle(300)
  await tid('map-workbench-fold').click(); await settle(300)
  await ev(`map.select('fixture', 'b')`); await settle(300)
  await tid('map-detail-tab-links').click(); await settle(300)
  await tid('map-left-tab-fx-tab').click(); await settle(300)
  await tid('map-left-search').fill('2'); await settle(300)
  await tid('map-left-search').fill(''); await settle(200)
  await tid('map-left-body').evaluate((el) => { el.scrollTop = 260 }); await settle(500)
  const before = await uiSnap()
  check('准备好的界面态：工具开着 + 工作台压条 + 详情「关联」+ 假标签滚到 260', before.dom.tool === 'true' && before.dom.folded === 'true' && before.dom.detail === '测试地点乙' && before.dom.tab === 'links' && before.dom.scroll > 200, JSON.stringify(before.dom))
  await shot('07-界面态-准备')
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(600)
  await toMap()
  const afterPage = await uiSnap()
  check('切到「人物」再回来：界面态全在（含滚动位置）', JSON.stringify(afterPage) === JSON.stringify(before), JSON.stringify(afterPage.dom))
  await page.locator('.trpg-window [aria-label="收起助手"]').click(); await settle(500)
  check('点 × 收起插件窗口', !(await windowOpen()))
  await page.locator('.trpg-ball').click(); await settle(900)
  const afterClose = await uiSnap()
  check('关掉插件窗口再打开：停在地图页，界面态全在', (await has('map-page')) && JSON.stringify(afterClose) === JSON.stringify(before), JSON.stringify(afterClose.dom))
  await page.reload(); await boot(); await toMap(); await settle(600)
  const afterReload = await uiSnap()
  check('刷新页面后：界面态全在', JSON.stringify(afterReload) === JSON.stringify(before), JSON.stringify(afterReload.dom))
  await ev(`map.clearSelection()`); await tid('map-tool-exit').click(); await settle(300)

  // ───── 6 中档左栏盖出、关窗口回来还盖着；窄档悬窗 / 细条 ─────
  let w = await mapWidthTo(600)
  check('中档（约 600）', (await lay()) === 'mid', String(w))
  await page.locator('.map-stage [data-testid="map-ear-left"]').click(); await settle(300)
  check('中档：左栏盖出', (await page.locator('[data-testid="map-left"][data-overlay="true"]').count()) === 1)
  await page.locator('.trpg-window [aria-label="收起助手"]').click(); await settle(400)
  await page.locator('.trpg-ball').click(); await settle(900)
  check('关窗口再打开：盖出来的左栏还盖着（没被当成换档收回）', (await page.locator('[data-testid="map-left"][data-overlay="true"]').count()) === 1)
  await page.locator('.map-side--left [data-testid="map-ear-left"]').click(); await settle(300)
  await tid('map-tool-fx-draw').click(); await settle(300)
  check('中档：工作台仍贴画布底', (await has('map-workbench')) && !(await tid('map-workbench').getAttribute('data-float')))
  await shot('08-中档-工作台')
  w = await mapWidthTo(400)
  check('窄档（约 400）：工作台变成浮在画布上的悬窗，带 ⌄ 和 ×，没有 [完成]', (await lay()) === 'stack' && (await tid('map-workbench').getAttribute('data-float')) === 'true' && (await has('map-workbench-close')) && !(await has('map-workbench-done')), `${await lay()} ${w}`)
  // 药丸常驻带字（驾驶员 12-16，取代 A1 预览的「窄档只图标」）；放不下时缩放列挪到药丸下面，两者不叠
  check('窄档：工具药丸仍带字，且不叠右上缩放列', (await tid('map-tool-fx-draw').innerText()).trim().length > 0 && await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; const a = r.querySelector('[data-testid="map-toolbar"]').getBoundingClientRect(); const z = r.querySelector('.map-zoom')?.getBoundingClientRect(); return !z || !(a.left < z.right && z.left < a.right && a.top < z.bottom && z.top < a.bottom) }))
  await shot('09-窄档-悬窗')
  await tid('map-workbench-fold').click(); await settle(300)
  const hf = (await tid('map-workbench').boundingBox()).height
  check('悬窗收起只剩标题条（窄档按钮按触摸尺寸，约 46px）', hf <= 50 && !(await tid('fx-bench-body').isVisible()), String(hf))
  await tid('map-workbench-close').click(); await settle(300)
  check('悬窗 × = 关工作台并退出工具', !(await has('map-workbench')) && (await ev('map.ui.tool')) === null)
  await ev(`map.select('fixture', 'a')`); await settle(300)
  check('窄档：下栏是详情', (await has('map-detail')))
  await tid('map-bottom-toggle').click(); await settle(300)
  check('窄档：下栏压成一条写「详情 · 测试地点甲」', (await tid('map-bottom-strip').innerText()).includes('详情 · 测试地点甲'))
  await shot('10-窄档-细条详情')
  await tid('map-bottom-toggle').click(); await settle(300)
  await ev(`map.clearSelection()`)
  w = await mapWidthTo(1100); await settle(400)

  // ───── 8 UNIT 3 补的外壳：画布图层登记表 / 详情顶部提示 / 横幅 / 顶栏搜索 ─────
  const box = page.locator('[data-testid="map-canvas"] .fx-canvas-box')
  check('假画布图层装上了（只有一个，没有重复装）', (await box.count()) === 1)
  const bb = await box.boundingBox()
  await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await settle(400)
  check('点画布上的假方块：选中乙，右栏详情', (await ev('JSON.stringify(map.ui.selected && [map.ui.selected.kind, map.ui.selected.id])')) === '["fixture","b"]' && (await tid('map-detail-name').innerText()) === '测试地点乙')
  check('详情顶部提示条（种类登记的 notice）', (await tid('map-detail-notice').innerText()).includes('所属分类已隐藏'))
  await tid('map-detail-notice-action').click(); await settle(300)
  check('点提示条按钮：动作执行、提示消失', (await page.evaluate(() => window.__mapShellFixture.noticeDone)) === true && !(await has('map-detail-notice')))
  await page.mouse.click(bb.x + bb.width + 160, bb.y + bb.height + 160); await settle(400)
  check('点方块外的空白：取消选中', (await ev('map.ui.selected')) === null)
  check('没有横幅', !(await has('map-banner')))
  await page.evaluate(() => { window.__mapShellFixture.banner = true }); await settle(300)
  // P8-3 A1（驾驶员 12-16）：图层报的问题不再上画布，只在左栏这张图的 [!] 小窗里；左栏收着时左耳标带警告点
  check('图层报画不出来：画布上不出横幅', !(await has('map-banner')))
  if (!(await page.locator('[data-testid="map-left"]').count())) { check('左栏收着：左耳标带警告点', await has('map-ear-warn')); await tid('map-ear-left').first().click(); await settle(400) }
  const prevTab = await ev('map.ui.leftTab')
  await tid('map-left-tab-maps').click(); await settle(300) // [!] 在「地图」标签的树里
  await page.locator('[data-testid="map-left"] [data-testid="map-row-bad"]').first().click(); await settle(400)
  check('左栏这张图的 [!] 小窗：写明画不出来，带图层登记的按钮', (await tid('issue-popover').innerText()).includes('画不出来') && (await page.locator('[data-testid="issue-popover"] [data-testid="map-issue-fix"]').count()) === 1)
  await shot('12-左栏警告小窗')
  await page.locator('[data-testid="issue-popover"] [data-testid="map-issue-fix"]').click(); await settle(300)
  check('点小窗按钮：动作执行、[!] 消失', (await page.evaluate(() => window.__mapShellFixture.banner)) === false && !(await page.locator('[data-testid="map-left"] [data-testid="map-row-bad"]').count()))
  await ev(`(map.ui.leftTab = ${JSON.stringify(prevTab)}, 0)`); await settle(200)
  check('顶栏搜索框出现（登记了来源）', (await page.locator('.map-top__search').count()) === 1)
  await page.locator('.map-top__search input').click(); await page.locator('.map-top__search input').fill('测试地点'); await settle(400)
  await page.getByRole('option', { name: /测试地点甲/ }).click(); await settle(600)
  // 居中到 (90, 90)：靠近图边时 Leaflet 按图边界限位，只要求那个点进了画布可见范围（假方块 40–140 包着它）
  const cvb = await tid("map-canvas").boundingBox(), fb = await box.boundingBox()
  const fx = fb.x + fb.width / 2, fy = fb.y + fb.height / 2
  check('搜索选中：右栏详情 = 甲，画布移到它（点在可见范围里）', (await ev('map.ui.selected?.id')) === 'a' && fx > cvb.x && fx < cvb.x + cvb.width && fy > cvb.y && fy < cvb.y + cvb.height, JSON.stringify({ cvb, fb }))
  await ev(`map.clearSelection()`)
  await ev(`map.open(map.scenes.find(s => s.name === '空白图')._id)`); await settle(400)
  check('空白图：没有画布，也没有假方块', !(await has('map-canvas')) && (await box.count()) === 0)
  await ev(`map.open(map.scenes.find(s => s.name === '城')._id)`); await settle(700)
  check('回到「城」：假方块重新装上，仍只有一个', (await box.count()) === 1)

  // ───── 7 弹窗仍在最上层（工作台开着时） ─────
  await tid('map-tool-fx-draw').click(); await settle(300)
  await tid('map-import-btn').click(); await settle(500)
  const onTop = await page.evaluate(() => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot
    const card = root.querySelector('.trpg-modal__title').closest('[role="dialog"]') ?? root.querySelector('.trpg-modal__title').parentElement.parentElement
    const r = card.getBoundingClientRect()
    return [[r.left + 12, r.top + 20], [r.right - 12, r.top + 20], [r.left + 12, r.bottom - 20], [r.right - 12, r.bottom - 20]].every(([x, y]) => card.contains(root.elementFromPoint(x, y)))
  })
  check('工作台开着时打开导入弹窗：弹窗四角都在最上层', onTop)
  // P8-L 起 [+ 导入] = 地图管理里推进的二级页：第一下 Esc 退回地图管理，第二下关掉整个弹窗（工具一直开着）
  await page.keyboard.press('Escape'); await settle(400)
  const backToManage = (await modal.count()) === 1 && (await tid('map-manage').count()) === 1 && (await ev('map.ui.tool')) === 'fx-draw'
  await page.keyboard.press('Escape'); await settle(400)
  check('弹窗开着时按 Esc：关的是弹窗（二级页先退回地图管理），工具还开着', backToManage && (await modal.count()) === 0 && (await ev('map.ui.tool')) === 'fx-draw')
  await tid('map-tool-exit').click(); await settle(300)
  await shot('11-宽屏-收尾')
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
