// P8 UNIT 2a 补「地图集」（Chrome / WebKit）：执行文档 docs/handoff/P8-U2a补_地图集_执行文档.md §4。
// 旧版本存档读进来变「默认地图集」→ 管理弹窗新建集 → 加载空集 → 在新集新建图（导入页选集、上级只列本集）→ 两集来回切记得各自的图
// → 搜图自动展开 → 排序 → 挪集（连子图 / 只挪本张）→ 位置跨集、◎ 切回 → 两种删集 → 面包屑集名 / 窄屏 ‹ 开弹窗；截图自查。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-u2a-atlas.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}/work/p8-u2a/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-u2a-atlas'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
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
const pe = () => page.evaluate(() => document.body.style.pointerEvents)
const modal = page.locator('.trpg-modal')
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const group = (name) => page.locator('[data-testid="map-atlas-group"]', { has: page.locator('.map-atlas__name', { hasText: new RegExp(`^${name}$`) }) })
// P8-L 重构：地图集管理并进「地图管理 · 本战役地图」（单栏手风琴；图行点开才有 [移至其他集]）
const arow = (name) => page.locator('[data-testid="map-manage-row"]', { has: page.locator('.map-mrow__name', { hasText: new RegExp(`^${name}$`) }) })
async function openMove(name) { if (!(await arow(name).locator('[data-testid="map-manage-move"]').count())) { await arow(name).locator('.map-mrow__line').click(); await settle(300) } await arow(name).locator('[data-testid="map-manage-move"]').click(); await settle(400) }
const treeNames = () => page.locator('[data-testid="map-tree"] .map-row__label').allInnerTexts()
const crumbs = () => page.locator('.map-crumb:not(.map-crumb--up)').allInnerTexts()
/** 下拉：真点选项，等稳定再读，确认弹层关了（开发规范 §5.3）。 */
async function pickSelect(testid, label) {
  await tid(testid).click(); await settle(250)
  await page.locator('.trpg-select-item', { hasText: label }).first().click(); await settle(400)
  return (await pe()) === ''
}
async function selectOptions(testid) {
  await tid(testid).click(); await settle(300)
  const list = (await page.locator('.trpg-select-item').allInnerTexts()).map((s) => s.trim())
  await page.keyboard.press('Escape'); await settle(300)
  return list
}
async function menu(testidScope, label) {
  await testidScope.locator('[data-testid="map-atlas-more"]').click(); await settle(300)
  await page.locator('.trpg-dropdown__item', { hasText: label }).first().click(); await settle(400)
}
/** 关掉弹窗（点右上 ✕，直到没有弹窗）。 */
async function closeModal() { for (let i = 0; i < 4 && (await modal.count()); i++) { await page.locator('.trpg-modal__close').first().click(); await settle(400) } }
const boot = async () => { await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`) }
async function toMap() {
  if (!(await page.evaluate(`${pinia}._s.get('ui').windowOpen`))) { await page.locator('.trpg-ball').click(); await settle(600) }
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(900)
}
const atlasNames = () => ev(`map.atlasList.map(a => a.name)`)
const sceneAtlas = (name) => ev(`map.atlasName(map.atlasOf(map.scenes.find(s => s.name === ${JSON.stringify(name)})))`)

try {
  await page.goto(url); await boot()
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await boot()
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '地图集测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await toMap()

  // ───── 准备：三张图（托瑞尔 › 深水城 › 旅店，旅店有底图）；第一张自动建「默认地图集」 ─────
  await ev(`(async () => {
    const blob = await (await fetch('/tests/fixtures/p8-1-floor.svg')).blob()
    const mapWithImage = async (input, file) => { const id = await map.create(input); await map.placeFile(file, { scene: id, level: map.scenes.find((s) => s._id === id).levels[0]._id, as: 'base' }); map.open(id); return id } // 正式入口：建图 + 放底图（和地图设置同一条路）
    const img = new File([blob], 'floor.svg', { type: 'image/svg+xml' })
    const t = await map.create({ name: '托瑞尔', parent: null })
    const w = await map.create({ name: '深水城', parent: t })
    await mapWithImage({ name: '旅店', parent: w }, img)
  })()`)
  await settle(600)
  check('第一张图自动建「默认地图集」，三张都在里面', JSON.stringify(await atlasNames()) === '["默认地图集"]' && (await sceneAtlas('旅店')) === '默认地图集', JSON.stringify(await atlasNames()))

  // ───── 旧存档迁移：把战役数据改回第 11 版（没有地图集、图没归属），刷新读档 ─────
  await ev(`(async () => {
    const db = app.svc().db
    const ws = await db.workspaces.get(camp.owner.ownerKey)
    const m = ws.data.map
    await db.workspaces.put({ ...ws, schemaVersion: 11, data: { ...ws.data, map: { ...m, folders: [], scenes: m.scenes.map(s => ({ ...s, folder: null })) } } })
  })()`)
  await page.reload(); await boot(); await toMap()
  check('旧存档读进来：自动迁进「默认地图集」（第 12 版起；P8-F 起是第 13 版），三张图都在左栏', JSON.stringify(await atlasNames()) === '["默认地图集"]' && (await ev('camp.workspace.schemaVersion')) >= 12 && (await treeNames()).length >= 1 && (await page.locator('[data-testid="map-atlas-row"]:has([data-testid="map-atlas-current"]) > .map-tnode__name .map-row__label').innerText()).trim() === '默认地图集', JSON.stringify(await atlasNames()))
  check('面包屑第一级是地图集名', (await crumbs())[0] === '默认地图集', (await crumbs()).join('>'))
  check('没有星标', (await page.locator('.map-row__star, [data-testid="map-stars"]').count()) === 0)
  await page.locator('[data-testid="map-tree"] .map-row__name', { hasText: '旅店' }).click().catch(async () => {
    // 树默认展开；万一折着就从面包屑 ▾ 进
    await ev(`map.open(map.scenes.find(s => s.name === '旅店')._id)`)
  }); await settle(600)
  check('打开旅店', (await ev('map.current?.name')) === '旅店')

  await ev(`delete map.local.lastScene[map.atlasId]`) // 像旧存档迁移过来、从没点过树：本机没记过这个集看哪张
  // ───── 管理弹窗：左栏 [管理] 打开，新建地图集 ─────
  await tid('map-manage-btn').click(); await settle(500)
  check('顶栏 [地图管理] 打开地图管理（只有一个弹窗）', (await modal.count()) === 1 && (await tid('map-manage-campaign').count()) === 1)
  // 弹窗必须盖在地图页两侧栏上面（0.6.43 两侧栏层级压到了弹窗上）：弹窗标题和左右两端按点取到的都是弹窗自己
  const onTop = await page.evaluate(() => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot
    const card = root.querySelector('.trpg-modal__title').closest('[role="dialog"]') ?? root.querySelector('.trpg-modal__title').parentElement.parentElement
    const r = card.getBoundingClientRect()
    return [[r.left + 12, r.top + 20], [r.right - 12, r.top + 20], [r.left + 12, r.bottom - 20], [r.right - 12, r.bottom - 20]].every(([x, y]) => card.contains(root.elementFromPoint(x, y)))
  })
  check('弹窗四角都在最上层（没被地图页两侧栏盖住）', onTop)
  check('默认地图集：3 张图、当前', (await group('默认地图集').locator('.map-atlas__facts').first().innerText()).includes('3 张图') && (await group('默认地图集').getAttribute('data-current')) === 'true')
  await shot('01-管理弹窗')
  await tid('map-atlas-new').click(); await settle(300)
  await tid('map-atlas-form-name').fill('位面·深渊')
  await tid('map-atlas-form-save').click(); await settle(800)
  check('原位表单新建地图集「位面·深渊」', (await group('位面·深渊').count()) === 1 && (await atlasNames()).includes('位面·深渊'))
  await group('位面·深渊').locator('[data-testid="map-atlas-load"]').click(); await settle(800)
  check('[加载地图集]：弹窗关掉，进入空集画面', (await modal.count()) === 0 && (await tid('map-atlas-empty').count()) === 1 && (await page.locator('[data-testid="map-atlas-row"]:has([data-testid="map-atlas-current"]) > .map-tnode__name .map-row__label').innerText()).trim() === '位面·深渊' && (await page.locator('[data-testid="map-tree"] [data-node^="S|"]').count()) === 0)
  await shot('02-空地图集')

  // ───── 空集里新建：导入页「所属地图集」默认当前集，上级只列本集 ─────
  await tid('map-empty-blank').click(); await settle(500)
  check('导入页：所属地图集默认是当前集', (await tid('map-atlas-select').innerText()).includes('位面·深渊'))
  const parentsHere = await selectOptions('map-parent')
  check('导入页：上级地图只列本集（空集 = 只有顶层）', JSON.stringify(parentsHere) === '["顶层（无上级）"]', JSON.stringify(parentsHere))
  await shot('03-导入选集')
  await tid('map-name').fill('第一层')
  await branchOnly()
  await tid('map-submit').click(); await settle(1200)
  check('在新集建好「第一层」，面包屑 位面·深渊 › 第一层', (await ev('map.current?.name')) === '第一层' && (await crumbs()).join('>') === '位面·深渊>第一层' && (await sceneAtlas('第一层')) === '位面·深渊', (await crumbs()).join('>'))

  // ───── 两集来回切：记得各自上次看的图 ─────
  await tid('map-crumb-atlas').first().click(); await settle(500)
  check('面包屑集名打开地图管理', (await tid('map-manage-campaign').count()) === 1)
  await group('默认地图集').locator('[data-testid="map-atlas-load"]').click(); await settle(800)
  check('切回默认地图集：回到上次看的旅店；左栏只有本集的图', (await ev('map.current?.name')) === '旅店' && !(await treeNames()).includes('第一层'), JSON.stringify(await treeNames()))
  await tid('map-left-search').fill('第一'); await settle(400)
  check('左栏搜索搜全部地图集（B1）：别的集里的图也列出来、那个集展开，当前集不变', (await page.locator('[data-testid="map-tree"] [data-node^="S|"] .map-row__label', { hasText: '第一层' }).count()) === 1 && (await ev('map.atlasId')) === (await ev(`map.atlasList.find(a => a.name === '默认地图集')._id`)))
  await tid('map-left-search').fill(''); await settle(300)

  // ───── 管理弹窗：搜图自动展开 + 高亮；排序 ─────
  await tid('map-manage-btn').click(); await settle(500)
  await tid('map-atlas-search').fill('第一层'); await settle(500)
  check('搜图：只剩命中的集，自动展开、命中行高亮', (await page.locator('[data-testid="map-atlas-group"]').count()) === 1 && (await group('位面·深渊').count()) === 1 && (await arow('第一层').getAttribute('data-hit')) !== null)
  await shot('04-搜索')
  await tid('map-atlas-search').fill(''); await settle(400)
  await page.locator('.map-atlas .trpg-seg button, .map-atlas [role="radio"]', { hasText: '按名称' }).first().click(); await settle(500)
  const byName = await page.locator('[data-testid="map-atlas-group"] .map-atlas__name').allInnerTexts()
  const sorted = [...byName].sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))
  check('按名称排序', JSON.stringify(byName) === JSON.stringify(sorted) && (await ev('map.local.atlasOrder')) === 'name', byName.join(','))
  await page.locator('.map-atlas .trpg-seg button, .map-atlas [role="radio"]', { hasText: '手动' }).first().click(); await settle(400)
  const before = await page.locator('[data-testid="map-atlas-group"] .map-atlas__name').allInnerTexts()
  await page.locator('[data-testid="map-atlas-group"]').nth(1).locator('.map-atlas__grip').dragTo(page.locator('[data-testid="map-atlas-group"]').nth(0).locator('.map-atlas__head')); await settle(1000)
  const after = await page.locator('[data-testid="map-atlas-group"] .map-atlas__name').allInnerTexts()
  check('手动：拖 ≡ 调整地图集顺序（写官方 sort）', after[0] === before[1] && after[1] === before[0], `${before.join(',')} → ${after.join(',')}`)

  // ───── 挪集：连子图 ─────
  if (!(await arow('深水城').count())) await group('默认地图集').locator('.map-row__twist').first().click()
  await openMove('深水城')
  check('[移至]：原位展开，有子图时给两个选项', (await tid('map-atlas-move').count()) === 1 && (await tid('map-atlas-move-only').count()) === 1)
  await shot('05-移至')
  await tid('map-atlas-move-ok').click(); await settle(1200)
  check('连子图移到「位面·深渊」：深水城、旅店都过去，旅店还挂在深水城下，深水城成顶层', (await sceneAtlas('深水城')) === '位面·深渊' && (await sceneAtlas('旅店')) === '位面·深渊' && (await sceneAtlas('托瑞尔')) === '默认地图集'
    && (await ev(`map.scenes.find(s => s.name === '旅店').flags['trpg-assistant'].parent === map.scenes.find(s => s.name === '深水城')._id`)) && !(await ev(`map.scenes.find(s => s.name === '深水城').flags['trpg-assistant'].parent`)))
  // ───── 挪集：只挪本张 ─────
  if (!(await arow('深水城').count())) await group('位面·深渊').locator('.map-row__twist').first().click()
  await openMove('深水城')
  check('只有两个集：目标默认就是另一个', (await tid('map-atlas-move-target').innerText()).includes('默认地图集'))
  await tid('map-atlas-move-only').check(); await settle(200)
  await tid('map-atlas-move-ok').click(); await settle(1200)
  check('只挪本张：深水城回默认地图集，旅店留在深渊并上移成顶层', (await sceneAtlas('深水城')) === '默认地图集' && (await sceneAtlas('旅店')) === '位面·深渊' && !(await ev(`map.scenes.find(s => s.name === '旅店').flags['trpg-assistant'].parent`)))
  await closeModal()

  // ───── 地图设置页：所属地图集 + 上级只列本集 ─────
  await ev(`map.open(map.scenes.find(s => s.name === '深水城')._id)`); await settle(600)
  const row = page.locator('[data-testid="map-tree"] .map-row', { has: page.locator('.map-row__label', { hasText: /^深水城$/ }) })
  await row.locator('[data-testid="map-row-more"]').click(); await settle(300)
  await page.locator('.trpg-dropdown__item', { hasText: '地图编辑' }).first().click(); await settle(600)
  check('地图编辑 [设置] 有「所属地图集」', (await tid('map-settings-atlas').innerText()).includes('默认地图集'))
  const setParents = await selectOptions('map-settings-parent')
  check('设置页：上级只列本集（没有别的集的图）', setParents.includes('托瑞尔') && !setParents.some((s) => s.includes('旅店') || s.includes('第一层')), JSON.stringify(setParents))
  await tid('map-detail-close').click(); await settle(300)

  // ───── 我的位置跨集：放在旅店（深渊），切到默认集，◎ 切回 ─────
  await ev(`map.open(map.scenes.find(s => s.name === '旅店')._id)`); await settle(1200)
  await tid('map-position-place').click(); await settle(300)
  { const b = await tid('map-canvas').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) } await settle(800)
  check('在旅店放好位置', (await ev('map.party?.scene')) === (await ev(`map.scenes.find(s => s.name === '旅店')._id`)))
  await ev(`map.loadAtlas(map.atlasList.find(a => a.name === '默认地图集')._id)`); await settle(800)
  check('切到别的集：位置不动，「我的位置」写出 集 · 图', (await tid('map-position-where').innerText()).startsWith('位面·深渊 · 旅店'), await tid('map-position-where').innerText())
  await tid('map-locate').click(); await settle(1000)
  check('右下 ◎：自动切回队伍所在的集和图', (await ev('map.atlas?.name')) === '位面·深渊' && (await ev('map.current?.name')) === '旅店')

  // ───── 删集：只删集、图转走 ─────
  await tid('map-manage-btn').click(); await settle(500)
  await menu(group('位面·深渊'), '编辑名称与简介'); await settle(300)
  await menu(group('位面·深渊'), '从本战役移出地图集'); await settle(300)
  check('先点 [编辑] 再点删除：编辑表单自动收起，不和删除叠在一起（BUG-3）', (await tid('map-atlas-form').count()) === 0)
  check('删有图的集：原位警示块，默认选「只删集、图转走」', (await tid('map-atlas-delete').count()) === 1 && (await tid('map-atlas-delete-target').innerText()).includes('默认地图集'))
  await shot('06-删集警示')
  check('下拉真点选「默认地图集」作为转去的集，弹层关掉', await pickSelect('map-atlas-delete-target', '默认地图集'))
  await tid('map-atlas-delete-ok').click(); await settle(1200)
  check('删掉「位面·深渊」：图全转进默认地图集，位置还在旅店', !(await atlasNames()).includes('位面·深渊') && (await sceneAtlas('旅店')) === '默认地图集' && (await sceneAtlas('第一层')) === '默认地图集' && (await ev(`map.party?.scene === map.scenes.find(s => s.name === '旅店')._id`)))
  // ───── 删集：连图一起删 ─────
  await ev(`(async () => { const id = await map.createAtlas('临时'); await map.create({ name: '草稿图', parent: null, atlas: id }) })()`); await settle(800)
  if (!(await tid('map-manage-campaign').count())) { await tid('map-manage-btn').click(); await settle(500) }
  await menu(group('临时'), '从本战役移出地图集'); await settle(300)
  await tid('map-atlas-delete-all').check(); await settle(200)
  await tid('map-atlas-delete-ok').click(); await settle(1200)
  check('连图一起删：「临时」和「草稿图」都没了，别的不动', !(await atlasNames()).includes('临时') && !(await ev(`map.scenes.some(s => s.name === '草稿图')`)) && (await ev('map.scenes.length')) === 4)
  await closeModal()
  check('弹窗用 ✕ 关掉', (await modal.count()) === 0)

  // ───── 屏宽：中档 / 窄屏（窄屏在顶层图上，‹ 打开地图集管理） ─────
  await page.setViewportSize({ width: 760, height: 860 }); await settle(900)
  await shot('07-中档')
  await page.setViewportSize({ width: 390, height: 844 }); await settle(900)
  await ev(`map.open(map.scenes.find(s => s.name === '托瑞尔')._id)`); await settle(700)
  await tid('map-crumb-atlas').first().click(); await settle(600)
  check('窄屏：顶层图上点「‹」打开地图管理', (await tid('map-manage-campaign').count()) === 1)
  await shot('08-窄屏-管理弹窗')
  await closeModal()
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
