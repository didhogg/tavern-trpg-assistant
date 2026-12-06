// P6-R 职业流程英文（②）：牧师 1 级选奥秘领域，额外法术题标题必须是「额外法术（奥秘领域）」，不能整句英文。
// 固定词走译文表；括号里的子职业名按条目取（fromEntry），不在表里写子职业名。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { answerImport } from './ask-helper.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-class-english-${engine}`
await mkdir(shots, { recursive: true })
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-class-english'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage(); page.setDefaultTimeout(60_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const ask = () => page.getByTestId('import-ask')
const texts = []
const remember = async () => { texts.push((await ask().innerText()).replace(/\s+/g, ' ')) }
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '职业英文', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill('英文检查'); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
  const dlg = page.getByTestId('origins-dialog')
  await page.getByTestId('ps-origins-edit').click(); await dlg.waitFor(); await settle(page, 400)
  await dlg.getByTestId('ps-build-add-class').click()
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill('牧师'); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: '牧师' }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200)
  if (await page.getByTestId('ip-title').count()) {
    await page.getByTestId('ip-search').fill('奥秘'); await settle(page, 500)
    await page.getByTestId('ip-row').filter({ hasText: '奥秘' }).first().click(); await settle(page, 400)
    await page.getByTestId('ip-add').click(); await settle(page, 900)
  }
  await ask().waitFor()
  await answerImport(page, {
    level: '1',
    onStep: async () => { await remember() },
    onReady: async () => { await remember() },
  })
  const all = texts.join('\n')
  check('② 额外法术标题不再出现整句英文', !/Additional Spells/.test(all), all.slice(0, 1500))
  check('② 标题显示「额外法术（奥秘领域）」', /额外法术（奥秘领域）/.test(all), all.slice(0, 1500))
  await page.screenshot({ path: `${shots}/01-cleric-arcana.png` })
  const relevant = errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e))
  check('没有页面报错', relevant.length === 0, relevant.join(' | '))
} finally {
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 职业流程英文：额外法术标题按条目取中文')
