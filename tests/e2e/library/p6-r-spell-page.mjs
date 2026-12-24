// P6-R 法术页修订（驾驶员 12-07 批准五条）：魔契师 + 法师各建一个，逐项真点：
//   ① 契约法术归进「契约魔法」组；② 没有「新建法术」（页底、每组＋）；③ 行菜单没有「复制一份」；④ 编辑 = 法术卡（说明 / 详情 / 活动 / 效果，下拉是中文）；
//   ⑤ 置顶 = 本组第一行（12-08）；⑥ 选择页里已有的标「已有」、有「去库里新建法术」；⑦ 已准备 x / y 点开「准备法术」悬浮窗（准备 / 设置）；⑧ 法师本书法术能准备、未准备的变淡；⑨ 超出上限红字、设置页选算法 + 预览 + 应用；⑩ 手动排序（竖线拖动）；⑪ 没有法术的空状态；魔契师 = 始终准备（没有准备上限的施法者）。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-spell-page-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-spellpage'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(45_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const J = (x) => JSON.stringify(x)
const dlg = () => page.getByTestId('origins-dialog')
const closeModals = async () => { for (let i = 0; i < 4; i++) { const b = page.locator('.trpg-modal__close').last(); if (!(await b.count())) break; await b.click({ timeout: 2000 }).catch(() => {}); await settle(page, 300) } }
const newBlank = async (name) => {
  if (await page.getByTestId('ps-head').isVisible()) { await closeModals(); await page.getByTestId('ps-back').click(); await settle(page, 600) }
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill(name); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
}
const addClass = async (query, hasSubclass, gateOff = false) => {
  await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400)
  await dlg().getByTestId('ps-build-add-class').click()
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  if (gateOff && await page.getByTestId('ip-gate-off').count()) { await page.getByTestId('ip-gate-off').click(); await settle(page, 300) }
  await page.getByTestId('ip-row').filter({ hasText: query }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200)
  if (hasSubclass || await page.getByTestId('ip-title').count()) { await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click(); await settle(page, 900) }
  await page.getByTestId('import-ask').waitFor()
  await answerImport(page, {}); await settle(page, 2000)
  await closeModals(); await settle(page, 500)
}
const openSpells = async () => { await page.getByTestId('ps-tab-spell').click(); await settle(page, 1200) }
const spellsTab = () => page.getByTestId('ps-spells')
const moreOf = (name) => page.getByRole('button', { name: new RegExp(`^${name} 的更多操作`) }).first()

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '法术页', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)

  // ===== 没有法术 =====
  await newBlank('法术页空白'); await openSpells()
  check('⑪ 没有法术：空状态卡片 + 「从库里加法术」按钮', await page.getByTestId('ps-spells-empty').count() === 1 && await page.getByTestId('ps-spells-empty-add').isEnabled())

  // ===== 魔契师 =====
  await newBlank('法术页魔契师'); await addClass('魔契师', true); await openSpells()
  await page.screenshot({ path: `${shots}/1-warlock-spells.png` })
  check('① 魔契师：已学法术都是始终准备（没有准备上限的施法者），所以没有变淡的行、也没有「已准备 x / y」', await spellsTab().locator('[data-unprepared]').count() === 0 && await page.getByTestId('ps-casting-prepared').count() === 0)
  check('④ 施法卡：「魅力」旁边有调整值', /[+−]\d/.test(await page.getByTestId('ps-casting-mod').first().innerText()))
  const pactRows = await page.getByTestId('ps-spell-pact').getByTestId('ps-row').count()
  const oneRows = await page.getByTestId('ps-spell-spell1').count() ? await page.getByTestId('ps-spell-spell1').getByTestId('ps-row').count() : 0
  check('① 魔契师的 2 个 1 环法术在「契约魔法」组里，没有另起「1 环」组', pactRows === 2 && oneRows === 0, `契约 ${pactRows} / 1环 ${oneRows}`)
  check('① 没在专注时，表格下面没有空的底栏（驾驶员 12-08 存档：留一条什么都没有的空条）', await page.getByTestId('ps-spells-foot').count() === 0)

  check('② 页底没有「新建法术」按钮', await page.getByTestId('ps-spells-create').count() === 0)
  check('② 组头的「＋」是下拉（从库添加 / 新建法术），不是直接新建一条空白法术', await spellsTab().locator('button[aria-label^="新建"]').count() === 0 && await spellsTab().getByTestId('ps-group-add').count() >= 1)

  // 行 ⋯ 菜单
  const first = await page.getByTestId('ps-spell-pact').getByTestId('ps-open-lib').first().innerText()
  const firstName = first.trim()
  await moreOf(firstName).click(); await settle(page, 400)
  const items = await page.getByRole('menuitem').allInnerTexts()
  check('③ 行菜单没有「复制一份」，有「编辑这个法术」「置顶到这一页」', !items.some((t) => /复制一份/.test(t)) && items.some((t) => /编辑这个法术/.test(t)) && items.some((t) => /置顶/.test(t)), J(items))

  // ④ 法术卡
  await page.getByRole('menuitem', { name: /编辑这个法术/ }).click(); await page.getByTestId('item-card').waitFor(); await settle(page, 800)
  const tabNames = await page.getByTestId('item-card').locator('.tabr-tab').allInnerTexts()
  check('④ 法术卡页签 = 说明 / 详情 / 活动 / 效果 / 笔记 / 关联', J(tabNames.map((t) => t.replace(/\s*\d+$/, ''))) === J(['说明', '详情', '活动', '效果', '笔记', '关联']), J(tabNames))
  check('④ 法术卡没有数量 / 重量 / 价格头部条', await page.getByTestId('ic-head').count() === 0)
  const descText = await page.getByTestId('item-card').locator('section[role=tabpanel]').first().innerText()
  check('④ 说明页是中文（不是 You invoke the power…）', /[一-鿿]{6,}/.test(descText) && !/You invoke|Tendrils of dark/.test(descText), descText.slice(0, 120))
  await page.getByTestId('tab-detail').click(); await settle(page, 1200)
  const detail = page.getByTestId('ic-detail')
  await detail.locator('.trpg-select-trigger').first().waitFor(); await settle(page, 500)
  const dText = await detail.innerText()
  const selected = await detail.locator('.trpg-select-trigger').evaluateAll((els) => els.map((e) => `${e.getAttribute('aria-label')}=${e.textContent.trim()}`))
  await page.screenshot({ path: `${shots}/2-spell-card-detail.png` })
  check('④ 详情里「用哪种法术位」是下拉、显示中文「契约魔法」', selected.some((t) => /契约/.test(t)), J(selected))
  // 真点开「用哪种法术位」下拉，看选项都是中文
  await detail.locator('.trpg-select-trigger').filter({ hasText: '契约' }).first().click(); await settle(page, 500)
  const opts = await page.locator('.trpg-select-item').allInnerTexts()
  check('④ 点开「用哪种法术位」：选项是中文（有契约魔法 / 普通法术位…），没有英文词', opts.length >= 2 && opts.some((t) => /契约/.test(t)) && opts.every((t) => !/^[A-Za-z]+$/.test(t.trim())), J(opts))
  await page.keyboard.press('Escape'); await settle(page, 300)
  check('④ 详情里学派是中文下拉、来源物品选魔契师 / 准备状态是中文（不是 abj / class:warlock / prepared）', selected.some((t) => /防护系/.test(t)) && /来源物品[\s\S]*魔契师/.test(dText) && /未准备[\s\S]*已准备/.test(dText), J(selected))
  check('④ 详情里没有英文字段名（prepared / bonus / spent / max）也没有识别符露在外面', !/\b(prepared|bonus|spent|max)\b/i.test(dText) && !/arms-of-hadar|agathys|class:warlock/.test(dText), dText.replace(/\s+/g, ' ').slice(0, 900))
  check('④ 详情里有「施放」栏和「准备」栏', /施放/.test(dText) && /准备/.test(dText), dText.slice(0, 160))
  await page.getByTestId('tab-effects').click(); await settle(page, 400)
  check('④ 效果页有「这个法术没有附带效果」提示', /没有附带效果/.test(await page.getByTestId('ic-effects-empty').innerText().catch(() => '')))
  // 在卡里改一个下拉 / 单选并保存，真写进人物（契约法术默认「未准备」，点成「已准备」）
  await page.getByTestId('tab-detail').click(); await settle(page, 800)
  await detail.getByText('已准备', { exact: true }).click(); await settle(page, 300)
  await page.getByTestId('ic-save').click(); await settle(page, 1800)
  const pactPrepared = await S(`s.items.filter((i) => i.type === 'spell' && i.system.method === 'pact').map((i) => i.system.prepared)`)
  check('④ 在法术卡里把准备状态点成「已准备」、保存，写进了人物', pactPrepared.includes(1), J(pactPrepared))
  await closeModals()

  // ⑤ 置顶 = 本组第一行（12-08 起不再有页头小卡）
  await moreOf(firstName).click(); await settle(page, 400)
  await page.getByRole('menuitem', { name: '置顶', exact: true }).click(); await settle(page, 1000)
  check('⑤ 置顶：没有页头小卡 / 药丸条，这个法术在本组第一行、带小图钉', await page.getByTestId('ps-pins-spell').count() === 0 && await page.getByTestId('ps-row-pinned').count() === 1)
  await page.screenshot({ path: `${shots}/3-pin-card.png` })
  await moreOf(firstName).click(); await settle(page, 400)
  await page.getByRole('menuitem', { name: '取消置顶' }).click(); await settle(page, 800)

  // ⑥ 选择页
  await page.getByTestId('ps-spells-add').click(); await page.getByTestId('ip-search').waitFor(); await settle(page, 800)
  await page.getByTestId('ip-search').fill(firstName.slice(0, 3)); await settle(page, 900)
  const ownedMarks = await page.getByTestId('ip-owned').count()
  check('⑥ 选择页里人物已有的同一条标「已有」', ownedMarks >= 1, `标了 ${ownedMarks} 条`)
  check('⑥ 选择页有「找不到？去库里新建法术」', await page.getByTestId('ip-new-in-library').count() === 1)
  await page.getByTestId('ip-new-in-library').click(); await settle(page, 1500)
  await page.getByText('新建法术：从哪开始').first().waitFor({ timeout: 20_000 }).catch(() => {})
  check('⑥ 点了进到库里的「新建法术：从哪开始」', await page.getByText('新建法术：从哪开始').count() >= 1)
  await page.screenshot({ path: `${shots}/4-new-in-library.png` })
  await closeModals()

  // ===== 法师 =====
  await newBlank('法术页法师'); await addClass('法师', false); await openSpells()
  const pill = page.getByTestId('ps-casting-prepared')
  check('⑦ 法师的「已准备 x / y」是能点的按钮', await pill.count() === 1 && await pill.isEnabled())
  const dim = (g) => page.getByTestId(g).locator('[data-unprepared]').count()
  check('⑧ 法师本书里没准备的 1 环法术整行变淡，戏法不变淡', await dim('ps-spell-spell1') === 6 && await dim('ps-spell-spell0') === 0, `${await dim('ps-spell-spell1')} / ${await dim('ps-spell-spell0')}`)
  // ⑧ 准备开关：法师本书里的 1 环法术能准备
  const prepared = () => S(`s.items.filter((i) => i.type === 'spell' && i.system.level === 1).map((i) => i.system.prepared)`)
  const before = await prepared()
  const btn = page.getByTestId('ps-spell-spell1').locator('button[aria-label*="准备："]').first()
  check('⑧ 法师 1 环法术的准备按钮能点（不是灰的「始终准备」）', await btn.count() === 1 && await btn.isEnabled(), J(before))
  await btn.click(); await settle(page, 1200)
  const after = await prepared()
  check('⑧ 点了以后这个法术变成「已准备」（不再变淡），「已准备」计数跟着变', after.filter((x) => x === 1).length === 1 && /1 \/ 1/.test(await pill.innerText()) && await dim('ps-spell-spell1') === 5, `${J(after)} ${await pill.innerText()}`)
  await page.screenshot({ path: `${shots}/6-wizard-prepared.png` })

  // ⑦ ⑨ 悬浮窗
  await pill.click(); await page.getByTestId('prepare-page').waitFor(); await settle(page, 1000)
  check('⑦ 点「已准备 x / y」打开「准备法术」悬浮窗：有「准备」「设置」两个页签、6 个法术一行一个勾选框', await page.getByTestId('pp-tab-prepare').count() === 1 && await page.getByTestId('pp-tab-setup').count() === 1 && await page.getByTestId('pp-row').count() === 6)
  check('⑨ 悬浮窗顶上吸着「已准备 1 / 1」，没超出', /已准备 1 \/ 1/.test(await page.getByTestId('pp-count').innerText()) && await page.getByTestId('pp-count').getAttribute('data-over') === null)
  await page.getByTestId('pp-row').nth(1).locator('input').click(); await settle(page, 1500)
  check('⑨ 再勾一个：「已准备 2 / 1」变红、写「超出 1 个」', /已准备 2 \/ 1/.test(await page.getByTestId('pp-count').innerText()) && /超出 1/.test(await page.getByTestId('pp-count').innerText()) && await page.getByTestId('pp-count').getAttribute('data-over') !== null)
  await page.screenshot({ path: `${shots}/7-prepare-window.png` })
  await page.getByTestId('pp-tab-setup').click(); await settle(page, 600)
  const modes = await page.locator('[data-testid^="pp-mode-"]').count()
  check('⑨ 设置页签：有计算方式可点选（施法属性 + 职业等级 / 一半 / 固定数 / 自定义）', modes >= 4 && await page.getByTestId('pp-mode-ability-level').isChecked(), `${modes} 种`)
  await page.getByTestId('pp-mode-fixed').click(); await page.getByTestId('pp-fixed').fill('3'); await settle(page, 900)
  const prev = await page.getByTestId('pp-preview').innerText()
  check('⑨ 预览写出「现在 1 个 → 改后 3 个」和「没有超出」', /现在每天最多\s*1\s*个\s*→\s*改后\s*3\s*个/.test(prev) && /没有超出/.test(prev), prev)
  await page.screenshot({ path: `${shots}/8-prepare-setup.png` })
  await page.getByTestId('pp-apply').click(); await settle(page, 1800)
  const formula = await S(`s.items.find((i) => i.type === 'class').system.spellcasting.preparation.formula`)
  check('⑨ 点「应用」后写进了职业的准备公式字段（3），可撤销', String(formula).trim() === '3', J(formula))
  await closeModals(); await settle(page, 500)
  check('⑨ 回到法术页：「已准备 2 / 3」没有红字', /2 \/ 3/.test(await pill.innerText()) && await pill.getAttribute('data-over') === null, await pill.innerText())

  // ⑩ 手动排序：每行左边一根竖线，按住拖动（12-08 起没有 ▲ ▼）
  const names = () => page.getByTestId('ps-spell-spell1').getByTestId('ps-open-lib').allInnerTexts()
  await page.getByRole('button', { name: '排序方式' }).click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '手动排序' }).click(); await settle(page, 800)
  const ordered = await names()
  const grips = page.getByTestId('ps-spell-spell1').getByTestId('ps-row-grip')
  check('⑩ 选「手动排序」后每行左边有一根竖线，没有 ▲ ▼', await grips.count() === 6 && await page.getByTestId('ps-row-down').count() === 0)
  await page.getByTestId('ps-spell-spell1').evaluate((e) => e.scrollIntoView({ block: 'center' })); await settle(page, 500)
  const gb = await grips.first().boundingBox(); const rb = await page.getByTestId('ps-spell-spell1').getByTestId('ps-row').nth(1).boundingBox()
  await page.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2); await page.mouse.down()
  await page.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2 + 16, { steps: 4 }); await page.mouse.move(gb.x + gb.width / 2, rb.y + rb.height - 4, { steps: 6 }); await page.mouse.up(); await settle(page, 1500)
  const moved = await names()
  check('⑩ 把第一行拖到第二行后面：两行换了位，其余不动', moved[0] === ordered[1] && moved[1] === ordered[0] && J(moved.slice(2)) === J(ordered.slice(2)), `${ordered.join('|')} → ${moved.join('|')}`)
  await page.screenshot({ path: `${shots}/9-manual-sort.png` })

  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 法术页修订')
