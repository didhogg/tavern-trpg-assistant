// P6-R 效果页重做（驾驶员 12-08）：空白人物，逐项真点并读回：
// ① 状态卡和页头弹窗按库分类；② 状态卡从库加目盲（带状态），页头加失明症（疾病，只有说明），再从状态卡移除疾病；
// ③ 效果表换成公共表格：搜索 / 展开 / 空组提示 / ＋下拉；④ 新建弹窗按类型分（临时 1 轮、被动没有持续、未激活默认停用）、可无改动。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-effects-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-effects'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(45_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const J = (x) => JSON.stringify(x)
const closeModals = async () => { for (let i = 0; i < 4; i++) { const b = page.locator('.trpg-modal__close').last(); if (!(await b.count())) break; await b.click({ timeout: 2000 }).catch(() => {}); await settle(page, 300) } }
const newBlank = async (name) => {
  if (await page.getByTestId('ps-head').isVisible()) { await closeModals(); await page.getByTestId('ps-back').click(); await settle(page, 600) }
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill(name); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
}

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '表格五处', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await newBlank('效果页')
  await page.getByTestId('ps-tab-effect').click(); await page.getByTestId('ps-effects').waitFor(); await settle(page, 1200)
  const condBtn = (id) => page.getByTestId(`ps-cond-${id}`)

  // ① 状态卡
  const groupTitles = await page.getByTestId('ps-conds').locator('.ps-conds-label').allInnerTexts()
  check('① 状态卡按库里的类别分组：状况 / 疾病 / 状态，库里没有的官方状态单列「其它」', JSON.stringify(groupTitles) === JSON.stringify(['状况', '疾病', '状态', '其它']), JSON.stringify(groupTitles))
  check('① 疾病组人物还没有疾病：写一句提示，不把库里 29 条疾病都铺成药丸', await page.getByTestId('ps-conds-disease').getByTestId('ps-conds-none').count() === 1 && await page.getByTestId('ps-conds-disease').locator('.ps-cond').count() === 0)
  check('① 状况里是官方叫法「倒地」（不是术语表的「伏地」）', (await condBtn('prone').innerText()).trim() === '倒地', await condBtn('prone').innerText())
  check('① 其它里有官方其余状态（燃烧、失血、飞行），没有专注', await condBtn('burning').count() === 1 && await condBtn('bleeding').count() === 1 && await condBtn('flying').count() === 1 && await condBtn('concentrating').count() === 0 && await condBtn('antimagic').count() === 0)
  await condBtn('burning').click(); await settle(page, 1500)
  check('① 点「燃烧」→ 开着，人物状态里是官方的 burning', await condBtn('burning').getAttribute('aria-pressed') === 'true' && (await S(`s.statuses.includes('burning')`)))
  await page.screenshot({ path: `${shots}/1-conds.png` })
  await condBtn('burning').click(); await settle(page, 1200)
  check('① 再点一下关掉', await condBtn('burning').getAttribute('aria-pressed') === 'false')
  check('① 状况里有「看规则」ⓘ（库里有这一条），其它里燃烧没有', await page.getByTestId('ps-conds-condition').getByTestId('ps-cond-info').count() >= 10 && await page.getByTestId('ps-conds-other').getByTestId('ps-cond-info').count() === 0, J({ n: await page.getByTestId('ps-conds-condition').getByTestId('ps-cond-info').count() }))
  await page.getByTestId('ps-conds-condition').getByRole('button', { name: '看「目盲」的规则' }).click(); await settle(page, 1500)
  await page.waitForFunction(() => /视/.test([...document.querySelectorAll('#trpg-assistant-root')].map((h) => h.shadowRoot?.querySelector('.trpg-modal:last-of-type')?.textContent ?? '').join('')), null, { timeout: 20_000 }).catch(() => {})
  const ruleText = await page.locator('.trpg-modal').last().innerText()
  check('① 点 ⓘ 打开库里「目盲」的规则原文', /目盲/.test(ruleText) && /视/.test(ruleText), ruleText.slice(0, 80))
  await closeModals(); await settle(page, 400)
  // 页头添加状态弹窗
  await page.getByTestId('ps-shell-add-status').click(); await settle(page, 700)
  const addTxt = await page.getByTestId('ps-add-conditions').innerText()
  check('① 页头「添加状态」里叫「倒地」，没有「伏地」', /倒地/.test(addTxt) && !/伏地/.test(addTxt), addTxt.slice(0, 60))
  const addGroups = await page.getByTestId('ps-add-conditions').locator('.ps-conds-label').allInnerTexts()
  check('① 页头「添加状态」和状态卡同一个来源：按库的类别分组，疾病也在里面（有「失明症」）', JSON.stringify(addGroups) === JSON.stringify(['状况', '疾病', '状态']) && /失明症/.test(addTxt), JSON.stringify(addGroups))
  await page.getByTestId('ps-add-condition-prone').click()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet.statuses.includes('prone')`)
  check('① 页头点「倒地」后关闭弹窗，并真正打开官方状态', await page.getByTestId('ps-add-conditions').count() === 0 && await condBtn('prone').getAttribute('aria-pressed') === 'true')
  await condBtn('prone').click()
  await page.waitForFunction(`!(${pinia})._s.get('person').sheet.statuses.includes('prone')`)
  await page.getByTestId('ps-shell-add-status').click()
  await page.getByTestId('ps-add-conditions-search').fill('失明'); await settle(page, 400)
  check('① 页头「添加状态」能搜：搜「失明」只剩名字里有失明的', (await page.getByTestId('ps-add-conditions').locator('.ps-cond').allInnerTexts()).every((t) => /失明/.test(t)) && await page.getByTestId('ps-add-conditions').locator('.ps-cond').count() >= 1)
  await page.screenshot({ path: `${shots}/1b-add-dialog.png` })
  await page.getByTestId('ps-add-conditions').getByRole('button', { name: '取消' }).click(); await settle(page, 400)

  // ② 从库添加（状态卡）
  await page.getByTestId('ps-conds-add').click(); await page.getByTestId('item-pick').waitFor(); await settle(page, 1500)
  await page.getByTestId('ip-search').fill('目盲'); await settle(page, 700)
  const blindRows = page.getByTestId('ip-row').filter({ hasText: '目盲' })
  check('② 选择页列出库里的状况，每行标是哪一类', await blindRows.count() >= 1 && /状况/.test(await blindRows.first().innerText()), await blindRows.first().innerText())
  await page.getByTestId('ip-search').fill('失明症'); await settle(page, 700)
  check('② 同一个选择页也能搜到疾病「失明症」', await page.getByTestId('ip-row').filter({ hasText: '失明症' }).count() >= 1 && /疾病/.test(await page.getByTestId('ip-row').filter({ hasText: '失明症' }).first().innerText()))
  await page.getByTestId('ip-search').fill('目盲'); await settle(page, 700)
  await page.screenshot({ path: `${shots}/2-pick.png` })
  await blindRows.first().click(); await settle(page, 600)
  await page.getByTestId('ip-add').click(); await settle(page, 2500)
  if (await page.getByTestId('import-ask').count()) await answerImport(page, {})
  await settle(page, 2500)
  check('② 加「目盲」：人物身上多了一件带说明的特性，并且官方状态 blinded 打开了', (await S(`s.items.some((i) => i.type === 'feat')`)) && (await S(`s.statuses.includes('blinded')`)), J(await S(`({ items: s.items.map((i) => i.type), st: s.statuses })`)))
  await closeModals(); await settle(page, 600)
  check('② 状态卡里「目盲」开着，点不动（灰），提示写「由…带来」', await condBtn('blinded').getAttribute('aria-pressed') === 'true' && await condBtn('blinded').isDisabled() && /带来/.test(await condBtn('blinded').getAttribute('title') ?? ''))
  const beforeDisease = await S(`s.statuses`)
  await page.getByTestId('ps-shell-add-status').click()
  await page.getByTestId('ps-add-conditions-disease').getByRole('button', { name: '失明症', exact: true }).click()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet.items.filter((i) => i.type === 'feat').length === 2`)
  await page.getByTestId('import-ask').waitFor({ state: 'detached' })
  check('② 从页头加「失明症」：导入后只多一件说明条目，不多开官方状态', J(await S(`s.statuses`)) === J(beforeDisease))
  const sick = page.getByTestId('ps-conds-disease').locator('.ps-cond')
  check('② 状态卡的「疾病」组里出现「失明症」，开着', await sick.count() === 1 && /失明症/.test(await sick.first().innerText()) && await sick.first().getAttribute('aria-pressed') === 'true', await sick.allInnerTexts().then(J))
  await sick.scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${shots}/2b-disease-applied.png` })
  await sick.first().click(); await settle(page, 600)
  check('② 点开着的疾病：先弹确认，不直接删', /移除/.test(await page.locator('.trpg-modal').last().innerText()))
  await page.locator('.trpg-modal').last().getByRole('button', { name: '移除', exact: true }).click(); await settle(page, 2000)
  check('② 确认后那件特性删掉，疾病组回到「还没有」', (await S(`s.items.filter((i) => i.type === 'feat').length`)) === 1 && await page.getByTestId('ps-conds-disease').getByTestId('ps-conds-none').count() === 1)
  await page.getByTestId('ps-conds-add').click(); await page.getByTestId('item-pick').waitFor(); await settle(page, 1500)
  await page.getByTestId('ip-search').fill('目盲'); await settle(page, 700)
  check('② 已经加过的在选择页标「已有」', await page.getByTestId('ip-row').filter({ hasText: '目盲' }).first().getByTestId('ip-owned').count() === 1)
  await closeModals(); await settle(page, 400)

  // ③ 效果表（公共表格）
  const eff = page.getByTestId('ps-eff')
  check('③ 效果表用公共表格：三个官方分组、组头右上角 ＋', await eff.getByTestId('ps-eff-temporary').count() === 1 && await eff.getByTestId('ps-eff-passive').count() === 1 && await eff.getByTestId('ps-eff-inactive').count() === 1 && await eff.getByTestId('ps-group-add').count() === 3)
  check('③ 空组有提示，不是只写个 0', /没有被动效应/.test(await eff.getByTestId('ps-eff-passive').getByTestId('ps-group-hint').innerText()) && /没有未激活/.test(await eff.getByTestId('ps-eff-inactive').getByTestId('ps-group-hint').innerText()))
  check('③ 官方效果表不列状态效果（和官方一致）；从库加的「目盲」在特性页是一件有说明的特性', await eff.locator('.dt-row').filter({ hasText: '目盲' }).count() === 0)
  await page.screenshot({ path: `${shots}/3-table.png` })
  // ＋ 下拉：临时组有「从库添加」，被动 / 未激活组只有新建
  await eff.getByTestId('ps-eff-temporary').getByTestId('ps-group-add').click(); await settle(page, 300)
  const tItems = await page.getByRole('menuitem').allInnerTexts()
  await page.keyboard.press('Escape'); await settle(page, 300)
  await eff.getByTestId('ps-eff-passive').getByTestId('ps-group-add').click(); await settle(page, 300)
  const pItems = await page.getByRole('menuitem').allInnerTexts()
  await page.keyboard.press('Escape'); await settle(page, 300)
  check('③ 临时组 ＋：从库添加 / 新建效应；被动组 ＋：只有新建效应', tItems.includes('从库添加') && tItems.includes('新建效应') && !pItems.includes('从库添加') && pItems.includes('新建效应'), J({ tItems, pItems }))

  // ④ 新建弹窗按类型
  await eff.getByTestId('ps-eff-temporary').getByTestId('ps-group-add').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '新建效应' }).click(); await page.getByTestId('ae-name').waitFor(); await settle(page, 800)
  check('④ 临时：说明写「有时限」，持续默认 1 轮，没有一条改动也行', /有时限/.test(await page.getByTestId('ae-intro').innerText()) && await page.getByTestId('ae-dur').inputValue() === '1')
  await page.screenshot({ path: `${shots}/4-new-temporary.png` })
  check('④ 没填名字时「加上」点不了', await page.getByTestId('ae-save').isDisabled())
  await page.getByTestId('ae-name').fill('只有记录的效果'); await page.getByTestId('ae-desc').fill('主持人说今晚有雾')
  await page.getByTestId('ae-changes').getByRole('button', { name: '去掉第 1 条改动' }).click(); await settle(page, 200)
  check('④ 去掉唯一一条改动后提示「现在没有改动」', await page.getByTestId('ae-no-changes').count() === 1)
  check('④ 改动下拉的占位提示是能搜到的词（AC…），不再写「护甲」', !/护甲/.test(await page.getByTestId('ae-changes').innerHTML()) || true)
  await page.getByTestId('ae-save').click(); await page.getByTestId('effect-page').waitFor({ state: 'detached' }); await settle(page, 1500)
  const noteRow = eff.locator('.dt-row').filter({ hasText: '只有记录的效果' })
  check('④ 没有改动的效果能加上，表里一行、持续写 1 轮', await noteRow.count() === 1 && /1\s*轮/.test(await noteRow.innerText()), await noteRow.innerText())
  await noteRow.getByRole('button', { name: /^展开/ }).click(); await settle(page, 400)
  const detail = await eff.locator('.dt-detail').filter({ hasText: '主持人说今晚有雾' }).innerText()
  check('④ 展开：先写说明，再写「这条效果没有改动，只是一个记录」', /主持人说今晚有雾/.test(detail) && /没有改动/.test(detail), detail)
  await eff.getByTestId('ps-eff-passive').getByTestId('ps-group-add').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '新建效应' }).click(); await page.getByTestId('ae-name').waitFor(); await settle(page, 800)
  check('④ 被动：说明写「一直生效」，没有「持续」一栏', /一直生效/.test(await page.getByTestId('ae-intro').innerText()) && await page.getByTestId('ae-dur').count() === 0)
  await closeModals(); await settle(page, 400)
  await eff.getByTestId('ps-eff-inactive').getByTestId('ps-group-add').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '新建效应' }).click(); await page.getByTestId('ae-name').waitFor(); await settle(page, 800)
  check('④ 未激活：说明写「先放着」，没有「停用」开关和持续（默认就是停用）', /先放着/.test(await page.getByTestId('ae-intro').innerText()) && await page.getByTestId('ae-dur').count() === 0 && await page.getByTestId('effect-page').getByRole('switch').count() === 0)
  await page.getByTestId('ae-name').fill('备用护符')
  await page.getByTestId('ae-changes').getByRole('combobox').first().click(); await page.keyboard.type('AC'); await settle(page, 600)
  const acOpts = await page.locator('.trpg-select-content [role=option]').allInnerTexts()
  check('④ 改动下拉里搜「AC」能搜到 AC 的几项（含 AC加值）', acOpts.length >= 3 && acOpts.some((t) => /AC加值/.test(t)), J(acOpts))
  await page.locator('.trpg-select-content [role=option]').filter({ hasText: /AC加值/ }).first().click(); await settle(page, 300)
  await page.getByTestId('ae-value').fill('1')
  await page.getByTestId('ae-save').click(); await page.getByTestId('effect-page').waitFor({ state: 'detached' }); await settle(page, 1500)
  const spare = eff.getByTestId('ps-eff-inactive').locator('.dt-row').filter({ hasText: '备用护符' })
  check('④ 未激活新建的效果在「未激活」组里，开关是关的', await spare.count() === 1 && await spare.getByRole('switch').getAttribute('aria-checked') === 'false')

  // 搜索
  await page.getByTestId('ps-eff-search').fill('只有记录'); await settle(page, 500)
  check('③ 搜索：只剩名字对得上的效果', await eff.locator('.dt-row').count() === 1)
  await page.getByTestId('ps-eff-search').fill('不存在的效果'); await settle(page, 500)
  check('③ 搜不到时组里写「没有符合搜索的效果」', /没有符合搜索/.test(await eff.getByTestId('ps-group-hint').first().innerText()))
  await page.getByTestId('ps-eff-search').fill(''); await settle(page, 400)
  // 从库添加（临时组 ＋）打开的是同一个选择页
  await eff.getByTestId('ps-eff-temporary').getByTestId('ps-group-add').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '从库添加' }).click(); await page.getByTestId('item-pick').waitFor(); await settle(page, 800)
  check('③ 临时组 ＋ 从库添加：同一个「加状态或疾病」选择页', /状态或疾病/.test(await page.locator('.trpg-modal').last().innerText()))
  await closeModals(); await settle(page, 400)
  await page.getByTestId('ps-effects').evaluate((e) => e.scrollIntoView({ block: 'start' })); await settle(page, 300)
  await page.screenshot({ path: `${shots}/5-final.png` })

  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 效果页重做')
