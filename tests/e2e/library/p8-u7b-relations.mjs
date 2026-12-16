// P8 UNIT 7b 关联 / 抓取 / 地图编辑 / UNIT 3 旧账 / FVTT 日志（Chrome / WebKit）：骨架 §0.5、§7.3.3、§8.1.1，执行文档 docs/handoff/P8-U7_笔记关联_执行文档.md §12。
// 库术语点开（新插入 = 中文名；老笔记里的英文名经配对表）→ [关联] 每类一个子页签 → 相关地点（所属区域 / 手动 [＋] / 笔记提及合并 / 被提及·被关联反查 / 父图入口 / [×] 只删手动 / [定位]）
// → 关联地图（下拉真点）→ 绑定库内容（人物 + 库资料抽屉，按类别分组，点开是库条目）→ 网页链接（抓取：Fandom 接口拦截成功 / 别的站失败转粘贴 → 写入笔记）
// → 地图编辑（树 [⋯] 第一项，[设置] 首屏，[笔记] 新建说明，[关联] 没有「关联地图」，看别的图 [切换到此图]）→ 批量清单（笔记列 / 打标签 / 链接到相关地点）
// → 顶栏搜到笔记 → 导入 FVTT 日志（清掉脚本、@UUID / [[/r]] 照官方显示、秘密段不显示）→ 三档宽度截图。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-u7b-relations.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}work/p8-u7b/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-u7b-relations'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(8000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(`[${results.at(-1)?.name ?? '开始'} 之后] ${String(e.message ?? e).slice(0, 200)}`))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
const shot = (name) => page.locator('.trpg-window').screenshot({ path: `${shots}/${name}.png` })
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const pe = () => page.evaluate(() => document.body.style.pointerEvents)
async function pickSelect(locator, label) {
  await locator.click(); await settle(250)
  await page.locator('.trpg-select-item', { hasText: label }).first().click(); await settle(400)
  return (await pe()) === ''
}
async function pickMenu(trigger, label) {
  await trigger.click(); await settle(250)
  await page.getByRole('menuitem', { name: label }).first().click(); await settle(400)
}
const key = (name) => ev(`(() => { for (const l of map.allLayers) for (const f of l.features) if (f.properties.name === ${JSON.stringify(name)}) return l.id + '/' + f.id })()`)
const select = async (name) => { const k = await key(name); await ev(`(() => { const k = ${JSON.stringify(k)}; const l = map.allLayers.find(x => x.id === k.split('/')[0]); map.select(l.kind, k) })()`); await settle(500) }
const placeRow = (name) => tid('rel-place-row').filter({ has: page.locator('.map-rel__name', { hasText: name }) })
async function closeModals() { for (let i = 0; i < 4 && await page.locator('.trpg-modal').isVisible().catch(() => false); i++) { await page.keyboard.press('Escape'); await settle(300) } }
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '关联测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)
  await ev(`(async () => {
    const blob = await (await fetch('/tests/fixtures/p8-1-floor.svg')).blob()
    const mapWithImage = async (input, file) => { const id = await map.create(input); await map.placeFile(file, { scene: id, level: map.scenes.find((s) => s._id === id).levels[0]._id, as: 'base' }); map.open(id); return id } // 正式入口：建图 + 放底图（和地图设置同一条路）
    const img = () => new File([blob], 'floor.svg', { type: 'image/svg+xml' })
    const item = (name, type, coordinates, props = {}) => ({ type: 'Feature', id: name, properties: { name, ...props }, geometry: { type, coordinates } })
    const world = await mapWithImage({ name: '托瑞尔', parent: null }, img())
    const city = await mapWithImage({ name: '深水城', parent: world }, img())
    const sewer = await mapWithImage({ name: '下水道', parent: city }, img())
    map.open(world)
    map.addLayers(world, [{ name: '地点', kind: 'place', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: [item('深水城入口', 'Point', [400, 400], { to: [city] })] } }])
    map.open(city)
    map.addLayers(city, [
      { name: '地点', kind: 'place', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: [item('客栈', 'Point', [200, 200]), item('黑杖塔', 'Point', [700, 500]), item('市政厅', 'Point', [900, 300])] } },
      { name: '区块', kind: 'region', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: [item('码头区', 'Polygon', [[[100, 100], [300, 100], [300, 300], [100, 300], [100, 100]]])] } },
    ])
    void sewer
  })()`)
  await settle(1200)
  // Fandom 接口拦截（不连外网）：抓取成功的那条路
  await page.route(/forgottenrealms\.fandom\.com\/api\.php/, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ parse: { text: '<div class="mw-parser-output"><p>呵欠门是深水城最有名的旅店。</p><h2>References</h2><p>不该出现</p></div>' } }) }))

  // ───── 1 库术语点开：英文名写的老链接（经配对表）、新插入的中文名 ─────
  await select('客栈')
  const inn = await key('客栈')
  await ev(`(async () => { const id = await map.createNote({ name: '客栈旧笔记', attach: ${JSON.stringify(inn)} }); const n = map.noteById.get(id); map.setNotePage(id, n.pages[0].id, ['老写法 {@spell Fireball|PHB|火球术} 和 {@area 黑杖塔|' + ${JSON.stringify(await key('黑杖塔'))} + '}']) })()`)
  await settle(900)
  await tid('map-detail-tab-notes').click(); await settle(500)
  const held = tid('note-held-tab').locator('[data-testid="note-item"]').filter({ hasText: '客栈旧笔记' })
  if (!(await held.locator('.trpg-term').count())) await held.locator('[data-testid="note-item-head"]').click()
  await settle(2500)
  check('老笔记里英文名的库链接（{@spell Fireball|PHB}）能认出来，不是缺的链接', (await held.locator('.trpg-term', { hasText: '火球术' }).count()) === 1 && (await held.locator('[data-testid="dead-link"]').count()) === 0, await held.innerText())
  await held.locator('.trpg-term', { hasText: '火球术' }).click(); await settle(3000)
  check('点开 = 库条目页，不是「库里没有这一条」', (await tid('entry-page').count()) >= 1 && (await tid('entry-missing').count()) === 0)
  await shot('01-老链接点开')
  await closeModals()

  // ───── 2 [关联] 每类一个子页签 ─────
  await select('客栈')
  await tid('map-detail-tab-links').click(); await settle(500)
  const tabs = (await tid('rel-tab').locator('.map-rel__tabs [role="tab"]').allInnerTexts()).map((t) => t.replace(/\d+/g, '').trim())
  check('子页签：关联地图 / 相关地点 / 绑定库内容 / 网页链接 / 参考图', tabs.join(',') === '关联地图,相关地点,绑定库内容,网页链接,参考图', tabs.join(','))

  // ───── 3 相关地点 ─────
  await tid('rel-tab-places').click(); await settle(400)
  check('所属区域自动出现（码头区 · 所属区域，只读没有 ×）', (await placeRow('码头区').locator('[data-testid="rel-place-src"]').innerText()) === '所属区域' && (await placeRow('码头区').locator('[data-testid="rel-place-x"]').count()) === 0)
  check('笔记正文 @ 到的出现（黑杖塔 · 笔记提及）', (await placeRow('黑杖塔').locator('[data-testid="rel-place-src"]').innerText()) === '笔记提及')
  check('父图入口反查（托瑞尔上 ④ 通往深水城的「深水城入口」）', (await placeRow('深水城入口').locator('[data-testid="rel-place-src"]').innerText()) === '父图入口')
  await tid('rel-places-add').click(); await settle(500)
  check('[＋] = 地点搜索抽屉，默认当前地图，自己标「自己」', (await tid('note-attach-page').isVisible()) && (await tid('note-attach-row').filter({ hasText: '客栈' }).innerText()).includes('自己'))
  await tid('note-attach-row').filter({ hasText: '黑杖塔' }).click(); await settle(800)
  check('手动关联 + 笔记提及合成一行（手动在前，带 ×）', (await placeRow('黑杖塔').locator('[data-testid="rel-place-src"]').innerText()) === '手动关联 · 笔记提及' && (await placeRow('黑杖塔').locator('[data-testid="rel-place-x"]').count()) === 1 && (await tid('rel-place-row').first().innerText()).includes('黑杖塔'))
  check('只存在发起方的 relatedPlaces[]', await ev(`JSON.stringify(map.featureAnywhere(${JSON.stringify(inn)}).feature.properties.relatedPlaces) === JSON.stringify([${JSON.stringify(await key('黑杖塔'))}])`))
  await tid('rel-places-add').click(); await settle(400)
  await tid('note-attach-row').filter({ hasText: '市政厅' }).click(); await settle(700)
  await shot('02-相关地点')
  await placeRow('黑杖塔').locator('[data-testid="rel-place-go"]').click(); await settle(700)
  check('[定位] = 选中目标（右栏换成黑杖塔）', (await tid('map-detail-name').innerText()) === '黑杖塔')
  await tid('map-detail-tab-links').click(); await settle(300); await tid('rel-tab-places').click(); await settle(400)
  check('对方现算反查：客栈 · 被提及 · 被关联', (await placeRow('客栈').locator('[data-testid="rel-place-src"]').innerText()) === '被提及 · 被关联')
  await select('客栈'); await tid('rel-tab-places').click(); await settle(300)
  await placeRow('黑杖塔').locator('[data-testid="rel-place-x"]').click(); await settle(700)
  check('[×] 只拿掉手动关联，笔记 @ 引用还在（剩「笔记提及」）', (await placeRow('黑杖塔').locator('[data-testid="rel-place-src"]').innerText()) === '笔记提及' && JSON.stringify(await ev(`map.noteById.get([...map.noteById.values()].find(n => n.name === '客栈旧笔记').id).pages[0].entries`)).includes('{@area 黑杖塔'))
  await ev(`map.removeFeatures(map.allLayers.find(l => l.features.some(f => f.properties.name === '市政厅')).id, ['市政厅'])`); await settle(700)
  check('目标删了：灰显「（已删除）」，手动的留 × 清理', (await tid('rel-place-row').filter({ hasText: '（已删除）' }).count()) === 1 && (await tid('rel-place-row').filter({ hasText: '（已删除）' }).locator('[data-testid="rel-place-x"]').count()) === 1)
  await tid('rel-place-row').filter({ hasText: '（已删除）' }).locator('[data-testid="rel-place-x"]').click(); await settle(500)

  // ───── 4 关联地图（下拉真点） ─────
  await tid('rel-tab-maps').click(); await settle(300)
  await tid('rel-maps-add').click(); await settle(300)
  check('关联地图：下拉真点「下水道」', await pickSelect(tid('rel-maps-pick'), '下水道'))
  await tid('rel-maps-ok').click(); await settle(600)
  check('写进 ④ 通往，[进入▸] 子图按钮出现', (await tid('rel-map-row').innerText()).includes('下水道') && !(await tid('map-detail-actions').getByRole('button', { name: /进入子图/ }).isDisabled()))

  // ───── 5 绑定库内容 ─────
  await tid('rel-tab-library').click(); await settle(300)
  await tid('rel-library-add').click(); await settle(500)
  const pickTabs = (await tid('note-ref-page').locator('.map-ref-pick__tabs [role="tab"]').allInnerTexts()).map((t) => t.trim())
  check('[＋] = 同一个引用抽屉，只有 人物 / 库资料', pickTabs.join(',') === '全部,人物,库资料', pickTabs.join(','))
  await tid('note-ref-tab-library').click(); await tid('note-ref-search').fill('火球术'); await settle(4500)
  await tid('note-ref-page').locator('.map-note-pick__row, [data-testid="note-ref-row"]').filter({ hasText: '火球术' }).first().click(); await settle(1500)
  const bound = await ev(`JSON.stringify(map.featureAnywhere(${JSON.stringify(inn)}).feature.properties.libRefs)`)
  check('存作者原样标签，用中文名（中文库编号按它算）', bound.includes('{@spell 火球术|'), bound)
  await settle(1500)
  check('按库类别分小类（法术 (1)）', (await tid('rel-library-group').first().innerText()).includes('(1)') && !(await tid('rel-library-group').first().innerText()).includes('其他'), await tid('rel-library').innerText())
  await tid('rel-library-row').locator('.trpg-term').first().click(); await settle(3000)
  check('新绑上的库条目点开是条目页', (await tid('entry-page').count()) >= 1 && (await tid('entry-missing').count()) === 0)
  await closeModals()
  await shot('03-绑定库内容')

  // ───── 6 网页链接：抓取 ─────
  await tid('rel-tab-links').click(); await settle(300)
  await tid('rel-links-add').click(); await tid('rel-link-url').fill('https://forgottenrealms.fandom.com/wiki/Yawning_Portal'); await tid('rel-link-title').fill('Fandom · 呵欠门'); await tid('rel-link-ok').click(); await settle(700)
  await tid('rel-links-add').click(); await tid('rel-link-url').fill('https://example.invalid/page'); await tid('rel-link-ok').click(); await settle(700)
  check('两条链接存进 links[]（tavern-map LayerLink 形状）', await ev(`map.linksOf({ kind: 'feature', key: ${JSON.stringify(inn)} }).length === 2 && map.linksOf({ kind: 'feature', key: ${JSON.stringify(inn)} })[0].kind === 'custom'`))
  const fandom = tid('rel-link-row').filter({ hasText: '呵欠门' })
  await fandom.locator('[data-testid="rel-link-fetch"]').click(); await settle(1500)
  const got = await fandom.locator('[data-testid="rel-link-text"]').inputValue()
  check('Fandom 走它的接口抓到正文，参考文献段去掉（tavern-map loadLinkText）', got.includes('最有名的旅店') && !got.includes('不该出现'), got)
  check('抓到的字记在链接上（再打开不用重抓）', (await ev(`map.linksOf({ kind: 'feature', key: ${JSON.stringify(inn)} })[0].text`)).includes('最有名'))
  const bad = tid('rel-link-row').filter({ hasText: 'example.invalid' })
  await bad.locator('[data-testid="rel-link-fetch"]').click(); await settle(2500)
  check('抓不到 = 说原因 + 粘贴框', (await bad.innerText()).includes('抓取失败') && (await bad.locator('[data-testid="rel-link-text"]').getAttribute('placeholder')).includes('粘贴'))
  await shot('04-网页链接')
  await fandom.locator('[data-testid="rel-link-note"]').click(); await settle(1200)
  check('[写入笔记] = 一条笔记挂到客栈，正文是抓到的字', await ev(`(() => { const n = [...map.noteById.values()].find(n => n.name === 'Fandom · 呵欠门'); return !!n && JSON.stringify(n.pages[0].entries).includes('最有名') && (map.holders.get(n.id) ?? []).some(h => h.key === ${JSON.stringify(inn)}) })()`))

  // ───── 7 地图编辑 ─────
  const treeRow = (name) => page.locator('[data-testid="map-tree"] .map-row', { has: page.locator('.map-row__label', { hasText: new RegExp(`^${name}$`) }) })
  await tid('map-left-tab-maps').click().catch(() => {}); await settle(400)
  await treeRow('深水城').locator('[data-testid="map-row-more"]').click(); await settle(300)
  const items = (await page.locator('.trpg-dropdown__item').allInnerTexts()).map((t) => t.trim())
  check('树 [⋯] 第一项「地图编辑」，没有「地图设置与底图」', items[0] === '地图编辑' && !items.some((t) => t.includes('地图设置与底图')), items.join('/'))
  await page.locator('.trpg-dropdown__item', { hasText: '地图编辑' }).click(); await settle(700)
  const etabs = (await tid('map-detail').locator('.map-detail__tabs [role="tab"]').allInnerTexts()).map((t) => t.trim())
  check('右栏地图编辑：[设置][笔记][关联]，[设置] 首屏', etabs.join(',') === '设置,笔记,关联' && (await tid('map-detail-tab-settings').getAttribute('aria-selected')) === 'true' && (await tid('map-detail').locator('[data-testid="map-settings"]').count()) === 1, etabs.join(','))
  check('吸顶头：名字 + 规格 + 所属地图集；当前图不出 [切换到此图]', (await tid('map-detail-name').innerText()) === '深水城' && (await tid('map-edit-specs').innerText()).includes('所属：') && (await tid('map-edit-switch').count()) === 0)
  await shot('05-地图编辑-设置')
  await tid('map-detail-tab-notes').click(); await settle(400)
  check('[笔记] 没挂 = 「本图还没有说明笔记」+ 两个按钮', (await tid('map-edit-note-empty').innerText()).includes('本图还没有说明笔记'))
  await tid('map-edit-note-new').click(); await settle(1200)
  check('[＋ 新建说明笔记] = 官方 Scene.journal 指过去，条目卡出现', await ev(`(() => { const s = map.scenes.find(s => s.name === '深水城'); return typeof s.journal === 'string' && map.noteById.has(s.journal) })()`) && (await tid('map-edit-note').locator('[data-testid="note-item"]').count()) === 1)
  await tid('map-detail-tab-links').click(); await settle(400)
  const stabs = (await tid('rel-tab').locator('.map-rel__tabs [role="tab"]').allInnerTexts()).map((t) => t.replace(/\d+/g, '').trim())
  check('[关联] 同一套子页签，整张图没有「关联地图」', stabs.join(',') === '相关地点,绑定库内容,网页链接,参考图', stabs.join(','))
  await tid('rel-tab-places').click(); await settle(300)
  check('整张图的相关地点：父图入口', (await placeRow('深水城入口').locator('[data-testid="rel-place-src"]').innerText()) === '父图入口')
  await shot('06-地图编辑-关联')
  await treeRow('下水道').locator('[data-testid="map-row-more"]').click().catch(async () => { await treeRow('深水城').locator('[data-testid="map-row-toggle"], .map-row__caret').first().click(); await settle(300); await treeRow('下水道').locator('[data-testid="map-row-more"]').click() })
  await settle(300); await page.locator('.trpg-dropdown__item', { hasText: '地图编辑' }).click(); await settle(700)
  check('看的不是当前图：带 [切换到此图]', (await tid('map-detail-name').innerText()) === '下水道' && (await tid('map-edit-switch').count()) === 1)
  await tid('map-edit-switch').click(); await settle(1000)
  check('[切换到此图] = 打开它，右栏还是它的地图编辑', (await ev('map.current.name')) === '下水道' && (await tid('map-detail-name').innerText()) === '下水道')
  await ev(`map.open(map.scenes.find(s => s.name === '深水城')._id)`); await settle(1000)

  // ───── 8 批量清单：笔记列 / 打标签 / 链接到相关地点 ─────
  await tid('map-left-tab-features').click(); await settle(400)
  await pickMenu(page.locator('[data-testid^="map-layer-more-"]').first(), '打开批量清单'); await settle(500)
  check('批量清单换到地点层：下拉真点', await pickSelect(tid('map-batch-layer'), '地点'))
  const heads = await tid('map-batch').locator('thead th').allInnerTexts()
  check('批量清单有「笔记」列，客栈那行写条数', heads.some((h) => h.includes('笔记')) && (await tid('map-batch-row').filter({ hasText: '客栈' }).innerText()).includes('条'), heads.join('/'))
  await tid('map-batch-row').filter({ hasText: '客栈' }).locator('button[role="checkbox"], input[type="checkbox"]').first().click(); await settle(300)
  await tid('map-batch-tag').click(); await settle(500)
  await tid('note-name-input').fill('据点'); await tid('note-name-ok').click(); await settle(800)
  check('[打标签] = 地点自己的标签（同详情「标签」），原有的保留', await ev(`JSON.stringify(map.featureAnywhere(${JSON.stringify(inn)}).feature.properties.tags) === JSON.stringify(['据点'])`))
  await pickMenu(tid('map-batch-link'), '相关地点…'); await settle(500)
  await tid('note-attach-row').filter({ hasText: '黑杖塔' }).click(); await settle(800)
  check('[链接到… → 相关地点] = 批量加手动关联', await ev(`(map.featureAnywhere(${JSON.stringify(inn)}).feature.properties.relatedPlaces ?? []).includes(${JSON.stringify(await key('黑杖塔'))})`))
  await shot('07-批量清单')
  await tid('map-batch-cancel').click().catch(() => {}); await ev(`map.ui.workbench = null`); await settle(400)

  // ───── 9 顶栏搜到笔记 ─────
  await page.locator('[data-testid="map-search-btn"]').click(); await settle(300)
  await page.locator('.map-top__search input').click(); await page.locator('.map-top__search input').fill('客栈旧'); await settle(400)
  await page.getByRole('option', { name: /客栈旧笔记/ }).click(); await settle(900)
  const modalText = [await page.locator('.trpg-modal').innerText().catch(() => ''), ...(await page.locator('.trpg-modal input').evaluateAll((els) => els.map((e) => e.value)).catch(() => []))].join(' ')
  check('顶栏「搜这张图」搜到挂在图上的笔记，点了开笔记大窗', modalText.includes('客栈旧笔记') && modalText.includes('火球术'), modalText.slice(0, 200))
  await closeModals()

  // ───── 10 导入 FVTT 日志 ─────
  await tid('map-left-tab-notes').click(); await settle(600)
  const fvtt = { _id: 'fvttJournal00001', name: 'FVTT 酒馆', folder: 'xxxx', pages: [{ _id: 'fvttPage00000001', name: '第一页', type: 'text', text: { content: '<p>店主 @UUID[Actor.abc]{老板} 掷 [[/r 1d20+3]]</p><script>window.__xss = 1</script><img src="x" onerror="window.__xss = 2"><section class="secret" id="secret-1"><p>只给主持人看</p></section>', format: 1 } }, { _id: 'fvttPage00000002', name: '第二页', type: 'text', text: { content: '<p>第二页内容</p>', format: 1 } }], flags: { core: { sheetClass: '' } } }
  const chooser = page.waitForEvent('filechooser')
  await pickMenu(tid('notes-more'), '导入 FVTT 日志')
  await (await chooser).setFiles({ name: 'fvtt-journal.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fvtt)) }); await settle(1500)
  const got2 = await ev(`JSON.stringify(camp.workspace.data.map.journal.find(j => j.name === 'FVTT 酒馆') ?? null)`).then(JSON.parse)
  check('[⋯] 导入 FVTT 日志：两页原样收下、放最外层、记来源', !!got2 && got2.pages.length === 2 && got2.folder === null && got2.flags['trpg-assistant'].source === 'FVTT 日志' && got2.pages[0].text.content.includes('@UUID'))
  const card = tid('notes-panel').locator('[data-testid="note-item"]').filter({ hasText: 'FVTT 酒馆' })
  await card.locator('[data-testid="note-item-head"]').click(); await settle(2500)
  const html = card.locator('[data-testid="note-fvtt-html"]')
  check('官方增强器显示：@UUID → 链接、[[/r]] → 行内骰', (await html.locator('.content-link').innerText()).includes('老板') && (await html.locator('.inline-roll').innerText()).includes('1d20+3'))
  check('脚本 / onerror 被官方 cleanHTML 清掉，秘密段不显示', (await ev('window.__xss ?? null')) === null && (await html.locator('script, [onerror]').count()) === 0 && !(await html.innerText()).includes('只给主持人看'))
  await shot('08-FVTT日志')

  // ───── 11 零彩色表情 + 三档宽度 ─────
  await select('客栈'); await tid('map-detail-tab-links').click(); await settle(300); await tid('rel-tab-places').click(); await settle(300)
  check('关联界面没有彩色表情', !EMOJI.test(await tid('rel-tab').innerText()))
  for (const [w, name] of [[1248, 'wide'], [640, 'mid'], [420, 'stack']]) {
    const win = await page.locator('.trpg-window').boundingBox()
    const h = await page.locator('.trpg-resize').boundingBox()
    const x = h.x + h.width / 2, y = h.y + h.height / 2
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + w - win.width, y, { steps: 12 }); await page.mouse.up(); await settle(700)
    check(`${name}：关联页没有横向溢出`, (await tid('map-page').getAttribute('data-layout')) === name && await tid('rel-tab').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    await shot(`09-${name}`)
  }
  { // 窗口拖回原宽
    const win = await page.locator('.trpg-window').boundingBox()
    const h = await page.locator('.trpg-resize').boundingBox()
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await page.mouse.down(); await page.mouse.move(h.x + h.width / 2 + 1248 - win.width, h.y + h.height / 2, { steps: 12 }); await page.mouse.up(); await settle(500)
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
