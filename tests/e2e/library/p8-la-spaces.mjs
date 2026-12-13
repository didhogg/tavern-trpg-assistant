// P8-L1 L-A 双空间与地图库日常（Chrome / WebKit）：执行文档 docs/handoff/P8-L1_地图库界面_执行文档.md §1.4。
// 没开战役进地图库 → 新建图（自动发布 v1）→ 草稿条撤销 / 重做 / 发布 v2 → 开战役 → 起手三张卡 → 从库整集加入（同名地图集两种选法真点）
// → 单图加入 → 改一处看 ● 和状态胶囊、还原单项 → 已在本分支删除（要素 / 整张图）还原 → [新版] 药丸 → 导入归属两种
// → 待开放菜单项 → 两套管理弹窗 → 切空间刷新记得 → 三档屏宽截图。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-la-spaces.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}/work/p8-la/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-la-spaces'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const lib = p._s.get('mapLibrary'); const app = p._s.get('app'); return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const modal = page.locator('.trpg-modal')
const pe = () => page.evaluate(() => document.body.style.pointerEvents)
const row = (name) => page.locator('[data-testid="map-tree"] .map-row', { has: page.locator('.map-row__label', { hasText: new RegExp(`^${name}$`) }) })
const seg = (name) => tid('map-space').getByRole('button', { name, exact: true })
const toastText = () => page.locator('.trpg-toast').allInnerTexts().then((a) => a.join(' | '))
async function closeModal() { for (let i = 0; i < 4 && (await modal.count()); i++) { await page.locator('.trpg-modal__close').first().click(); await settle(400) } }
const boot = async () => { await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`) }
async function toMap() {
  if (!(await page.evaluate(`${pinia}._s.get('ui').windowOpen`))) { await page.locator('.trpg-ball').click(); await settle(600) }
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(900)
}
/** 下拉菜单：真点选项，等稳定再读，确认弹层关了（开发规范 §5.3）。 */
async function rowMenu(name, label) {
  await row(name).locator('[data-testid="map-row-more"]').click(); await settle(300)
  const items = (await page.locator('.trpg-dropdown__item').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim())
  if (label) await page.locator('.trpg-dropdown__item', { hasText: label }).first().click()
  else await page.keyboard.press('Escape')
  await settle(500)
  return items
}
async function pickSelect(testid, label) {
  await tid(testid).click(); await settle(250)
  await page.locator('.trpg-select-item', { hasText: label }).first().click(); await settle(400)
  return (await pe()) === ''
}
async function confirmOk() { await page.locator('[data-testid="confirm-page"] .trpg-btn--primary, [data-testid="confirm-page"] .trpg-btn--danger').first().click(); await settle(700) }
/** 新建空白图（走导入弹窗；owner = 本战役里选哪种归属）。 */
async function newBlank(name, owner) {
  await tid('map-import-btn').click(); await settle(600)
  if (owner) await tid(`map-owner-${owner}`).check()
  await tid('map-name').fill(name)
  await tid('map-submit').click(); await page.waitForFunction(`!document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('.trpg-modal')`, null, { timeout: 30_000 }); await settle(900)
}
const featureId = (name) => ev(`(() => { for (const l of map.allLayers) { const f = l.features.find(x => x.properties.name === ${JSON.stringify(name)}); if (f) return { layer: l.id, id: f.id, key: l.id + '/' + f.id } } return null })()`)

try {
  await page.goto(url); await boot()
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await boot()
  await toMap()

  // ───── 1 没开战役：地图常驻，直接进地图库 ─────
  check('没开战役：侧栏有「地图」，进来就是地图库（静态徽标）', (await tid('map-space-solo').innerText()).includes('地图库') && (await ev('map.space')) === 'library')
  check('地图库空：只有两张起手卡（没有「从地图库加载」）', (await tid('map-start-library').count()) === 0 && (await tid('map-start-import').count()) === 1 && (await tid('map-start-blank').count()) === 1)
  await page.waitForFunction(`${pinia}._s.get('map').editorState === 'ready'`, null, { timeout: 60_000 })
  check('地图库专用编辑环境启动好了（准备中的徽标消失）', (await tid('map-editor-starting').count()) === 0)
  await shot('01-地图库-空')
  await tid('map-start-blank').click(); await settle(600)
  check('地图库空间导入页不问「存到哪里」', (await tid('map-owner').count()) === 0)
  await tid('map-name').fill('城'); await tid('map-submit').click(); await settle(1500)
  check('地图库里新建：直接发布成 v1（树上写 v1，档案卡写底本 v1）', (await row('城').locator('[data-testid="map-row-version"]').innerText()) === '(v1)' && (await tid('map-base-version').innerText()) === '底本 v1', await tid('map-base-card').innerText().catch(() => ''))
  check('地图库空间：不显示我的位置、限知开关', (await tid('map-position').count()) === 0 && (await tid('map-locate').count()) === 0 && (await page.getByRole('button', { name: '限知', exact: true }).count()) === 0)
  check('面包屑后写版本号', (await tid('map-crumb-version').innerText()) === '(v1)')

  // ───── 2 草稿条：改一处 → 撤销 / 重做 → 发布 v2 ─────
  await ev(`(async () => { map.drawFeature('place', { type: 'Point', coordinates: [120, 120] }, { name: '甲' }); await lib.flush() })()`); await settle(500)
  check('改一处：草稿条「v1 草稿 · 1 项未发布改动」', (await tid('map-draft-text').innerText()) === 'v1 草稿 · 1 项未发布改动', await tid('map-draft-text').innerText())
  check('地图库空间画图工作台不放第二套撤销', (await tid('map-draw-undo').count()) === 0)
  await tid('map-draft-undo').click(); await settle(500)
  check('[↶] 撤销草稿：没有未发布改动了', (await tid('map-draft-text').innerText()) === 'v1 · 没有未发布改动')
  await tid('map-draft-redo').click(); await settle(500)
  check('[↷] 重做草稿：改动回来', (await tid('map-draft-text').innerText()).includes('1 项未发布改动'))
  await row('城').locator('.map-row__name').focus()
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+z' : 'Control+z'); await settle(500)
  const afterKey = await tid('map-draft-text').innerText()
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+Shift+z' : 'Control+Shift+z'); await settle(500)
  check('⌘Z / ⇧⌘Z 在地图库空间撤 / 重做草稿', afterKey === 'v1 · 没有未发布改动' && (await tid('map-draft-text').innerText()).includes('1 项'), afterKey)
  await tid('map-draft-publish').click(); await settle(500)
  await tid('map-publish-note').fill('加了甲'); await shot('02-发布备注')
  await tid('map-publish-confirm').click(); await settle(1200)
  check('发布为 v2：草稿清零，档案卡版本记录 v2 当前 + v1', (await tid('map-draft-text').innerText()) === 'v2 · 没有未发布改动' && (await tid('map-base-versions').innerText()).includes('v2 当前') && (await tid('map-base-versions').innerText()).includes('v1'), await tid('map-base-versions').innerText())
  check('发布后撤销按钮变灰（已发布的不能撤回）', await tid('map-draft-undo').isDisabled())
  // 地图库另备两个集给同名冲突用，各一张已发布的图；默认集再加一张「林地」
  await ev(`(async () => {
    const a = await map.createAtlas('剑湾'); const s1 = await map.create({ name: '深水城', parent: null, atlas: a }); await map.settleNew([s1], 'library')
    const b = await map.createAtlas('北地'); const s2 = await map.create({ name: '寒冬堡', parent: null, atlas: b }); await map.settleNew([s2], 'library')
    const d = map.atlasList.find(x => x.name === '默认地图集')._id; const s3 = await map.create({ name: '林地', parent: null, atlas: d }); await map.settleNew([s3], 'library')
    map.loadAtlas(d); map.open(map.scenes.find(s => s.name === '城')._id)
  })()`); await settle(800)
  await shot('03-地图库-宽')
  const libMenu = await rowMenu('城')
  check('地图库空间地图行 [⋯]：版本历史、导出底本包、隐藏 / 删除（待开放）', libMenu.some((s) => s.includes('版本历史与存档引用') && s.includes('待开放')) && libMenu.some((s) => s.includes('从地图库隐藏')) && !libMenu.some((s) => s.includes('存回')), JSON.stringify(libMenu))
  await tid('map-atlas-manage').click(); await settle(700)
  check('地图库空间 [管理]：「全局地图库管理」+ 说明 + 每行引用数', (await page.locator('.trpg-modal__title').innerText()).includes('全局地图库管理') && (await tid('map-atlas-lead').innerText()).includes('所有战役共用') && (await tid('map-atlas-row-ver').first().innerText()).includes('存档引用'))
  await shot('04-全局地图库管理'); await closeModal()

  // ───── 3 开战役：两个空间、起手三张卡 ─────
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '双空间测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`); await settle(1200)
  await toMap()
  check('开了战役：顶栏有 [本战役 | 地图库]，默认本战役', (await seg('本战役').count()) === 1 && (await ev('map.space')) === 'campaign')
  check('空战役 + 库里有底本：三张起手卡', (await tid('map-start-library').count()) === 1 && (await tid('map-start-import').count()) === 1 && (await tid('map-start-blank').count()) === 1)
  await shot('05-空战役-三张卡')
  await tid('map-start-library').click(); await page.waitForSelector('[data-testid="map-picker-group"]'); await settle(500)
  await shot('06-从地图库添加')
  check('从地图库添加：按库里的地图集分组', (await tid('map-picker-group').count()) === 3)
  const defGroup = page.locator('[data-testid="map-picker-group"]', { has: page.locator('.map-atlas__name', { hasText: /^默认地图集$/ }) })
  await defGroup.locator('[data-testid="map-picker-add-atlas"]').click(); await settle(1200)
  await closeModal()
  check('整集加入：本战役有了「城」「林地」，都是底本原样（没有标记）', (await row('城').count()) === 1 && (await row('林地').count()) === 1 && (await row('城').locator('.map-row__dot, .map-row__mark').count()) === 0)

  const atl = await ev('map.atlasList.map(a => a._id)')
  check('整集加入两张图：地图集只复制一份（不重复出现）', atl.length === new Set(atl).size && atl.length === 1, JSON.stringify(atl))
  // 同名地图集：本战役先建「剑湾」「北地」（自己的编号），再整集加入
  await ev(`(async () => { await map.createAtlas('剑湾'); await map.createAtlas('北地') })()`); await settle(400)
  await tid('map-atlas-manage').click(); await settle(600)
  check('本战役 [管理]：「本战役地图管理」+ 只影响本分支的说明 + 来源灰标', (await page.locator('.trpg-modal__title').innerText()).includes('本战役地图管理') && (await tid('map-atlas-lead').innerText()).includes('只影响当前战役分支') && (await tid('map-atlas-origin').first().innerText()) === '引自地图库')
  check('本战役管理里没有 [编辑底本]', (await page.locator('.trpg-modal').getByRole('button', { name: /编辑底本/ }).count()) === 0)
  await shot('07-本战役地图管理')
  await tid('map-atlas-from-library').click(); await page.waitForSelector('[data-testid="map-picker-group"]'); await settle(400)
  const used = await page.locator('[data-testid="map-picker-row"][data-used]').count()
  check('已加入的灰掉不能再勾', used === 2)
  const jw = page.locator('[data-testid="map-picker-group"]', { has: page.locator('.map-atlas__name', { hasText: /^剑湾$/ }) })
  await jw.locator('[data-testid="map-picker-add-atlas"]').click(); await settle(400)
  check('同名地图集：原地展开两选一（不跳二级弹窗）', (await tid('map-picker-clash').count()) === 1 && (await modal.count()) === 1)
  await tid('map-picker-new').check(); await shot('08-同名冲突')
  await tid('map-picker-clash-ok').click(); await settle(1200)
  const bd = page.locator('[data-testid="map-picker-group"]', { has: page.locator('.map-atlas__name', { hasText: /^北地$/ }) })
  await bd.locator('[data-testid="map-picker-add-atlas"]').click(); await settle(400)
  await tid('map-picker-merge').check(); await tid('map-picker-clash-ok').click(); await settle(1200)
  await closeModal()
  const where = await ev(`({ shen: map.atlasName(map.atlasOf(map.scenes.find(s => s.name === '深水城'))), han: map.atlasName(map.atlasOf(map.scenes.find(s => s.name === '寒冬堡'))) })`)
  check('选「新建」→ 进了「剑湾 (2)」；选「合并」→ 进了本战役的「北地」', where.shen === '剑湾 (2)' && where.han === '北地', JSON.stringify(where))

  // 单图勾选加入：库默认集再发布一张「河谷」，勾它加入（目标下拉真点「自动沿用」）
  await ev(`(async () => { map.space = 'library' })()`); await settle(600)
  await ev(`(async () => { const d = map.atlasList.find(x => x.name === '默认地图集')._id; const s = await map.create({ name: '河谷', parent: null, atlas: d }); await map.settleNew([s], 'library'); map.space = 'campaign' })()`); await settle(900)
  await ev(`map.loadAtlas(map.atlasList.find(x => x.name === '默认地图集')._id)`); await settle(500)
  await tid('map-atlas-manage').click(); await settle(500)
  await tid('map-atlas-from-library').click(); await page.waitForSelector('[data-testid="map-picker-row"]'); await settle(400)
  await tid('map-picker-only-new').click(); await settle(300)
  check('「仅看未加入的」只剩河谷', (await tid('map-picker-row').count()) === 1 && (await tid('map-picker-row').innerText()).includes('河谷'))
  await tid('map-picker-row').locator('.trpg-check').click(); await settle(300)
  check('目标下拉：真点「自动沿用」选项、弹层关掉', await pickSelect('map-picker-target', '自动沿用'))
  await tid('map-picker-add').click(); await settle(1200)
  check('单图加入：「河谷」进了本战役的默认地图集', (await ev(`map.atlasName(map.atlasOf(map.scenes.find(s => s.name === '河谷')))`)) === '默认地图集' && (await modal.count()) === 0)

  // ───── 4 改一处：● 标记、状态胶囊、还原单项 ─────
  await ev(`map.open(map.scenes.find(s => s.name === '城')._id)`); await settle(600)
  const jia = await featureId('甲')
  await ev(`(async () => { map.setFeatures(${JSON.stringify(jia.layer)}, [${JSON.stringify(jia.id)}], { name: '甲改' }); await camp.flush() })()`); await settle(500)
  check('本战役改了底本的一处：树上「城」出 ●（悬停写基于 v2 · 改动 1 项）', (await row('城').locator('[data-testid="map-row-changed"]').getAttribute('title')) === '基于底本 v2 · 本分支改动 1 项', await row('城').innerHTML())
  await ev(`map.select('place', ${JSON.stringify(jia.key)})`); await settle(600)
  check('详情状态胶囊：本分支已改 [还原单项]', (await tid('map-state').innerText()).includes('本分支已改'))
  await shot('09-本战役-已改')
  await tid('map-state-restore').click(); await settle(700)
  check('[还原单项]：回到「底本 v2 原样」，名字回到甲，● 消失', (await tid('map-state').innerText()).includes('底本 v2 原样') && (await tid('map-detail-name').innerText()) === '甲' && (await row('城').locator('[data-testid="map-row-changed"]').count()) === 0)
  await ev(`map.clearSelection()`)

  // ───── 5 已在本分支删除：要素 / 整张图 ─────
  await ev(`(async () => { map.removeFeatures(${JSON.stringify(jia.layer)}, [${JSON.stringify(jia.id)}]); await camp.flush() })()`); await settle(500)
  await tid('map-left-tab-features').click(); await settle(500)
  check('删了底本要素：要素标签底部「已在本分支删除 (1)」', (await tid('map-removed-toggle').innerText()).includes('已在本分支删除 (1)'))
  await tid('map-removed-toggle').click(); await settle(300)
  check('展开：一行「甲 · 底本 v2」+ [还原]', (await tid('map-removed-row').innerText()).includes('甲') && (await tid('map-removed-row').innerText()).includes('底本 v2'))
  await shot('10-已在本分支删除')
  await tid('map-removed-restore').click(); await settle(700)
  check('[还原]：甲回来了，删除列表消失', !!(await featureId('甲')) && (await tid('map-removed').count()) === 0)
  await tid('map-left-tab-maps').click(); await settle(400)
  await rowMenu('林地', '从本战役移出地图'); await settle(400)
  check('底本图的删除写成「从本战役移出」，说明地图库不删', (await page.locator('[data-testid="confirm-page"]').innerText()).includes('地图库里的底本不会删'))
  await confirmOk()
  check('移出后：树上没有林地；地图标签底部「已在本分支删除 (1)」', (await row('林地').count()) === 0 && (await tid('map-removed-toggle').innerText()).includes('(1)'))
  await tid('map-removed-toggle').click(); await settle(300); await tid('map-removed-restore').click(); await settle(800)
  check('还原整张图：林地回来', (await row('林地').count()) === 1)

  // ───── 6 [新版] 药丸：库里发布 v3 ─────
  await seg('地图库').click(); await settle(900)
  check('切到地图库空间：看到地图库的图（v2），本战役的「剑湾 (2)」不在这里', (await ev('map.space')) === 'library' && (await ev(`map.atlasList.some(a => a.name === '剑湾 (2)')`)) === false)
  await ev(`(async () => { map.open(map.scenes.find(s => s.name === '城')._id); map.drawFeature('place', { type: 'Point', coordinates: [300, 300] }, { name: '乙' }); await lib.flush(); await map.publishCurrent('加了乙') })()`); await settle(900)
  await seg('本战役').click(); await settle(900)
  check('回本战役：「城」行尾出 [新版]（本战役仍用 v2）', (await row('城').locator('[data-testid="map-row-newer"]').count()) === 1)
  await row('城').locator('[data-testid="map-row-newer"]').click(); await settle(400)
  check('点 [新版]：提示下一单元开放（不出空窗）', (await toastText()).includes('L-B') && (await modal.count()) === 0)
  const campMenu = await rowMenu('城', '将数据存回全局地图内')
  check('本战役地图行 [⋯]：存回 / 导出 / 查看新版 v2 → v3（待开放）+ 从本战役移出', campMenu.some((s) => s.includes('将数据存回全局地图内') && s.includes('待开放')) && campMenu.some((s) => s.includes('查看底本新版 (v2 → v3)')) && campMenu.some((s) => s.includes('从本战役移出地图')), JSON.stringify(campMenu))
  check('点待开放项：收起菜单、提示下一单元', (await toastText()).includes('将数据存回全局地图内') && (await page.locator('.trpg-dropdown').count()) === 0)

  // ───── 7 导入归属：收进地图库 / 只放本分支 ─────
  await newBlank('草图甲', 'library')
  check('选「收进地图库」：草图甲是底本（没有「(新建)」），库里也有了', (await row('草图甲').locator('[data-testid="map-row-new"]').count()) === 0 && (await ev(`lib.bases.some(b => b.name === '草图甲')`)))
  check('导入完成的提示写明撤销只撤本战役这一步', (await toastText()).includes('撤销只撤得掉本战役里的这一步'))
  await tid('map-import-btn').click(); await settle(600)
  check('本战役导入页有「存到哪里」两选一，默认收进地图库', (await tid('map-owner').count()) === 1 && (await tid('map-owner-library').isChecked()))
  await shot('11-导入归属')
  await tid('map-owner-branch').check(); await tid('map-name').fill('草图乙'); await tid('map-submit').click(); await settle(1500)
  check('选「只放本分支」：草图乙标 (新建)，库里没有', (await row('草图乙').locator('[data-testid="map-row-new"]').innerText()) === '(新建)' && !(await ev(`lib.bases.some(b => b.name === '草图乙')`)))

  // ───── 8 切空间刷新记得；三档屏宽截图 ─────
  await seg('地图库').click(); await settle(600)
  await page.reload(); await boot(); await toMap(); await settle(800)
  check('刷新后还在地图库空间', (await ev('map.space')) === 'library' && (await seg('地图库').getAttribute('aria-pressed')) === 'true')
  await seg('本战役').click(); await settle(600)
  await shot('12-本战役-宽')
  await page.setViewportSize({ width: 760, height: 860 }); await settle(900)
  await shot('13-本战役-中')
  await seg('地图库').click(); await settle(700)
  await shot('14-地图库-中')
  await page.setViewportSize({ width: 390, height: 844 }); await settle(900)
  check('窄屏：切换缩成 [战役|库]', (await seg('库').count()) === 1 && (await seg('战役').count()) === 1)
  await shot('15-地图库-窄')
  await seg('战役').click(); await settle(700)
  await shot('16-本战役-窄')
  check('没有页面报错', pageErrors.length === 0, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 1200))
  await shot('fail').catch(() => undefined)
}
const failed = results.filter((r) => !r.ok)
console.log(`${engine} p8-la-spaces: ${failed.length ? `FAIL ${failed.length}/${results.length}` : `ALL PASS ${results.length}`}`)
clearTimeout(killer); await ctx.close(); server.close(); process.exit(failed.length ? 1 : 0)
