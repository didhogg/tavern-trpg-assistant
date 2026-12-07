// P6-R 法术页：多个施法职业时，施法卡默认各收成一行（标题 + 摘要），点标题展开（驾驶员 12-07）。
//   法师 1 级 + 兼职魔契师 1 级；兼职要求关掉（魔契师要魅力 13）。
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
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-spellmulti'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(45_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const dlg = () => page.getByTestId('origins-dialog')
const closeModals = async () => { for (let i = 0; i < 4; i++) { const b = page.locator('.trpg-modal__close').last(); if (!(await b.count())) break; await b.click({ timeout: 2000 }).catch(() => {}); await settle(page, 300) } }
const pickRow = async (query) => {
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  if (await page.getByTestId('ip-gate-off').count()) { await page.getByTestId('ip-gate-off').click(); await settle(page, 300) }
  await page.getByTestId('ip-row').filter({ hasText: query }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click()
}
/** 点完「加」以后可能依次出现：选等级、选子职业、问答页；见到什么处理什么，直到问答页出来。 */
const through = async () => {
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; return !!r.querySelector('[data-testid=import-ask],[data-testid=class-prep-level],[data-testid=ip-title]') })
    if (await page.getByTestId('import-ask').count()) return
    if (await page.getByTestId('class-prep-level').count()) { await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200); continue }
    if (await page.getByTestId('ip-title').count()) { await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click(); await settle(page, 900) }
  }
}
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '多职业', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill('多职业'); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
  // 法师 1 级
  await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400)
  await dlg().getByTestId('ps-build-add-class').click(); await pickRow('法师'); await through(); await answerImport(page, {}); await settle(page, 2000)
  await closeModals(); await settle(page, 500)
  // 兼职魔契师
  await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400)
  await dlg().getByTestId('ps-build-multiclass').click(); await pickRow('魔契师'); await through(); await answerImport(page, {}); await settle(page, 2000)
  await closeModals(); await settle(page, 500)
  await page.getByTestId('ps-tab-spell').click(); await settle(page, 1200)
  const toggles = page.getByTestId('ps-casting-toggle')
  await page.screenshot({ path: `${shots}/10-multiclass-collapsed.png` })
  check('两个施法职业：两张卡默认都收成一行（标题 + 一句摘要），没有展开的调整值', await toggles.count() === 2 && await page.getByTestId('ps-casting-sum').count() === 2 && await page.getByTestId('ps-casting-mod').count() === 0)
  await toggles.first().click(); await settle(page, 400)
  check('点标题展开那张卡（出现施法属性调整值），另一张仍是一行', await page.getByTestId('ps-casting-mod').count() === 1 && await page.getByTestId('ps-casting-sum').count() === 1)
  await page.screenshot({ path: `${shots}/11-multiclass-open.png` })
  await toggles.first().click(); await settle(page, 400)
  check('再点一次标题又收回一行', await page.getByTestId('ps-casting-mod').count() === 0 && await page.getByTestId('ps-casting-sum').count() === 2)
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 法术页多职业施法卡')
