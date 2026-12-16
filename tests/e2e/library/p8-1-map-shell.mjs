// P8-1 地图壳与地图树（Chrome / WebKit）：执行文档 docs/handoff/P8-1_地图壳与地图树_执行文档.md §5 第 7 步、§6.2。
// 起手态 → 新建空白 → 队伍在这张图 → 导入图片 → 三级树（设置里改上级 + ⋯ 新建子地图）→ 加楼层 / 设玩家版 / 楼层条 → 全知 / 限知
// → 切页面回来状态在 → 删中间层（下级上移）→ 存档 → 刷新后还在 → 底图丢了的提示；宽 / 中 / 窄三档（拖插件窗口）+ 用户收起的栏不自己弹出。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-1-map-shell.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}/work/p8-1/shots-${engine}`
await mkdir(shots, { recursive: true })
const IMG = `${root}/work/p8-1/gen/waterdeep-test.png` // 3000×4524，第 0 步生成的测试底图
const IMG2 = `${root}/tests/fixtures/p8-1-floor.svg`
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-1-map-shell'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const be = p._s.get('app').svc().backend; return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
/** P8-L1 起本战役导入默认「收进地图库」；这套老测试测的是本分支的图 → 有「存到哪里」就选「只放本分支」。 */
const branchOnly = async () => { const b = page.locator('[data-testid="map-owner-branch"]'); if (await b.count()) await b.last().check() }
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const pe = () => page.evaluate(() => document.body.style.pointerEvents)
const modal = page.locator('.trpg-modal')
const tree = page.locator('[data-testid="map-tree"]')
const row = (name) => tree.locator('.map-row', { has: page.locator('.map-row__label', { hasText: new RegExp(`^${name}$`) }) })
/** 下拉：真点选项，等稳定再读，确认弹层关了（开发规范 §5.3）。 */
async function pickSelect(testid, label) {
  await page.locator(`[data-testid="${testid}"]`).click(); await settle(250)
  await page.locator('.trpg-select-item', { hasText: label }).first().click(); await settle(400)
  return (await pe()) === ''
}
async function waitMapReady() { await page.waitForFunction(`(() => { const p = ${pinia}; return !!p._s.get('map') })()`) }

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  // 插件窗口拉宽到 1248：地图页 ≥820 才是三栏（紧凑布局在后面「屏宽」一节测）
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '地图壳测试', codeSet: 'cn' }))
    await be.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  const navNames = await page.locator('.trpg-window nav .trpg-nav').allInnerTexts()
  check('侧栏顺序：首页 / 人物 / 地图 / 骰盘 …（地图在人物后面）', navNames.map((s) => s.trim()).join(',').startsWith('首页,人物,地图'), navNames.join(','))
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(600)
  await waitMapReady()
  check('起手态：两张卡（导入本地图片 / 新建空白地图），没有 5etools 卡', (await page.locator('[data-testid="map-start"] .map-card').count()) === 2)
  // UNIT 3（驾驶员 12-12）：没数据时「要素」标签也在（里面是 [导入数据]）；UNIT 7 起 [笔记] 也一直在（里面是 [＋笔记]，笔记不住在某张图里）
  check('没有数据的控件不画：没有顶栏②工具条；左栏 [地图][要素][笔记]', (await page.locator('[data-testid="map-toolbar"]').count()) === 0 && (await page.locator('.map-tab').allInnerTexts()).map((t) => t.trim()).join(',') === '地图,要素,笔记')
  await shot('01-起手态')

  // 新建空白地图
  await page.locator('[data-testid="map-start-blank"]').click(); await settle(400)
  check('新建弹窗打开（只有一个弹窗）', (await modal.count()) === 1)
  await page.locator('[data-testid="map-name"]').fill('旧仓库')
  await branchOnly()
  await page.locator('[data-testid="map-submit"]').click()
  await page.locator('[data-testid="map-blank"]').waitFor({ timeout: 60_000 })
  check('空白地图：占位 + 导入底图按钮', (await page.locator('[data-testid="map-blank"]').innerText()).includes('还没有底图'))
  const blankScene = await ev(`map.current`)
  check('存的是官方 Scene：有官方默认楼层（没有底图）', blankScene.levels?.length === 1 && !blankScene.levels[0].background?.src && blankScene.initialLevel === blankScene.levels[0]._id, JSON.stringify(blankScene.levels))
  check('官方默认楼层名是中文（小窗核心中文已加载）', /[一-鿿]/.test(blankScene.levels?.[0]?.name ?? ''), blankScene.levels?.[0]?.name)
  check('空白地图：没有 [队伍在这张图里]；我的位置放置按钮是灰的并说明要先导入底图', (await page.locator('[data-testid="map-party-here"]').count()) === 0 && await page.locator('[data-testid="map-position-place"]').isDisabled() && (await page.locator('[data-testid="map-position-blocker"]').innerText()).includes('导入底图'))
  check('顶栏没有搜索框（这张图里还没有可搜的东西）', (await page.locator('.map-search').count()) === 0)
  await shot('02-空白地图-不能放位置')

  // 导入图片 → 顶层「深水城」
  // P8-L 重构：顶栏 [+导入] 进「导入与跨战役同步」；图片导入页从左栏 [+] → 导入地图文件… 直达
  await page.locator('[data-testid="map-new-top"]').click(); await settle(300)
  await page.locator('.trpg-dropdown__item', { hasText: '导入地图文件' }).first().click(); await settle(400)
  // P8-F3 前端①：四项在拖放区上方，先填名字再选文件 → 工作台预览 → [确认导入]
  await page.locator('[data-testid="map-name"]').fill('深水城')
  await branchOnly()
  await page.locator('[data-testid="map-file"]').setInputFiles(IMG)
  await page.locator('[data-testid="map-plan-summary"]').waitFor({ timeout: 60_000 })
  check('认出：图片 · 尺寸 3000×4524', (await page.locator('[data-testid="map-plan-file"]').first().innerText()).includes('3000×4524'))
  await page.locator('[data-testid="map-plan-place"]').click()
  await page.locator('[data-testid="map-canvas"] img.leaflet-image-layer').waitFor({ timeout: 60_000 })
  await settle(800)
  const img = await page.locator('[data-testid="map-canvas"] img.leaflet-image-layer').evaluate((el) => ({ w: el.naturalWidth, h: el.naturalHeight, src: el.src.slice(0, 5) }))
  check('画布显示底图（图片从本机图片库来，原图尺寸）', img.w === 3000 && img.h === 4524 && img.src === 'blob:', JSON.stringify(img))
  const wd = await ev(`map.current`)
  check('底图在官方楼层 background.src，场景尺寸 = 图片尺寸', /^trpg-asset\/[0-9a-f]{64}\.png$/.test(wd.levels[0].background.src) && wd.width === 3000 && wd.height === 4524, JSON.stringify({ src: wd.levels[0].background.src, w: wd.width }))
  await shot('03-导入深水城')
  // 缩放按钮、看全图
  const z0 = await page.locator('[data-testid="map-zoom-text"]').innerText()
  await page.getByRole('button', { name: '放大' }).click(); await settle(500)
  const z1 = await page.locator('[data-testid="map-zoom-text"]').innerText()
  await page.locator('[data-testid="map-fit"]').click(); await settle(500)
  const z2 = await page.locator('[data-testid="map-zoom-text"]').innerText()
  check('缩放按钮 / 看全图', z0 !== z1 && z2 === z0, `${z0} → ${z1} → ${z2}`)
  const onTop = await page.evaluate(() => { const r = document.getElementById('trpg-assistant-root').shadowRoot; return [...r.querySelectorAll('.map-zoom button')].every((b) => { const x = b.getBoundingClientRect(); const top = r.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2); return !!top && b.contains(top) }) })
  check('角上的缩放按钮在地图图层上面（没被底图盖住）', onTop)

  // 我的位置：右栏 [在地图上放置] → 点画布
  const clickCanvas = async (fx = 0.5, fy = 0.5) => { const b = await page.locator('[data-testid="map-canvas"]').boundingBox(); await page.mouse.click(b.x + b.width * fx, b.y + b.height * fy) }
  await page.locator('[data-testid="map-position-place"]').click(); await settle(300)
  check('放置模式：画布顶部出现提示条', (await page.locator('[data-testid="map-guide"]').innerText()).includes('Esc 取消'))
  await clickCanvas(0.5, 0.6); await settle(700)
  const pos1 = await ev(`camp.workspace.data.map.positions`)
  check('点画布放下我的位置：记 图 + 层 + 点（点在图里）', pos1.length === 1 && pos1[0].who === 'party' && pos1[0].scene === wd._id && pos1[0].level === wd.levels[0]._id && pos1[0].point && pos1[0].point.x > 0 && pos1[0].point.x < 3000 && pos1[0].point.y > 0 && pos1[0].point.y < 4524, JSON.stringify(pos1))
  check('图钉画在画布上，提示条消失，右栏显示「深水城」', (await page.locator('[data-testid="map-canvas"] .map-pin').count()) === 1 && (await page.locator('[data-testid="map-guide"]').count()) === 0 && (await page.locator('[data-testid="map-position-where"]').innerText()).includes('深水城'))
  await page.locator('[data-testid="map-position-move"]').click(); await settle(300)
  await page.keyboard.press('Escape'); await settle(400)
  check('[移动] 后按 Esc：退出放置，位置不变', (await page.locator('[data-testid="map-guide"]').count()) === 0 && JSON.stringify(await ev(`camp.workspace.data.map.positions`)) === JSON.stringify(pos1))
  await shot('03b-我的位置')

  // 新建「托瑞尔」，在设置里把深水城挂到它下面（下拉真点）
  await page.locator('[data-testid="map-new-top"]').click(); await settle(300)
  await page.locator('.trpg-dropdown').getByText('新建空白地图…').click(); await settle(300)
  await page.locator('[data-testid="map-name"]').fill('托瑞尔')
  await branchOnly()
  await page.locator('[data-testid="map-submit"]').click(); await page.locator('[data-testid="map-blank"]').waitFor({ timeout: 60_000 })
  await row('深水城').locator('[data-testid="map-row-more"]').click(); await settle(250)
  await page.locator('.trpg-dropdown__item', { hasText: '地图编辑' }).click(); await settle(500)
  check('[⋯] 地图编辑 = 右栏 [设置] 首屏，弹层关闭后点击恢复（7b）', (await page.locator('[data-testid="map-detail"] [data-testid="map-settings"]').count()) === 1 && (await pe()) === '')
  check('设置里改上级：真点「托瑞尔」，弹层关闭', await pickSelect('map-settings-parent', '托瑞尔'))
  await page.waitForFunction(`(() => { const p = ${pinia}; const m = p._s.get('map'); const s = m.scenes.find(x => x.name === '深水城'); return s?.flags?.['trpg-assistant']?.parent })()`, null, { timeout: 30_000 })
  await page.locator('[data-testid="map-detail-close"]').click(); await settle(300)
  // ⋯ 新建子地图：呵欠门旅店（导入图片）
  await row('深水城').locator('[data-testid="map-row-more"]').click(); await settle(250)
  await page.locator('.trpg-dropdown__item', { hasText: '新建子地图' }).click(); await settle(400)
  await page.locator('[data-testid="map-name"]').fill('呵欠门旅店')
  await branchOnly()
  await page.locator('[data-testid="map-file"]').setInputFiles(IMG2); await page.locator('[data-testid="map-plan-summary"]').waitFor({ timeout: 60_000 })
  await page.locator('[data-testid="map-plan-place"]').click()
  await page.waitForFunction(`(() => { const p = ${pinia}; return p._s.get('map').current?.name === '呵欠门旅店' })()`, null, { timeout: 60_000 }); await settle(800)
  const crumbs = await page.locator('.map-crumb').allInnerTexts()
  check('三级树 + 面包屑：默认地图集 › 托瑞尔 › 深水城 › 呵欠门旅店（第一级是地图集）', crumbs.join('>') === '默认地图集>托瑞尔>深水城>呵欠门旅店', crumbs.join('>'))
  check('没有子图的图不出现 ▾', (await page.locator('[data-testid="map-subtree"]').count()) === 0)
  await page.locator('.map-crumb', { hasText: '托瑞尔' }).click(); await settle(400)
  check('面包屑点上级回退', (await ev('map.current.name')) === '托瑞尔')
  await page.locator('[data-testid="map-subtree"]').click(); await settle(300)
  const subs = (await page.locator('.trpg-dropdown__item').allInnerTexts()).map((x) => x.trim())
  check('▾ 只列托瑞尔下面的子图（按层级）', subs.join('>') === '深水城>呵欠门旅店', subs.join('>'))
  await page.locator('.trpg-dropdown__item', { hasText: '呵欠门旅店' }).click(); await settle(600)
  check('点 ▾ 里的子图就打开它，弹层关闭', (await ev('map.current.name')) === '呵欠门旅店' && (await pe()) === '')

  // 楼层：加一层（带图）、设玩家版
  await row('呵欠门旅店').locator('[data-testid="map-row-more"]').click(); await settle(250)
  await page.locator('.trpg-dropdown__item', { hasText: '地图编辑' }).click(); await settle(500)
  await page.locator('[data-testid="map-add-level"]').click()
  await page.locator('[data-testid="map-settings-file"]').setInputFiles(IMG)
  await page.waitForFunction(`(() => { const p = ${pinia}; return p._s.get('map').current?.levels?.length === 2 })()`, null, { timeout: 60_000 }); await settle(600)
  const levelRows = page.locator('[data-testid="map-levels"] .map-level')
  check('设置里楼层两层，高的（新加的）在上', (await levelRows.count()) === 2)
  // 下面那层（第一层）设玩家版
  await levelRows.nth(1).getByRole('button', { name: '设玩家版' }).click()
  await page.locator('[data-testid="map-settings-file"]').setInputFiles(IMG)
  await page.waitForFunction(`(() => { const p = ${pinia}; return p._s.get('map').current?.levels?.some(l => l.flags?.['trpg-assistant']?.playerImage) })()`, null, { timeout: 60_000 })
  // 楼层改名：上面那层叫 2F
  const nameInput = levelRows.nth(0).locator('input')
  await nameInput.fill('2F'); await nameInput.press('Enter')
  await page.waitForFunction(`(() => { const p = ${pinia}; return p._s.get('map').current?.levels?.some(l => l.name === '2F') })()`, null, { timeout: 30_000 })
  await page.locator('[data-testid="map-detail-close"]').click(); await settle(500)
  const floorBtns = page.locator('[data-testid="map-floors"] button')
  check('右下楼层条出现，两层，高的在上', (await floorBtns.count()) === 2 && (await floorBtns.nth(0).innerText()).trim() === '2F')
  await shot('04-旅店-两层-楼层条')
  await floorBtns.nth(1).click(); await settle(600)
  const lowerId = await ev(`map.level._id`)
  const fullSrc = await page.locator('[data-testid="map-canvas"] img.leaflet-image-layer').getAttribute('src')
  await page.locator('[data-testid="map-sight"]').click(); await settle(250); await page.locator('.trpg-select-item', { hasText: '限知' }).first().click(); await settle(800)
  const limitedSrc = await page.locator('[data-testid="map-canvas"] img.leaflet-image-layer').getAttribute('src')
  check('限知：这层显示玩家版（换了图）', fullSrc && limitedSrc && fullSrc !== limitedSrc, `${fullSrc} / ${limitedSrc}`)
  await floorBtns.nth(0).click(); await settle(600)
  check('限知 + 没有玩家版的层：显示底图并提示', (await page.locator('[data-testid="map-no-player"]').count()) === 1)
  await page.locator('[data-testid="map-sight"]').click(); await settle(250); await page.locator('.trpg-select-item', { hasText: '全知' }).first().click(); await settle(300)
  await floorBtns.nth(1).click(); await settle(400)
  // 我的位置挪到旅店 1F；换到 2F 图钉不画；◎ 回到 1F
  await page.locator('[data-testid="map-position-move"]').click(); await settle(300)
  await clickCanvas(0.5, 0.5); await settle(700)
  const pos2 = await ev(`camp.workspace.data.map.positions[0]`)
  const innId = await ev('map.current._id')
  check('[移动] 再点画布：位置挪到旅店 1F', pos2.scene === innId && pos2.level === lowerId && !!pos2.point, JSON.stringify(pos2))
  await floorBtns.nth(0).click(); await settle(600)
  check('换到 2F：图钉不画（位置在 1F）', (await page.locator('[data-testid="map-canvas"] .map-pin').count()) === 0)
  await page.locator('[data-testid="map-locate"]').click(); await settle(900)
  check('右下 ◎：回到我所在的那层，图钉出现', (await ev('map.level._id')) === lowerId && (await page.locator('[data-testid="map-canvas"] .map-pin').count()) === 1)

  // 星标 12-12 晚去掉（地图集管理接替跨图快切，见 p8-u2a-atlas）
  check('没有星标按钮和星标区', (await page.locator('.map-row__star, [data-testid="map-stars"]').count()) === 0)
  await page.locator('[data-testid="map-left-search"]').fill('深水'); await settle(400)
  // B1：搜索 = 在树里过滤，命中的图高亮、连同上级一起展开
  const found = await page.locator('[data-testid="map-tree"] .map-tnode__hit').allInnerTexts()
  check('地图树里搜地图名：命中的字高亮，命中的是深水城', found.length === 1 && found[0] === '深水' && (await page.locator('[data-testid="map-tree"] [data-node^="S|"] .map-row__label', { hasText: '深水城' }).count()) === 1, found.join(' | '))
  await page.locator('[data-testid="map-left-search"]').fill(''); await settle(300)

  // 切页面再回来：当前图、楼层还在
  const before = await ev(`({ scene: map.current._id, level: map.level._id, cam: map.local.cameras[map.current._id] })`)
  await page.locator('.trpg-window nav').getByRole('button', { name: '首页', exact: true }).click(); await settle(500)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(900)
  const after = await ev(`({ scene: map.current._id, level: map.level._id, cam: map.local.cameras[map.current._id] })`)
  check('切页面回来：同一张图、同一层、镜头还在', before.scene === after.scene && after.level === lowerId && JSON.stringify(before.cam) === JSON.stringify(after.cam), JSON.stringify({ before, after }))

  // 删中间层「深水城」：确认页列影响，旅店上移到托瑞尔
  await row('深水城').locator('[data-testid="map-row-more"]').click(); await settle(250)
  await page.locator('.trpg-dropdown__item', { hasText: '从本战役移出' }).click(); await settle(500)
  const confirmText = await modal.innerText()
  check('删除确认列出上移的下级', confirmText.includes('上移到「托瑞尔」') && confirmText.includes('呵欠门旅店'), confirmText.slice(0, 200))
  const covered = await page.evaluate(() => { const r = document.getElementById('trpg-assistant-root').shadowRoot; const m = r.querySelector('.trpg-modal'); const b = m.getBoundingClientRect(); const top = r.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!top && m.contains(top) })
  check('删除确认弹窗在地图上面（地图图层不盖住弹窗）', covered)
  await shot('10-删除确认')
  await modal.getByRole('button', { name: '删除', exact: true }).click()
  await page.waitForFunction(`(() => { const p = ${pinia}; return !p._s.get('map').scenes.some(s => s.name === '深水城') })()`, null, { timeout: 30_000 }); await settle(500)
  const inn = await ev(`(() => { const s = map.scenes.find(x => x.name === '呵欠门旅店'); const t = map.scenes.find(x => x.name === '托瑞尔'); return { parent: s.flags['trpg-assistant'].parent, top: t._id } })()`)
  check('删中间层：下级上移一级（旅店挂到托瑞尔下）', inn.parent === inn.top, JSON.stringify(inn))

  // 存档 → 刷新 → 还在
  const saved = await ev(`camp.save()`)
  const snap = await ev(`({ schema: camp.workspace.schemaVersion, scenes: camp.workspace.data.map.scenes.length, dirty: camp.dirty })`)
  check('保存存档：存档第 12 版起（P8-F 起 13）、地图三张、存完不再显示「有改动」', saved !== false && snap.schema >= 12 && snap.scenes === 3 && snap.dirty === false, JSON.stringify(snap))
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(600)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(1200)
  const reloaded = await ev(`({ names: map.scenes.map(s => s.name).sort(), current: map.current?.name, party: map.partyScene?.name })`)
  check('刷新后：地图、当前图、队伍位置都还在', reloaded.names.join(',') === ['呵欠门旅店', '托瑞尔', '旧仓库'].sort().join(',') && reloaded.current === '呵欠门旅店' && reloaded.party === '呵欠门旅店', JSON.stringify(reloaded))

  // 底图丢了：删掉图片库里旅店底图那张，再打开
  await ev(`(async () => { const s = map.scenes.find(x => x.name === '呵欠门旅店'); const src = s.levels.find(l => !l.flags?.['trpg-assistant']?.playerImage)?.background?.src ?? s.levels[0].background.src; const hash = src.split('/')[1].split('.')[0]; await p._s.get('app').svc().db.blobs.delete(hash) })()`)
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(600)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(1200)
  const floorsNow = page.locator('[data-testid="map-floors"] button')
  for (let i = 0; i < await floorsNow.count(); i++) { await floorsNow.nth(i).click(); await settle(700); if (await page.locator('[data-testid="map-missing"]').count()) break }
  check('底图丢了：显示「底图找不到了」，地图和楼层都还在', (await page.locator('[data-testid="map-missing"]').count()) === 1 && (await ev('map.levels.length')) === 2)
  await shot('11-底图找不到')
  // 屏宽三档（驾驶员 12-12 第二次修订）：只看地图页自己的宽度。宽 ≥720 三栏；中 440–719 左栏收成耳标、右栏照旧；窄 <440 右栏挪到下面。
  // 像用户一样拖插件窗口右下角改宽度；用户收起的栏不会被程序自己弹出来。
  const lay = () => page.locator('[data-testid="map-page"]').getAttribute('data-layout')
  const has = async (testid) => (await page.locator(`[data-testid="${testid}"]`).count()) > 0
  const mapW = () => page.locator('[data-testid="map-page"]').evaluate((el) => Math.round(el.getBoundingClientRect().width))
  async function mapWidthTo(target) {
    for (let k = 0; k < 3; k++) {
      const now = await mapW(); const d = target - now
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
  check('宽档（地图页 ≥720）：三栏都开着', (await lay()) === 'wide' && (await has('map-left')) && (await has('map-right')), `${await lay()} ${await mapW()}`)
  await shot('05-宽屏')
  await page.locator('.map-side--right [data-testid="map-ear-right"]').click(); await settle(400)
  check('宽档：耳标收起右栏', !(await has('map-right')))
  let w = await mapWidthTo(600)
  check('中档（地图页约 600）：左栏自己收成耳标，右栏还在右边（用户收起的仍收着），没有 [目录] 按钮', (await lay()) === 'mid' && !(await has('map-left')) && (await has('map-ear-left')) && !(await has('map-right')) && (await has('map-ear-right')) && !(await has('map-bottom')) && !(await has('map-drawer-btn')), `${await lay()} ${w}`)
  await page.locator('[data-testid="map-ear-right"]').click(); await settle(400)
  check('中档：点耳标打开右栏，右栏在画布右边', (await has('map-right')) && !(await has('map-bottom')))
  await shot('06-中档')
  await page.locator('.map-stage [data-testid="map-ear-left"]').click(); await settle(400)
  check('中档：点左耳标，地图目录盖在画布上', (await page.locator('[data-testid="map-left"][data-overlay="true"]').count()) === 1)
  await shot('07-中档-左栏盖出')
  await page.locator('.map-side--left [data-testid="map-ear-left"]').click(); await settle(300)
  check('中档：再点耳标收回', !(await has('map-left')))
  w = await mapWidthTo(400)
  check('窄档（地图页约 400）：右栏挪到画布下面，左栏仍是耳标', (await lay()) === 'stack' && !(await has('map-right')) && (await page.locator('[data-testid="map-bottom"] [data-testid="map-position"]').count()) === 1 && (await has('map-ear-left')), `${await lay()} ${w}`)
  await shot('08-窄档-下栏')
  await page.locator('[data-testid="map-bottom-toggle"]').click(); await settle(400)
  check('窄档：下栏压成一条', (await page.locator('[data-testid="map-bottom"] [data-testid="map-position"]').count()) === 0 && (await page.locator('[data-testid="map-bottom"]').innerText()).includes('我的位置'))
  await shot('08b-窄档-下栏压成一条')
  w = await mapWidthTo(1100)
  check('拉回宽档：左右栏都回来（用户没收起它们）', (await lay()) === 'wide' && (await has('map-left')) && (await has('map-right')), `${await lay()} ${w}`)
  await page.locator('.map-side--left [data-testid="map-ear-left"]').click(); await settle(300)
  await mapWidthTo(600); await mapWidthTo(1100)
  check('宽档收起左栏 → 缩窄 → 再拉宽：左栏还是收着（不自己弹出）', (await lay()) === 'wide' && !(await has('map-left')) && (await has('map-ear-left')))
  await page.locator('.map-stage [data-testid="map-ear-left"]').click(); await settle(300)
  await mapWidthTo(400)
  check('再回窄档：下栏还是压着、左栏没自己盖出来', (await page.locator('[data-testid="map-bottom"] [data-testid="map-position"]').count()) === 0 && !(await has('map-left')))
  await page.locator('[data-testid="map-bottom-toggle"]').click(); await settle(300)
  await page.setViewportSize({ width: 390, height: 844 }); await settle(900)
  check('手机宽 390：窄档 + 面包屑只显示当前图和回上一级', (await lay()) === 'stack' && (await page.locator('[data-testid="map-page"]').getAttribute('data-narrow')) === 'true' && (await page.locator('.map-crumb:not(.map-crumb--up)').count()) === 1 && (await has('map-crumb-up')))
  await shot('09-手机')
  await page.locator('.map-stage [data-testid="map-ear-left"]').click(); await settle(400)
  check('手机：左耳标盖出地图目录', (await page.locator('[data-testid="map-left"][data-overlay="true"]').count()) === 1)
  await shot('09b-手机-目录')

} catch (e) {
  check('没有中途出错', false, String(e?.stack ?? e).slice(0, 800))
  await shot('fail').catch(() => undefined)
} finally {
  check('页面没有报错', pageErrors.length === 0, pageErrors.join(' | '))
  await writeFile(`${shots}/result.json`, JSON.stringify({ engine, results, pageErrors }, null, 1))
  const failed = results.filter((r) => !r.ok)
  console.log(failed.length ? `✘ ${failed.length} 项没过` : 'ALL PASS')
  clearTimeout(killer)
  await ctx.close(); server.close()
  process.exit(failed.length ? 1 : 0)
}
